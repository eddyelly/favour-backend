import type { Prisma } from '@prisma/client';
import { prisma } from './prisma.js';

type AuditInput = {
  schoolId: string;
  actorUserId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string;
};

export const writeAudit = async (input: AuditInput, client: Prisma.TransactionClient | typeof prisma = prisma) => {
  await client.auditLog.create({
    data: {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata,
      ipAddress: input.ipAddress,
    },
  });
};
