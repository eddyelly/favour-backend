import { PaymentStatus, UserRole, WorkflowStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { nextSequence, padSequence } from '../lib/sequence.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const financeReaders = [UserRole.SCHOOL_ADMIN, UserRole.FINANCE_OFFICER];
const financeWriters = [UserRole.FINANCE_OFFICER];

const postJournal = async (schoolId: string, reference: string, description: string, sourceModule: string, debitCode: string, creditCode: string, amountTzs: number) => {
  const [debit, credit] = await Promise.all([
    prisma.ledgerAccount.findUnique({ where: { schoolId_code: { schoolId, code: debitCode } } }),
    prisma.ledgerAccount.findUnique({ where: { schoolId_code: { schoolId, code: creditCode } } }),
  ]);
  if (!debit || !credit) return;
  await prisma.journalEntry.create({
    data: {
      schoolId, date: new Date(), reference, description, sourceModule,
      lines: { create: [{ accountId: debit.id, debitTzs: amountTzs }, { accountId: credit.id, creditTzs: amountTzs }] },
    },
  });
};

export const financeRouter = Router();

financeRouter.get('/fee-structures', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ feeStructures: await prisma.feeStructure.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/fee-structures', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      academicYear: z.string().min(4), section: z.string().min(2), category: z.string().min(2), classes: z.string().min(2),
      tuitionTzs: z.number().int().min(0), foodTzs: z.number().int().min(0), booksTzs: z.number().int().min(0), uniformTzs: z.number().int().min(0), diaryTzs: z.number().int().min(0), extraTzs: z.number().int().min(0).optional(),
      installments: z.record(z.number().int().min(0)),
    }).parse(request.body);
    const totalTzs = input.tuitionTzs + input.foodTzs + input.booksTzs + input.uniformTzs + input.diaryTzs + (input.extraTzs ?? 0);
    response.status(201).json({ feeStructure: await prisma.feeStructure.create({ data: { schoolId: request.auth!.schoolId, ...input, extraTzs: input.extraTzs ?? 0, totalTzs } }) });
  } catch (error) { next(error); }
});

financeRouter.get('/invoices', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ invoices: await prisma.invoice.findMany({ where: { schoolId: request.auth!.schoolId }, include: { student: true }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/invoices', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ studentId: z.string().cuid(), academicYear: z.string().min(4), term: z.string().min(2), amountTzs: z.number().int().min(1) }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id: input.studentId, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const invoice = await prisma.$transaction(async (tx) => {
      const sequence = await nextSequence(request.auth!.schoolId, `invoice-${input.academicYear}`, tx);
      return tx.invoice.create({ data: { schoolId: request.auth!.schoolId, invoiceNumber: `INV-${input.academicYear}-${padSequence(sequence)}`, ...input } });
    });
    response.status(201).json({ invoice });
  } catch (error) { next(error); }
});

financeRouter.get('/payments', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ payments: await prisma.payment.findMany({ where: { schoolId: request.auth!.schoolId }, include: { student: true }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/payments', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      studentId: z.string().cuid(), amountTzs: z.number().int().min(1), paymentMethod: z.enum(['Cash', 'Bank Transfer', 'M-Pesa', 'Cheque']),
      referenceNumber: z.string().min(2), notes: z.string().optional(), invoiceId: z.string().cuid().optional(),
    }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id: input.studentId, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const payment = await prisma.$transaction(async (tx) => {
      const sequence = await nextSequence(request.auth!.schoolId, `receipt-${new Date().getFullYear()}`, tx);
      const created = await tx.payment.create({
        data: {
          schoolId: request.auth!.schoolId,
          studentId: input.studentId,
          receiptNumber: `REC-${new Date().getFullYear()}-${padSequence(sequence)}`,
          amountTzs: input.amountTzs,
          paymentDate: new Date(),
          paymentMethod: input.paymentMethod,
          referenceNumber: input.referenceNumber,
          recordedBy: request.auth!.userId,
          notes: input.notes,
          status: PaymentStatus.VERIFIED,
        },
      });
      if (input.invoiceId) {
        const invoice = await tx.invoice.findFirst({ where: { id: input.invoiceId, schoolId: request.auth!.schoolId, studentId: input.studentId } });
        if (!invoice) throw new ApiError(404, 'Invoice not found', 'NOT_FOUND');
        const paidTzs = invoice.paidTzs + input.amountTzs;
        await tx.invoice.update({ where: { id: invoice.id }, data: { paidTzs, status: paidTzs >= invoice.amountTzs - invoice.discountTzs ? 'Paid' : 'Open' } });
      }
      await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'PAYMENT_RECORDED', entityType: 'Payment', entityId: created.id, metadata: { receiptNumber: created.receiptNumber, amountTzs: created.amountTzs } }, tx);
      return created;
    });
    await postJournal(request.auth!.schoolId, payment.receiptNumber, `Fee payment ${payment.receiptNumber}`, 'Fees', input.paymentMethod === 'Cash' ? '1000' : '1010', '4010', input.amountTzs);
    response.status(201).json({ payment });
  } catch (error) { next(error); }
});

