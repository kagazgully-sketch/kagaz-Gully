import multer from 'multer';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Only JPEG, PNG, WebP, and GIF images are allowed');
    err.statusCode = 400;
    cb(err, false);
  }
};

export const uploadImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
});

export const uploadProductMedia = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'pdf') {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        const err = new Error('Product file must be a valid PDF');
        err.statusCode = 400;
        cb(err, false);
      }
      return;
    }
    fileFilter(req, file, cb);
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // Up to 20 MB for PDF; images validated in controller
    files: 12, // 1 card banner + up to 10 detail images + 1 PDF
  },
});

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export const uploadVideoAndThumb = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (
      file.fieldname === 'video' &&
      ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype)
    ) {
      cb(null, true);
    } else if (
      file.fieldname === 'thumbnail' &&
      ALLOWED_MIME_TYPES.has(file.mimetype)
    ) {
      cb(null, true);
    } else {
      const err = new Error(
        'Invalid file type. Video must be MP4/WebM/MOV and thumbnail must be JPEG/PNG/WebP/GIF.'
      );
      err.statusCode = 400;
      cb(err, false);
    }
  },
  limits: {
    fileSize: 30 * 1024 * 1024, // 30 MB max for video
    files: 2,
  },
});

/**
 * Verify actual file magic bytes so spoofed Content-Type headers are rejected.
 */
export function hasValidImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;

  // GIF: "GIF87a" or "GIF89a"
  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  const isGif = gifHeader === 'GIF87a' || gifHeader === 'GIF89a';

  // WebP: "RIFF" .... "WEBP"
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  return isJpeg || isPng || isGif || isWebp;
}

export function hasValidPdfSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
    return false;
  }
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}
