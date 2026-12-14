import express, { type Express } from 'express';
import helmet from 'helmet';
import cors, { type CorsOptions } from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { prisma } from './config/database.js';
import routes from './routes.js';
import { errorHandler, notFoundHandler } from './shared/middlewares/error.middleware.js';
import { globalLimiter } from './shared/middlewares/rateLimit.middleware.js';
import { getStorageInfo } from './modules/uploads/storage.service.js';

const app: Express = express();

/**
 * Behind a reverse proxy (Nginx, Render, Railway, Fly) `trust proxy` is what
 * makes req.ip and the `secure` cookie flag behave correctly. Off by default so
 * a local setup cannot be spoofed through X-Forwarded-For.
 */
if (env.trustProxy) app.set('trust proxy', 1);

app.disable('x-powered-by');

// Express 5 defaults to the simple query parser; `extended` keeps array and
// nested query syntax working for the React client.
app.set('query parser', 'extended');

// --- Security ---------------------------------------------------------------
app.use(
  helmet({
    // The API serves JSON plus static assets, never HTML pages, so CSP is not
    // the relevant control here. crossOriginResourcePolicy is relaxed so the
    // React dev server on another origin can load product images and GLB files.
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

/** A CORS rejection, tagged so the error middleware can map it to a 403. */
class CorsNotAllowedError extends Error {
  readonly code = 'CORS_NOT_ALLOWED';
}

/**
 * CORS.
 *
 * `credentials: true` plus an explicit origin allowlist is mandatory for the
 * httpOnly cookie to be sent by the browser - a wildcard origin is rejected by
 * browsers whenever credentials are included.
 *
 * Requests with no Origin header (curl, Postman, server-to-server, same-origin
 * navigations) are allowed through; CORS is a browser-enforced policy and is
 * not the authorization layer. Authorization lives in the auth middleware.
 */
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/$/, '');
    if (env.allowedOrigins.includes(normalized)) return callback(null, true);

    // Any localhost / 127.0.0.1 port is allowed in development so switching the
    // Vite port does not break the app.
    if (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)) {
      return callback(null, true);
    }

    return callback(new CorsNotAllowedError(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 600,
};

app.use(cors(corsOptions));

// --- Parsing ----------------------------------------------------------------
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// --- Logging ----------------------------------------------------------------
if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// --- Rate limiting ----------------------------------------------------------
app.use(globalLimiter);

// --- Static assets ----------------------------------------------------------
/**
 * Locally staged product images and 3D models.
 *
 * `index: false` and `dotfiles: 'deny'` keep the directory from being browsable.
 * In production these assets move to Supabase Storage / Cloudflare R2 and this
 * mount simply stops being used.
 */
app.use(
  '/uploads',
  express.static(env.uploads.dir, {
    index: false,
    dotfiles: 'deny',
    maxAge: env.isProduction ? '30d' : 0,
    setHeaders(res, filePath) {
      // Browsers need the right MIME type to load a GLB into three.js.
      if (filePath.endsWith('.glb')) res.setHeader('Content-Type', 'model/gltf-binary');
      if (filePath.endsWith('.gltf')) res.setHeader('Content-Type', 'model/gltf+json');
    },
  }),
);

// --- Health -----------------------------------------------------------------
interface DatabaseHealth {
  status: 'up' | 'down';
  latencyMs?: number;
  error?: string;
}

/**
 * GET /api/health
 * Reports real database reachability - it is not a hardcoded "ok".
 */
app.get('/api/health', async (_req, res) => {
  const startedAt = process.hrtime.bigint();
  let database: DatabaseHealth;

  try {
    await prisma.$queryRaw`SELECT 1`;
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    database = { status: 'up', latencyMs: Number(elapsedMs.toFixed(2)) };
  } catch (error) {
    database = { status: 'down', error: error instanceof Error ? error.message : String(error) };
  }

  const healthy = database.status === 'up';

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    message: healthy ? 'KAWN API is healthy' : 'KAWN API cannot reach the database',
    data: {
      uptimeSeconds: Math.floor(process.uptime()),
      environment: env.nodeEnv,
      database,
      storage: getStorageInfo(),
      timestamp: new Date().toISOString(),
    },
  });
});

// --- API --------------------------------------------------------------------
app.use('/api', routes);

// --- 404 + centralized error handling --------------------------------------
// Mounted last, with no path pattern (Express 5 removed bare '*' wildcards).
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