financeRouter.get('/concessions', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ concessions: await prisma.feeConcession.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/concessions', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ studentId: z.string().cuid(), amountTzs: z.number().int().min(1), reason: z.string().min(5) }).parse(request.body);
    response.status(201).json({ concession: await prisma.feeConcession.create({ data: { schoolId: request.auth!.schoolId, ...input, requestedBy: request.auth!.userId } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/concessions/:id/decision', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ approved: z.boolean() }).parse(request.body);
    const existing = await prisma.feeConcession.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: WorkflowStatus.PENDING } });
    if (!existing) throw new ApiError(404, 'Pending concession not found', 'NOT_FOUND');
    if (existing.requestedBy === request.auth!.userId) throw new ApiError(403, 'A requester cannot approve their own concession', 'SELF_APPROVAL_FORBIDDEN');
    const concession = await prisma.feeConcession.update({ where: { id }, data: { status: input.approved ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED, decidedBy: request.auth!.userId } });
    if (input.approved) await postJournal(request.auth!.schoolId, `DSC-${id.slice(-6)}`, existing.reason, 'Fees', '5090', '1200', existing.amountTzs);
    response.json({ concession });
  } catch (error) { next(error); }
});

financeRouter.get('/expenses', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ expenses: await prisma.expense.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { date: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/expenses', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ date: z.string().date(), category: z.string().min(2), description: z.string().min(2), amountTzs: z.number().int().min(1), paidTo: z.string().min(2), paymentMethod: z.string().min(2) }).parse(request.body);
    response.status(201).json({ expense: await prisma.expense.create({ data: { schoolId: request.auth!.schoolId, ...input, date: new Date(input.date) } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/expenses/:id/decision', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ approved: z.boolean() }).parse(request.body);
    const existing = await prisma.expense.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: WorkflowStatus.PENDING } });
    if (!existing) throw new ApiError(404, 'Pending expense not found', 'NOT_FOUND');
    const expense = await prisma.expense.update({ where: { id }, data: { status: input.approved ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED, approvedBy: request.auth!.userId } });
    if (input.approved) await postJournal(request.auth!.schoolId, `EXP-${id.slice(-6)}`, existing.description, 'Expense', '6000', existing.paymentMethod === 'Cash' ? '1000' : '1010', existing.amountTzs);
    response.json({ expense });
  } catch (error) { next(error); }
});

financeRouter.get('/accounts', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ accounts: await prisma.ledgerAccount.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { code: 'asc' } }) });
  } catch (error) { next(error); }
});

financeRouter.post('/accounts', requireAuth({ roles: financeWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ code: z.string().min(3), name: z.string().min(2), type: z.enum(['Asset', 'Liability', 'Equity', 'Income', 'Expense']) }).parse(request.body);
    response.status(201).json({ account: await prisma.ledgerAccount.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

financeRouter.get('/journals', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ journals: await prisma.journalEntry.findMany({ where: { schoolId: request.auth!.schoolId }, include: { lines: { include: { account: true } } }, orderBy: { date: 'desc' } }) });
  } catch (error) { next(error); }
});

financeRouter.get('/reports/trial-balance', requireAuth({ roles: financeReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const accounts = await prisma.ledgerAccount.findMany({ where: { schoolId: request.auth!.schoolId }, include: { lines: true }, orderBy: { code: 'asc' } });
    const rows = accounts.map((account) => {
      const debitTzs = account.lines.reduce((sum, line) => sum + line.debitTzs, 0);
      const creditTzs = account.lines.reduce((sum, line) => sum + line.creditTzs, 0);
      return { code: account.code, name: account.name, debitTzs, creditTzs };
    });
    const debitTotal = rows.reduce((sum, row) => sum + row.debitTzs, 0);
    const creditTotal = rows.reduce((sum, row) => sum + row.creditTzs, 0);
    response.json({ rows, debitTotal, creditTotal, balanced: debitTotal === creditTotal });
  } catch (error) { next(error); }
});
