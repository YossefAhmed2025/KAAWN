import path from 'node:path';
import { env } from '../config/environment.js';

/**
 * Asset URL strategy for KAWN.
 *
 * KAWN's 3D models are GLB/GLTF files of several megabytes. They are NEVER
 * stored in PostgreSQL - the database holds only `Product.model3DUrl` and
 * `Product.model3DFormat`, plus image URLs.
 *
 * Two drivers are planned:
 *   - `local`  (current)  files land in `backend/uploads/` and are served by
 *                         Express at `/uploads/...`
 *   - `remote` (future)   files are pushed to Supabase Storage or Cloudflare R2
 *                         and the returned public/CDN URL is stored instead
 *
 * Swapping drivers must not require schema or API changes, which is why every
 * asset is referenced by URL from the very first version.
 */

/** Format inferred from a file extension, matching the `Model3DFormat` enum. */
const FORMAT_BY_EXTENSION = {
  '.glb': 'GLB',
  '.gltf': 'GLTF',
  '.usdz': 'USDZ',
  '.fbx': 'FBX',
  '.obj': 'OBJ',
};

/** Returns the `Model3DFormat` enum value for a filename, or null. */
export function detectModelFormat(filename) {
  return FORMAT_BY_EXTENSION[path.extname(String(filename)).toLowerCase()] ?? null;
}

/** True when the file is a 3D model rather than an image. */
export function isModelFile(filename) {
  return detectModelFormat(filename) !== null;
}

/**
 * Builds the public URL for a file staged on local disk by multer.
 * @param {import('express').Request} req
 * @param {{ filename: string, destination: string }} file
 */
export function buildLocalAssetUrl(req, file) {
  const bucket = path.basename(file.destination); // "images" | "models"
  const relative = `/uploads/${bucket}/${file.filename}`;

  // An absolute URL keeps the React app free of base-path assumptions.
  const origin = `${req.protocol}://${req.get('host')}`;
  return { url: `${origin}${relative}`, path: relative };
}

/** Shapes a multer file into the response the admin UI consumes. */
export function describeUploadedFile(req, file) {
  const { url, path: relativePath } = buildLocalAssetUrl(req, file);
  const format = detectModelFormat(file.originalname);

  return {
    url,
    path: relativePath,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    kind: format ? 'model3d' : 'image',
    model3DFormat: format,
    driver: 'local',
  };
}

/** Reports the active storage configuration (used by the health endpoint). */
export function getStorageInfo() {
  return {
    driver: 'local',
    publicPath: '/uploads',
    directory: env.uploads.dir,
    maxUploadBytes: env.uploads.maxBytes,
    plannedDrivers: ['supabase-storage', 'cloudflare-r2'],
  };
}
