import { UserRole } from '@prisma/client';
import { Router, type Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../lib/api-error.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { prisma } from '../lib/prisma.js';
import { createSessionToken, getSessionToken, hashSessionToken, sessionCookieName } from '../lib/session.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const loginSchema = z.object({ schoolCode: z.string().trim().min(2).max(32), email: z.string().trim().email(), password: z.string().min(1) });
const passwordSchema = z.object({ password: z.string().min(12).max(128) });

const publicUser = (user: { id: string; schoolId: string; email: string; firstName: string; lastName: string; mustChangePassword: boolean; roles: { role: UserRole }[] }) => ({
  id: user.id,
  schoolId: user.schoolId,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  roles: user.roles.map(({ role }) => role),
  mustChangePassword: user.mustChangePassword,
});

const sessionMaxAgeMs = env.SESSION_TTL_HOURS * 60 * 60 * 1000;
const setSessionCookie = (token: string, response: Response) => {
  response.cookie(sessionCookieName, token, { httpOnly: true, sameSite: 'lax', secure: env.NODE_ENV === 'production', maxAge: sessionMaxAgeMs, path: '/' });
};

export const authRouter = Router();

authRouter.post('/login', async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    const user = await prisma.user.findFirst({
      where: { email: input.email.toLowerCase(), isActive: true, school: { code: input.schoolCode.toUpperCase() } },
      include: { roles: true },
    });
    if (!user || !await verifyPassword(input.password, user.passwordHash)) {
      throw new ApiError(401, 'Invalid school code, email, or password', 'INVALID_CREDENTIALS');
    }

    const token = createSessionToken();
    await prisma.$transaction([
      prisma.session.create({ data: { userId: user.id, tokenHash: hashSessionToken(token), expiresAt: new Date(Date.now() + sessionMaxAgeMs), userAgent: request.header('user-agent') } }),
      prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
    ]);
    setSessionCookie(token, response);
    response.status(200).json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

authRouter.post('/logout', requireAuth({ allowPasswordChange: true }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const token = getSessionToken(request);
    if (token) await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
    response.clearCookie(sessionCookieName, { path: '/' });
    response.status(204).send();
  } catch (error) { next(error); }
});

authRouter.get('/me', requireAuth({ allowPasswordChange: true }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: request.auth!.userId }, include: { roles: true } });
    response.json({ user: publicUser(user) });
  } catch (error) { next(error); }
});

authRouter.post('/change-password', requireAuth({ allowPasswordChange: true }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const { password } = passwordSchema.parse(request.body);
    await prisma.user.update({ where: { id: request.auth!.userId }, data: { passwordHash: await hashPassword(password), mustChangePassword: false } });
    await prisma.auditLog.create({ data: { schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'PASSWORD_CHANGED', entityType: 'User', entityId: request.auth!.userId } });
    response.status(204).send();
  } catch (error) { next(error); }
});
