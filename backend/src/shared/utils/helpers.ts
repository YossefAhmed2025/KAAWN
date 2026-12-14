import crypto from 'node:crypto';
import { Prisma } from '../../config/database.js';
import type { PaginationParams } from '../types/index.js';

/**
 * Columns returned for a user. `password` is intentionally absent so a hash can
 * never reach an API response, even by accident.
 *
 * `satisfies Prisma.UserSelect` checks every key against the schema without
 * widening the value, so `PublicUser` in `shared/types` still derives the exact
 * literal shape.
 */
export const publicUserSelect = Object.freeze({
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect);

/** Turns a product or category name into a URL-safe slug. */
export function slugify(value: string): string {
  return String(value)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The slice of a Prisma model delegate `generateUniqueSlug` needs. */
interface SluggableModel {
  findUnique(args: {
    where: { slug: string };
    select: { id: true };
  }): Promise<{ id: string } | null>;
}

/**
 * Generates a slug that is unique within a table.
 * Appends `-2`, `-3`, ... until no row holds the candidate.
 *
 * @param model a Prisma model delegate with a unique `slug` column
 * @param ignoreId row to exclude (used when updating)
 */
export async function generateUniqueSlug(
  model: SluggableModel,
  name: string,
  ignoreId?: string,
): Promise<string> {
  const base = slugify(name) || `item-${Date.now()}`;
  let candidate = base;
  let suffix = 1;

  for (;;) {
    // Sequential by nature: each candidate depends on the previous miss.
    // eslint-disable-next-line no-await-in-loop
    const existing = await model.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === ignoreId) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

/**
 * Builds a human-readable, collision-resistant order number.
 * Format: `KAWN-20260115-7F3A2B` (date + 6 random hex chars).
 */
export function generateOrderNumber(date = new Date()): string {
  const stamp = [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('');
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `KAWN-${stamp}-${random}`;
}

/** Wraps a value in a Prisma Decimal, rounded to 2 places (money). */
export function toMoney(value: Prisma.Decimal.Value): Prisma.Decimal {
  return new Prisma.Decimal(value).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}

/**
 * Recursively converts Prisma `Decimal` instances into plain numbers.
 *
 * Prisma returns Decimal objects which `JSON.stringify` renders as strings.
 * The React client wants numbers for arithmetic and formatting, and all KAWN
 * money values sit far inside the IEEE-754 safe range, so converting at the
 * response boundary is safe. All arithmetic itself stays in Decimal.
 *
 * The overloads keep the call sites honest: an array in gives an array out,
 * and a record in gives a record out, instead of everything collapsing to
 * `unknown` and needing a cast at each use.
 */
export function serializeDecimals<T>(value: T[]): unknown[];
export function serializeDecimals<T>(value: T): unknown;
export function serializeDecimals(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (Prisma.Decimal.isDecimal(value)) return value.toNumber();
  if (value instanceof Date) return value;
  if (Array.isArray(value)) return value.map((item) => serializeDecimals(item));

  if (typeof value === 'object' && value.constructor === Object) {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = serializeDecimals(item);
    return out;
  }

  return value;
}

/** Clamps pagination input into sane bounds and returns Prisma skip/take. */
export function getPaginationParams({
  page = 1,
  limit = 12,
}: { page?: number; limit?: number } = {}): PaginationParams {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 12));
  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
    take: safeLimit,
  };
}
