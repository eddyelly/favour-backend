import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../src/lib/password.js';

const prisma = new PrismaClient();

const accounts: Array<{ email: string; firstName: string; lastName: string; roles: UserRole[] }> = [
  { email: 'principal@favour.school', firstName: 'Grace', lastName: 'Mrema', roles: [UserRole.SCHOOL_ADMIN] },
  { email: 'admin@favour.school', firstName: 'David', lastName: 'Kimani', roles: [UserRole.SYSTEM_ADMIN] },
  { email: 'head@favour.school', firstName: 'Mary', lastName: 'Chale', roles: [UserRole.HEAD_TEACHER] },
  { email: 'academic@favour.school', firstName: 'James', lastName: 'Otieno', roles: [UserRole.ACADEMIC_OFFICER] },
  { email: 'teacher@favour.school', firstName: 'Sarah', lastName: 'Mwangi', roles: [UserRole.TEACHER, UserRole.CLASS_TEACHER] },
  { email: 'bursar@favour.school', firstName: 'Aloyce', lastName: 'Temba', roles: [UserRole.FINANCE_OFFICER] },
  { email: 'procurement@favour.school', firstName: 'Rashid', lastName: 'Juma', roles: [UserRole.PROCUREMENT_OFFICER] },
  { email: 'store@favour.school', firstName: 'Neema', lastName: 'Bakari', roles: [UserRole.STOREKEEPER] },
];

async function main() {
  const passwordHash = await hashPassword('FavourSchool!2026');
  const school = await prisma.school.upsert({
    where: { code: 'FAVOUR' },
    update: { name: 'Favour Pre and Primary School', motto: 'Nurturing Creativity for Success' },
    create: { name: 'Favour Pre and Primary School', code: 'FAVOUR', motto: 'Nurturing Creativity for Success' },
  });

  for (const account of accounts) {
    const user = await prisma.user.upsert({
      where: { schoolId_email: { schoolId: school.id, email: account.email } },
      update: { passwordHash, mustChangePassword: false, isActive: true },
      create: { schoolId: school.id, email: account.email, firstName: account.firstName, lastName: account.lastName, passwordHash, mustChangePassword: false },
    });
    for (const role of account.roles) {
      await prisma.userRoleGrant.upsert({
        where: { userId_role: { userId: user.id, role } },
        update: {},
        create: { userId: user.id, role },
      });
    }
  }

  const year = await prisma.academicYear.upsert({
    where: { schoolId_name: { schoolId: school.id, name: '2026' } },
    update: { isCurrent: true },
    create: { schoolId: school.id, name: '2026', startsOn: new Date('2026-01-12'), endsOn: new Date('2026-12-04'), isCurrent: true },
  });
  await prisma.term.upsert({
    where: { academicYearId_name: { academicYearId: year.id, name: 'Term 1' } },
    update: {},
    create: { academicYearId: year.id, name: 'Term 1', startsOn: new Date('2026-01-12'), endsOn: new Date('2026-04-10') },
  });

  const sections = [
    { name: 'Pre-Primary', sortOrder: 1 },
    { name: 'Primary', sortOrder: 2 },
    { name: 'Secondary', sortOrder: 3 },
  ];
  for (const section of sections) {
    await prisma.schoolSection.upsert({
      where: { schoolId_name: { schoolId: school.id, name: section.name } },
      update: { sortOrder: section.sortOrder },
      create: { schoolId: school.id, ...section },
    });
  }
  const primary = await prisma.schoolSection.findUniqueOrThrow({ where: { schoolId_name: { schoolId: school.id, name: 'Primary' } } });
  await prisma.classRoom.upsert({
    where: { academicYearId_name: { academicYearId: year.id, name: 'Grade 4 Blue' } },
    update: {},
    create: { schoolId: school.id, sectionId: primary.id, academicYearId: year.id, name: 'Grade 4 Blue', gradeLevel: 'Grade 4' },
  });

  const subjects = [
    ['Mathematics', 'MATH'],
    ['English Language', 'ENG'],
    ['Kiswahili', 'KIS'],
    ['Science', 'SCI'],
    ['Social Studies', 'SOC'],
  ];
  for (const [name, code] of subjects) {
    await prisma.subject.upsert({
      where: { schoolId_code: { schoolId: school.id, code } },
      update: { name },
      create: { schoolId: school.id, name, code, sectionId: primary.id },
    });
  }

  const ledger = [
    ['1000', 'Cash at Hand', 'Asset'],
    ['1010', 'CRDB Main Bank Account', 'Asset'],
    ['1200', 'Accounts Receivable', 'Asset'],
    ['1300', 'Uniform Inventory', 'Asset'],
    ['4010', 'Tuition Fee Income', 'Income'],
    ['4050', 'Uniform Sales Revenue', 'Income'],
    ['5090', 'Fee Concessions', 'Expense'],
    ['6000', 'Operating Expenses', 'Expense'],
  ];
  for (const [code, name, type] of ledger) {
    await prisma.ledgerAccount.upsert({
      where: { schoolId_code: { schoolId: school.id, code } },
      update: { name, type },
      create: { schoolId: school.id, code, name, type },
    });
  }

  console.info('Seeded Favour school, staff accounts, 2026 structure, and chart of accounts.');
  console.info('Development password for seeded accounts: FavourSchool!2026');
}

main().finally(async () => prisma.$disconnect());
