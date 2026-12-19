import {useEffect, useRef} from 'react';
import {FloatingCoin} from './BrandVisuals';

const SPARKLES = [
  {top: '10%', left: '14%', size: 11, color: '#7C3AED', dur: '4.6s', delay: '0.2s'},
  {top: '15%', left: '62%', size: 10, color: '#2DD4BF', dur: '5.2s', delay: '1.1s'},
  {top: '8%', left: '84%', size: 12, color: '#F4C95D', dur: '4.4s', delay: '2.0s'},
  {top: '32%', left: '76%', size: 9, color: '#F9A8D4', dur: '5.6s', delay: '0.7s'},
  {top: '48%', left: '91%', size: 10, color: '#7C3AED', dur: '4.8s', delay: '2.4s'},
  {top: '66%', left: '72%', size: 11, color: '#F4C95D', dur: '5.1s', delay: '1.3s'},
  {top: '82%', left: '88%', size: 12, color: '#2DD4BF', dur: '4.7s', delay: '0.5s'},
  {top: '74%', left: '18%', size: 9, color: '#F9A8D4', dur: '5.5s', delay: '2.8s'},
];

/**
 * Fixed cinematic background featuring:
 * - Full-screen section gradient that smoothly transitions via CSS variables (800ms)
 * - Fixed left ~50% smoky layer with 3 large blurred gradient blobs (purple/teal/pink by default)
 * - Organic 20-30s infinite alternate drift/scale animations (transform only)
 * - SVG feTurbulence + feDisplacementMap for smoky edges
 * - mix-blend-mode: screen, blur(80px), and 4% film-grain overlay
 */
export function AmbientBackground({
  currencySymbol = '₹',
  scrollProgress = 0,
}: {
  currencySymbol?: string;
  scrollProgress?: number;
}) {
  const scrollShiftRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-only scroll shift & hue rotation for the left smoke blobs
  useEffect(() => {
    const el = scrollShiftRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const tx = Math.sin(scrollProgress * Math.PI * 2) * 32;
    const ty = (scrollProgress - 0.5) * -90;
    const hueDeg = Math.round(scrollProgress * 22);
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    el.style.filter = `hue-rotate(${hueDeg}deg)`;
  }, [scrollProgress]);

  // Subtle mouse parallax on desktop for floating coins & sparkles
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const update = () => {
      rafId = 0;
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * -18;
      targetY = (e.clientY / window.innerHeight - 0.5) * -14;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('mousemove', onMove, {passive: true});
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Hidden SVG filter for organic smoky edges */}
      <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
        <defs>
          <filter id="pl-smoke-turb" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.022"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="38"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Smoothly transitioning section page gradient (800ms via @property CSS vars) */}
      <div
        className="absolute inset-0 transition-all duration-[800ms]"
        style={{
          background:
            'linear-gradient(135deg, var(--section-bg-a) 0%, var(--section-bg-b) 100%)',
        }}
      />

      {/* FIXED LEFT ~50% SMOKE BACKGROUND with 3 large blurred blobs + SVG displacement */}
      <div
        className="smoke-wrapper-light fixed inset-y-0 left-0 w-full md:w-[58%] lg:w-[52%] overflow-visible"
        style={{
          maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 58%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 58%, rgba(0,0,0,0) 100%)',
        }}
      >
        <div
          ref={scrollShiftRef}
          className="absolute inset-0 will-change-transform transition-[filter] duration-700"
          style={{
            transform: 'translate3d(var(--smoke-shift-x, 0px), var(--smoke-shift-y, 0px), 0)',
          }}
        >
          {/* SVG turbulent displacement container */}
          <div
            className="absolute -inset-[12%]"
            style={{
              filter: 'url(#pl-smoke-turb)',
              willChange: 'transform',
            }}
          >
            {/* Blob 1: Purple (#7C3AED default) */}
            <div
              className="smoke-blob smoke-blob-1"
              style={{
                top: '-6%',
                left: '-10%',
                width: 'min(48vw, 560px)',
                height: 'min(48vw, 560px)',
                background:
                  'radial-gradient(circle at 42% 45%, var(--smoke-c1) 0%, color-mix(in srgb, var(--smoke-c1) 62%, transparent) 42%, transparent 74%)',
                opacity: 0.72,
              }}
            />

            {/* Blob 2: Teal (#2DD4BF default) */}
            <div
              className="smoke-blob smoke-blob-2"
              style={{
                top: '28%',
                left: '6%',
                width: 'min(44vw, 520px)',
                height: 'min(44vw, 520px)',
                background:
                  'radial-gradient(circle at 55% 48%, var(--smoke-c2) 0%, color-mix(in srgb, var(--smoke-c2) 58%, transparent) 44%, transparent 74%)',
                opacity: 0.66,
              }}
            />

            {/* Blob 3: Soft Pink (#F9A8D4 default) */}
            <div
              className="smoke-blob smoke-blob-3"
              style={{
                bottom: '-8%',
                left: '-6%',
                width: 'min(46vw, 540px)',
                height: 'min(46vw, 540px)',
                background:
                  'radial-gradient(circle at 48% 55%, var(--smoke-c3) 0%, color-mix(in srgb, var(--smoke-c3) 62%, transparent) 45%, transparent 75%)',
                opacity: 0.72,
              }}
            />
          </div>
        </div>
      </div>

      {/* Subtle balanced glow on right side for depth without washing out content */}
      <div
        className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-35 dark:opacity-25 blur-[90px] will-change-transform transition-colors duration-[800ms]"
        style={{
          background: 'radial-gradient(circle, var(--smoke-c2) 0%, transparent 70%)',
        }}
      />

      {/* Parallax depth wrapper for subtle floating gold coins & sparkles */}
      <div ref={parallaxRef} className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform">
        <FloatingCoin
          symbol={currencySymbol}
          className="hidden lg:block absolute top-[14%] right-[4%] w-10 h-10 opacity-[0.18] dark:opacity-[0.2] animate-bg-coin"
        />
        <FloatingCoin
          symbol={currencySymbol}
          className="hidden xl:block absolute bottom-[16%] right-[5%] w-11 h-11 opacity-[0.16] dark:opacity-[0.18] animate-bg-coin-alt"
        />
        {SPARKLES.map((s, i) => (
          <svg
            key={`spark-${i}`}
            viewBox="0 0 24 24"
            className="animate-sparkle-rand absolute"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              color: s.color,
              opacity: 0.55,
              filter: `drop-shadow(0 0 4px ${s.color})`,
              ['--sp-dur' as string]: s.dur,
              ['--sp-delay' as string]: s.delay,
            }}
          >
            <path
              d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
              fill="currentColor"
            />
          </svg>
        ))}
      </div>

      {/* Subtle geometric ledger grid */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.025] dark:opacity-[0.045]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="ledgerGrid" width="84" height="84" patternUnits="userSpaceOnUse">
            <path d="M 84 0 L 0 0 0 84" fill="none" stroke="#5B35A6" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="1.4" fill="#5B35A6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ledgerGrid)" />
      </svg>

      {/* 4% Film-grain overlay */}
      <div className="paper-grain absolute inset-0" />
    </div>
  );
}
