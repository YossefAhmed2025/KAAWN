import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../../config/database.js';
import { ApiError } from '../../shared/utils/ApiError.js';
import { generateToken } from '../../shared/utils/token.js';
import { publicUserSelect } from '../../shared/utils/helpers.js';
import type { PublicUser } from '../../shared/types/index.js';
import type { LoginInput, RegisterInput } from './auth.validator.js';

/** What both entry points hand back: the user plus a freshly signed token. */
export interface AuthResult {
  user: PublicUser;
  token: string;
}

/** bcrypt work factor. 12 is a sensible 2020s default for a web API. */
export const BCRYPT_ROUNDS = 12;

/** Hashes a plaintext password. */
export function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

/** Compares a plaintext password against a stored bcrypt hash. */
export function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

/**
 * Registers a new account.
 *
 * The role is NOT taken from the request: every self-registered account is a
 * USER. Admins are created by the seed script or promoted by another admin,
 * which prevents privilege escalation through the public endpoint.
 */
export async function registerUser({
  fullName,
  email,
  password,
  phone = null,
}: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.', [
      { field: 'email', message: 'Already registered' },
    ]);
  }

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      phone: phone ?? null,
      password: await hashPassword(password),
      role: 'USER',
    },
    select: publicUserSelect,
  });

  return { user, token: generateToken(user) };
}

/**
 * Authenticates a user.
 *
 * A wrong email and a wrong password produce the exact same error so the
 * endpoint cannot be used to enumerate which addresses are registered. The
 * password comparison still runs against a dummy hash when the user is missing,
 * keeping the response time roughly constant.
 */
let dummyHashPromise: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  // Generated once, from random bytes, so no hash literal lives in the source.
  dummyHashPromise ??= hashPassword(crypto.randomBytes(32).toString('hex'));
  return dummyHashPromise;
}

export async function loginUser({ email, password }: LoginInput): Promise<AuthResult> {
  const record = await prisma.user.findUnique({
    where: { email },
    select: { id: true, password: true },
  });

  const passwordMatches = await verifyPassword(
    password,
    record?.password ?? (await getDummyHash()),
  );

  if (!record || !passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const user = await prisma.user.findUnique({
    where: { id: record.id },
    select: publicUserSelect,
  });

  // The row was read a moment ago inside the same request; it being gone now
  // means the account was deleted mid-flight, which is a failed login, not a
  // reason to hand back a token for a user that no longer exists.
  if (!user) throw ApiError.unauthorized('Invalid email or password.');

  return { user, token: generateToken(user) };
}
