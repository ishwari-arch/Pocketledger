import {useRef, useState, type MouseEvent} from 'react';

interface InteractiveProgressBarProps {
  value: number;
  max: number;
  heightClass?: string;
  barBackground: string;
  glowColor?: string;
  label: string;
  spentText: string;
  limitText: string;
  remainingText: string;
  shimmer?: boolean;
  showThresholdTicks?: boolean;
  tooltipAlign?: 'center' | 'right' | 'left';
}

export function InteractiveProgressBar({
  value,
  max,
  heightClass = 'h-3',
  barBackground,
  glowColor = 'rgba(16, 185, 129, 0.45)',
  label,
  spentText,
  limitText,
  remainingText,
  shimmer = true,
  showThresholdTicks = false,
  tooltipAlign = 'center',
}: InteractiveProgressBarProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [ripples, setRipples] = useState<{id: number; x: number; y: number}[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  const rawPct = max > 0 ? (value / max) * 100 : value > 0 ? 100 : 0;
  const displayPct = Math.round(rawPct);
  const clampedWidth = Math.min(Math.max(rawPct, 0), 100);
  const showTooltip = hovered || pinned;

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (rect) {
      seqRef.current += 1;
      const id = seqRef.current;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setRipples((prev) => [...prev, {id, x, y}]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    }
    setPinned((p) => !p);
  };

  const alignClass =
    tooltipAlign === 'left'
      ? 'left-0'
      : tooltipAlign === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      className="relative w-full group/bar"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setPinned(false);
      }}
    >
      {/* Floating Live Details Tooltip */}
      {showTooltip && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute -top-2 -translate-y-full z-30 ${alignClass} min-w-[200px] px-3.5 py-2.5 rounded-2xl bg-[#272333] text-white border border-[#F4C95D]/35 shadow-xl text-[11px] leading-snug modal-panel-enter`}
        >
          <div className="flex items-center justify-between gap-3 font-display font-bold text-xs mb-1">
            <span className="truncate">{label}</span>
            <span className="text-[#F4C95D] tabular-nums shrink-0">{displayPct}%</span>
          </div>
          <div className="flex justify-between gap-3 text-white/80 tabular-nums">
            <span>{spentText}</span>
            <span>of {limitText}</span>
          </div>
          <div className="text-[#D8F5E2] font-semibold mt-0.5 tabular-nums">
            {remainingText}
          </div>
        </div>
      )}

      {/* Interactive Progress Track */}
      <div
        ref={trackRef}
        role="progressbar"
        tabIndex={0}
        aria-valuenow={displayPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${displayPct}% used, ${remainingText}`}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPinned((p) => !p);
          }
        }}
        className={`relative w-full ${heightClass} rounded-full overflow-hidden cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500`}
        style={{
          backgroundColor: 'var(--pl-track)',
          boxShadow: showTooltip ? `0 0 18px ${glowColor}, 0 0 0 2px ${glowColor}` : 'inset 0 1px 2px rgba(0,0,0,0.06)',
          transform: showTooltip ? 'scaleY(1.14)' : 'scaleY(1)',
        }}
      >
        <div
          className={`progress-fill ${shimmer ? 'progress-shimmer' : ''} h-full rounded-full`}
          style={{
            width: `${clampedWidth}%`,
            background: barBackground,
            filter: showTooltip ? 'brightness(1.12)' : 'brightness(1)',
          }}
        />

        {showThresholdTicks && (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute top-0 bottom-0 left-[70%] w-px bg-white/80" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 bottom-0 left-[90%] w-px bg-white/80" />
          </>
        )}

        {/* Click Ripples Inside Progress Track */}
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="pl-bar-ripple"
            style={{left: r.x, top: r.y}}
          />
        ))}
      </div>
    </div>
  );
}
