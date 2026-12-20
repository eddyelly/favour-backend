import { apiReference } from '@scalar/express-api-reference';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { openApiDocument } from './docs/openapi.js';
import { ApiError } from './lib/api-error.js';
import { academicsRouter } from './routes/academics.js';
import { attendanceRouter } from './routes/attendance.js';
import { auditRouter } from './routes/audit.js';
import { authRouter } from './routes/auth.js';
import { commsRouter } from './routes/comms.js';
import { financeRouter } from './routes/finance.js';
import { schoolRouter } from './routes/school.js';
import { staffAccessRequestsRouter } from './routes/staff-access-requests.js';
import { staffRouter } from './routes/staff.js';
import { storesRouter } from './routes/stores.js';
import { structureRouter } from './routes/structure.js';
import { admissionsRouter, guardiansRouter, studentsRouter } from './routes/students.js';
import { usersRouter } from './routes/users.js';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/v1/openapi.json', (_request, response) => {
    response.json(openApiDocument);
  });
  app.use('/api/docs', apiReference({
    theme: 'saturn',
    spec: { url: '/api/v1/openapi.json' },
  }));

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', usersRouter);
  app.use('/api/v1/staff-access-requests', staffAccessRequestsRouter);
  app.use('/api/v1/school', schoolRouter);
  app.use('/api/v1', structureRouter);
  app.use('/api/v1/students', studentsRouter);
  app.use('/api/v1/guardians', guardiansRouter);
  app.use('/api/v1/admissions', admissionsRouter);
  app.use('/api/v1/staff', staffRouter);
  app.use('/api/v1/attendance', attendanceRouter);
  app.use('/api/v1/academics', academicsRouter);
  app.use('/api/v1/finance', financeRouter);
  app.use('/api/v1/stores', storesRouter);
  app.use('/api/v1', commsRouter);
  app.use('/api/v1/audit-logs', auditRouter);

  app.get('/api/v1/health', (_request, response) => {
    response.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use((_request, _response, next) => {
    next(new ApiError(404, 'Route not found', 'NOT_FOUND'));
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      const details = error.issues.map((issue) => ({ field: issue.path.join('.') || 'request', message: issue.message }));
      if (env.NODE_ENV !== 'production') console.warn('Request validation failed', details);
      response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details } });
      return;
    }
    if (typeof error === 'object' && error !== null && 'code' in error && (error.code === 'P2002' || error.code === 'P2003')) {
      response.status(409).json({ error: { code: 'CONFLICT', message: 'The requested change conflicts with an existing record' } });
      return;
    }
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
      response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found' } });
      return;
    }
    const apiError = error instanceof ApiError ? error : new ApiError(500, 'Internal server error');
    if (!(error instanceof ApiError)) console.error(error);
    response.status(apiError.statusCode).json({ error: { code: apiError.code, message: apiError.message } });
  });

  return app;
};
