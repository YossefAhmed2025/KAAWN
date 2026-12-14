import { PrismaClient, Prisma } from '@prisma/client';
import { env } from './env.js';

/**
 * A single PrismaClient instance is shared across the process.
 *
 * `globalThis` caching keeps the dev watcher from opening a new connection pool
 * on every reload, which would otherwise exhaust PostgreSQL connections.
 */
const globalForPrisma = globalThis as typeof globalThis & {
  __kawnPrisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.__kawnPrisma ??
  new PrismaClient({
    log: ['error', 'warn'],
  });

if (!env.isProduction) {
  globalForPrisma.__kawnPrisma = prisma;
}

export { Prisma };

/** Verifies the database is reachable. Throws if it is not. */
export async function connectDatabase(): Promise<void> {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
}

/** Closes the connection pool during graceful shutdown. */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
