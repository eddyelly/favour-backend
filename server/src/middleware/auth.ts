import type { NextFunction, Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { ApiError } from '../lib/api-error.js';
import { prisma } from '../lib/prisma.js';
import { getSessionToken, hashSessionToken } from '../lib/session.js';

export type AuthenticatedRequest = Request & {
  auth?: { userId: string; schoolId: string; roles: UserRole[]; mustChangePassword: boolean };
};

type Options = { roles?: UserRole[]; allowPasswordChange?: boolean };

export const requireAuth = (options: Options = {}) => async (
  request: AuthenticatedRequest,
  _response: Response,
  next: NextFunction,
) => {
  try {
    const token = getSessionToken(request);
    if (!token) throw new ApiError(401, 'Authentication is required', 'UNAUTHENTICATED');

    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: { include: { roles: true } } },
    });

    if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
      throw new ApiError(401, 'Session is invalid or expired', 'UNAUTHENTICATED');
    }

    const roles = session.user.roles.map(({ role }) => role);
    if (session.user.mustChangePassword && !options.allowPasswordChange) {
      throw new ApiError(403, 'Password change is required before accessing school records', 'PASSWORD_CHANGE_REQUIRED');
    }
    if (options.roles && !options.roles.some((role) => roles.includes(role))) {
      throw new ApiError(403, 'You do not have permission for this action', 'FORBIDDEN');
    }

    request.auth = { userId: session.userId, schoolId: session.user.schoolId, roles, mustChangePassword: session.user.mustChangePassword };
    next();
  } catch (error) {
    next(error);
  }
};
