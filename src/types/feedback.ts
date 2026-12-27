export type Language = 'en' | 'bn';

export type StepId =
  | 'welcome'
  | 'name'
  | 'organization'
  | 'rating'
  | 'message'
  | 'photo'
  | 'consent'
  | 'success';

export interface FeedbackDraft {
  name: string;
  organization: string;
  rating: number | null;
  message: string;
  photoFile: File | null;
  photoPreviewUrl: string | null;
  consentName: boolean;
  consentPhoto: boolean;
}

export interface SubmissionResult {
  id: string;
  submittedAt: string;
  hasPhoto: boolean;
  storage: string;
}

export const STEP_ORDER: StepId[] = [
  'welcome',
  'name',
  'organization',
  'rating',
  'message',
  'photo',
  'consent',
  'success',
];

export const FORM_STEPS: StepId[] = [
  'name',
  'organization',
  'rating',
  'message',
  'photo',
  'consent',
];

export const MAX_NAME_LENGTH = 120;
export const MAX_ORG_LENGTH = 120;
export const MAX_MESSAGE_LENGTH = 5000;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_PHOTO_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
