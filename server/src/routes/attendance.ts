import { AttendanceStatus, UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const attendanceRoles = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.ACADEMIC_OFFICER, UserRole.CLASS_TEACHER, UserRole.TEACHER];

export const attendanceRouter = Router();

attendanceRouter.get('/', requireAuth({ roles: attendanceRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const query = z.object({ date: z.string().date().optional(), classId: z.string().cuid().optional() }).parse(request.query);
    const records = await prisma.attendanceRecord.findMany({
      where: {
        schoolId: request.auth!.schoolId,
        ...(query.date ? { date: new Date(query.date) } : {}),
        ...(query.classId ? { classRoomId: query.classId } : {}),
      },
      include: { student: true },
      orderBy: { date: 'desc' },
    });
    response.json({ records });
  } catch (error) { next(error); }
});

attendanceRouter.post('/', requireAuth({ roles: [UserRole.CLASS_TEACHER, UserRole.HEAD_TEACHER, UserRole.SCHOOL_ADMIN] }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      date: z.string().date(),
      classRoomId: z.string().cuid().optional(),
      entries: z.array(z.object({
        studentId: z.string().cuid(),
        status: z.nativeEnum(AttendanceStatus),
        arrivalTime: z.string().optional(),
        reason: z.string().optional(),
      })).min(1),
    }).parse(request.body);

    const records = await prisma.$transaction(input.entries.map((entry) => prisma.attendanceRecord.upsert({
      where: { studentId_date: { studentId: entry.studentId, date: new Date(input.date) } },
      create: {
        schoolId: request.auth!.schoolId,
        studentId: entry.studentId,
        classRoomId: input.classRoomId,
        date: new Date(input.date),
        status: entry.status,
        arrivalTime: entry.arrivalTime,
        reason: entry.reason,
        recordedBy: request.auth!.userId,
      },
      update: { status: entry.status, arrivalTime: entry.arrivalTime, reason: entry.reason, recordedBy: request.auth!.userId },
    })));
    response.status(201).json({ records });
  } catch (error) { next(error); }
});
