import { PurchaseOrderStatus, StockCategory, StockMovementType, UserRole, WorkflowStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { nextSequence, padSequence } from '../lib/sequence.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const storeReaders = [UserRole.SCHOOL_ADMIN, UserRole.PROCUREMENT_OFFICER, UserRole.STOREKEEPER, UserRole.FINANCE_OFFICER];

const applyMovement = async (schoolId: string, stockItemId: string, movementType: StockMovementType, quantityChanged: number, referenceDocument: string, recordedBy: string, remarks?: string) => {
  return prisma.$transaction(async (tx) => {
    const item = await tx.stockItem.findFirst({ where: { id: stockItemId, schoolId } });
    if (!item) throw new ApiError(404, 'Stock item not found', 'NOT_FOUND');
    const resultingBalance = item.quantityOnHand + quantityChanged;
    if (resultingBalance < 0) throw new ApiError(409, 'Insufficient stock for this movement', 'INSUFFICIENT_STOCK');
    await tx.stockItem.update({ where: { id: item.id }, data: { quantityOnHand: resultingBalance } });
    return tx.stockMovement.create({ data: { schoolId, stockItemId, movementType, quantityChanged, resultingBalance, referenceDocument, recordedBy, remarks } });
  });
};

export const storesRouter = Router();

storesRouter.get('/suppliers', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ suppliers: await prisma.supplier.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { name: 'asc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/suppliers', requireAuth({ roles: [UserRole.PROCUREMENT_OFFICER, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ name: z.string().min(2), phone: z.string().optional(), email: z.string().email().optional() }).parse(request.body);
    response.status(201).json({ supplier: await prisma.supplier.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

storesRouter.get('/stock-items', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const category = z.nativeEnum(StockCategory).optional().parse(request.query.category);
    response.json({ items: await prisma.stockItem.findMany({ where: { schoolId: request.auth!.schoolId, ...(category ? { category } : {}) }, orderBy: { name: 'asc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/stock-items', requireAuth({ roles: [UserRole.STOREKEEPER, UserRole.PROCUREMENT_OFFICER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      category: z.nativeEnum(StockCategory), name: z.string().min(2), sku: z.string().min(2), size: z.string().optional(), unit: z.string().min(1),
      reorderThreshold: z.number().int().min(0).default(0), purchaseCostTzs: z.number().int().min(0).default(0), sellingPriceTzs: z.number().int().min(0).default(0),
    }).parse(request.body);
    response.status(201).json({ item: await prisma.stockItem.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

storesRouter.get('/stock-movements', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ movements: await prisma.stockMovement.findMany({ where: { schoolId: request.auth!.schoolId }, include: { stockItem: true }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/stock-movements', requireAuth({ roles: [UserRole.STOREKEEPER, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ stockItemId: z.string().cuid(), movementType: z.nativeEnum(StockMovementType), quantityChanged: z.number().int(), referenceDocument: z.string().min(2), remarks: z.string().optional() }).parse(request.body);
    const movement = await applyMovement(request.auth!.schoolId, input.stockItemId, input.movementType, input.quantityChanged, input.referenceDocument, request.auth!.userId, input.remarks);
    response.status(201).json({ movement });
  } catch (error) { next(error); }
});

storesRouter.get('/purchase-orders', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ purchaseOrders: await prisma.purchaseOrder.findMany({ where: { schoolId: request.auth!.schoolId }, include: { lines: true }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/purchase-orders', requireAuth({ roles: [UserRole.PROCUREMENT_OFFICER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      supplierName: z.string().min(2), justification: z.string().optional(), expectedDeliveryDate: z.string().date().optional(),
      lines: z.array(z.object({ description: z.string().min(2), quantityRequested: z.number().int().min(1), unitPriceTzs: z.number().int().min(0), stockItemId: z.string().cuid().optional() })).min(1),
    }).parse(request.body);
    const purchaseOrder = await prisma.$transaction(async (tx) => {
      const sequence = await nextSequence(request.auth!.schoolId, `po-${new Date().getFullYear()}`, tx);
      const totalTzs = input.lines.reduce((sum, line) => sum + line.quantityRequested * line.unitPriceTzs, 0);
      return tx.purchaseOrder.create({
        data: {
          schoolId: request.auth!.schoolId,
          orderNumber: `PO-${new Date().getFullYear()}-${padSequence(sequence, 3)}`,
          supplierName: input.supplierName,
          requestedBy: request.auth!.userId,
          justification: input.justification,
          expectedDeliveryDate: input.expectedDeliveryDate ? new Date(input.expectedDeliveryDate) : undefined,
          totalTzs,
          lines: { create: input.lines },
        },
        include: { lines: true },
      });
    });
    response.status(201).json({ purchaseOrder });
  } catch (error) { next(error); }
});

const poTransitions: Record<string, { from: PurchaseOrderStatus; to: PurchaseOrderStatus; roles: UserRole[] }> = {
  approve: { from: PurchaseOrderStatus.REQUESTED, to: PurchaseOrderStatus.APPROVED, roles: [UserRole.SCHOOL_ADMIN] },
  order: { from: PurchaseOrderStatus.APPROVED, to: PurchaseOrderStatus.ORDERED, roles: [UserRole.PROCUREMENT_OFFICER] },
  receive: { from: PurchaseOrderStatus.ORDERED, to: PurchaseOrderStatus.RECEIVED, roles: [UserRole.PROCUREMENT_OFFICER, UserRole.STOREKEEPER] },
  verify: { from: PurchaseOrderStatus.RECEIVED, to: PurchaseOrderStatus.VERIFIED, roles: [UserRole.STOREKEEPER] },
  pay: { from: PurchaseOrderStatus.VERIFIED, to: PurchaseOrderStatus.PAYMENT_RECORDED, roles: [UserRole.FINANCE_OFFICER] },
};

storesRouter.post('/purchase-orders/:id/:action', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const action = z.enum(['approve', 'order', 'receive', 'verify', 'pay']).parse(request.params.action);
    const transition = poTransitions[action];
    if (!transition.roles.some((role) => request.auth!.roles.includes(role))) throw new ApiError(403, 'You do not have permission for this action', 'FORBIDDEN');
    const existing = await prisma.purchaseOrder.findFirst({ where: { id, schoolId: request.auth!.schoolId }, include: { lines: true } });
    if (!existing) throw new ApiError(404, 'Purchase order not found', 'NOT_FOUND');
    if (existing.status !== transition.from) throw new ApiError(409, `Purchase order must be ${transition.from} before ${action}`, 'INVALID_TRANSITION');
    if (action === 'approve' && existing.requestedBy === request.auth!.userId) throw new ApiError(403, 'A requester cannot approve their own purchase order', 'SELF_APPROVAL_FORBIDDEN');

    const purchaseOrder = await prisma.$transaction(async (tx) => {
      if (action === 'verify') {
        for (const line of existing.lines) {
          if (!line.stockItemId) continue;
          const item = await tx.stockItem.findFirst({ where: { id: line.stockItemId, schoolId: request.auth!.schoolId } });
          if (!item) continue;
          const quantity = line.quantityReceived || line.quantityRequested;
          const resultingBalance = item.quantityOnHand + quantity;
          await tx.stockItem.update({ where: { id: item.id }, data: { quantityOnHand: resultingBalance } });
          await tx.stockMovement.create({ data: { schoolId: request.auth!.schoolId, stockItemId: item.id, movementType: StockMovementType.DELIVERY_IN, quantityChanged: quantity, resultingBalance, referenceDocument: existing.orderNumber, recordedBy: request.auth!.userId } });
        }
      }
      return tx.purchaseOrder.update({
        where: { id },
        data: {
          status: transition.to,
          approvedBy: action === 'approve' ? request.auth!.userId : undefined,
          verifiedBy: action === 'verify' ? request.auth!.userId : undefined,
          paymentReference: action === 'pay' ? z.object({ paymentReference: z.string().min(2) }).parse(request.body).paymentReference : undefined,
        },
        include: { lines: true },
      });
    });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: `PO_${action.toUpperCase()}`, entityType: 'PurchaseOrder', entityId: id });
    response.json({ purchaseOrder });
  } catch (error) { next(error); }
});

storesRouter.post('/uniform-sales', requireAuth({ roles: [UserRole.STOREKEEPER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ stockItemId: z.string().cuid(), quantity: z.number().int().min(1), recipientName: z.string().min(2), paymentMethod: z.enum(['Cash', 'Bank/M-Pesa', 'Invoiced to Fees']) }).parse(request.body);
    const item = await prisma.stockItem.findFirst({ where: { id: input.stockItemId, schoolId: request.auth!.schoolId, category: StockCategory.UNIFORM } });
    if (!item) throw new ApiError(404, 'Uniform item not found', 'NOT_FOUND');
    const sale = await prisma.$transaction(async (tx) => {
      const sequence = await nextSequence(request.auth!.schoolId, `usale-${new Date().getFullYear()}`, tx);
      const created = await tx.uniformSale.create({
        data: {
          schoolId: request.auth!.schoolId,
          receiptNumber: `USALE-${padSequence(sequence)}`,
          stockItemId: item.id,
          quantity: input.quantity,
          totalTzs: item.sellingPriceTzs * input.quantity,
          recipientName: input.recipientName,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === 'Cash' ? 'Pending Cash Handover' : 'Paid',
          issuedBy: request.auth!.userId,
        },
      });
      return created;
    });
    await applyMovement(request.auth!.schoolId, item.id, StockMovementType.UNIFORM_SALE, -input.quantity, sale.receiptNumber, request.auth!.userId);
    response.status(201).json({ sale });
  } catch (error) { next(error); }
});

storesRouter.get('/uniform-sales', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ sales: await prisma.uniformSale.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/cash-handovers', requireAuth({ roles: [UserRole.STOREKEEPER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ collectedTzs: z.number().int().min(0), countedTzs: z.number().int().min(0), storekeeperName: z.string().min(2) }).parse(request.body);
    const handover = await prisma.$transaction(async (tx) => {
      const sequence = await nextSequence(request.auth!.schoolId, `handover-${new Date().getFullYear()}`, tx);
      return tx.cashHandover.create({
        data: {
          schoolId: request.auth!.schoolId,
          voucherNumber: `CHV-${padSequence(sequence)}`,
          date: new Date(),
          storekeeperName: input.storekeeperName,
          collectedTzs: input.collectedTzs,
          countedTzs: input.countedTzs,
          discrepancyTzs: input.countedTzs - input.collectedTzs,
        },
      });
    });
    response.status(201).json({ handover });
  } catch (error) { next(error); }
});

storesRouter.post('/cash-handovers/:id/confirm', requireAuth({ roles: [UserRole.FINANCE_OFFICER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const existing = await prisma.cashHandover.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Handover not found', 'NOT_FOUND');
    response.json({ handover: await prisma.cashHandover.update({ where: { id }, data: { status: existing.discrepancyTzs === 0 ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED, verifiedBy: request.auth!.userId } }) });
  } catch (error) { next(error); }
});

storesRouter.get('/food-logs', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ logs: await prisma.foodDailyLog.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { date: 'desc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/food-logs', requireAuth({ roles: [UserRole.STOREKEEPER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ date: z.string().date(), itemName: z.string().min(2), unit: z.string().min(1), openingStock: z.number().int().min(0), receivedToday: z.number().int().min(0), issuedToday: z.number().int().min(0), spoiledWasted: z.number().int().min(0), notes: z.string().optional() }).parse(request.body);
    const closingStock = input.openingStock + input.receivedToday - input.issuedToday - input.spoiledWasted;
    if (closingStock < 0) throw new ApiError(409, 'Closing stock cannot be negative', 'INVALID_STOCK');
    response.status(201).json({ log: await prisma.foodDailyLog.create({ data: { schoolId: request.auth!.schoolId, ...input, date: new Date(input.date), closingStock, recordedBy: request.auth!.userId } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/store-issues', requireAuth({ roles: [UserRole.STOREKEEPER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ stockItemId: z.string().cuid(), quantity: z.number().int().min(1), issuedTo: z.string().min(2), purpose: z.string().min(2), authorizedBy: z.string().min(2) }).parse(request.body);
    await applyMovement(request.auth!.schoolId, input.stockItemId, StockMovementType.INTERNAL_ISSUE, -input.quantity, `ISSUE-${Date.now()}`, request.auth!.userId, input.purpose);
    response.status(201).json({ issue: await prisma.storeIssue.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

storesRouter.get('/stock-requests', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ requests: await prisma.stockRequest.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/stock-requests', requireAuth({ roles: storeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ stockItemId: z.string().cuid(), requestedQuantity: z.number().int().min(1), reason: z.string().min(3) }).parse(request.body);
    response.status(201).json({ request: await prisma.stockRequest.create({ data: { schoolId: request.auth!.schoolId, ...input, requestedBy: request.auth!.userId } }) });
  } catch (error) { next(error); }
});

storesRouter.post('/stock-requests/:id/decision', requireAuth({ roles: [UserRole.PROCUREMENT_OFFICER, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ approved: z.boolean(), reviewNotes: z.string().optional() }).parse(request.body);
    const existing = await prisma.stockRequest.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Stock request not found', 'NOT_FOUND');
    response.json({ request: await prisma.stockRequest.update({ where: { id }, data: { status: input.approved ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED, reviewedBy: request.auth!.userId, reviewNotes: input.reviewNotes } }) });
  } catch (error) { next(error); }
});
