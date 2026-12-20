import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const yearSchema = z.object({
  name: z.string().trim().min(4).max(20),
  startsOn: z.string().date(),
  endsOn: z.string().date(),
  isCurrent: z.boolean().optional(),
});
const termSchema = z.object({
  academicYearId: z.string().cuid(),
  name: z.string().trim().min(2).max(40),
  startsOn: z.string().date(),
  endsOn: z.string().date(),
});
const sectionSchema = z.object({
  name: z.string().trim().min(2).max(40),
  sortOrder: z.number().int().min(1).max(20),
});
const classSchema = z.object({
  sectionId: z.string().cuid(),
  academicYearId: z.string().cuid(),
  name: z.string().trim().min(2).max(80),
  gradeLevel: z.string().trim().min(1).max(40),
  classTeacherUserId: z.string().cuid().optional(),
});
const subjectSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(20),
  sectionId: z.string().cuid().optional(),
});
const assignmentSchema = z.object({
  staffProfileId: z.string().cuid(),
  classRoomId: z.string().cuid(),
  subjectId: z.string().cuid().optional(),
  isClassTeacher: z.boolean().optional(),
});

const structureReaders = [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.CLASS_TEACHER, UserRole.FINANCE_OFFICER];
const structureWriters = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.ACADEMIC_OFFICER];

export const structureRouter = Router();

structureRouter.get('/academic-years', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const years = await prisma.academicYear.findMany({
      where: { schoolId: request.auth!.schoolId },
      include: { terms: { orderBy: { startsOn: 'asc' } } },
      orderBy: { startsOn: 'desc' },
    });
    response.json({ academicYears: years });
  } catch (error) { next(error); }
});

structureRouter.post('/academic-years', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = yearSchema.parse(request.body);
    const year = await prisma.$transaction(async (tx) => {
      if (input.isCurrent) {
        await tx.academicYear.updateMany({ where: { schoolId: request.auth!.schoolId }, data: { isCurrent: false } });
      }
      const created = await tx.academicYear.create({
        data: { schoolId: request.auth!.schoolId, name: input.name, startsOn: new Date(input.startsOn), endsOn: new Date(input.endsOn), isCurrent: input.isCurrent ?? false },
      });
      await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'ACADEMIC_YEAR_CREATED', entityType: 'AcademicYear', entityId: created.id }, tx);
      return created;
    });
    response.status(201).json({ academicYear: year });
  } catch (error) { next(error); }
});

structureRouter.patch('/academic-years/:id', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = yearSchema.partial().extend({ isClosed: z.boolean().optional() }).parse(request.body);
    const existing = await prisma.academicYear.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Academic year not found', 'NOT_FOUND');
    const year = await prisma.$transaction(async (tx) => {
      if (input.isCurrent) await tx.academicYear.updateMany({ where: { schoolId: request.auth!.schoolId }, data: { isCurrent: false } });
      const updated = await tx.academicYear.update({
        where: { id },
        data: {
          name: input.name,
          startsOn: input.startsOn ? new Date(input.startsOn) : undefined,
          endsOn: input.endsOn ? new Date(input.endsOn) : undefined,
          isCurrent: input.isCurrent,
          isClosed: input.isClosed,
        },
      });
      await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'ACADEMIC_YEAR_UPDATED', entityType: 'AcademicYear', entityId: id }, tx);
      return updated;
    });
    response.json({ academicYear: year });
  } catch (error) { next(error); }
});

structureRouter.get('/terms', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const academicYearId = z.string().cuid().optional().parse(request.query.academicYearId);
    const terms = await prisma.term.findMany({
      where: { academicYear: { schoolId: request.auth!.schoolId }, ...(academicYearId ? { academicYearId } : {}) },
      orderBy: { startsOn: 'asc' },
    });
    response.json({ terms });
  } catch (error) { next(error); }
});

structureRouter.post('/terms', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = termSchema.parse(request.body);
    const year = await prisma.academicYear.findFirst({ where: { id: input.academicYearId, schoolId: request.auth!.schoolId } });
    if (!year) throw new ApiError(404, 'Academic year not found', 'NOT_FOUND');
    if (year.isClosed) throw new ApiError(409, 'Closed academic years cannot accept new terms', 'PERIOD_CLOSED');
    const term = await prisma.term.create({ data: { ...input, startsOn: new Date(input.startsOn), endsOn: new Date(input.endsOn) } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'TERM_CREATED', entityType: 'Term', entityId: term.id });
    response.status(201).json({ term });
  } catch (error) { next(error); }
});

