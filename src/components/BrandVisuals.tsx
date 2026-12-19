import {useEffect, useRef} from 'react';

export function BrandMark({className = 'w-8 h-8'}: {className?: string}) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#272333" />
      <rect x="6.5" y="10" width="18.5" height="13.5" rx="4" fill="#5B35A6" />
      <path d="M9.5 10.5L13.2 6.6C13.8 6 14.7 5.9 15.4 6.5L21 10.5" fill="#D8F5E2" />
      <rect x="19" y="14.5" width="7.2" height="4.6" rx="2.3" fill="#F8F5FF" />
      <circle cx="22" cy="16.8" r="1.25" fill="#F4C95D" />
    </svg>
  );
}

export function FloatingCoin({className = 'w-10 h-10', symbol = '₹'}: {className?: string; symbol?: string}) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="coinGoldShared" x1="5" y1="4" x2="35" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="50%" stopColor="#F4C95D" />
          <stop offset="100%" stopColor="#C88A12" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="17" fill="url(#coinGoldShared)" />
      <circle cx="20" cy="20" r="13" stroke="#FFFBEB" strokeWidth="1.5" strokeOpacity="0.88" />
      <text
        x="20"
        y="25.5"
        textAnchor="middle"
        fill="#78350F"
        fontSize="15"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {symbol}
      </text>
    </svg>
  );
}

/**
 * Cute reactive animated wallet mascot for hero & Pocket AI.
 * Supports a dedicated maroon variant exclusively for the Pocket AI chatbot.
 */
export function PocketMascot({
  mood = 'happy',
  variant = 'default',
  className = 'w-14 h-14',
}: {
  mood?: 'happy' | 'nervous' | 'emergency' | 'proud';
  variant?: 'default' | 'maroon';
  className?: string;
}) {
  const bodyColor =
    variant === 'maroon'
      ? '#801F3F'
      : mood === 'emergency'
        ? '#DC2626'
        : mood === 'nervous'
          ? '#D97706'
          : mood === 'proud'
            ? '#2F9E66'
            : '#5B35A6';
  const topColor =
    variant === 'maroon'
      ? '#56132A'
      : mood === 'emergency'
        ? '#991B1B'
        : mood === 'nervous'
          ? '#B45309'
          : mood === 'proud'
            ? '#1E7A4D'
            : '#432482';
  const cheekColor =
    variant === 'maroon'
      ? '#FBE1E5'
      : mood === 'emergency'
        ? '#FCA5A5'
        : mood === 'nervous'
          ? '#FFE6C7'
          : '#D8F5E2';
  const billColor = variant === 'maroon' ? '#F4C95D' : '#D8F5E2';

  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      {/* Floating coin */}
      <circle cx="20" cy="18" r="6" fill="#F4C95D" />
      <circle cx="20" cy="18" r="4" stroke="#FFFBEB" strokeWidth="1.2" />
      {(mood === 'proud' || variant === 'maroon') && (
        <path
          d="M58 14L59.5 18.5L64 20L59.5 21.5L58 26L56.5 21.5L52 20L56.5 18.5L58 14Z"
          fill="#F4C95D"
        />
      )}
      {/* Tiny bill peeking out */}
      <rect x="28" y="20" width="24" height="14" rx="3" fill={billColor} transform="rotate(-6 28 20)" />
      {/* Wallet Body */}
      <rect x="14" y="28" width="52" height="38" rx="13" fill={bodyColor} />
      <path d="M14 38C14 32.5 18.5 28 24 28H56C61.5 28 66 32.5 66 38V39H14V38Z" fill={topColor} />
      {/* Clasp */}
      <rect x="52" y="42" width="18" height="11" rx="5.5" fill="#F8F5FF" />
      <circle cx="58" cy="47.5" r="2.6" fill="#F4C95D" />
      {/* Eyes */}
      {mood === 'happy' || mood === 'proud' || variant === 'maroon' ? (
        <>
          <circle cx="29" cy="47" r="2.8" fill="#FFFFFF" />
          <circle cx="42" cy="47" r="2.8" fill="#FFFFFF" />
          <circle cx="29.8" cy="46.4" r="1.2" fill="#272333" />
          <circle cx="42.8" cy="46.4" r="1.2" fill="#272333" />
        </>
      ) : mood === 'nervous' ? (
        <>
          <path d="M26 47H32" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="42" cy="47" r="2.8" fill="#FFFFFF" />
          <circle cx="42" cy="47.5" r="1.2" fill="#272333" />
        </>
      ) : (
        <>
          <path d="M26.5 44.5L31.5 49.5M31.5 44.5L26.5 49.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M39.5 44.5L44.5 49.5M44.5 44.5L39.5 49.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {/* Cheeks */}
      <ellipse cx="25" cy="52" rx="2.8" ry="1.6" fill={cheekColor} opacity="0.78" />
      <ellipse cx="46" cy="52" rx="2.8" ry="1.6" fill={cheekColor} opacity="0.78" />
      {/* Mouth */}
      {mood === 'happy' || mood === 'proud' || variant === 'maroon' ? (
        <path d="M31 54.5C33.2 57.2 37.8 57.2 40 54.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      ) : mood === 'nervous' ? (
        <path d="M31 56C33 54 35 57.5 37 55.5C38.5 54 40 56 41 55" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M31 57C33.5 54 37.5 54 40 57" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function EmptyWalletIllustration({className = 'w-36 h-28'}: {className?: string}) {
  return (
    <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
      <ellipse cx="70" cy="100" rx="46" ry="9" fill="#5B35A6" opacity="0.08" />
      <circle cx="42" cy="34" r="12" fill="#FFE6C7" />
      <circle cx="42" cy="34" r="9" stroke="#F4C95D" strokeWidth="1.6" strokeOpacity="0.85" />
      <path d="M98 46C106 37 115 39 114 48C109 53 102 52 98 46Z" fill="#D8F5E2" />
      <path d="M98 46C95 36 101 29 108 32C108 39 104 45 98 46Z" fill="#6EE7B7" />
      <path d="M98 46V60" stroke="#2F9E66" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="34" y="54" width="72" height="44" rx="14" fill="#5B35A6" />
      <path d="M40 54H100C103.314 54 106 56.6863 106 60V65H34V60C34 56.6863 36.6863 54 40 54Z" fill="#432482" />
      <rect x="78" y="69" width="32" height="16" rx="8" fill="#F8F5FF" />
      <circle cx="88" cy="77" r="4" fill="#F4C95D" />
      <circle cx="52" cy="76" r="2.2" fill="#D8F5E2" />
      <circle cx="64" cy="76" r="2.2" fill="#D8F5E2" />
      <path d="M54 83.5C56.2 85.4 59.8 85.4 62 83.5" stroke="#D8F5E2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Lightweight zero-dependency canvas confetti burst for savings goal celebrations.
 */
export function ConfettiBurst({triggerKey}: {triggerKey: number}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const colors = ['#5B35A6', '#A78BFA', '#F4C95D', '#86EFAC', '#FDBA74', '#93C5FD', '#F9A8D4'];
    const particles = Array.from({length: 90}, () => ({
      x: width / 2 + (Math.random() - 0.5) * 180,
      y: height * 0.35 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 11,
      vy: -(Math.random() * 8 + 4),
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2,
      life: 1,
    }));

    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.rotation += p.vRot;
        p.life -= 0.012;
        if (p.life > 0) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      if (alive > 0) {
        frame = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey]);

  if (triggerKey <= 0) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] w-full h-full"
    />
  );
}
