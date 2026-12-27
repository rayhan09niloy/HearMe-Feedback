import { ArrowLeft, ArrowRight, Clock, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AbstractBackdrop } from './components/AbstractBackdrop';
import { ConsentStep } from './components/ConsentStep';
import { Header } from './components/Header';
import { PhotoUploadStep } from './components/PhotoUploadStep';
import { RatingStep } from './components/RatingStep';
import { SuccessView } from './components/SuccessView';
import { COPY } from './content/copy';
import {
  FORM_STEPS,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_ORG_LENGTH,
  STEP_ORDER,
  type FeedbackDraft,
  type Language,
  type StepId,
  type SubmissionResult,
} from './types/feedback';

const INITIAL_DRAFT: FeedbackDraft = {
  name: '',
  organization: '',
  rating: null,
  message: '',
  photoFile: null,
  photoPreviewUrl: null,
  consentName: false,
  consentPhoto: false,
};

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [draft, setDraft] = useState<FeedbackDraft>(INITIAL_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const orgInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const ratingAdvanceTimerRef = useRef<number | null>(null);

  const copy = COPY[language];
  const currentStep: StepId = STEP_ORDER[stepIndex];
  const formStepPosition = FORM_STEPS.indexOf(currentStep); // 0..5 or -1
  const currentStepNumber = formStepPosition >= 0 ? formStepPosition + 1 : 0;
  const showProgress = formStepPosition >= 0;
  const progress = showProgress
    ? currentStepNumber / FORM_STEPS.length
    : currentStep === 'success'
    ? 1
    : 0;

  // Keep HTML lang attribute and title synced when switching languages
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'bn' ? 'Rayhan Ahmed | মতামত' : 'Rayhan Ahmed';
  }, [language]);

  // Track latest preview URL for safe cleanup on unmount
  useEffect(() => {
    previewUrlRef.current = draft.photoPreviewUrl;
  }, [draft.photoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      if (ratingAdvanceTimerRef.current !== null) {
        window.clearTimeout(ratingAdvanceTimerRef.current);
      }
    };
  }, []);

  // Gentle focus on text inputs when entering text steps
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (currentStep === 'name') {
        nameInputRef.current?.focus({ preventScroll: true });
      } else if (currentStep === 'organization') {
        orgInputRef.current?.focus({ preventScroll: true });
      } else if (currentStep === 'message') {
        messageInputRef.current?.focus({ preventScroll: true });
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [currentStep]);

  const cancelPendingRatingAdvance = () => {
    if (ratingAdvanceTimerRef.current !== null) {
      window.clearTimeout(ratingAdvanceTimerRef.current);
      ratingAdvanceTimerRef.current = null;
    }
  };

  const goToStep = useCallback((nextIndex: number, dir: 'forward' | 'backward') => {
    cancelPendingRatingAdvance();
    setError(null);
    setSubmitError(null);
    setDirection(dir);
    setStepIndex(Math.max(0, Math.min(STEP_ORDER.length - 1, nextIndex)));
  }, []);

  const goBack = useCallback(() => {
    if (stepIndex > 0 && currentStep !== 'success') {
      goToStep(stepIndex - 1, 'backward');
    }
  }, [stepIndex, currentStep, goToStep]);

  const validateCurrentStep = useCallback((): boolean => {
    if (currentStep === 'name') {
      const trimmed = draft.name.trim();
      if (!trimmed) {
        setError(copy.name.errorRequired);
        return false;
      }
      if (trimmed.length > MAX_NAME_LENGTH) {
        setError(copy.name.errorTooLong);
        return false;
      }
    }

    if (currentStep === 'organization') {
      if (draft.organization.trim().length > MAX_ORG_LENGTH) {
        setError(copy.organization.errorTooLong);
        return false;
      }
    }

    if (currentStep === 'message') {
      const trimmed = draft.message.trim();
      if (!trimmed) {
        setError(copy.message.errorRequired);
        return false;
      }
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        setError(copy.message.errorTooLong);
        return false;
      }
    }

    setError(null);
    return true;
  }, [currentStep, draft.name, draft.organization, draft.message, copy]);

  const handleContinue = useCallback(() => {
    if (currentStep === 'welcome') {
      goToStep(1, 'forward');
      return;
    }
    if (!validateCurrentStep()) {
      return;
    }
    if (stepIndex < STEP_ORDER.length - 2) {
      goToStep(stepIndex + 1, 'forward');
    }
  }, [currentStep, stepIndex, validateCurrentStep, goToStep]);

  const handleSkip = useCallback(() => {
    setError(null);
    if (currentStep === 'organization') {
      setDraft((prev) => ({ ...prev, organization: '' }));
      goToStep(stepIndex + 1, 'forward');
    } else if (currentStep === 'rating') {
      setDraft((prev) => ({ ...prev, rating: null }));
      goToStep(stepIndex + 1, 'forward');
    } else if (currentStep === 'photo') {
      if (draft.photoPreviewUrl) {
        URL.revokeObjectURL(draft.photoPreviewUrl);
      }
      setDraft((prev) => ({
        ...prev,
        photoFile: null,
        photoPreviewUrl: null,
        consentPhoto: false,
      }));
      goToStep(stepIndex + 1, 'forward');
    }
  }, [currentStep, stepIndex, draft.photoPreviewUrl, goToStep]);

  const handleRatingSelect = useCallback((rating: number) => {
    cancelPendingRatingAdvance();
    setError(null);
    setDraft((prev) => ({ ...prev, rating }));
    // Give enough time for the card color shift & emoji pop to feel joyful
    ratingAdvanceTimerRef.current = window.setTimeout(() => {
      ratingAdvanceTimerRef.current = null;
      setDirection('forward');
      setStepIndex((prev) => (STEP_ORDER[prev] === 'rating' ? prev + 1 : prev));
    }, 440);
  }, []);

  const handlePhotoSelect = useCallback((file: File) => {
    setError(null);
    setDraft((prev) => {
      if (prev.photoPreviewUrl) {
        URL.revokeObjectURL(prev.photoPreviewUrl);
      }
      const nextUrl = URL.createObjectURL(file);
      return {
        ...prev,
        photoFile: file,
        photoPreviewUrl: nextUrl,
      };
    });
  }, []);

  const handlePhotoRemove = useCallback(() => {
    setError(null);
    setDraft((prev) => {
      if (prev.photoPreviewUrl) {
        URL.revokeObjectURL(prev.photoPreviewUrl);
      }
      return {
        ...prev,
        photoFile: null,
        photoPreviewUrl: null,
        consentPhoto: false,
      };
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', draft.name.trim());
      formData.append('organization', draft.organization.trim());
      formData.append('rating', draft.rating !== null ? String(draft.rating) : '');
      formData.append('message', draft.message.trim());
      formData.append('consentName', String(draft.consentName));
      formData.append('consentPhoto', String(Boolean(draft.photoFile) && draft.consentPhoto));
      formData.append('language', language);

      if (draft.photoFile) {
        formData.append('photo', draft.photoFile, draft.photoFile.name);
      }

      const response = await fetch('/api/feedback', {
        method: 'POST',
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as
        | (SubmissionResult & { ok: true })
        | { ok: false; code?: string; error?: string }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        const code = payload && !payload.ok ? payload.code : undefined;
        if (code === 'UNSUPPORTED_IMAGE_TYPE') {
          setSubmitError(copy.photo.errorFormat);
        } else if (code === 'FILE_TOO_LARGE') {
          setSubmitError(copy.photo.errorSize);
        } else {
          setSubmitError(copy.consent.submitErrorGeneric);
        }
        return;
      }

      setResult({
        id: payload.id,
        submittedAt: payload.submittedAt,
        hasPhoto: payload.hasPhoto,
        storage: payload.storage,
      });
      setDirection('forward');
      setStepIndex(STEP_ORDER.indexOf('success'));
    } catch {
      setSubmitError(copy.consent.submitErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, draft, language, copy]);

  const resetForm = useCallback((target: 'welcome' | 'name') => {
    cancelPendingRatingAdvance();
    setDraft((prev) => {
      if (prev.photoPreviewUrl) {
        URL.revokeObjectURL(prev.photoPreviewUrl);
      }
      return INITIAL_DRAFT;
    });
    setResult(null);
    setError(null);
    setSubmitError(null);
    setDirection(target === 'welcome' ? 'backward' : 'forward');
    setStepIndex(STEP_ORDER.indexOf(target));
  }, []);

  // Global keyboard shortcuts (Enter on welcome / rating / photo, 1-5 on rating)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isInteractiveTarget =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'button' ||
        tag === 'select' ||
        target?.getAttribute('role') === 'button' ||
        target?.getAttribute('role') === 'option';

      if (
        currentStep === 'rating' &&
        !isInteractiveTarget &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        if (['1', '2', '3', '4', '5'].includes(event.key)) {
          event.preventDefault();
          handleRatingSelect(Number(event.key));
          return;
        }
      }

      if (
        event.key === 'Enter' &&
        !event.shiftKey &&
        !event.metaKey &&
        !event.ctrlKey &&
        !isInteractiveTarget
      ) {
        if (currentStep === 'welcome' || currentStep === 'rating' || currentStep === 'photo') {
          event.preventDefault();
          handleContinue();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStep, handleRatingSelect, handleContinue]);

  const animClass = direction === 'forward' ? 'animate-step-forward' : 'animate-step-backward';
  const isBangla = language === 'bn';
  const isOptionalStep =
    currentStep === 'organization' || currentStep === 'rating' || currentStep === 'photo';
  const messageChars = draft.message.length;
  const messageOverLimit = messageChars > MAX_MESSAGE_LENGTH;

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-[#F9F9FA] text-[#1A1019] ${
        isBangla ? 'lang-bn' : 'lang-en'
      }`}
    >
      <AbstractBackdrop stepIndex={stepIndex} />

      <Header
        language={language}
        onLanguageChange={(next) => {
          setLanguage(next);
          setError(null);
          setSubmitError(null);
        }}
        copy={copy}
        progress={progress}
        currentStepNumber={currentStepNumber}
        totalSteps={FORM_STEPS.length}
        showProgress={showProgress}
        onBrandClick={() => {
          if (currentStep === 'success') {
            resetForm('welcome');
          } else {
            goToStep(0, 'backward');
          }
        }}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pb-14 pt-24 sm:px-8 sm:pb-16 lg:px-10">
        {currentStep === 'welcome' && (
          <section
            key={`welcome-${language}`}
            className="animate-step-forward mx-auto w-full max-w-xl text-center"
          >
            <h1 className="text-balance text-[clamp(2rem,4.2vw,2.9rem)] font-medium leading-[1.15] tracking-[-0.03em] text-[#1A1019]">
              {copy.welcome.headline}
            </h1>

            <p className="mx-auto mt-4 max-w-[52ch] text-[16px] leading-[1.68] text-[#5B5560] sm:text-[17px]">
              {copy.welcome.body}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3.5">
              <button
                type="button"
                onClick={handleContinue}
                className="focus-ring inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-xl bg-[#1A1019] px-7 text-[15px] font-medium text-white shadow-[0_10px_28px_rgba(26,16,25,0.16)] transition-all duration-150 hover:bg-[#2E202C] active:scale-[0.98]"
              >
                <span>{copy.welcome.startButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="inline-flex items-center gap-1.5 text-[13px] text-[#756E7A]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.welcome.meta}</span>
              </p>
            </div>
          </section>
        )}

        {currentStep !== 'welcome' && currentStep !== 'success' && (
          <section
            key={currentStep}
            className={`${animClass} mx-auto w-full max-w-4xl`}
          >
            {/* Quiet back link on left, explicit Step X of 6 on far right */}
            <div className="mb-5 flex items-center justify-between gap-4 text-[13px] text-[#756E7A]">
              <button
                type="button"
                onClick={goBack}
                className="focus-ring inline-flex items-center gap-1.5 rounded-md py-0.5 pr-1 text-[#5B5560] transition-colors hover:text-[#1A1019]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.common.back}</span>
              </button>

              <span className="font-medium tabular-nums text-[#1A1019]">
                {copy.common.stepLabel(currentStepNumber, FORM_STEPS.length)}
              </span>
            </div>

            {/* Question heading with inline Optional label in same color */}
            <h2 className="text-balance text-[clamp(1.65rem,3.3vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[#1A1019]">
              {currentStep === 'name' && copy.name.question}
              {currentStep === 'organization' && copy.organization.question}
              {currentStep === 'rating' && copy.rating.question}
              {currentStep === 'message' && copy.message.question}
              {currentStep === 'photo' && copy.photo.question}
              {currentStep === 'consent' && copy.consent.question}
              {isOptionalStep && (
                <span className="ml-2.5 inline font-normal text-[#1A1019]">
                  ({copy.common.optional})
                </span>
              )}
            </h2>

            {/* Supporting hint */}
            <p className="mt-2.5 max-w-[58ch] text-[15px] leading-[1.62] text-[#5B5560]">
              {currentStep === 'name' && copy.name.hint}
              {currentStep === 'organization' && copy.organization.hint}
              {currentStep === 'rating' && copy.rating.hint}
              {currentStep === 'message' && copy.message.hint}
              {currentStep === 'photo' && copy.photo.hint}
              {currentStep === 'consent' && copy.consent.hint}
            </p>

            {/* Step input area */}
            <div className="mt-8">
              {currentStep === 'name' && (
                <div>
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={draft.name}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="name"
                    placeholder={copy.name.placeholder}
                    onChange={(event) => {
                      setDraft((prev) => ({ ...prev, name: event.target.value }));
                      if (error) setError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleContinue();
                      }
                    }}
                    className="w-full border-0 border-b-[1.5px] border-[#CBC6CF] bg-transparent pb-3 text-[clamp(1.3rem,2.3vw,1.65rem)] font-normal tracking-[-0.015em] text-[#1A1019] placeholder:text-[#B4ACB8] transition-colors focus:border-[#1A1019] focus:outline-none"
                  />
                  {error && (
                    <p role="alert" className="mt-3 text-[13.5px] text-[#B91C1C]">
                      {error}
                    </p>
                  )}
                </div>
              )}

              {currentStep === 'organization' && (
                <div>
                  <input
                    ref={orgInputRef}
                    type="text"
                    value={draft.organization}
                    maxLength={MAX_ORG_LENGTH}
                    autoComplete="organization"
                    placeholder={copy.organization.placeholder}
                    onChange={(event) => {
                      setDraft((prev) => ({ ...prev, organization: event.target.value }));
                      if (error) setError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleContinue();
                      }
                    }}
                    className="w-full border-0 border-b-[1.5px] border-[#CBC6CF] bg-transparent pb-3 text-[clamp(1.3rem,2.3vw,1.65rem)] font-normal tracking-[-0.015em] text-[#1A1019] placeholder:text-[#B4ACB8] transition-colors focus:border-[#1A1019] focus:outline-none"
                  />
                  {error && (
                    <p role="alert" className="mt-3 text-[13.5px] text-[#B91C1C]">
                      {error}
                    </p>
                  )}
                </div>
              )}

              {currentStep === 'rating' && (
                <RatingStep
                  value={draft.rating}
                  copy={copy}
                  onSelect={handleRatingSelect}
                  onClear={() => {
                    cancelPendingRatingAdvance();
                    setDraft((prev) => ({ ...prev, rating: null }));
                  }}
                />
              )}

              {currentStep === 'message' && (
                <div>
                  {/* Fixed-height AI-prompt-box style textarea (no resize handle, scrolls inside) */}
                  <div className="rounded-2xl border border-[#E4E1E6] bg-white/85 px-4 py-3.5 backdrop-blur-sm transition-all focus-within:border-[#1A1019] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1A1019]/8">
                    <textarea
                      ref={messageInputRef}
                      value={draft.message}
                      maxLength={MAX_MESSAGE_LENGTH}
                      placeholder={copy.message.placeholder}
                      onChange={(event) => {
                        setDraft((prev) => ({ ...prev, message: event.target.value }));
                        if (error) setError(null);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                          event.preventDefault();
                          handleContinue();
                        }
                      }}
                      className="prompt-scroll block h-[176px] w-full resize-none overflow-y-auto border-0 bg-transparent text-[16px] leading-[1.65] text-[#1A1019] placeholder:text-[#ABA3AF] focus:outline-none"
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-3 px-0.5 text-[12.5px] text-[#756E7A]">
                    <span>{copy.message.subHint}</span>
                    <span
                      className={`font-mono tabular-nums ${
                        messageOverLimit ? 'text-[#B91C1C]' : 'text-[#756E7A]'
                      }`}
                    >
                      {messageChars.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}{' '}
                      {copy.message.counterSuffix}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="mt-2.5 text-[13.5px] text-[#B91C1C]">
                      {error}
                    </p>
                  )}
                </div>
              )}

              {currentStep === 'photo' && (
                <PhotoUploadStep
                  photoFile={draft.photoFile}
                  photoPreviewUrl={draft.photoPreviewUrl}
                  error={error}
                  copy={copy}
                  onSelectPhoto={handlePhotoSelect}
                  onRemovePhoto={handlePhotoRemove}
                  onValidationError={(msg) => setError(msg)}
                />
              )}

              {currentStep === 'consent' && (
                <div className="space-y-4">
                  <ConsentStep
                    draft={draft}
                    copy={copy}
                    onToggleName={(value) =>
                      setDraft((prev) => ({ ...prev, consentName: value }))
                    }
                    onTogglePhoto={(value) =>
                      setDraft((prev) => ({ ...prev, consentPhoto: value }))
                    }
                  />

                  {submitError && (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
                    >
                      <span>{submitError}</span>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="focus-ring whitespace-nowrap rounded-md font-medium underline underline-offset-4 hover:opacity-80"
                      >
                        {copy.consent.retryButton}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary action grouped left with inline keycap, Skip pushed to far right */}
            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3.5">
                {currentStep !== 'consent' ? (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="focus-ring inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-[#1A1019] px-6 text-[14.5px] font-medium text-white shadow-[0_6px_18px_rgba(26,16,25,0.12)] transition-all duration-150 hover:bg-[#2E202C] active:scale-[0.98]"
                  >
                    <span>{copy.common.continue}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="focus-ring inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-[#1A1019] px-6 text-[14.5px] font-medium text-white shadow-[0_6px_18px_rgba(26,16,25,0.12)] transition-all duration-150 hover:bg-[#2E202C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {isSubmitting && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {isSubmitting ? copy.common.submitting : copy.common.submit}
                    </span>
                  </button>
                )}

                {currentStep !== 'consent' && currentStep !== 'rating' && (
                  <span className="hidden items-center gap-1.5 text-[12px] text-[#756E7A] sm:inline-flex">
                    <span>{copy.common.pressKeyPrefix}</span>
                    <kbd className="rounded-md border border-[#DCD7E0] bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#463F4B]">
                      {currentStep === 'message'
                        ? copy.common.cmdEnterKey
                        : copy.common.enterKey}
                    </kbd>
                  </span>
                )}
              </div>

              {isOptionalStep && (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="focus-ring h-11 shrink-0 whitespace-nowrap rounded-xl px-2.5 text-[14px] font-medium text-[#6F6875] transition-colors hover:text-[#1A1019]"
                >
                  {copy.common.skip}
                </button>
              )}
            </div>
          </section>
        )}

        {currentStep === 'success' && result && (
          <SuccessView
            draft={draft}
            result={result}
            copy={copy}
            onResetToWelcome={() => resetForm('welcome')}
            onSendAnother={() => resetForm('name')}
          />
        )}
      </main>
    </div>
  );
}
