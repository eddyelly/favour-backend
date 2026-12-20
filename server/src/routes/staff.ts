import { RecordStatus, UserRole, WorkflowStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const staffReaders = [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.CLASS_TEACHER, UserRole.FINANCE_OFFICER];
const staffWriters = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER];

export const staffRouter = Router();

staffRouter.get('/profiles', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ staff: await prisma.staffProfile.findMany({ where: { schoolId: request.auth!.schoolId }, include: { assignments: true }, orderBy: { lastName: 'asc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/profiles', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      employeeNumber: z.string().trim().min(3),
      firstName: z.string().trim().min(1),
      lastName: z.string().trim().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
      department: z.string().optional(),
      qualifications: z.array(z.string()).default([]),
      userId: z.string().cuid().optional(),
    }).parse(request.body);
    const staff = await prisma.staffProfile.create({ data: { schoolId: request.auth!.schoolId, ...input } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STAFF_PROFILE_CREATED', entityType: 'StaffProfile', entityId: staff.id });
    response.status(201).json({ staff });
  } catch (error) { next(error); }
});

staffRouter.patch('/profiles/:id', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ phone: z.string().optional(), department: z.string().optional(), status: z.string().optional(), qualifications: z.array(z.string()).optional() }).parse(request.body);
    const existing = await prisma.staffProfile.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Staff profile not found', 'NOT_FOUND');
    response.json({ staff: await prisma.staffProfile.update({ where: { id }, data: input }) });
  } catch (error) { next(error); }
});

staffRouter.get('/tasks', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ tasks: await prisma.staffTask.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { deadline: 'asc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/tasks', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ title: z.string().min(3), description: z.string().min(3), assignedToName: z.string().min(2), assignedBy: z.string().min(2), priority: z.enum(['High', 'Medium', 'Low']), deadline: z.string().date() }).parse(request.body);
    const task = await prisma.staffTask.create({ data: { schoolId: request.auth!.schoolId, ...input, deadline: new Date(input.deadline), status: RecordStatus.SUBMITTED } });
    response.status(201).json({ task });
  } catch (error) { next(error); }
});

staffRouter.post('/tasks/:id/status', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ status: z.nativeEnum(RecordStatus), evidenceNotes: z.string().optional(), supervisorComments: z.string().optional() }).parse(request.body);
    const existing = await prisma.staffTask.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    response.json({ task: await prisma.staffTask.update({ where: { id }, data: input }) });
  } catch (error) { next(error); }
});

staffRouter.get('/duty-reports', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ reports: await prisma.dutyReport.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { date: 'desc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/duty-reports', requireAuth({ roles: [...staffReaders] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ date: z.string().date(), teacherName: z.string().min(2), summary: z.string().min(3), payload: z.record(z.unknown()).default({}), submit: z.boolean().optional() }).parse(request.body);
    const report = await prisma.dutyReport.create({
      data: { schoolId: request.auth!.schoolId, date: new Date(input.date), teacherName: input.teacherName, summary: input.summary, payload: input.payload as object, status: input.submit ? RecordStatus.SUBMITTED : RecordStatus.DRAFT },
    });
    response.status(201).json({ report });
  } catch (error) { next(error); }
});

staffRouter.post('/duty-reports/:id/review', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ reviewComments: z.string().min(2) }).parse(request.body);
    const existing = await prisma.dutyReport.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Duty report not found', 'NOT_FOUND');
    response.json({ report: await prisma.dutyReport.update({ where: { id }, data: { status: RecordStatus.REVIEWED, reviewedBy: request.auth!.userId, reviewComments: input.reviewComments } }) });
  } catch (error) { next(error); }
});

staffRouter.get('/referrals', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ referrals: await prisma.studentReferral.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/referrals', requireAuth({ roles: [UserRole.TEACHER, UserRole.CLASS_TEACHER, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ teacherName: z.string().min(2), studentName: z.string().min(2), parentName: z.string().min(2), parentPhone: z.string().min(7), appliedClass: z.string().min(2) }).parse(request.body);
    response.status(201).json({ referral: await prisma.studentReferral.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/referrals/:id/decision', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ approved: z.boolean(), pointsAwarded: z.number().int().min(0).optional() }).parse(request.body);
    const existing = await prisma.studentReferral.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Referral not found', 'NOT_FOUND');
    response.json({ referral: await prisma.studentReferral.update({ where: { id }, data: { status: input.approved ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED, pointsAwarded: input.approved ? (input.pointsAwarded ?? 10) : 0 } }) });
  } catch (error) { next(error); }
});

staffRouter.get('/points', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ adjustments: await prisma.pointsAdjustment.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/points', requireAuth({ roles: staffWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ staffName: z.string().min(2), points: z.number().int(), reason: z.string().min(5), category: z.string().min(2), adjustedBy: z.string().min(2) }).parse(request.body);
    const adjustment = await prisma.pointsAdjustment.create({ data: { schoolId: request.auth!.schoolId, ...input } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'POINTS_ADJUSTED', entityType: 'PointsAdjustment', entityId: adjustment.id, metadata: input });
    response.status(201).json({ adjustment });
  } catch (error) { next(error); }
});

staffRouter.get('/materials', requireAuth({ roles: staffReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ materials: await prisma.learningMaterial.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

staffRouter.post('/materials', requireAuth({ roles: [UserRole.TEACHER, UserRole.CLASS_TEACHER, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ title: z.string().min(2), subject: z.string().min(2), className: z.string().min(2), fileName: z.string().min(1), teacherName: z.string().min(2) }).parse(request.body);
    response.status(201).json({ material: await prisma.learningMaterial.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});
