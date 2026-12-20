import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { generateTemporaryPassword, hashPassword } from '../lib/password.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const publicUser = (user: { id: string; email: string; firstName: string; lastName: string; phone: string | null; isActive: boolean; lastLoginAt: Date | null; mustChangePassword: boolean; roles: { role: UserRole }[] }) => ({
  id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, isActive: user.isActive, lastLoginAt: user.lastLoginAt, mustChangePassword: user.mustChangePassword, roles: user.roles.map(({ role }) => role),
});

export const usersRouter = Router();

usersRouter.get('/', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { schoolId: request.auth!.schoolId },
      include: { roles: true },
      orderBy: [{ isActive: 'desc' }, { lastName: 'asc' }, { firstName: 'asc' }],
    });
    response.json({ users: users.map(publicUser) });
  } catch (error) { next(error); }
});

usersRouter.get('/:userId', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const user = await prisma.user.findFirst({ where: { id: userId, schoolId: request.auth!.schoolId }, include: { roles: true } });
    if (!user) throw new ApiError(404, 'User not found', 'NOT_FOUND');
    response.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

usersRouter.patch('/:userId', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const input = z.object({ firstName: z.string().min(1).optional(), lastName: z.string().min(1).optional(), phone: z.string().optional() }).parse(request.body);
    const existing = await prisma.user.findFirst({ where: { id: userId, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'User not found', 'NOT_FOUND');
    const user = await prisma.user.update({ where: { id: userId }, data: input, include: { roles: true } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'USER_UPDATED', entityType: 'User', entityId: userId });
    response.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

usersRouter.post('/:userId/reset-password', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const temporaryPassword = generateTemporaryPassword();
    const target = await prisma.user.findFirstOrThrow({ where: { id: userId, schoolId: request.auth!.schoolId } });
    await prisma.$transaction([
      prisma.user.update({ where: { id: target.id }, data: { passwordHash: await hashPassword(temporaryPassword), mustChangePassword: true } }),
      prisma.session.deleteMany({ where: { userId: target.id } }),
      prisma.auditLog.create({ data: { schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'PASSWORD_RESET', entityType: 'User', entityId: target.id } }),
    ]);
    response.json({ temporaryPassword });
  } catch (error) { next(error); }
});

usersRouter.post('/:userId/disable', requireAuth({ roles: [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const target = await prisma.user.findFirst({ where: { id: userId, schoolId: request.auth!.schoolId } });
    if (!target) throw new ApiError(404, 'User not found', 'NOT_FOUND');
    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { isActive: false } }),
      prisma.session.deleteMany({ where: { userId } }),
    ]);
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'USER_DISABLED', entityType: 'User', entityId: userId });
    response.status(204).send();
  } catch (error) { next(error); }
});

usersRouter.post('/:userId/restore', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const target = await prisma.user.findFirst({ where: { id: userId, schoolId: request.auth!.schoolId } });
    if (!target) throw new ApiError(404, 'User not found', 'NOT_FOUND');
    await prisma.user.update({ where: { id: userId }, data: { isActive: true } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'USER_RESTORED', entityType: 'User', entityId: userId });
    response.status(204).send();
  } catch (error) { next(error); }
});

usersRouter.get('/:userId/sessions', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    const sessions = await prisma.session.findMany({ where: { userId, user: { schoolId: request.auth!.schoolId } }, select: { id: true, expiresAt: true, userAgent: true, createdAt: true } });
    response.json({ sessions });
  } catch (error) { next(error); }
});

usersRouter.delete('/:userId/sessions', requireAuth({ roles: [UserRole.SYSTEM_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const userId = z.string().cuid().parse(request.params.userId);
    await prisma.session.deleteMany({ where: { userId, user: { schoolId: request.auth!.schoolId } } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'SESSIONS_REVOKED', entityType: 'User', entityId: userId });
    response.status(204).send();
  } catch (error) { next(error); }
});
