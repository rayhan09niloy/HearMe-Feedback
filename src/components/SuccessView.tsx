import { Check } from 'lucide-react';
import type { CopyDictionary } from '../content/copy';
import type { FeedbackDraft, SubmissionResult } from '../types/feedback';

interface SuccessViewProps {
  draft: FeedbackDraft;
  result: SubmissionResult;
  copy: CopyDictionary;
  onResetToWelcome: () => void;
  onSendAnother: () => void;
}

export function SuccessView({
  draft,
  result,
  copy,
  onResetToWelcome,
  onSendAnother,
}: SuccessViewProps) {
  const hasPhoto = Boolean(draft.photoFile);
  const effectivePhotoConsent = hasPhoto && draft.consentPhoto;

  const consentSummary =
    draft.consentName && effectivePhotoConsent
      ? copy.success.consentBoth
      : draft.consentName
      ? copy.success.consentNameOnly
      : effectivePhotoConsent
      ? copy.success.consentPhotoOnly
      : copy.success.consentPrivate;

  const shortRef = result.id.slice(0, 8).toUpperCase();

  return (
    <div className="animate-step-forward mx-auto w-full max-w-lg text-center">
      <div className="animate-ring-expand mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#1A1019] text-white">
        <Check className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
      </div>

      <h1 className="text-balance text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.03em] text-[#1A1019]">
        {copy.success.headline(draft.name.trim() || 'friend')}
      </h1>

      <p className="mx-auto mt-4 max-w-[46ch] text-[16px] leading-[1.65] text-[#5B5560]">
        {copy.success.body}
      </p>

      <p className="mt-3 text-[14.5px] font-medium text-[#1A1019]">
        {copy.success.signoff}
      </p>

      <div className="mt-9 rounded-2xl border border-[#E4E1E6] bg-white/80 p-5 text-left backdrop-blur-md">
        <p className="text-[12px] font-medium text-[#756E7A]">
          {copy.success.summaryHeading}
        </p>

        <dl className="mt-3 divide-y divide-[#F0EDF2] text-[13.5px]">
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.summaryNameLabel}</dt>
            <dd className="truncate font-medium text-[#1A1019]">{draft.name.trim()}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.summaryOrgLabel}</dt>
            <dd className="truncate text-[#1A1019]">
              {draft.organization.trim() || copy.success.summaryNotProvided}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.summaryRatingLabel}</dt>
            <dd className="font-mono tabular-nums text-[#1A1019]">
              {draft.rating !== null ? `${draft.rating} / 5` : copy.success.summarySkipped}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.summaryPhotoLabel}</dt>
            <dd className="text-[#1A1019]">
              {hasPhoto ? copy.success.summaryPhotoAttached : copy.success.summaryNotProvided}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.summaryConsentLabel}</dt>
            <dd className="text-right text-[#1A1019]">{consentSummary}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-[#5B5560]">{copy.success.referenceLabel}</dt>
            <dd className="font-mono text-[12px] tabular-nums text-[#756E7A]">{shortRef}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onResetToWelcome}
          className="focus-ring inline-flex h-11 items-center whitespace-nowrap rounded-xl bg-[#1A1019] px-6 text-[14px] font-medium text-white transition-all duration-150 hover:bg-[#2E202C] active:scale-[0.98]"
        >
          {copy.success.backToWelcome}
        </button>

        <button
          type="button"
          onClick={onSendAnother}
          className="focus-ring h-11 whitespace-nowrap rounded-xl px-4 text-[14px] font-medium text-[#5B5560] transition-colors hover:bg-white/80 hover:text-[#1A1019]"
        >
          {copy.success.sendAnother}
        </button>
      </div>
    </div>
  );
}
