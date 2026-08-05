import { describe, expect, it } from 'vitest';
import { createSessionToken, hashPassword, readSessionToken, verifyPassword } from './auth';

describe('auth session token', () => {
  it('creates and reads a valid token', () => {
    const token = createSessionToken({
      userId: 1,
      role: 'student',
      userName: 'Kevin Estudiante',
    });

    const payload = readSessionToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe(1);
    expect(payload?.role).toBe('student');
  });

  it('rejects manipulated tokens', () => {
    const token = createSessionToken({
      userId: 2,
      role: 'admin',
      userName: 'Admin Maestro',
    });
    const tampered = `${token}tampered`;
    expect(readSessionToken(tampered)).toBeNull();
  });
});

describe('password hashing', () => {
  it('verifies a password against its own hash', () => {
    const hash = hashPassword('correct-horse-battery-staple');
    expect(verifyPassword('correct-horse-battery-staple', hash)).toBe(true);
  });

  it('rejects an incorrect password', () => {
    const hash = hashPassword('correct-horse-battery-staple');
    expect(verifyPassword('wrong-password', hash)).toBe(false);
  });

  it('produces a different hash for the same password due to the salt', () => {
    const hashA = hashPassword('same-password');
    const hashB = hashPassword('same-password');
    expect(hashA).not.toBe(hashB);
    expect(verifyPassword('same-password', hashA)).toBe(true);
    expect(verifyPassword('same-password', hashB)).toBe(true);
  });

  it('rejects malformed stored hashes', () => {
    expect(verifyPassword('any-password', 'not-a-valid-hash')).toBe(false);
  });
});
