import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken } from '../utils/generateToken.js';
import { publicUserSelect } from '../utils/helpers.js';

/** bcrypt work factor. 12 is a sensible 2020s default for a web API. */
export const BCRYPT_ROUNDS = 12;

/** Hashes a plaintext password. */
export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

/** Compares a plaintext password against a stored bcrypt hash. */
export function verifyPassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

/**
 * Registers a new account.
 *
 * The role is NOT taken from the request: every self-registered account is a
 * USER. Admins are created by the seed script or promoted by another admin,
 * which prevents privilege escalation through the public endpoint.
 *
 * @param {{ fullName: string, email: string, password: string, phone?: string|null }} input
 */
export async function registerUser({ fullName, email, password, phone = null }) {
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
      phone,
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
let dummyHashPromise;
function getDummyHash() {
  // Generated once, from random bytes, so no hash literal lives in the source.
  dummyHashPromise ??= hashPassword(crypto.randomBytes(32).toString('hex'));
  return dummyHashPromise;
}

export async function loginUser({ email, password }) {
  const record = await prisma.user.findUnique({
    where: { email },
    select: { id: true, password: true },
  });

  const passwordMatches = await verifyPassword(password, record?.password ?? (await getDummyHash()));

  if (!record || !passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const user = await prisma.user.findUnique({
    where: { id: record.id },
    select: publicUserSelect,
  });

  return { user, token: generateToken(user) };
}
