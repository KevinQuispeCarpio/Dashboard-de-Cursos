import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'session_token';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export type UserRole = 'admin' | 'student';

export interface SessionUser {
  userId: number;
  role: UserRole;
  userName: string;
}

interface SessionPayload extends SessionUser {
  exp: number;
}

interface Credentials {
  email: string;
  password: string;
}

function getSessionSecret() {
  return process.env.AUTH_SESSION_SECRET || 'change-this-secret-in-production';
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

export function resolveUserFromCredentials(credentials: Credentials): SessionUser | null {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@admin.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const studentEmail = process.env.STUDENT_EMAIL || 'student@astrolearn.dev';
  const studentPassword = process.env.STUDENT_PASSWORD || 'student123';

  if (credentials.email === adminEmail && credentials.password === adminPassword) {
    return { userId: 2, role: 'admin', userName: 'Admin Maestro' };
  }

  if (credentials.email === studentEmail && credentials.password === studentPassword) {
    return { userId: 1, role: 'student', userName: 'Kevin Estudiante' };
  }

  return null;
}
