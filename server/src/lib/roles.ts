import { UserRole } from '@prisma/client';

export const leadershipRoles = [UserRole.SYSTEM_ADMIN, UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER];
export const academicRoles = [...leadershipRoles, UserRole.ACADEMIC_OFFICER, UserRole.TEACHER, UserRole.CLASS_TEACHER];
export const studentReadRoles = [...academicRoles, UserRole.FINANCE_OFFICER, UserRole.STOREKEEPER];
export const studentWriteRoles = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.SYSTEM_ADMIN];
export const financeRoles = [UserRole.SCHOOL_ADMIN, UserRole.FINANCE_OFFICER];
export const storeRoles = [UserRole.SCHOOL_ADMIN, UserRole.PROCUREMENT_OFFICER, UserRole.STOREKEEPER, UserRole.FINANCE_OFFICER];
export const commsRoles = [UserRole.SCHOOL_ADMIN, UserRole.HEAD_TEACHER, UserRole.CLASS_TEACHER, UserRole.FINANCE_OFFICER, UserRole.SYSTEM_ADMIN];
