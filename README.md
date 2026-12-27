# HearMe Feedback

HearMe Feedback is a bilingual, consent-aware feedback form built with React and Express. It gives clients and collaborators a calm, one-minute experience for sharing their name, organization, recommendation rating, written feedback, and an optional photo.

The interface is available in English and Bangla, and each submission can be kept private or attributed publicly according to the contributor's consent choices.

<img width="1916" height="921" alt="image" src="https://github.com/user-attachments/assets/99041996-ddc3-485d-9d59-8c5f37991fe1" />

## Why It Exists

Written feedback is most useful when it is easy to give and respectful of the contributor. This project makes feedback collection more personal than a traditional form by guiding visitors through a short, focused flow instead of presenting every field at once.

It also separates a public display decision from data collection: a respondent chooses whether their name and photo may be shown publicly, while the original feedback remains available to the project owner for review.

## Features

- Bilingual English and Bangla interface
- Guided, step-by-step submission flow
- Optional organization, rating, and photo fields
- Separate consent controls for name and photo publication
- In-browser photo preview and validation
- JPG, JPEG, PNG, and WebP uploads up to 10 MB
- Express API with server-side validation and MIME signature checks
- Automatic local backup when Google Drive forwarding is unavailable
- Optional forwarding to Google Drive through a Google Apps Script web app
- Responsive interface with keyboard and form navigation support

## Technology

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- Express
- Multer
- Google Apps Script or Google Drive service-account integration hooks

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or Bun

### Installation

```bash
git clone <repository-url>
cd EXP-my-feedback-form
npm install
```

### Environment Variables

Create a local `.env` file, or copy the provided example:

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Available variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | Local server port. Defaults to `3000`. |
| `NODE_ENV` | No | Set to `production` to serve the built Vite files. |
| `GOOGLE_DRIVE_WEBHOOK_URL` | No | Google Apps Script web app URL for forwarding submissions. |
| `GOOGLE_DRIVE_WEBHOOK_SECRET` | No | Optional secret sent as `X-Webhook-Secret` with webhook requests. |
| `GOOGLE_DRIVE_FOLDER_ID` | No | Reserved for direct service-account integration. |
| `GOOGLE_SERVICE_ACCOUNT_JSON_BASE64` | No | Reserved for direct service-account integration. |

The Gemini and app URL values in `.env.example` are optional hosting-platform settings and are not required by the core feedback flow.

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

To create and serve the production build:

```bash
npm run build
NODE_ENV=production npm start
```

PowerShell:

```powershell
npm run build
$env:NODE_ENV = "production"
npm start
```

No database or external account is required for basic local use.

## Submission and Storage Behavior

When a visitor submits the form, the server:

1. Validates the name, organization, rating, feedback text, and photo.
2. Verifies that an uploaded image is a genuine JPG, PNG, or WebP file.
3. Creates a unique submission ID.
4. Attempts to forward the submission to the configured Google Drive webhook.
5. Keeps a local backup if forwarding fails or is not configured.

Local records are written under:

```text
data/submissions/
```

Each submission is stored as a JSON file. Uploaded photos are stored as separate image files in the same directory.

If a Google Apps Script webhook is configured successfully, the webhook receives the submission metadata and the photo as base64-encoded data. The server only creates a local backup when the webhook delivery does not complete successfully.

> Treat the `data/` directory as private application data. Do not commit submission records or photos to source control. Add appropriate backup, retention, access-control, and deletion procedures before using this project with real respondents.

## Connect Google Apps Script

The project includes a webhook adapter for forwarding submission metadata and optional photos to Google Drive. The simplest setup is to deploy a Google Apps Script web app and set its HTTPS URL in `.env`.

### 1. Create the Apps Script

In Google Drive:

1. Create a destination folder for feedback submissions.
2. Open **Apps Script** and create a new project.
3. Replace the default code with the following example:

