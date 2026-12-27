import { Check } from 'lucide-react';
import type { CopyDictionary } from '../content/copy';

interface RatingStepProps {
  value: number | null;
  copy: CopyDictionary;
  onSelect: (rating: number) => void;
  onClear: () => void;
}

const SELECTED_STYLES: Record<number, { card: string; badge: string; label: string }> = {
  1: {
    card: 'border-[#F43F5E] bg-[#FFF1F2] shadow-[0_12px_28px_rgba(244,63,94,0.16)]',
    badge: 'border-[#F43F5E] bg-[#F43F5E] text-white',
    label: 'text-[#9F1239]',
  },
  2: {
    card: 'border-[#F59E0B] bg-[#FFFBEB] shadow-[0_12px_28px_rgba(245,158,11,0.16)]',
    badge: 'border-[#F59E0B] bg-[#F59E0B] text-white',
    label: 'text-[#92400E]',
  },
  3: {
    card: 'border-[#0EA5E9] bg-[#F0F9FF] shadow-[0_12px_28px_rgba(14,165,233,0.16)]',
    badge: 'border-[#0EA5E9] bg-[#0EA5E9] text-white',
    label: 'text-[#075985]',
  },
  4: {
    card: 'border-[#10B981] bg-[#ECFDF5] shadow-[0_12px_28px_rgba(16,185,129,0.16)]',
    badge: 'border-[#10B981] bg-[#10B981] text-white',
    label: 'text-[#065F46]',
  },
  5: {
    card: 'border-[#DB2777] bg-[#FDF2F8] shadow-[0_12px_28px_rgba(219,39,119,0.18)]',
    badge: 'border-[#DB2777] bg-[#DB2777] text-white',
    label: 'text-[#9D174D]',
  },
};

export function RatingStep({ value, copy, onSelect, onClear }: RatingStepProps) {
  return (
    <div className="space-y-3.5">
      <div
        role="radiogroup"
        aria-label={copy.rating.question}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-5 sm:gap-3"
      >
        {copy.rating.options.map((option) => {
          const active = value === option.value;
          const theme = SELECTED_STYLES[option.value];

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(option.value)}
              className={`focus-ring group relative flex min-h-[76px] w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 active:scale-[0.98] sm:min-h-[158px] sm:flex-col sm:items-start sm:justify-between sm:p-4 ${
                active
                  ? theme.card
                  : 'border-[#E4E1E6] bg-white/85 backdrop-blur-sm hover:-translate-y-0.5 hover:border-[#C7C1CC] hover:bg-white hover:shadow-[0_8px_22px_rgba(26,16,25,0.06)]'
              }`}
            >
              <div className="flex w-auto shrink-0 items-center justify-between sm:w-full">
                <span
                  aria-hidden="true"
                  className={`inline-block text-[32px] leading-none transition-all duration-200 sm:text-[36px] ${
                    active
                      ? 'animate-emoji-pop grayscale-0 opacity-100'
                      : 'opacity-80 grayscale-[28%] group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0'
                  }`}
                >
                  {option.emoji}
                </span>

                <span
                  className={`hidden h-6 w-6 items-center justify-center rounded-md border font-mono text-[11px] font-medium tabular-nums transition-all duration-200 sm:inline-flex ${
                    active
                      ? theme.badge
                      : 'border-[#E4E1E6] bg-[#F7F6F8] text-[#756E7A] group-hover:border-[#CBC6CF] group-hover:text-[#1A1019]'
                  }`}
                >
                  {active ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : option.value}
                </span>
              </div>

              <div className="min-w-0 flex-1 sm:mt-4 sm:flex-none">
                <p
                  className={`text-[15px] font-medium leading-snug transition-colors ${
                    active ? theme.label : 'text-[#1A1019]'
                  }`}
                >
                  {option.label}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-[#6F6875]">
                  {option.shortDesc}
                </p>
              </div>

              {/* Mobile key/check indicator */}
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-medium tabular-nums transition-all duration-200 sm:hidden ${
                  active
                    ? theme.badge
                    : 'border-[#E4E1E6] bg-[#F7F6F8] text-[#756E7A]'
                }`}
              >
                {active ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : option.value}
              </span>
            </button>
          );
        })}
      </div>

      {value !== null && (
        <div className="flex justify-start pt-0.5">
          <button
            type="button"
            onClick={onClear}
            className="focus-ring rounded-md text-[12.5px] font-medium text-[#6F6875] underline decoration-[#D4CED7] underline-offset-4 transition-colors hover:text-[#1A1019]"
          >
            {copy.rating.clearSelection}
          </button>
        </div>
      )}
    </div>
  );
}
