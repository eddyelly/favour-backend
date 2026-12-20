import { Arrangement, GuardianRelationship, StudentStatus, UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../lib/api-error.js';
import { writeAudit } from '../lib/audit.js';
import { paginated, paginationSchema } from '../lib/pagination.js';
import { prisma } from '../lib/prisma.js';
import { studentReadRoles, studentWriteRoles } from '../lib/roles.js';
import { nextSequence, padSequence } from '../lib/sequence.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const studentInclude = {
  currentClass: true,
  guardianLinks: { include: { guardian: true } },
  documents: true,
  activities: true,
  transport: true,
  boarding: true,
} as const;

const studentSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().min(1).max(80),
  dateOfBirth: z.string().date(),
  gender: z.enum(['Male', 'Female']),
  currentClassId: z.string().cuid().optional(),
  arrangement: z.nativeEnum(Arrangement).optional(),
  previousSchool: z.string().trim().max(120).optional(),
  residentialAddress: z.string().trim().max(200).optional(),
  emergencyContact: z.string().trim().max(40).optional(),
  admissionNumber: z.string().trim().max(40).optional(),
});

const guardianSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(7).max(30),
  email: z.string().email().optional(),
  address: z.string().trim().max(200).optional(),
  nationalId: z.string().trim().max(40).optional(),
  occupation: z.string().trim().max(80).optional(),
});

const linkSchema = z.object({
  guardianId: z.string().cuid(),
  relationship: z.nativeEnum(GuardianRelationship),
  isPrimary: z.boolean().optional(),
  canCollect: z.boolean().optional(),
  isEmergency: z.boolean().optional(),
});

export const studentsRouter = Router();

studentsRouter.get('/', requireAuth({ roles: studentReadRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const query = paginationSchema.extend({
      status: z.nativeEnum(StudentStatus).optional(),
      classId: z.string().cuid().optional(),
    }).parse(request.query);
    const where = {
      schoolId: request.auth!.schoolId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.classId ? { currentClassId: query.classId } : {}),
      ...(query.q ? {
        OR: [
          { firstName: { contains: query.q, mode: 'insensitive' as const } },
          { lastName: { contains: query.q, mode: 'insensitive' as const } },
          { admissionNumber: { contains: query.q, mode: 'insensitive' as const } },
        ],
      } : {}),
    };
    const [total, students] = await Promise.all([
      prisma.student.count({ where }),
      prisma.student.findMany({
        where,
        include: studentInclude,
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ]);
    response.json(paginated(students, total, query.page, query.pageSize));
  } catch (error) { next(error); }
});

studentsRouter.get('/:id', requireAuth({ roles: studentReadRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const student = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId }, include: studentInclude });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    response.json({ student });
  } catch (error) { next(error); }
});

studentsRouter.post('/', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = studentSchema.parse(request.body);
    const student = await prisma.$transaction(async (tx) => {
      const year = new Date().getFullYear();
      const sequence = await nextSequence(request.auth!.schoolId, `admission-${year}`, tx);
      const admissionNumber = input.admissionNumber ?? `FPS-${year}-${padSequence(sequence)}`;
      const created = await tx.student.create({
        data: {
          schoolId: request.auth!.schoolId,
          admissionNumber,
          firstName: input.firstName,
          middleName: input.middleName,
          lastName: input.lastName,
          dateOfBirth: new Date(input.dateOfBirth),
          gender: input.gender,
          currentClassId: input.currentClassId,
          arrangement: input.arrangement ?? Arrangement.DAY,
          previousSchool: input.previousSchool,
          residentialAddress: input.residentialAddress,
          emergencyContact: input.emergencyContact,
          status: StudentStatus.ACTIVE,
        },
        include: studentInclude,
      });
      await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STUDENT_CREATED', entityType: 'Student', entityId: created.id, metadata: { admissionNumber } }, tx);
      return created;
    });
    response.status(201).json({ student });
  } catch (error) { next(error); }
});

studentsRouter.patch('/:id', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = studentSchema.partial().parse(request.body);
    const existing = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const student = await prisma.student.update({
      where: { id },
      data: { ...input, dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined },
      include: studentInclude,
    });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STUDENT_UPDATED', entityType: 'Student', entityId: id });
    response.json({ student });
  } catch (error) { next(error); }
});

studentsRouter.post('/:id/status', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ status: z.nativeEnum(StudentStatus), reason: z.string().trim().min(3).max(300) }).parse(request.body);
    const existing = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const student = await prisma.student.update({
      where: { id },
      data: { status: input.status, withdrawalReason: input.reason },
      include: studentInclude,
    });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'STUDENT_STATUS_CHANGED', entityType: 'Student', entityId: id, metadata: input });
    response.json({ student });
  } catch (error) { next(error); }
});

studentsRouter.post('/:id/guardians', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = linkSchema.parse(request.body);
    const [student, guardian] = await Promise.all([
      prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } }),
      prisma.guardian.findFirst({ where: { id: input.guardianId, schoolId: request.auth!.schoolId } }),
    ]);
    if (!student || !guardian) throw new ApiError(404, 'Student or guardian not found', 'NOT_FOUND');
    const link = await prisma.studentGuardian.create({
      data: { studentId: id, guardianId: input.guardianId, relationship: input.relationship, isPrimary: input.isPrimary ?? false, canCollect: input.canCollect ?? true, isEmergency: input.isEmergency ?? false },
    });
    response.status(201).json({ link });
  } catch (error) { next(error); }
});

