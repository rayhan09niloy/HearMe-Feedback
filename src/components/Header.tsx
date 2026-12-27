import { Check, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CopyDictionary } from '../content/copy';
import type { Language } from '../types/feedback';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  copy: CopyDictionary;
  progress: number; // 0 to 1
  currentStepNumber: number; // 1..6 when inside form
  totalSteps: number;
  showProgress: boolean;
  onBrandClick: () => void;
}

const LANGUAGES: Language[] = ['en', 'bn'];

export function Header({
  language,
  onLanguageChange,
  copy,
  progress,
  currentStepNumber,
  totalSteps,
  showProgress,
  onBrandClick,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* Accessible full-width progress bar with clear thickness and rounded end */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-valuenow={showProgress ? currentStepNumber : 0}
        aria-label={
          showProgress
            ? copy.common.progressAriaLabel(currentStepNumber, totalSteps)
            : copy.brand
        }
        className="mt-[3px] h-[5px] w-full overflow-hidden bg-[#1A1019]/10"
      >
        <div
          className="h-full origin-left rounded-r-full bg-[#1A1019] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            width: `${showProgress ? clampedProgress * 100 : 0}%`,
          }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Rayhan Ahmed avatar (square with 1.6px border & soft radius) + name */}
        <button
          type="button"
          onClick={onBrandClick}
          className="focus-ring flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[12px] py-1 pr-2 transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 shrink-0 overflow-hidden rounded-[10px] border-[1.6px] border-[#1A1019]/20 bg-white">
            <img
              src={copy.avatarUrl}
              alt={copy.brand}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="text-[14.5px] font-medium tracking-[-0.015em] text-[#1A1019]">
            {copy.brand}
          </span>
        </button>

        {/* Persistent top-right language dropdown */}
        <div ref={dropdownRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={copy.languageLabel}
            className="focus-ring flex h-9 items-center gap-2 whitespace-nowrap rounded-[10px] border border-[#E4E1E6] bg-white/85 px-3 text-[13px] font-medium text-[#1A1019] backdrop-blur-md transition-colors hover:border-[#CBC6CF] hover:bg-white"
          >
            <Globe className="h-3.5 w-3.5 text-[#5B5560]" aria-hidden="true" />
            <span>{copy.languageNames[language]}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#756E7A] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label={copy.languageLabel}
              className="animate-soft-pop absolute right-0 mt-2 w-36 overflow-hidden rounded-xl border border-[#E4E1E6] bg-white/95 p-1 shadow-[0_14px_34px_rgba(26,16,25,0.1)] backdrop-blur-md"
            >
              {LANGUAGES.map((lang) => {
                const active = lang === language;
                return (
                  <button
                    key={lang}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onLanguageChange(lang);
                      setOpen(false);
                    }}
                    className={`focus-ring flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                      lang === 'bn' ? 'lang-bn' : 'lang-en'
                    } ${
                      active
                        ? 'bg-[#F3F1F4] font-medium text-[#1A1019]'
                        : 'text-[#5B5560] hover:bg-[#F9F8FA] hover:text-[#1A1019]'
                    }`}
                  >
                    <span>{copy.languageNames[lang]}</span>
                    {active && <Check className="h-3.5 w-3.5 text-[#1A1019]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
