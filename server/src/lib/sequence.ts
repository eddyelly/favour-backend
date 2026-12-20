import type { Prisma } from '@prisma/client';
import { prisma } from './prisma.js';

export const nextSequence = async (
  schoolId: string,
  key: string,
  client: Prisma.TransactionClient | typeof prisma = prisma,
) => {
  const counter = await client.sequenceCounter.upsert({
    where: { schoolId_key: { schoolId, key } },
    create: { schoolId, key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return counter.value;
};

export const padSequence = (value: number, width = 4) => String(value).padStart(width, '0');