```javascript
function doPost(request) {
  try {
    var payload = JSON.parse(request.postData.contents);
    var folder = DriveApp.getFolderById("YOUR_GOOGLE_DRIVE_FOLDER_ID");
    var submissionFolder = folder.createFolder(
      payload.id + "_" + (payload.submittedAt || "submitted")
        .replace(/[:.]/g, "-")
    );

    submissionFolder.createFile(
      payload.id + ".json",
      JSON.stringify(payload, null, 2),
      MimeType.PLAIN_TEXT
    );

    if (payload.photo && payload.photo.base64) {
      var bytes = Utilities.base64Decode(payload.photo.base64);
      var blob = Utilities.newBlob(
        bytes,
        payload.photo.mimeType,
        payload.photo.fileName
      );
      submissionFolder.createFile(blob);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, id: payload.id }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: false,
        error: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

Replace `YOUR_GOOGLE_DRIVE_FOLDER_ID` with the folder ID from the Drive folder URL.

The destination folder must be accessible to the Google account that executes the script. After the first deployment, review and approve the requested Google Drive and Apps Script permissions.

This example stores Drive data, but it does not inspect `X-Webhook-Secret`. Google Apps Script web app requests do not reliably expose custom headers through `e`; if secret validation is required, use a signed parameter or a separate server-side proxy.

### 2. Deploy the Web App

1. In Apps Script, select **Deploy** > **New deployment**.
2. Choose **Web app**.
3. Set **Who has access** to the option appropriate for your deployment.
4. Deploy the script and copy the web app URL.

### 3. Configure the Project

Add the web app URL to `.env`:

```dotenv
GOOGLE_DRIVE_WEBHOOK_URL="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
GOOGLE_DRIVE_WEBHOOK_SECRET=""
```

Restart the server. `GET /api/health` reports whether a webhook URL is configured.

To verify the connection, submit the form once and confirm that a folder containing a JSON submission file appears in the configured Drive folder. If you uploaded a photo, confirm that the image file appears in the same folder.

The direct Google Drive service-account option is reserved in the adapter and is not currently implemented. Use the Apps Script webhook option for the current integration.

## API

### Health Check

```http
GET /api/health
```

Example response:

```json
{
  "ok": true,
  "driveConfigured": true
}
```

### Submit Feedback

```http
POST /api/feedback
Content-Type: multipart/form-data
```

Fields:

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `name` | text | Yes | 120 characters or fewer |
| `organization` | text | No | 120 characters or fewer |
| `rating` | text or number | No | Integer from 1 to 5 |
| `message` | text | Yes | 5,000 characters or fewer |
| `language` | text | No | `en` or `bn`; defaults to `en` |
| `consentName` | text | No | Boolean |
| `consentPhoto` | text | No | Boolean |
| `photo` | file | No | JPG, JPEG, PNG, or WebP; 10 MB or smaller |

Successful responses return HTTP `201` with an ID, submission timestamp, photo status, and storage destination.

## Consent and Privacy

The consent choices are collected independently:

- Name consent controls whether the contributor's name and organization may be attributed publicly.
- Photo consent controls whether the uploaded photo may be used publicly.
- A respondent may submit without giving either type of consent.

These choices are stored with the submission and forwarded in the webhook payload. They are not a replacement for a legally appropriate privacy policy or consent process in production.

Before publishing feedback, independently review applicable permissions, privacy requirements, and the respondent's stated consent.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the Express and Vite development server |
| `npm run build` | Create the production frontend build in `dist/` |
| `npm start` | Start the server |
| `npm run preview` | Preview the Vite build |
| `npm run lint` | Run the TypeScript type checker |

## Project Structure

```text
src/
  components/       Feedback flow and presentation components
  content/          English and Bangla copy
  types/            Shared TypeScript types
server/
  googleDriveAdapter.ts
server.ts           Express API and local submission storage
data/submissions/   Local submission backups
dist/               Production frontend build
```

## Limitations

- The direct Google Drive service-account upload path is not implemented.
- Local backups are unencrypted and should not be deployed as publicly accessible files.
- The project does not include authentication, an admin dashboard, analytics, or a submission retention workflow.
- The optional webhook secret is a shared-header mechanism and should not be treated as a complete authentication system.
- Publishing or displaying testimonials remains the responsibility of the project owner.

## Contributing

A formal contribution policy has not been established yet. Before contributing, please open an issue or contact the maintainer to discuss the proposed change.

## License

This project is licensed under the MIT License.
