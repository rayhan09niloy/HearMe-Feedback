import crypto from 'crypto';
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs/promises';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  forwardToGoogleDrive,
  getDriveConfigStatus,
  type AllowedImageMime,
  type DriveUploadResult,
  type FeedbackDrivePayload,
  type FeedbackPhotoPayload,
} from './server/googleDriveAdapter.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB exact
const MAX_NAME_CHARS = 120;
const MAX_ORG_CHARS = 120;
const MAX_MESSAGE_CHARS = 5000;

const ALLOWED_MIMES = new Set<string>(['image/jpeg', 'image/png', 'image/webp']);
const SUBMISSIONS_DIR = path.resolve(process.cwd(), 'data', 'submissions');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: 1,
    fields: 16,
    fieldSize: 64 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isGif = file.mimetype === 'image/gif' || ext === '.gif';
    if (isGif || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(new Error('UNSUPPORTED_IMAGE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

function detectImageType(buffer: Buffer): { mimeType: AllowedImageMime; extension: 'jpg' | 'png' | 'webp' } | null {
  if (buffer.length < 12) {
    return null;
  }

  // Explicitly reject GIF87a / GIF89a signatures
  const asciiHeader6 = buffer.subarray(0, 6).toString('ascii');
  if (asciiHeader6 === 'GIF87a' || asciiHeader6 === 'GIF89a') {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

function sanitizeBaseName(originalName: string): string {
  const rawBase = path.basename(originalName, path.extname(originalName));
  const cleaned = rawBase
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'photo';
}

function parseBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return false;
}

async function persistSubmissionLocally(payload: FeedbackDrivePayload, driveStatus: { delivered: boolean; destination: string; fileRef?: string }) {
  await fs.mkdir(SUBMISSIONS_DIR, { recursive: true });

  let savedPhotoName: string | null = null;
  if (payload.photo) {
    const targetPhotoPath = path.resolve(SUBMISSIONS_DIR, payload.photo.safeFileName);
    if (!targetPhotoPath.startsWith(SUBMISSIONS_DIR + path.sep)) {
      throw new Error('Invalid target photo path.');
    }
    await fs.writeFile(targetPhotoPath, payload.photo.buffer);
    savedPhotoName = payload.photo.safeFileName;
  }

  const record = {
    id: payload.id,
    submittedAt: payload.submittedAt,
    language: payload.language,
    name: payload.name,
    organization: payload.organization,
    rating: payload.rating,
    message: payload.message,
    consentName: payload.consentName,
    consentPhoto: payload.consentPhoto,
    photo: payload.photo
      ? {
          savedFileName: savedPhotoName,
          originalName: payload.photo.originalName,
          mimeType: payload.photo.mimeType,
          sizeBytes: payload.photo.sizeBytes,
        }
      : null,
    driveStatus,
  };

  const recordPath = path.resolve(SUBMISSIONS_DIR, `${payload.id}.json`);
  if (!recordPath.startsWith(SUBMISSIONS_DIR + path.sep)) {
    throw new Error('Invalid target record path.');
  }
  await fs.writeFile(recordPath, JSON.stringify(record, null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ...getDriveConfigStatus(),
    });
  });

  app.post('/api/feedback', (req: Request, res: Response, next: NextFunction) => {
    upload.single('photo')(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({
              ok: false,
              code: 'FILE_TOO_LARGE',
              error: 'Photo must be 10 MB or smaller.',
            });
            return;
          }
          res.status(400).json({
            ok: false,
            code: 'UPLOAD_ERROR',
            error: 'Unable to process uploaded file.',
          });
          return;
        }
        if (err instanceof Error && err.message === 'UNSUPPORTED_IMAGE_TYPE') {
          res.status(415).json({
            ok: false,
            code: 'UNSUPPORTED_IMAGE_TYPE',
            error: 'Only JPG, JPEG, PNG, and WebP images are allowed. GIFs are not supported.',
          });
          return;
        }
        next(err);
        return;
      }
      next();
    });
  }, async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const rawName = typeof body.name === 'string' ? body.name.trim() : '';
      const rawOrg = typeof body.organization === 'string' ? body.organization.trim() : '';
      const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
      const rawLang = typeof body.language === 'string' ? body.language.trim() : 'en';
      const rawRating = body.rating;

      if (!rawName || rawName.length > MAX_NAME_CHARS) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_NAME',
          error: 'Please provide your name (up to 120 characters).',
        });
        return;
      }

      if (rawOrg.length > MAX_ORG_CHARS) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_ORGANIZATION',
          error: 'Organization must be 120 characters or fewer.',
        });
        return;
      }

      if (!rawMessage || rawMessage.length > MAX_MESSAGE_CHARS) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_MESSAGE',
          error: 'Please share your feedback (up to 5,000 characters).',
        });
        return;
      }

      let rating: number | null = null;
      if (rawRating !== undefined && rawRating !== null && String(rawRating).trim() !== '' && String(rawRating).trim() !== 'null') {
        const parsed = Number(rawRating);
        if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
          res.status(400).json({
            ok: false,
            code: 'INVALID_RATING',
            error: 'Rating must be between 1 and 5.',
          });
          return;
        }
        rating = parsed;
      }

      const language: 'en' | 'bn' = rawLang === 'bn' ? 'bn' : 'en';
      const consentName = parseBoolean(body.consentName);
      const consentPhoto = parseBoolean(body.consentPhoto);
      const id = crypto.randomUUID();
      const submittedAt = new Date().toISOString();

      let photoPayload: FeedbackPhotoPayload | null = null;
      if (req.file) {
        const detected = detectImageType(req.file.buffer);
        if (!detected) {
          res.status(415).json({
            ok: false,
            code: 'UNSUPPORTED_IMAGE_TYPE',
            error: 'Only valid JPG, JPEG, PNG, and WebP images are allowed.',
          });
          return;
        }

        const safeBase = sanitizeBaseName(req.file.originalname);
        const safeFileName = `${id}-${safeBase}.${detected.extension}`;

        photoPayload = {
          originalName: path.basename(req.file.originalname).slice(0, 180),
          safeFileName,
          mimeType: detected.mimeType,
          extension: detected.extension,
          sizeBytes: req.file.size,
          buffer: req.file.buffer,
        };
      }

      const payload: FeedbackDrivePayload = {
        id,
        submittedAt,
        language,
        name: rawName,
        organization: rawOrg,
        rating,
        message: rawMessage,
        consentName,
        consentPhoto: photoPayload ? consentPhoto : false,
        photo: photoPayload,
      };

      // Always keep a safe local record first so nothing is lost even if a Drive webhook times out.
      let driveResult: DriveUploadResult = {
        delivered: false,
        destination: 'local-reserved',
      };

      try {
        driveResult = await forwardToGoogleDrive(payload);
        if (driveResult.delivered) {
          console.log('Google Drive webhook delivered:', payload.id);
        }
      } catch (driveError) {
        const message = driveError instanceof Error ? driveError.message : String(driveError);
        console.error('Google Drive forwarding deferred:', message);
        driveResult = {
          delivered: false,
          destination: 'local-reserved',
          error: message,
        };
      }

      // Persist backup locally if Drive is not linked or forwarding failed.
      if (!driveResult.delivered) {
        await persistSubmissionLocally(payload, driveResult);
      }

      res.status(201).json({
        ok: true,
        id: payload.id,
        submittedAt: payload.submittedAt,
        hasPhoto: Boolean(payload.photo),
        storage: driveResult.destination,
      });
    } catch (error) {
      console.error('Feedback submission failed:', error instanceof Error ? error.message : error);
      res.status(500).json({
        ok: false,
        code: 'SERVER_ERROR',
        error: 'Something went wrong while saving your feedback. Please try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err instanceof Error ? err.message : err);
    res.status(500).json({
      ok: false,
      code: 'SERVER_ERROR',
      error: 'An unexpected error occurred.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
