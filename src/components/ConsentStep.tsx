import { Check, Lock } from 'lucide-react';
import type { CopyDictionary } from '../content/copy';
import type { FeedbackDraft } from '../types/feedback';

interface ConsentStepProps {
  draft: FeedbackDraft;
  copy: CopyDictionary;
  onToggleName: (value: boolean) => void;
  onTogglePhoto: (value: boolean) => void;
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || '?';
}

export function ConsentStep({
  draft,
  copy,
  onToggleName,
  onTogglePhoto,
}: ConsentStepProps) {
  const hasPhoto = Boolean(draft.photoFile && draft.photoPreviewUrl);
  const showName = draft.consentName;
  const showPhoto = hasPhoto && draft.consentPhoto;

  const displayName = showName
    ? draft.name.trim() || copy.consent.previewAnonymous
    : copy.consent.previewAnonymous;

  const displayOrg = showName
    ? draft.organization.trim() || ''
    : copy.consent.previewHiddenOrg;

  const noticeText =
    showName && showPhoto
      ? copy.consent.previewPublicNotice
      : showName
      ? copy.consent.previewPartialNameNotice
      : showPhoto
      ? copy.consent.previewPartialPhotoNotice
      : copy.consent.previewPrivateNotice;

  const previewQuote = draft.message.trim() || copy.consent.previewFallbackQuote;
  const truncatedQuote =
    previewQuote.length > 210 ? `${previewQuote.slice(0, 207).trimEnd()}…` : previewQuote;

  return (
    <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start lg:gap-8">
      <div className="space-y-3 lg:col-span-6">
        <label className="group flex cursor-pointer items-start gap-3.5 rounded-2xl border border-[#E4E1E6] bg-white/85 p-4 backdrop-blur-sm transition-all hover:border-[#C7C1CC] hover:bg-white has-[:checked]:border-[#1A1019] has-[:checked]:bg-white has-[:checked]:shadow-[0_8px_24px_rgba(26,16,25,0.06)]">
          <input
            type="checkbox"
            checked={draft.consentName}
            onChange={(event) => onToggleName(event.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              draft.consentName
                ? 'border-[#1A1019] bg-[#1A1019] text-white'
                : 'border-[#CBC6CF] bg-white group-hover:border-[#1A1019]/50'
            }`}
          >
            {draft.consentName && <Check className="animate-check-draw h-3.5 w-3.5 stroke-[2.5]" />}
          </span>
          <span className="space-y-1">
            <span className="block text-[15px] font-medium text-[#1A1019]">
              {copy.consent.nameTitle}
            </span>
            <span className="block text-[13.5px] leading-relaxed text-[#5B5560]">
              {copy.consent.nameDesc}
            </span>
          </span>
        </label>

        <label
          className={`group flex items-start gap-3.5 rounded-2xl border p-4 backdrop-blur-sm transition-all ${
            hasPhoto
              ? 'cursor-pointer border-[#E4E1E6] bg-white/85 hover:border-[#C7C1CC] hover:bg-white has-[:checked]:border-[#1A1019] has-[:checked]:bg-white has-[:checked]:shadow-[0_8px_24px_rgba(26,16,25,0.06)]'
              : 'cursor-not-allowed border-[#ECE9EE] bg-white/55 opacity-75'
          }`}
        >
          <input
            type="checkbox"
            disabled={!hasPhoto}
            checked={hasPhoto && draft.consentPhoto}
            onChange={(event) => onTogglePhoto(event.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              hasPhoto && draft.consentPhoto
                ? 'border-[#1A1019] bg-[#1A1019] text-white'
                : 'border-[#CBC6CF] bg-white'
            }`}
          >
            {hasPhoto && draft.consentPhoto && (
              <Check className="animate-check-draw h-3.5 w-3.5 stroke-[2.5]" />
            )}
          </span>
          <span className="space-y-1">
            <span className="block text-[15px] font-medium text-[#1A1019]">
              {copy.consent.photoTitle}
            </span>
            <span className="block text-[13.5px] leading-relaxed text-[#5B5560]">
              {hasPhoto ? copy.consent.photoDesc : copy.consent.photoDisabledDesc}
            </span>
          </span>
        </label>
      </div>

      {/* Real-time public preview card */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-[#E4E1E6] bg-white/90 backdrop-blur-md">
          <div className="p-6">
            <blockquote className="break-words text-[20px] font-normal leading-[1.5] tracking-[-0.015em] text-[#1A1019]">
              “{truncatedQuote}”
            </blockquote>

            <div className="mt-6 flex items-center gap-3.5 border-t border-[#ECE9EE] pt-4">
              {showPhoto && draft.photoPreviewUrl ? (
                <img
                  src={draft.photoPreviewUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="animate-soft-pop h-11 w-11 shrink-0 rounded-[10px] border-[1.6px] border-[#1A1019]/15 object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#F1EFF3] text-[13px] font-medium text-[#5B5560]"
                >
                  {showName ? getInitials(draft.name) : '?'}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-medium text-[#1A1019]">
                  {displayName}
                </p>
                {(displayOrg || draft.rating !== null) && (
                  <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#5B5560]">
                    {displayOrg && <span className="truncate">{displayOrg}</span>}
                    {displayOrg && draft.rating !== null && (
                      <span aria-hidden="true">·</span>
                    )}
                    {draft.rating !== null && (
                      <span className="font-mono tabular-nums">{draft.rating}/5</span>
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex min-h-[52px] items-center justify-center gap-2 bg-[#1A1019] px-5 py-3.5 text-center text-[13px] font-medium text-[#F9F9FA]">
            {!showName && !showPhoto && (
              <Lock className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
            )}
            <span>{noticeText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
