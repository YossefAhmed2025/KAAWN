import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Absolute path to the `backend/` directory.
 *
 * Resolved from this file's own location rather than `process.cwd()`, so the
 * API finds its `.env` and `uploads/` no matter which directory it was started
 * from. Compiled output lives in `dist/config/`, which is the same two levels
 * deep as `src/config/`, so one expression serves both.
 */
export const rootDir = path.resolve(currentDir, '..', '..');

dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });

const booleanish = z
  .enum(['true', 'false', '1', '0'])
  .transform((value) => value === 'true' || value === '1');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      (value) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
      'DATABASE_URL must be a PostgreSQL connection string',
    ),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().min(1).default('1d'),
  COOKIE_NAME: z.string().min(1).default('kawn_token'),

  FRONTEND_URL: z.string().min(1).default('http://localhost:5173'),

  SHIPPING_FLAT_RATE: z.coerce.number().nonnegative().default(50),
  FREE_SHIPPING_THRESHOLD: z.coerce.number().nonnegative().default(5000),

  UPLOAD_DIR: z.string().min(1).default('uploads'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().positive().max(100).default(10),

  // `.default()` sits after the transform, so it takes the OUTPUT type
  // (a real boolean), not the `'true' | 'false'` string the env var carries.
  TRUST_PROXY: booleanish.default(false),

  // Seed-only. Validated inside `prisma/seed.ts`, not required to boot the API.
  SEED_ADMIN_EMAIL: z.string().optional(),
  SEED_ADMIN_PASSWORD: z.string().optional(),
  SEED_ADMIN_NAME: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Report which variables are wrong - never their values.
  const problems = parsed.error.issues.map(
    (issue) => `  - ${issue.path.join('.')}: ${issue.message}`,
  );
  console.error('\nInvalid environment configuration:\n' + problems.join('\n'));
  console.error('\nCopy `.env.example` to `.env` and fill in the missing values.\n');
  process.exit(1);
}

const raw = parsed.data;

export const env = Object.freeze({
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  port: raw.PORT,

  databaseUrl: raw.DATABASE_URL,

  jwt: Object.freeze({
    secret: raw.JWT_SECRET,
    expiresIn: raw.JWT_EXPIRES_IN,
    cookieName: raw.COOKIE_NAME,
  }),

  /** Allowed browser origins, parsed from a comma-separated list. */
  allowedOrigins: Object.freeze(
    raw.FRONTEND_URL.split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
  ),

  shipping: Object.freeze({
    flatRate: raw.SHIPPING_FLAT_RATE,
    freeThreshold: raw.FREE_SHIPPING_THRESHOLD,
  }),

  uploads: Object.freeze({
    dir: path.isAbsolute(raw.UPLOAD_DIR) ? raw.UPLOAD_DIR : path.join(rootDir, raw.UPLOAD_DIR),
    maxBytes: raw.MAX_UPLOAD_SIZE_MB * 1024 * 1024,
  }),

  trustProxy: raw.TRUST_PROXY,

  seed: Object.freeze({
    adminEmail: raw.SEED_ADMIN_EMAIL,
    adminPassword: raw.SEED_ADMIN_PASSWORD,
    adminName: raw.SEED_ADMIN_NAME,
  }),
});

export type Env = typeof env;

// A default secret left in place in production would be a critical hole.
if (env.isProduction && /replace_with|changeme|secret123/i.test(env.jwt.secret)) {
  console.error(
    'JWT_SECRET still contains a placeholder value. Refusing to start in production.',
  );
  process.exit(1);
}

/** Timing-safe string comparison helper, used for sensitive equality checks. */
export function safeEqual(a = '', b = ''): boolean {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
