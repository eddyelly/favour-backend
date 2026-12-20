import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { paginated, paginationSchema } from '../lib/pagination.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

export const auditRouter = Router();

auditRouter.get('/', requireAuth({ roles: [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const query = paginationSchema.parse(request.query);
    const where = { schoolId: request.auth!.schoolId };
    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({ where, include: { actor: { select: { firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    ]);
    response.json(paginated(logs, total, query.page, query.pageSize));
  } catch (error) { next(error); }
});
