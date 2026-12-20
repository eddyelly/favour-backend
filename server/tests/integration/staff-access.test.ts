import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  session: { findUnique: vi.fn() },
  user: { findFirst: vi.fn(), create: vi.fn() },
  staffAccessRequest: { findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock('../../src/lib/prisma.js', () => ({ prisma: prismaMock }));

import { createApp } from '../../src/app.js';

const schoolId = 'ck000000000000000000000001';
const systemId = 'ck000000000000000000000002';
const principalId = 'ck000000000000000000000003';
const requestId = 'ck000000000000000000000004';

const sessionFor = (id: string, role: 'SYSTEM_ADMIN' | 'SCHOOL_ADMIN') => ({
  userId: id,
  expiresAt: new Date(Date.now() + 60_000),
  user: { id, schoolId, isActive: true, mustChangePassword: false, roles: [{ role }] },
});

describe('staff-access workflow', () => {
  const app = createApp();
  const records = new Map<string, Record<string, unknown>>();

  beforeEach(() => {
    records.clear();
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(async (work: (transaction: typeof prismaMock) => unknown) => work(prismaMock));
    prismaMock.user.findFirst.mockResolvedValue(null);
    prismaMock.auditLog.create.mockResolvedValue({});
    prismaMock.staffAccessRequest.findFirst.mockImplementation(async ({ where }: { where: Record<string, unknown> }) => {
      if (where.id) return records.get(where.id as string) ?? null;
      return [...records.values()].find((record) => record.email === where.email && ['PENDING', 'APPROVED'].includes(record.status as string)) ?? null;
    });
    prismaMock.staffAccessRequest.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => {
      const record = { id: requestId, status: 'PENDING', ...data };
      records.set(requestId, record);
      return record;
    });
    prismaMock.staffAccessRequest.update.mockImplementation(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const record = { ...records.get(where.id), ...data };
      records.set(where.id, record);
      return record;
    });
    prismaMock.user.create.mockResolvedValue({ id: 'ck000000000000000000000005', email: 'teacher@example.test' });
  });

  it('requires independent Principal approval before the System Administrator provisions access', async () => {
    prismaMock.session.findUnique.mockResolvedValueOnce(sessionFor(systemId, 'SYSTEM_ADMIN'));
    const created = await request(app)
      .post('/api/v1/staff-access-requests')
      .set('Authorization', 'Bearer system-session')
      .send({ firstName: 'Asha', lastName: 'Moshi', email: 'teacher@example.test', roles: ['TEACHER'], reason: 'Class teacher appointment' });
    expect(created.status).toBe(201);
    expect(created.body.request.status).toBe('PENDING');

    prismaMock.session.findUnique.mockResolvedValueOnce(sessionFor(principalId, 'SCHOOL_ADMIN'));
    const approved = await request(app)
      .post(`/api/v1/staff-access-requests/${requestId}/decision`)
      .set('Authorization', 'Bearer principal-session')
      .send({ approved: true });
    expect(approved.status).toBe(200);
    expect(approved.body.request.status).toBe('APPROVED');

    prismaMock.session.findUnique.mockResolvedValueOnce(sessionFor(systemId, 'SYSTEM_ADMIN'));
    const provisioned = await request(app)
      .post(`/api/v1/staff-access-requests/${requestId}/execute`)
      .set('Authorization', 'Bearer system-session');
    expect(provisioned.status).toBe(200);
    expect(provisioned.body.user.email).toBe('teacher@example.test');
    expect(provisioned.body.temporaryPassword).toEqual(expect.any(String));
    expect(records.get(requestId)?.status).toBe('EXECUTED');
  });

  it('blocks self-approval and a System Administrator decision', async () => {
    records.set(requestId, { id: requestId, schoolId, requestedByUserId: principalId, status: 'PENDING' });
    prismaMock.session.findUnique.mockResolvedValueOnce(sessionFor(principalId, 'SCHOOL_ADMIN'));
    const selfApproval = await request(app)
      .post(`/api/v1/staff-access-requests/${requestId}/decision`)
      .set('Authorization', 'Bearer principal-session')
      .send({ approved: true });
    expect(selfApproval.status).toBe(403);
    expect(selfApproval.body.error.code).toBe('SELF_APPROVAL_FORBIDDEN');

    prismaMock.session.findUnique.mockResolvedValueOnce(sessionFor(systemId, 'SYSTEM_ADMIN'));
    const systemDecision = await request(app)
      .post(`/api/v1/staff-access-requests/${requestId}/decision`)
      .set('Authorization', 'Bearer system-session')
      .send({ approved: true });
    expect(systemDecision.status).toBe(403);
    expect(systemDecision.body.error.code).toBe('FORBIDDEN');
  });
});
