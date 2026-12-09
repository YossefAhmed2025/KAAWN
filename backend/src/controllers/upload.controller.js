import { describeUploadedFile, getStorageInfo } from '../services/storage.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * POST /api/admin/uploads
 * Admin-only. Accepts one file in the `file` form field and returns the URL to
 * store in `Product.mainImage`, `ProductImage.imageUrl` or `Product.model3DUrl`.
 */
export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No file was uploaded. Send one file in the "file" form field.');
  }

  return sendCreated(res, {
    message: 'File uploaded successfully',
    data: describeUploadedFile(req, req.file),
  });
});

/**
 * POST /api/admin/uploads/batch
 * Admin-only. Accepts up to 10 files in the `files` form field.
 */
export const uploadFiles = asyncHandler(async (req, res) => {
  if (!req.files?.length) {
    throw ApiError.badRequest('No files were uploaded. Send files in the "files" form field.');
  }

  return sendCreated(res, {
    message: `${req.files.length} file(s) uploaded successfully`,
    data: req.files.map((file) => describeUploadedFile(req, file)),
  });
});

/** GET /api/admin/uploads/info */
export const getUploadInfo = asyncHandler(async (_req, res) =>
  sendSuccess(res, { message: 'Storage configuration retrieved successfully', data: getStorageInfo() }),
);
