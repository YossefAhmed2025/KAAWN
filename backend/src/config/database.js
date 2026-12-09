import { PrismaClient, Prisma } from '@prisma/client';
import { env } from './environment.js';

/**
 * A single PrismaClient instance is shared across the process.
 *
 * `globalThis` caching keeps `node --watch` from opening a new connection pool
 * on every reload, which would otherwise exhaust PostgreSQL connections.
 */
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__kawnPrisma ??
  new PrismaClient({
    log: env.isProduction ? ['error', 'warn'] : ['error', 'warn'],
  });

if (!env.isProduction) {
  globalForPrisma.__kawnPrisma = prisma;
}

export { Prisma };

/** Verifies the database is reachable. Throws if it is not. */
export async function connectDatabase() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
}

/** Closes the connection pool during graceful shutdown. */
export async function disconnectDatabase() {
  await prisma.$disconnect();
}
