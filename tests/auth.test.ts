import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { initSchema } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import {
  authenticateUser,
  hashPassword,
  registerUser,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/auth';

describe('auth module', () => {
  it('test_hash_and_verify_password', () => {
    const hash = hashPassword('secret123');
    expect(hash).toContain(':');
    expect(verifyPassword('secret123', hash)).toBe(true);
    expect(verifyPassword('wrongpass', hash)).toBe(false);
    expect(verifyPassword('secret123', 'malformed-hash')).toBe(false);
    expect(verifyPassword('secret123', 'salt:invalidhex')).toBe(false);
  });

  it('test_sign_and_verify_session_token_rejects_tampering', () => {
    const token = signSessionToken({ userId: 42, role: 'CUSTOMER' });
    const decoded = verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(42);
    expect(decoded?.role).toBe('CUSTOMER');
    expect(typeof decoded?.exp).toBe('number');

    const [payloadPart, signaturePart] = token.split('.');
    expect(payloadPart).toBeTruthy();
    expect(signaturePart).toBeTruthy();

    // Tamper with payload
    const tamperedPayload =
      (payloadPart[0] === 'A' ? 'B' : 'A') + payloadPart.slice(1);
    expect(verifySessionToken(`${tamperedPayload}.${signaturePart}`)).toBeNull();

    // Tamper with signature
    const tamperedSignature =
      (signaturePart[0] === 'A' ? 'B' : 'A') + signaturePart.slice(1);
    expect(verifySessionToken(`${payloadPart}.${tamperedSignature}`)).toBeNull();

    // Expired token
    const expiredToken = signSessionToken({
      userId: 1,
      role: 'ADMIN',
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    expect(verifySessionToken(expiredToken)).toBeNull();
  });

  it('test_register_and_authenticate_user', () => {
    const db = new DatabaseSync(':memory:');
    initSchema(db);
    seedDatabase(db);

    const created = registerUser(db, {
      name: 'Trần Văn B',
      email: 'vanb@example.com',
      password: 'password123',
      phone: '0912345678',
      address: '456 Lê Lợi, Quận 1, TP. HCM',
    });

    expect(created.email).toBe('vanb@example.com');
    expect(created.role).toBe('CUSTOMER');
    expect('password_hash' in created).toBe(false);

    // Duplicate email throws an error
    expect(() =>
      registerUser(db, {
        name: 'Duplicate',
        email: 'vanb@example.com',
        password: 'password123',
      }),
    ).toThrow();

    // Authenticate valid credentials
    const authenticated = authenticateUser(db, 'vanb@example.com', 'password123');
    expect(authenticated).not.toBeNull();
    expect(authenticated?.id).toBe(created.id);
    expect('password_hash' in (authenticated ?? {})).toBe(false);

    // Wrong password returns null
    expect(authenticateUser(db, 'vanb@example.com', 'wrong')).toBeNull();
    // Unknown email returns null
    expect(authenticateUser(db, 'nonexistent@example.com', 'password123')).toBeNull();

    // Seeded demo users work too
    const demoCustomer = authenticateUser(db, 'customer@orca.vn', '123456');
    expect(demoCustomer?.role).toBe('CUSTOMER');
    const demoAdmin = authenticateUser(db, 'admin@orca.vn', 'admin123');
    expect(demoAdmin?.role).toBe('ADMIN');
  });
});
