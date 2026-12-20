import { createHash, randomBytes } from 'node:crypto';
import type { Request } from 'express';

export const sessionCookieName = 'favour_school_session';

export const createSessionToken = () => randomBytes(32).toString('base64url');
export const hashSessionToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const getSessionToken = (request: Request) => {
  const authorization = request.header('authorization');
  if (authorization?.startsWith('Bearer ')) return authorization.slice('Bearer '.length);

  const cookies = request.header('cookie')?.split(';') ?? [];
  const entry = cookies.find((cookie) => cookie.trim().startsWith(`${sessionCookieName}=`));
  return entry ? decodeURIComponent(entry.trim().slice(sessionCookieName.length + 1)) : undefined;
};
