import {useEffect} from 'react';

const SPARK_COLORS = ['#5B35A6', '#A78BFA', '#F4C95D', '#6EE7B7', '#FDBA74'];

/**
 * Global non-blocking click ripple & sparkle burst system.
 * Triggers soft ripples on interactive controls and tiny sparkle bursts on primary actions.
 * Cleans up every spawned DOM element automatically after animation finishes.
 */
export function ClickEffects() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        'button, a, [role="button"], [role="progressbar"], .pl-card-hover',
      );
      if (!interactive) return;

      const rect = interactive.getBoundingClientRect();
      const size = Math.min(180, Math.max(54, Math.max(rect.width, rect.height) * 0.65));

      const ripple = document.createElement('span');
      ripple.className = 'pl-ripple-circle no-print';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 650);

      // Extra sparkle burst on important CTAs, nav tabs, and goal/profile saves
      const wantsSparkle = Boolean(
        interactive.hasAttribute('data-sparkle-cta') ||
          interactive.getAttribute('aria-current') !== null ||
          interactive.classList.contains('bg-[#5B35A6]') ||
          interactive.classList.contains('bg-emerald-600'),
      );

      if (wantsSparkle) {
        const sparkCount = 7;
        for (let i = 0; i < sparkCount; i += 1) {
          const spark = document.createElement('span');
          spark.className = 'pl-spark-burst no-print';
          const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.4;
          const dist = 28 + Math.random() * 26;
          spark.style.left = `${e.clientX}px`;
          spark.style.top = `${e.clientY}px`;
          spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
          spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
          const col = SPARK_COLORS[i % SPARK_COLORS.length];
          spark.innerHTML = `<svg viewBox="0 0 12 12" fill="${col}" width="10" height="10"><path d="M6 0C6.5 3.6 8.4 5.5 12 6C8.4 6.5 6.5 8.4 6 12C5.5 8.4 3.6 6.5 0 6C3.6 5.5 5.5 3.6 6 0Z"/></svg>`;
          document.body.appendChild(spark);
          window.setTimeout(() => spark.remove(), 680);
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown, {passive: true});
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return null;
}
