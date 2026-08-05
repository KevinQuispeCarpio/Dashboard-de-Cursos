import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'session_token';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const INSECURE_DEFAULT_SECRET = 'change-this-secret-in-production';

export type UserRole = 'admin' | 'student';

export interface SessionUser {
  userId: number;
  role: UserRole;
  userName: string;
}

interface SessionPayload extends SessionUser {
  exp: number;
}

function getSessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  const isMissingOrDefault = !secret || secret === INSECURE_DEFAULT_SECRET;

  if (isMissingOrDefault) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'AUTH_SESSION_SECRET must be set to a unique, strong value in production. ' +
          'Refusing to start with a missing or default secret.',
      );
    }
    return secret || INSECURE_DEFAULT_SECRET;
  }

  return secret;
}

function sign(value: string) {
  return createHmac('sha256', getSessionSecret()).update(value).digest('base64url');
}

export function createSessionToken(user: SessionUser) {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function readSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  const [payloadPart, signaturePart] = token.split('.');
  if (!payloadPart || !signaturePart) return null;

  const expectedSignature = sign(payloadPart);
  const given = Buffer.from(signaturePart);
  const expected = Buffer.from(expectedSignature);

  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return null;
  }

  let payload: SessionPayload;
  try {
    payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as SessionPayload;
  } catch {
    return null;
  }

  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  if (!payload.userId || !payload.role || !payload.userName) return null;

  return {
    userId: payload.userId,
    role: payload.role,
    userName: payload.userName,
  };
}

export function cookieSecurityOptions() {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DURATION_SECONDS,
  };
}

const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, storedHashHex] = stored.split(':');
  if (!salt || !storedHashHex) return false;

  const storedHash = Buffer.from(storedHashHex, 'hex');
  const derivedKey = scryptSync(password, salt, SCRYPT_KEY_LENGTH);

  if (derivedKey.length !== storedHash.length) return false;
  return timingSafeEqual(derivedKey, storedHash);
}
