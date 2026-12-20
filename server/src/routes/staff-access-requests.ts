import { StaffAccessRequestStatus, UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { generateTemporaryPassword, hashPassword } from '../lib/password.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const internalRoles = z.array(z.nativeEnum(UserRole)).min(1).max(9).refine((roles) => !roles.includes(UserRole.PARENT), 'Parent access uses a separate workflow');
const createSchema = z.object({ firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().min(1).max(100), email: z.string().trim().email(), phone: z.string().trim().min(5).max(30).optional(), roles: internalRoles, reason: z.string().trim().min(5).max(500) });
const decisionSchema = z.object({ approved: z.boolean(), notes: z.string().trim().max(500).optional() });
const requestId = (value: unknown) => z.string().cuid().parse(value);

export const staffAccessRequestsRouter = Router();

staffAccessRequestsRouter.get('/', requireAuth({ roles: [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try { response.json({ requests: await prisma.staffAccessRequest.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) }); } catch (error) { next(error); }
});

staffAccessRequestsRouter.post('/', requireAuth({ roles: [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = createSchema.parse(request.body);
    const created = await prisma.$transaction(async (transaction) => {
      const email = input.email.toLowerCase();
      const [existingUser, openRequest] = await Promise.all([
        transaction.user.findFirst({ where: { schoolId: request.auth!.schoolId, email } }),
        transaction.staffAccessRequest.findFirst({ where: { schoolId: request.auth!.schoolId, email, status: { in: [StaffAccessRequestStatus.PENDING, StaffAccessRequestStatus.APPROVED] } } }),
      ]);
      if (existingUser) throw new ApiError(409, 'An account already exists for this email address', 'STAFF_ACCOUNT_EXISTS');
      if (openRequest) throw new ApiError(409, 'An open staff-access request already exists for this email address', 'STAFF_ACCESS_REQUEST_EXISTS');
      const record = await transaction.staffAccessRequest.create({ data: { schoolId: request.auth!.schoolId, requestedByUserId: request.auth!.userId, firstName: input.firstName, lastName: input.lastName, email, phone: input.phone, requestedRoles: input.roles, reason: input.reason } });
      await transaction.auditLog.create({ data: { schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STAFF_ACCESS_REQUESTED', entityType: 'StaffAccessRequest', entityId: record.id } });
      return record;
    });
    response.status(201).json({ request: created });
  } catch (error) { next(error); }
});

staffAccessRequestsRouter.post('/:requestId/decision', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = requestId(request.params.requestId); const input = decisionSchema.parse(request.body);
    const record = await prisma.staffAccessRequest.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: StaffAccessRequestStatus.PENDING } });
    if (!record) throw new ApiError(404, 'Pending staff-access request not found', 'STAFF_ACCESS_REQUEST_NOT_FOUND');
    if (record.requestedByUserId === request.auth!.userId) throw new ApiError(403, 'A requester cannot approve their own staff-access request', 'SELF_APPROVAL_FORBIDDEN');
    const status = input.approved ? StaffAccessRequestStatus.APPROVED : StaffAccessRequestStatus.REJECTED;
    const updated = await prisma.$transaction(async (transaction) => {
      const changed = await transaction.staffAccessRequest.update({ where: { id: record.id }, data: { status, approvedByUserId: request.auth!.userId, approvedAt: new Date(), decisionNotes: input.notes } });
      await transaction.auditLog.create({ data: { schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: input.approved ? 'STAFF_ACCESS_APPROVED' : 'STAFF_ACCESS_REJECTED', entityType: 'StaffAccessRequest', entityId: record.id } });
      return changed;
    });
    response.json({ request: updated });
  } catch (error) { next(error); }
});

staffAccessRequestsRouter.post('/:requestId/execute', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = requestId(request.params.requestId);
    const record = await prisma.staffAccessRequest.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: StaffAccessRequestStatus.APPROVED } });
    if (!record) throw new ApiError(404, 'Approved staff-access request not found', 'STAFF_ACCESS_REQUEST_NOT_FOUND');
    const requestedRoles = internalRoles.parse(record.requestedRoles);
    const temporaryPassword = generateTemporaryPassword();
    const user = await prisma.$transaction(async (transaction) => {
      const existingUser = await transaction.user.findFirst({ where: { schoolId: request.auth!.schoolId, email: record.email } });
      if (existingUser) throw new ApiError(409, 'An account already exists for this email address', 'STAFF_ACCOUNT_EXISTS');
      const created = await transaction.user.create({ data: { schoolId: request.auth!.schoolId, email: record.email, firstName: record.firstName, lastName: record.lastName, phone: record.phone, passwordHash: await hashPassword(temporaryPassword), mustChangePassword: true, roles: { create: requestedRoles.map((role) => ({ role })) } } });
      await transaction.staffAccessRequest.update({ where: { id: record.id }, data: { status: StaffAccessRequestStatus.EXECUTED, executedByUserId: request.auth!.userId, executedAt: new Date(), provisionedUserId: created.id } });
      await transaction.auditLog.create({ data: { schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STAFF_ACCESS_EXECUTED', entityType: 'StaffAccessRequest', entityId: record.id } });
      return created;
    });
    response.json({ user: { id: user.id, email: user.email }, temporaryPassword });
  } catch (error) { next(error); }
});
