import { describe, expect, it } from 'vitest';
import { createSessionToken, readSessionToken, resolveUserFromCredentials } from './auth';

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

describe('credential resolution', () => {
  it('maps admin credentials to admin user', () => {
    const user = resolveUserFromCredentials({
      email: 'admin@admin.com',
      password: 'admin123',
    });

    expect(user?.role).toBe('admin');
    expect(user?.userId).toBe(2);
  });

  it('rejects invalid credentials', () => {
    const user = resolveUserFromCredentials({
      email: 'wrong@example.com',
      password: 'invalid-password',
    });

    expect(user).toBeNull();
  });
});
