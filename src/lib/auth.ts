import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { cookies } from 'next/headers';
import { getDb } from './db';
import type { PublicUser, User, UserRole } from './types';

export const SESSION_COOKIE_NAME = 'orca_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: number;
  role: UserRole;
  exp: number;
}

function getSessionSecret(): string {
  return (
    process.env.ORCA_SESSION_SECRET ||
    'orca-store-dev-session-secret-change-in-production'
  );
}

function toPublicUser(user: User): PublicUser {
  const { password_hash: _ignored, ...publicUser } = user;
  return publicUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, storedHashHex] = parts;
  if (!salt || !storedHashHex || !/^[0-9a-f]+$/i.test(storedHashHex) || storedHashHex.length % 2 !== 0) {
    return false;
  }

  try {
    const storedHashBuf = Buffer.from(storedHashHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (storedHashBuf.length !== derivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(storedHashBuf, derivedBuf);
  } catch {
    return false;
  }
}

function signData(data: string): Buffer {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest();
}

export function signSessionToken(
  payload: Omit<SessionPayload, 'exp'> | SessionPayload,
): string {
  const fullPayload: SessionPayload = {
    userId: payload.userId,
    role: payload.role,
    exp:
      'exp' in payload && typeof payload.exp === 'number'
        ? payload.exp
        : Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };

  const payloadB64 = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString(
    'base64url',
  );
  const sigB64 = signData(payloadB64).toString('base64url');
  return `${payloadB64}.${sigB64}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return null;
  }

  try {
    const expectedSig = signData(payloadB64);
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== actualSig.length) {
      return null;
    }
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;

    if (
      typeof decoded.userId !== 'number' ||
      (decoded.role !== 'CUSTOMER' && decoded.role !== 'ADMIN') ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }

    if (decoded.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      userId: decoded.userId,
      role: decoded.role,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export class DuplicateEmailError extends Error {
  constructor(message = 'Email đã được sử dụng') {
    super(message);
    this.name = 'DuplicateEmailError';
  }
}

export function registerUser(
  db: DatabaseSync,
  input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  },
): PublicUser {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const phone = (input.phone ?? '').trim();
  const address = (input.address ?? '').trim();

  const existing = db
    .prepare('SELECT id FROM users WHERE lower(email) = ?')
    .get(email) as { id: number } | undefined;

  if (existing) {
    throw new DuplicateEmailError();
  }

  const passwordHash = hashPassword(input.password);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, phone, address, role)
       VALUES (?, ?, ?, ?, ?, 'CUSTOMER')`,
    )
    .run(name, email, passwordHash, phone, address);

  const created = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as User;

  return toPublicUser(created);
}

export function authenticateUser(
  db: DatabaseSync,
  email: string,
  password: string,
): PublicUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  const user = db
    .prepare('SELECT * FROM users WHERE lower(email) = ?')
    .get(normalizedEmail) as User | undefined;

  if (!user) {
    return null;
  }

  if (!verifyPassword(password, user.password_hash)) {
    return null;
  }

  return toPublicUser(user);
}

export async function getSessionUser(
  db?: DatabaseSync,
): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return null;
  }

  const database = db ?? getDb();
  const user = database
    .prepare(
      'SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?',
    )
    .get(payload.userId) as PublicUser | undefined;

  return user ? { ...user } : null;
}
