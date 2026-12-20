import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

export const schoolRouter = Router();

schoolRouter.get('/', requireAuth(), async (request: AuthenticatedRequest, response, next) => {
  try {
    const school = await prisma.school.findUniqueOrThrow({ where: { id: request.auth!.schoolId } });
    response.json({ school: { id: school.id, name: school.name, code: school.code, timezone: school.timezone, currencyCode: school.currencyCode, motto: school.motto } });
  } catch (error) { next(error); }
});

schoolRouter.patch('/', requireAuth({ roles: [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ name: z.string().min(2).optional(), timezone: z.string().optional(), motto: z.string().optional() }).parse(request.body);
    const school = await prisma.school.update({ where: { id: request.auth!.schoolId }, data: input });
    response.json({ school });
  } catch (error) { next(error); }
});
