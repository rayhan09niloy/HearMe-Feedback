export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface FeedbackPhotoPayload {
  originalName: string;
  safeFileName: string;
  mimeType: AllowedImageMime;
  extension: 'jpg' | 'png' | 'webp';
  sizeBytes: number;
  buffer: Buffer;
}

export interface FeedbackDrivePayload {
  id: string;
  submittedAt: string;
  language: 'en' | 'bn';
  name: string;
  organization: string;
  rating: number | null;
  message: string;
  consentName: boolean;
  consentPhoto: boolean;
  photo: FeedbackPhotoPayload | null;
}

export interface DriveUploadResult {
  delivered: boolean;
  destination: 'google-drive-webhook' | 'local-reserved';
  fileRef?: string;
}

/**
 * Reserved Google Drive integration adapter.
 *
 * No visitor sign-in is required on the client. Once you add your server-side
 * Google Drive credentials to the environment (.env), uploaded photos (original
 * uncompressed JPG, JPEG, PNG, or WebP up to 10 MB) and submission metadata
 * are forwarded directly to your Google Drive from here.
 *
 * Supported env vars (see .env.example):
 *   - Option A (quickest): GOOGLE_DRIVE_WEBHOOK_URL (+ optional GOOGLE_DRIVE_WEBHOOK_SECRET)
 *     A Google Apps Script Web App deployed under your Google account that decodes
 *     `photo.base64` with `Utilities.base64Decode()` and calls
 *     `DriveApp.getFolderById(FOLDER_ID).createFile(blob)`.
 *   - Option B (Direct Drive API v3): GOOGLE_DRIVE_FOLDER_ID + GOOGLE_SERVICE_ACCOUNT_JSON_BASE64
 *     Reserved slot below for direct service-account multipart uploads.
 */
export async function forwardToGoogleDrive(
  payload: FeedbackDrivePayload
): Promise<DriveUploadResult> {
  const webhookUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(webhookUrl);
    } catch {
      throw new Error('Configured GOOGLE_DRIVE_WEBHOOK_URL is invalid.');
    }

    if (parsedUrl.protocol !== 'https:') {
      throw new Error('GOOGLE_DRIVE_WEBHOOK_URL must use HTTPS.');
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
      const response = await fetch(parsedUrl.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.GOOGLE_DRIVE_WEBHOOK_SECRET
            ? { 'X-Webhook-Secret': process.env.GOOGLE_DRIVE_WEBHOOK_SECRET }
            : {}),
        },
        body: JSON.stringify({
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
                fileName: payload.photo.safeFileName,
                originalName: payload.photo.originalName,
                mimeType: payload.photo.mimeType,
                sizeBytes: payload.photo.sizeBytes,
                base64: payload.photo.buffer.toString('base64'),
              }
            : null,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Drive webhook responded with HTTP ${response.status}`);
      }

      let fileRef: string | undefined;
      try {
        const json = (await response.json()) as { fileId?: string; id?: string };
        fileRef = json.fileId ?? json.id;
      } catch {
        // Webhook may return plain text "OK"
      }

      return {
        delivered: true,
        destination: 'google-drive-webhook',
        fileRef,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  // Option B — Reserved slot for direct Google Drive API v3 Service Account upload:
  // const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  // const serviceAccountB64 = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64?.trim();
  // if (folderId && serviceAccountB64) {
  //   // Parse JSON credentials, exchange signed JWT for Drive access token,
  //   // and POST multipart upload to https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart
  // }

  return {
    delivered: false,
    destination: 'local-reserved',
  };
}