studentsRouter.put('/:id/transport', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ routeName: z.string().trim().min(2), busNumber: z.string().optional(), monthlyFeeTzs: z.number().int().min(0) }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const transport = await prisma.transportAssignment.upsert({ where: { studentId: id }, create: { studentId: id, ...input }, update: input });
    await prisma.student.update({ where: { id }, data: { arrangement: Arrangement.TRANSPORT } });
    response.json({ transport });
  } catch (error) { next(error); }
});

studentsRouter.put('/:id/boarding', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ dormitoryName: z.string().trim().min(2), bedNumber: z.string().optional(), matronContact: z.string().optional(), termFeeTzs: z.number().int().min(0) }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const boarding = await prisma.boardingAssignment.upsert({ where: { studentId: id }, create: { studentId: id, ...input }, update: input });
    await prisma.student.update({ where: { id }, data: { arrangement: Arrangement.BOARDING } });
    response.json({ boarding });
  } catch (error) { next(error); }
});

studentsRouter.post('/:id/documents', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ title: z.string().trim().min(2), type: z.string().trim().min(2), fileName: z.string().trim().min(1) }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const document = await prisma.studentDocument.create({ data: { studentId: id, ...input } });
    response.status(201).json({ document });
  } catch (error) { next(error); }
});

studentsRouter.post('/:id/activities', requireAuth({ roles: [...studentWriteRoles, UserRole.TEACHER, UserRole.CLASS_TEACHER] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ title: z.string().trim().min(2), category: z.string().trim().min(2), description: z.string().trim().min(2), activityDate: z.string().date(), consentObtained: z.boolean() }).parse(request.body);
    const student = await prisma.student.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!student) throw new ApiError(404, 'Student not found', 'NOT_FOUND');
    const activity = await prisma.studentActivity.create({ data: { studentId: id, ...input, activityDate: new Date(input.activityDate) } });
    response.status(201).json({ activity });
  } catch (error) { next(error); }
});

export const guardiansRouter = Router();

guardiansRouter.get('/', requireAuth({ roles: studentReadRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const query = paginationSchema.parse(request.query);
    const where = {
      schoolId: request.auth!.schoolId,
      ...(query.q ? { OR: [{ firstName: { contains: query.q, mode: 'insensitive' as const } }, { lastName: { contains: query.q, mode: 'insensitive' as const } }, { phone: { contains: query.q } }] } : {}),
    };
    const [total, guardians] = await Promise.all([
      prisma.guardian.count({ where }),
      prisma.guardian.findMany({ where, include: { students: true }, orderBy: { lastName: 'asc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    ]);
    response.json(paginated(guardians, total, query.page, query.pageSize));
  } catch (error) { next(error); }
});

guardiansRouter.post('/', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = guardianSchema.parse(request.body);
    const guardian = await prisma.guardian.create({ data: { schoolId: request.auth!.schoolId, ...input } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: 'GUARDIAN_CREATED', entityType: 'Guardian', entityId: guardian.id });
    response.status(201).json({ guardian });
  } catch (error) { next(error); }
});

guardiansRouter.patch('/:id', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = guardianSchema.partial().parse(request.body);
    const existing = await prisma.guardian.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Guardian not found', 'NOT_FOUND');
    response.json({ guardian: await prisma.guardian.update({ where: { id }, data: input }) });
  } catch (error) { next(error); }
});

export const admissionsRouter = Router();

admissionsRouter.get('/', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ applications: await prisma.admissionApplication.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

admissionsRouter.post('/', requireAuth({ roles: studentWriteRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      applicantName: z.string().trim().min(2),
      gender: z.enum(['Male', 'Female']),
      dateOfBirth: z.string().date(),
      targetClassName: z.string().trim().min(2),
      academicYear: z.string().trim().min(4),
      guardianName: z.string().trim().min(2),
      guardianPhone: z.string().trim().min(7),
      previousSchool: z.string().optional(),
    }).parse(request.body);
    const duplicate = await prisma.admissionApplication.findFirst({
      where: { schoolId: request.auth!.schoolId, applicantName: input.applicantName, guardianPhone: input.guardianPhone, dateOfBirth: new Date(input.dateOfBirth), status: { not: 'REJECTED' } },
    });
    if (duplicate) throw new ApiError(409, 'A matching admission application already exists', 'DUPLICATE_APPLICATION');
    const application = await prisma.admissionApplication.create({ data: { schoolId: request.auth!.schoolId, ...input, dateOfBirth: new Date(input.dateOfBirth) } });
    response.status(201).json({ application });
  } catch (error) { next(error); }
});

admissionsRouter.post('/:id/decision', requireAuth({ roles: [UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    const input = z.object({ approved: z.boolean(), notes: z.string().max(300).optional() }).parse(request.body);
    const existing = await prisma.admissionApplication.findFirst({ where: { id, schoolId: request.auth!.schoolId } });
    if (!existing) throw new ApiError(404, 'Application not found', 'NOT_FOUND');
    const application = await prisma.admissionApplication.update({ where: { id }, data: { status: input.approved ? 'APPROVED' : 'REJECTED', reviewNotes: input.notes } });
    await writeAudit({ schoolId: request.auth!.schoolId, actorUserId: request.auth!.userId, action: input.approved ? 'ADMISSION_APPROVED' : 'ADMISSION_REJECTED', entityType: 'AdmissionApplication', entityId: id });
    response.json({ application });
  } catch (error) { next(error); }
});
