import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Local disk staging for product images and 3D models.
 *
 * This is a development/self-hosted fallback. In production these files belong
 * in object storage (Supabase Storage or Cloudflare R2) - see
 * `src/services/storage.service.js`. Either way PostgreSQL only ever stores the
 * resulting URL, never the binary.
 */

const IMAGE_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
  ['image/gif', '.gif'],
]);

// GLB/GLTF are frequently served as octet-stream, so the extension is checked too.
const MODEL_EXTENSIONS = new Set(['.glb', '.gltf', '.usdz', '.fbx', '.obj']);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const bucket = MODEL_EXTENSIONS.has(path.extname(file.originalname).toLowerCase())
      ? 'models'
      : 'images';
    try {
      cb(null, ensureDir(path.join(env.uploads.dir, bucket)));
    } catch (error) {
      cb(error);
    }
  },
  filename(req, file, cb) {
    // The original name is never reused: it could contain path separators or
    // unicode tricks. A random name removes that whole class of problem.
    const ext = (IMAGE_TYPES.get(file.mimetype) ?? path.extname(file.originalname)).toLowerCase();
    const safeExt = /^\.[a-z0-9]{2,5}$/.test(ext) ? ext : '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (IMAGE_TYPES.has(file.mimetype) || MODEL_EXTENSIONS.has(ext)) {
    return cb(null, true);
  }

  return cb(
    ApiError.badRequest(
      'Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, GIF images and GLB/GLTF/USDZ/FBX/OBJ models.',
    ),
  );
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.uploads.maxBytes,
    files: 10,
    fields: 20,
  },
});

/** Single-file upload under the form field `file`. */
export const uploadSingle = upload.single('file');

/** Multi-file upload (up to 10) under the form field `files`. */
export const uploadMany = upload.array('files', 10);
