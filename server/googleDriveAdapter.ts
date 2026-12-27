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
  error?: string;
}

export function getDriveConfigStatus() {
  const rawUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL?.trim() ?? '';
  const hasSecret = Boolean(process.env.GOOGLE_DRIVE_WEBHOOK_SECRET?.trim());

  let urlFormatValid = false;
  let isAppsScript = false;
  let isExecUrl = false;
  let warning: string | null = null;

  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      urlFormatValid = parsed.protocol === 'https:';
      isAppsScript = parsed.hostname === 'script.google.com';
      isExecUrl = !isAppsScript || parsed.pathname.endsWith('/exec');

      if (!urlFormatValid) {
        warning = 'GOOGLE_DRIVE_WEBHOOK_URL must start with https://';
      } else if (isAppsScript && parsed.pathname.endsWith('/dev')) {
        warning = 'You pasted the /dev test URL. Deploy as a Web App and use the /exec URL instead.';
      } else if (isAppsScript && !parsed.pathname.endsWith('/exec')) {
        warning = 'Google Apps Script URL should end with /exec (not /edit).';
      }
    } catch {
      warning = 'GOOGLE_DRIVE_WEBHOOK_URL is not a valid URL.';
    }
  }

  return {
    driveConfigured: Boolean(rawUrl),
    hasSecret,
    urlFormatValid,
    isAppsScript,
    isExecUrl,
    warning,
  };
}

/**
 * Reserved Google Drive integration adapter.
 *
 * Important Google Apps Script notes:
 * 1. Apps Script `doPost(e)` CANNOT read custom HTTP headers like `X-Webhook-Secret`.
 *    Because of that, this adapter sends `secret` inside the JSON body (so
 *    `JSON.parse(e.postData.contents).secret` works natively) AND still sets
 *    the `X-Webhook-Secret` header for non-Apps-Script webhooks.
 * 2. Apps Script often returns HTTP 200 with an HTML sign-in or error page when
 *    deployment access isn't set to "Anyone" or the script throws. We explicitly
 *    reject HTML responses and `{ ok: false }` / `{ error: ... }` payloads so
 *    failures are never silently marked as delivered.
 */
export async function forwardToGoogleDrive(
  payload: FeedbackDrivePayload
): Promise<DriveUploadResult> {
  const webhookUrl = process.env.GOOGLE_DRIVE_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.GOOGLE_DRIVE_WEBHOOK_SECRET?.trim() ?? '';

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
    const timeout = setTimeout(() => controller.abort(), 45_000);

    try {
      const response = await fetch(parsedUrl.toString(), {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
          ...(webhookSecret ? { 'X-Webhook-Secret': webhookSecret } : {}),
        },
        body: JSON.stringify({
          ...(webhookSecret ? { secret: webhookSecret } : {}),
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

      const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
      const rawText = await response.text();

      if (!response.ok) {
        throw new Error(`Drive webhook responded with HTTP ${response.status}`);
      }

      // Detect Google Sign-In HTML or Apps Script unhandled exception HTML pages
      const looksLikeHtml =
        contentType.includes('text/html') || /^\s*<!doctype html|^\s*<html/i.test(rawText);

      if (looksLikeHtml) {
        if (/accounts\.google\.com/i.test(response.url) || /Sign in|ServiceLogin/i.test(rawText)) {
          throw new Error(
            'Apps Script redirected to Google Sign-In. Deploy the Web App with "Who has access: Anyone" and redeploy a new version.'
          );
        }
        throw new Error(
          'Apps Script returned an HTML error page instead of JSON. Check Executions in Apps Script for the exact error.'
        );
      }

      let fileRef: string | undefined;
      if (rawText.trim()) {
        try {
          const json = JSON.parse(rawText) as {
            ok?: boolean;
            success?: boolean;
            status?: string;
            error?: string;
            message?: string;
            fileId?: string;
            id?: string;
          };

          if (json.ok === false || json.success === false || json.status === 'error') {
            throw new Error(
              `Apps Script rejected submission: ${json.error || json.message || 'unknown error'}`
            );
          }

          fileRef = json.fileId ?? json.id;
        } catch (parseErr) {
          // Only rethrow if it was our explicit rejection error above
          if (parseErr instanceof Error && parseErr.message.startsWith('Apps Script rejected')) {
            throw parseErr;
          }
          // Otherwise plain text response like "OK" or "Success" is allowed
        }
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

  return {
    delivered: false,
    destination: 'local-reserved',
  };
}
