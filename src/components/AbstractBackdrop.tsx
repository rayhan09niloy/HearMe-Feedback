interface AbstractBackdropProps {
  stepIndex: number;
}

/**
 * Luminous, low-interference atmospheric gradient anchored cleanly in the
 * bottom-right corner (inspired by warm editorial peach-to-magenta light),
 * leaving the primary reading zone pure off-white for crisp legibility.
 */
export function AbstractBackdrop({ stepIndex }: AbstractBackdropProps) {
  const shiftX = (stepIndex % 4) * -18;
  const shiftY = (stepIndex % 3) * -12;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#F9F9FA]"
    >
      {/* Primary soft peach / coral halo blooming up from the bottom-right */}
      <div
        className="aura-layer absolute -bottom-[260px] -right-[220px] h-[680px] w-[900px] rounded-full sm:h-[780px] sm:w-[1060px] lg:-bottom-[290px] lg:-right-[180px] lg:h-[880px] lg:w-[1220px]"
        style={{
          background:
            'radial-gradient(ellipse at 64% 62%, rgba(251, 191, 148, 0.52) 0%, rgba(251, 191, 148, 0.16) 42%, rgba(249, 249, 250, 0) 74%)',
          filter: 'blur(42px)',
          transform: `translate3d(${shiftX}px, ${shiftY}px, 0)`,
        }}
      />

      {/* Core vivid rose-pink aura tucked low in the right corner */}
      <div
        className="aura-layer absolute -bottom-[240px] -right-[140px] h-[540px] w-[680px] rounded-full sm:h-[640px] sm:w-[820px] lg:-bottom-[260px] lg:-right-[100px] lg:h-[720px] lg:w-[920px]"
        style={{
          background:
            'radial-gradient(ellipse at 60% 66%, rgba(244, 63, 142, 0.72) 0%, rgba(236, 72, 153, 0.42) 38%, rgba(244, 114, 182, 0.08) 68%, rgba(249, 249, 250, 0) 80%)',
          filter: 'blur(64px)',
          transform: `translate3d(${shiftX * 1.2}px, ${shiftY * 1.1}px, 0)`,
        }}
      />

      {/* Deep orchid-violet accent glow at the extreme bottom-right edge */}
      <div
        className="aura-layer absolute -bottom-[220px] -right-[160px] h-[440px] w-[500px] rounded-full sm:h-[520px] sm:w-[580px] lg:-bottom-[220px] lg:-right-[120px] lg:h-[580px] lg:w-[640px]"
        style={{
          background:
            'radial-gradient(circle at 65% 68%, rgba(192, 38, 211, 0.48) 0%, rgba(168, 85, 247, 0.22) 45%, rgba(249, 249, 250, 0) 76%)',
          filter: 'blur(68px)',
          transform: `translate3d(${shiftX * 0.7}px, ${shiftY * 1.3}px, 0)`,
        }}
      />

      {/* Soft protective top-left brightness veil so every line of text stays razor sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 28% 36%, rgba(249, 249, 250, 0.78) 0%, rgba(249, 249, 250, 0.34) 46%, rgba(249, 249, 250, 0) 75%)',
        }}
      />
    </div>
  );
}
