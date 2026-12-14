import type { Server } from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * Boots the HTTP server, but only after confirming PostgreSQL is reachable.
 *
 * Failing fast here is deliberate: a server that answers requests while the
 * database is unreachable just produces confusing 500s.
 */
async function start(): Promise<Server> {
  try {
    await connectDatabase();
    console.log('PostgreSQL connection established.');
  } catch (error) {
    console.error('\nCannot reach the database. The API will not start.');
    console.error(`Reason: ${messageOf(error)}\n`);
    console.error('Checklist:');
    console.error('  1. Is the PostgreSQL service running?');
    console.error('  2. Does DATABASE_URL in backend/.env point at the right host/port/database?');
    console.error('  3. Has the database been created and migrated (npm run prisma:migrate)?\n');
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log('');
    console.log(`  KAWN API listening on http://localhost:${env.port}`);
    console.log(`  Environment : ${env.nodeEnv}`);
    console.log(`  Health check: http://localhost:${env.port}/api/health`);
    console.log(`  CORS origins: ${env.allowedOrigins.join(', ')}`);
    console.log('');
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${env.port} is already in use. Set a different PORT in backend/.env.`);
      process.exit(1);
    }
    throw error;
  });

  /** Drains in-flight requests and closes the connection pool before exiting. */
  function shutdown(signal: string): void {
    console.log(`\n${signal} received - shutting down gracefully...`);

    const forceExit = setTimeout(() => {
      console.error('Shutdown timed out after 10s - forcing exit.');
      process.exit(1);
    }, 10_000);
    forceExit.unref();

    server.close(() => {
      disconnectDatabase()
        .then(() => {
          console.log('Database connection closed. Goodbye.');
          process.exit(0);
        })
        .catch((error: unknown) => {
          console.error('Error during shutdown:', messageOf(error));
          process.exit(1);
        });
    });
  }

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => shutdown(signal));
  }

  // A crash should be loud and fatal, not silently degrade the process.
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
    shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    process.exit(1);
  });

  return server;
}

void start();