structureRouter.patch('/terms/:id', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = termSchema.omit({ academicYearId: true }).partial().extend({ isClosed: z.boolean().optional() }).parse(request.body);
    const existing = await prisma.term.findFirst({ where: { id, academicYear: { schoolId: request.auth!.schoolId } } });
    if (!existing) throw new ApiError(404, 'Term not found', 'NOT_FOUND');
    const term = await prisma.term.update({
      where: { id },
      data: {
        name: input.name,
        startsOn: input.startsOn ? new Date(input.startsOn) : undefined,
        endsOn: input.endsOn ? new Date(input.endsOn) : undefined,
        isClosed: input.isClosed,
      },
    });
    response.json({ term });
  } catch (error) { next(error); }
});

structureRouter.get('/sections', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ sections: await prisma.schoolSection.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { sortOrder: 'asc' } }) });
  } catch (error) { next(error); }
});

structureRouter.post('/sections', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = sectionSchema.parse(request.body);
    const section = await prisma.schoolSection.create({ data: { schoolId: request.auth!.schoolId, ...input } });
    response.status(201).json({ section });
  } catch (error) { next(error); }
});

structureRouter.patch('/sections/:id', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = sectionSchema.partial().parse(request.body);
    const existing = await prisma.schoolSection.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Section not found', 'NOT_FOUND');
    response.json({ section: await prisma.schoolSection.update({ where: { id }, data: input }) });
  } catch (error) { next(error); }
});

structureRouter.get('/classes', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const academicYearId = z.string().cuid().optional().parse(request.query.academicYearId);
    const classes = await prisma.classRoom.findMany({
      where: { schoolId: request.auth!.schoolId, ...(academicYearId ? { academicYearId } : {}) },
      include: { section: true, academicYear: true },
      orderBy: { name: 'asc' },
    });
    response.json({ classes });
  } catch (error) { next(error); }
});

structureRouter.post('/classes', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = classSchema.parse(request.body);
    const [section, year] = await Promise.all([
      prisma.schoolSection.findFirst({ where: { id: input.sectionId, schoolId: request.auth!.schoolId } }),
      prisma.academicYear.findFirst({ where: { id: input.academicYearId, schoolId: request.auth!.schoolId } }),
    ]);
    if (!section || !year) throw new ApiError(404, 'Section or academic year not found', 'NOT_FOUND');
    const classroom = await prisma.classRoom.create({ data: { schoolId: request.auth!.schoolId, ...input } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'CLASS_CREATED', entityType: 'ClassRoom', entityId: classroom.id });
    response.status(201).json({ classRoom: classroom });
  } catch (error) { next(error); }
});

structureRouter.patch('/classes/:id', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = classSchema.partial().parse(request.body);
    const existing = await prisma.classRoom.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Class not found', 'NOT_FOUND');
    response.json({ classRoom: await prisma.classRoom.update({ where: { id }, data: input }) });
  } catch (error) { next(error); }
});

structureRouter.get('/subjects', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ subjects: await prisma.subject.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { name: 'asc' } }) });
  } catch (error) { next(error); }
});

structureRouter.post('/subjects', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = subjectSchema.parse(request.body);
    const subject = await prisma.subject.create({ data: { schoolId: request.auth!.schoolId, name: input.name, code: input.code.toUpperCase(), sectionId: input.sectionId } });
    response.status(201).json({ subject });
  } catch (error) { next(error); }
});

structureRouter.patch('/subjects/:id', requireAuth({ roles: structureWriters }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = subjectSchema.partial().parse(request.body);
    const existing = await prisma.subject.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Subject not found', 'NOT_FOUND');
    response.json({ subject: await prisma.subject.update({ where: { id }, data: { ...input, code: input.code?.toUpperCase() } }) });
  } catch (error) { next(error); }
});

structureRouter.get('/teacher-assignments', requireAuth({ roles: structureReaders }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const assignments = await prisma.teacherAssignment.findMany({
      where: { schoolId: request.auth!.schoolId },
      include: { staffProfile: true, classRoom: true, subject: true },
    });
    response.json({ assignments });
  } catch (error) { next(error); }
});

structureRouter.post('/teacher-assignments', requireAuth({ roles: [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = assignmentSchema.parse(request.body);
    const assignment = await prisma.teacherAssignment.create({ data: { schoolId: request.auth!.schoolId, ...input, isClassTeacher: input.isClassTeacher ?? false } });
    response.status(201).json({ assignment });
  } catch (error) { next(error); }
});

structureRouter.delete('/teacher-assignments/:id', requireAuth({ roles: [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const existing = await prisma.teacherAssignment.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Assignment not found', 'NOT_FOUND');
    await prisma.teacherAssignment.delete({ where: { id } });
    response.status(204).send();
  } catch (error) { next(error); }
});
