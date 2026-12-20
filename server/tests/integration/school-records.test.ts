import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { hashPassword } from '../../src/lib/password.js';
import { prisma } from '../../src/lib/prisma.js';

const app = createApp();

describe('school record APIs', () => {
  let token = '';
  let classId = '';

  beforeAll(async () => {
    const school = await prisma.school.upsert({
      where: { code: 'TEST' },
      update: {},
      create: { name: 'Test School', code: 'TEST' },
    });
    const passwordHash = await hashPassword('FavourSchool!2026');
    const user = await prisma.user.upsert({
      where: { schoolId_email: { schoolId: school.id, email: 'principal@test.school' } },
      update: { passwordHash, mustChangePassword: false, isActive: true },
      create: { schoolId: school.id, email: 'principal@test.school', firstName: 'Test', lastName: 'Principal', passwordHash, mustChangePassword: false },
    });
    await prisma.userRoleGrant.upsert({
      where: { userId_role: { userId: user.id, role: 'SCHOOL_ADMIN' } },
      update: {},
      create: { userId: user.id, role: 'SCHOOL_ADMIN' },
    });

    const login = await request(app).post('/api/v1/auth/login').send({ schoolCode: 'TEST', email: 'principal@test.school', password: 'FavourSchool!2026' });
    expect(login.status).toBe(200);
    token = login.headers['set-cookie']?.[0]?.split(';')[0]?.split('=')[1] ?? '';

    const year = await request(app).post('/api/v1/academic-years').set('Authorization', `Bearer ${token}`).send({ name: '2026', startsOn: '2026-01-12', endsOn: '2026-12-04', isCurrent: true });
    expect([201, 409]).toContain(year.status);
    const yearId = year.body.academicYear?.id ?? (await prisma.academicYear.findFirstOrThrow({ where: { schoolId: school.id, name: '2026' } })).id;

    const section = await request(app).post('/api/v1/sections').set('Authorization', `Bearer ${token}`).send({ name: 'Primary', sortOrder: 2 });
    const sectionId = section.body.section?.id ?? (await prisma.schoolSection.findFirstOrThrow({ where: { schoolId: school.id, name: 'Primary' } })).id;

    const classroom = await request(app).post('/api/v1/classes').set('Authorization', `Bearer ${token}`).send({ sectionId, academicYearId: yearId, name: 'Grade 4 Blue', gradeLevel: 'Grade 4' });
    classId = classroom.body.classRoom?.id ?? (await prisma.classRoom.findFirstOrThrow({ where: { academicYearId: yearId, name: 'Grade 4 Blue' } })).id;
  });

  it('creates and searches a student', async () => {
    const created = await request(app)
      .post('/api/v1/students')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Amina', lastName: 'Bakari', dateOfBirth: '2016-04-12', gender: 'Female', currentClassId: classId });
    expect(created.status).toBe(201);
    expect(created.body.student.admissionNumber).toMatch(/^FPS-2026-/);

    const listed = await request(app).get('/api/v1/students?q=Amina').set('Authorization', `Bearer ${token}`);
    expect(listed.status).toBe(200);
    expect(listed.body.items.some((student: { firstName: string }) => student.firstName === 'Amina')).toBe(true);
  });

  it('serves Scalar documentation and the OpenAPI document', async () => {
    const spec = await request(app).get('/api/v1/openapi.json');
    expect(spec.status).toBe(200);
    expect(spec.body.info.title).toBe('Favour Schools API');
    expect(spec.body.paths['/api/v1/students']).toBeTruthy();

    const docs = await request(app).get('/api/docs');
    expect(docs.status).toBe(200);
    expect(docs.text).toContain('Scalar API Reference');
    expect(docs.text).toContain('/api/v1/openapi.json');
  });
});
