import { RecordStatus, UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { gradeForScore } from '../lib/grades.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const academicReaders = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.CLASS_TEACHER];
const academicWriters = [UserRole.ACADEMIC_OFFICER, UserRole.HEAD_TEACHER, UserRole.SCHOOL_ADMIN];

export const academicsRouter = Router();

academicsRouter.get('/curriculum-topics', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ topics: await prisma.curriculumTopic.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { plannedCompletionDate: 'asc' } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/curriculum-topics', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      className: z.string().min(2), subject: z.string().min(2), term: z.string().min(2), topicTitle: z.string().min(2),
      plannedCompletionDate: z.string().date(), teacherName: z.string().min(2),
    }).parse(request.body);
    response.status(201).json({ topic: await prisma.curriculumTopic.create({ data: { schoolId: request.auth!.schoolId, ...input, plannedCompletionDate: new Date(input.plannedCompletionDate) } }) });
  } catch (error) { next(error); }
});

academicsRouter.patch('/curriculum-topics/:id', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ status: z.string().optional(), delayReason: z.string().optional(), teacherRemarks: z.string().optional(), actualCompletionDate: z.string().date().optional() }).parse(request.body);
    const existing = await prisma.curriculumTopic.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Topic not found', 'NOT_FOUND');
    response.json({ topic: await prisma.curriculumTopic.update({ where: { id }, data: { ...input, actualCompletionDate: input.actualCompletionDate ? new Date(input.actualCompletionDate) : undefined } }) });
  } catch (error) { next(error); }
});

academicsRouter.get('/lesson-plans', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ lessonPlans: await prisma.lessonPlan.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/lesson-plans', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ teacherName: z.string().min(2), subject: z.string().min(2), className: z.string().min(2), term: z.string().min(2), weekNumber: z.number().int().min(1), topic: z.string().min(2), learningObjectives: z.string().min(2) }).parse(request.body);
    response.status(201).json({ lessonPlan: await prisma.lessonPlan.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/lesson-plans/:id/review', requireAuth({ roles: academicWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ status: z.enum(['APPROVED', 'REJECTED']), reviewRemarks: z.string().optional() }).parse(request.body);
    const existing = await prisma.lessonPlan.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Lesson plan not found', 'NOT_FOUND');
    response.json({ lessonPlan: await prisma.lessonPlan.update({ where: { id }, data: { status: input.status === 'APPROVED' ? RecordStatus.APPROVED : RecordStatus.REJECTED, reviewRemarks: input.reviewRemarks } }) });
  } catch (error) { next(error); }
});

academicsRouter.get('/exam-templates', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ templates: await prisma.examTemplate.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/exam-templates', requireAuth({ roles: academicWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ title: z.string().min(2), code: z.string().min(2), academicYear: z.string().min(4), term: z.string().min(2), totalMarks: z.number().int().min(1), sections: z.array(z.record(z.unknown())).min(1) }).parse(request.body);
    response.status(201).json({ template: await prisma.examTemplate.create({ data: { schoolId: request.auth!.schoolId, ...input, sections: input.sections as object[] } }) });
  } catch (error) { next(error); }
});

academicsRouter.get('/marksheets', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ marksheets: await prisma.marksheet.findMany({ where: { schoolId: request.auth!.schoolId }, include: { entries: true }, orderBy: { updatedAt: 'desc' } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/marksheets', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({ className: z.string().min(2), subject: z.string().min(2), examName: z.string().min(2), term: z.string().min(2), academicYear: z.string().min(4) }).parse(request.body);
    const marksheet = await prisma.marksheet.upsert({
      where: { schoolId_className_subject_examName_term_academicYear: { schoolId: request.auth!.schoolId, ...input } },
      create: { schoolId: request.auth!.schoolId, ...input },
      update: {},
      include: { entries: true },
    });
    response.status(201).json({ marksheet });
  } catch (error) { next(error); }
});

academicsRouter.put('/marksheets/:id/entries', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ entries: z.array(z.object({ studentId: z.string().cuid(), score: z.number().int().min(0).max(100), remarks: z.string().optional() })).min(1) }).parse(request.body);
    const marksheet = await prisma.marksheet.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!marksheet) throw new ApiError(404, 'Marksheet not found', 'NOT_FOUND');
    if (marksheet.status !== RecordStatus.DRAFT) throw new ApiError(409, 'Only draft marksheets can be edited', 'MARKSHEET_LOCKED');
    await prisma.$transaction(input.entries.map((entry) => prisma.markEntry.upsert({
      where: { marksheetId_studentId: { marksheetId: id, studentId: entry.studentId } },
      create: { marksheetId: id, studentId: entry.studentId, score: entry.score, grade: gradeForScore(entry.score), remarks: entry.remarks },
      update: { score: entry.score, grade: gradeForScore(entry.score), remarks: entry.remarks },
    })));
    response.json({ marksheet: await prisma.marksheet.findUnique({ where: { id }, include: { entries: true } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/marksheets/:id/submit', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const marksheet = await prisma.marksheet.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!marksheet) throw new ApiError(404, 'Marksheet not found', 'NOT_FOUND');
    response.json({ marksheet: await prisma.marksheet.update({ where: { id }, data: { status: RecordStatus.SUBMITTED } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/marksheets/:id/verify', requireAuth({ roles: [UserRole.ACADEMIC_OFFICER, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const marksheet = await prisma.marksheet.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: RecordStatus.SUBMITTED } });
    if (!marksheet) throw new ApiError(404, 'Submitted marksheet not found', 'NOT_FOUND');
    response.json({ marksheet: await prisma.marksheet.update({ where: { id }, data: { status: RecordStatus.REVIEWED } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/marksheets/:id/publish', requireAuth({ roles: [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const marksheet = await prisma.marksheet.findFirst({ where: { id, schoolId: request.auth!.schoolId, status: RecordStatus.REVIEWED } });
    if (!marksheet) throw new ApiError(404, 'Verified marksheet not found', 'NOT_FOUND');
    const published = await prisma.marksheet.update({ where: { id }, data: { status: RecordStatus.PUBLISHED } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'MARKSHEET_PUBLISHED', entityType: 'Marksheet', entityId: id });
    response.json({ marksheet: published });
  } catch (error) { next(error); }
});

academicsRouter.get('/awards', requireAuth({ roles: academicReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ awards: await prisma.academicAward.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

academicsRouter.post('/awards', requireAuth({ roles: academicWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      academicYear: z.string().min(4), category: z.string().min(2), studentId: z.string().cuid(), studentName: z.string().min(2),
      className: z.string().min(2), subject: z.string().optional(), averageScore: z.number().int().min(0).max(100), awardTitle: z.string().min(2), calculationMethodNotes: z.string().min(5),
    }).parse(request.body);
    response.status(201).json({ award: await prisma.academicAward.create({ data: { schoolId: request.auth!.schoolId, ...input } }) });
  } catch (error) { next(error); }
});
