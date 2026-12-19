import {useEffect, useRef} from 'react';

interface DropCoin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  flipPhase: number;
  flipSpeed: number;
  wobble: number;
  life: number;
  maxLife: number;
  symbol: string;
}

interface TabSprinkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  isStar: boolean;
}

const SPRINKLE_COLORS = ['#5B35A6', '#A78BFA', '#6EE7B7', '#F4C95D', '#FDBA74', '#93C5FD'];

export interface CoinDropEvent {
  key: number;
  originX?: number;
  originY?: number;
}

/**
 * Triggers a joyful shower of dropping golden coins and soft lavender/mint/gold
 * sprinkles whenever the user switches navigation tabs.
 * Uses a single fixed pointer-events-none canvas that auto-cleans when idle.
 */
export function CoinDropOverlay({
  event,
  currencySymbol = '₹',
}: {
  event: CoinDropEvent;
  currencySymbol?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coinsRef = useRef<DropCoin[]>([]);
  const sprinklesRef = useRef<TabSprinkle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (event.key <= 0) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Spawn 11 golden coins dropping softly across the viewport
    const coinCount = 11;
    for (let i = 0; i < coinCount; i += 1) {
      const spreadX = (width / (coinCount + 1)) * (i + 1) + (Math.random() - 0.5) * 60;
      coinsRef.current.push({
        x: Math.max(24, Math.min(width - 24, spreadX)),
        y: -24 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 42,
        vy: 190 + Math.random() * 140,
        size: 13 + Math.random() * 7,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 4.5 + Math.random() * 3.5,
        wobble: (Math.random() - 0.5) * 1.6,
        life: 0,
        maxLife: 1.55 + Math.random() * 0.55,
        symbol: currencySymbol,
      });
    }

    // Cap active coins so rapid tab clicking stays silky smooth
    if (coinsRef.current.length > 36) {
      coinsRef.current.splice(0, coinsRef.current.length - 36);
    }

    // Spawn delicate pastel + gold sprinkles radiating from the clicked tab
    const ox = event.originX ?? Math.min(200, width * 0.25);
    const oy = event.originY ?? 180;
    const sprinkleCount = 16;
    for (let i = 0; i < sprinkleCount; i += 1) {
      const angle = (Math.PI * 2 * i) / sprinkleCount + (Math.random() - 0.5) * 0.45;
      const speed = 70 + Math.random() * 120;
      sprinklesRef.current.push({
        x: ox + (Math.random() - 0.5) * 28,
        y: oy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.35,
        color: SPRINKLE_COLORS[i % SPRINKLE_COLORS.length],
        isStar: i % 2 === 0,
      });
    }
    if (sprinklesRef.current.length > 72) {
      sprinklesRef.current.splice(0, sprinklesRef.current.length - 72);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Draw dropping golden coins
      const coins = coinsRef.current;
      for (let i = coins.length - 1; i >= 0; i -= 1) {
        const c = coins[i];
        c.life += dt;
        if (c.life >= c.maxLife || c.y > window.innerHeight + 48) {
          coins.splice(i, 1);
          continue;
        }
        c.vy += 320 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.flipPhase += c.flipSpeed * dt;

        const progress = c.life / c.maxLife;
        const alpha = progress > 0.72 ? (1 - progress) / 0.28 : 1;
        const scaleX = Math.max(0.24, Math.abs(Math.cos(c.flipPhase)));

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(c.x, c.y);
        ctx.rotate(c.wobble * 0.14 * Math.sin(c.flipPhase * 0.6));
        ctx.scale(scaleX, 1);

        // Soft golden halo
        ctx.shadowColor = 'rgba(244, 201, 93, 0.55)';
        ctx.shadowBlur = 10;

        // Coin rim
        const grad = ctx.createLinearGradient(-c.size, -c.size, c.size, c.size);
        grad.addColorStop(0, '#FEF08A');
        grad.addColorStop(0.5, '#F4C95D');
        grad.addColorStop(1, '#B45309');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.size, 0, Math.PI * 2);
        ctx.fill();

        // Inner bevel ring
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, c.size * 0.74, 0, Math.PI * 2);
        ctx.stroke();

        // Embossed currency symbol
        ctx.fillStyle = '#78350F';
        ctx.font = `800 ${Math.round(c.size * 0.96)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.symbol, 0, 1);

        ctx.restore();
      }

      // Draw tab click sprinkles & diamond sparkles
      const sprinkles = sprinklesRef.current;
      for (let i = sprinkles.length - 1; i >= 0; i -= 1) {
        const s = sprinkles[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sprinkles.splice(i, 1);
          continue;
        }
        s.vy += 190 * dt;
        s.vx *= 0.97;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vRot * dt;

        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;

        if (s.isStar) {
          const r = s.size * 1.15;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
          ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
          ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
          ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
          ctx.fill();
        } else {
          ctx.fillRect(-s.size * 0.65, -s.size * 0.26, s.size * 1.3, s.size * 0.52);
        }
        ctx.restore();
      }

      if (coins.length > 0 || sprinkles.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    if (rafRef.current === null) {
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      // Keep running smoothly across rapid clicks; cleanup on unmount below
    };
  }, [event.key, event.originX, event.originY, currencySymbol]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[59] w-full h-full"
    />
  );
}
