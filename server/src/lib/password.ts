import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const keyLength = 64;

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(password, salt, keyLength)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

export const generateTemporaryPassword = () => randomBytes(18).toString('base64url');

export const verifyPassword = async (password: string, storedHash: string) => {
  const [algorithm, salt, encodedKey] = storedHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !encodedKey) return false;

  const expectedKey = Buffer.from(encodedKey, 'hex');
  const derivedKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
  return expectedKey.length === derivedKey.length && timingSafeEqual(expectedKey, derivedKey);
};
