import type {CSSProperties, MouseEvent} from 'react';

const canUseTilt = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia?.('(pointer: coarse)').matches) return false;
  return true;
};

/**
 * Lightweight mouse-driven 3D tilt + cursor-following glow handlers that mutate
 * CSS variables directly on the target element without triggering React re-renders.
 */
export function getTiltHandlers(maxDeg = 5.5, liftPx = -5) {
  return {
    onMouseMove: (e: MouseEvent<HTMLElement>) => {
      if (!canUseTilt()) return;
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const px = relX / rect.width;
      const py = relY / rect.height;
      const rotY = (px - 0.5) * maxDeg * 2;
      const rotX = (0.5 - py) * maxDeg * 2;
      el.style.setProperty('--tilt-x', `${rotX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${rotY.toFixed(2)}deg`);
      el.style.setProperty('--tilt-lift', `${liftPx}px`);
      el.style.setProperty('--cursor-x', `${relX.toFixed(0)}px`);
      el.style.setProperty('--cursor-y', `${relY.toFixed(0)}px`);
    },
    onMouseLeave: (e: MouseEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
      el.style.setProperty('--tilt-lift', '0px');
    },
  };
}

export function staggerStyle(index: number, stepMs = 80): CSSProperties {
  return {animationDelay: `${Math.min(index * stepMs, 640)}ms`};
}
