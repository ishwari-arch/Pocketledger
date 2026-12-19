import {useEffect, useRef} from 'react';

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  grow: number;
  rotation: number;
  vRot: number;
  age: number;
  maxAge: number;
  color: string;
  isSpark: boolean;
}

const LIGHT_COLORS = [
  'rgba(91, 53, 166, 0.34)',
  'rgba(167, 139, 250, 0.45)',
  'rgba(134, 239, 172, 0.5)',
  'rgba(244, 201, 93, 0.48)',
  'rgba(147, 197, 253, 0.45)',
];

const DARK_COLORS = [
  'rgba(167, 139, 250, 0.52)',
  'rgba(196, 181, 253, 0.48)',
  'rgba(110, 231, 183, 0.45)',
  'rgba(244, 201, 93, 0.46)',
  'rgba(147, 197, 253, 0.42)',
];

/**
 * High-FPS interactive cursor smoke & magical dust trail.
 * Uses a single fixed pointer-events-none canvas, throttled spawning,
 * hard particle cap, and strict <= 1.85s lifetime cleanup.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function CursorSmokeTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || isReduced || window.innerWidth < 768) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, {passive: true});

    const particles: SmokeParticle[] = [];
    const MAX_PARTICLES = 96;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let lastSpawnTime = 0;
    let lastX = -999;
    let lastY = -999;

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          particles.splice(i, 1);
          continue;
        }

        const lifeProgress = p.age / p.maxAge;
        const alpha = (1 - lifeProgress) * (1 - lifeProgress);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.size += p.grow * dt;
        p.rotation += p.vRot * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, alpha);

        if (p.isSpark) {
          // Tiny glowing 4-point diamond sparkle
          const r = p.size * 0.55;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
          ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
          ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
          ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
          ctx.fill();
        } else {
          // Soft magical drifting smoke puff
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    const spawnAt = (x: number, y: number, speedX: number, speedY: number) => {
      const isDark = document.documentElement.classList.contains('dark');
      const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
      const count = 2;

      for (let i = 0; i < count; i += 1) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        const isSpark = Math.random() < 0.34;
        const color = palette[Math.floor(Math.random() * palette.length)];
        particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: speedX * 0.12 + (Math.random() - 0.5) * 28,
          vy: speedY * 0.12 - Math.random() * 24 - 6,
          size: isSpark ? Math.random() * 7 + 5 : Math.random() * 9 + 7,
          grow: isSpark ? -2 : Math.random() * 14 + 10,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.2,
          age: 0,
          maxAge: isSpark ? 0.65 + Math.random() * 0.45 : 1.05 + Math.random() * 0.72, // Guaranteed <= 1.8s
          color,
          isSpark,
        });
      }
      startLoop();
    };

    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);

      if (now - lastSpawnTime < 22 || dist < 5) return;
      lastSpawnTime = now;
      const speedX = Math.max(-140, Math.min(140, dx * 3));
      const speedY = Math.max(-140, Math.min(140, dy * 3));
      lastX = e.clientX;
      lastY = e.clientY;
      spawnAt(e.clientX, e.clientY, speedX, speedY);
    };

    window.addEventListener('mousemove', onMove, {passive: true});

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', resize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[55] w-full h-full"
    />
  );
}
