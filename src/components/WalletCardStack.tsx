import {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'framer-motion';
import {
  BarChart3,
  Calculator,
  Grid2x2,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import {SECTION_ORDER, SECTION_THEMES} from '../data/sectionThemes';
import type {NavView} from '../types/ledger';
import {BrandMark} from './BrandVisuals';

export interface WalletStatMap {
  overview: string;
  categories: string;
  transactions: string;
  planner: string;
  savings: string;
  analytics: string;
  tools: string;
  profile: string;
}

const SECTION_ICONS: Record<NavView, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  categories: Grid2x2,
  transactions: ReceiptText,
  planner: SlidersHorizontal,
  savings: PiggyBank,
  analytics: BarChart3,
  tools: Calculator,
  profile: User,
};

function CardChipIcon({className = 'w-6 h-4'}: {className?: string}) {
  return (
    <svg viewBox="0 0 28 20" fill="none" aria-hidden="true" className={className}>
      <rect x="0.75" y="0.75" width="26.5" height="18.5" rx="3.5" fill="url(#chipGrad)" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      <path d="M9 1v18M19 1v18M1 7h8M19 7h8M1 13h8M19 13h8M9 10h10" stroke="rgba(120,53,15,0.45)" strokeWidth="0.9" />
      <defs>
        <linearGradient id="chipGrad" x1="0" y1="0" x2="28" y2="20">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F4C95D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Desktop Wallet Card-Stack Sidebar Navigation:
 * - Overlapping payment cards (aspect 1.58:1, rounded-2xl, 44px vertical offset)
 * - Active card slides out 24px right, lifts with glow & holographic shimmer sweep
 * - Hovering the stack fans cards out with spring easing + subtle 3D tilt (rotateX 6deg)
 * - Clicking a card runs a crisp "card swipe" impulse then scrolls to its section
 */
export function DesktopWalletSidebar({
  activeView,
  statsMap,
  onSelectView,
  isDemoMode,
  onToggleDemoMode,
  onResetDemo,
}: {
  activeView: NavView;
  statsMap: WalletStatMap;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onResetDemo: () => void;
}) {
  const reduced = useReducedMotion();
  const [hoveredStack, setHoveredStack] = useState(false);
  const [swipingId, setSwipingId] = useState<NavView | null>(null);
  const activeIdx = SECTION_ORDER.indexOf(activeView);

  // Calculate wallet stack height so footer sits cleanly below overlapping cards
  const cardWidth = 216;
  const cardHeight = Math.round(cardWidth / 1.58); // ~137px
  const baseOffset = hoveredStack ? 58 : 44;
  const activeExtraGap = hoveredStack ? 86 : 74;
  const totalHeight =
    (SECTION_ORDER.length - 1) * baseOffset + cardHeight + (activeIdx < SECTION_ORDER.length - 1 ? activeExtraGap : 10);

  const handleCardClick = (view: NavView, el: HTMLButtonElement) => {
    const rect = el.getBoundingClientRect();
    setSwipingId(view);
    window.setTimeout(() => setSwipingId((curr) => (curr === view ? null : curr)), 380);
    onSelectView(view, {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
  };

  return (
    <aside className="no-print hidden lg:flex lg:flex-col lg:w-[292px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen z-40 px-4 py-5 bg-[var(--pl-glass-nav)] backdrop-blur-xl border-r border-[var(--pl-border)]">
      {/* Brand Header */}
      <button
        type="button"
        onClick={(e) => handleCardClick('overview', e.currentTarget)}
        className="flex items-center gap-3 px-2 mb-5 text-left cursor-pointer group shrink-0"
      >
        <div className="logo-shimmer rounded-2xl shrink-0 shadow-md transition-transform duration-300 group-hover:scale-105">
          <BrandMark className="w-9 h-9" />
        </div>
        <div className="min-w-0">
          <span className="logo-shimmer inline-block rounded font-display text-xl font-extrabold tracking-tight text-[var(--pl-ink)] leading-none">
            PocketLedger
          </span>
          <span className="block text-[11px] font-medium text-[var(--pl-ink-muted)] mt-1">
            Wallet Card Navigation
          </span>
        </div>
      </button>

      {/* Overlapping Wallet Card Stack */}
      <div data-lenis-prevent className="flex-1 overflow-y-auto overflow-x-visible no-scrollbar pt-1 pb-4">
        <div
          className="relative w-full transition-all duration-300"
          style={{
            height: `${totalHeight}px`,
            perspective: '1000px',
          }}
          onMouseEnter={() => setHoveredStack(true)}
          onMouseLeave={() => setHoveredStack(false)}
        >
          <motion.div
            className="relative w-full h-full"
            style={{transformStyle: 'preserve-3d'}}
            animate={
              reduced
                ? undefined
                : {rotateX: hoveredStack ? 6 : 0}
            }
            transition={{type: 'spring', stiffness: 260, damping: 24}}
          >
            {SECTION_ORDER.map((id, idx) => {
              const theme = SECTION_THEMES[id];
              const Icon = SECTION_ICONS[id];
              const isActive = id === activeView;
              const isSwiping = swipingId === id;

              // Tuck cards neatly below the active card so the active card's full face is readable
              const pushDown = idx > activeIdx ? activeExtraGap : 0;
              const yPos = idx * baseOffset + pushDown;
              const xTarget = isSwiping ? 44 : isActive ? 24 : hoveredStack ? 6 : 0;

              return (
                <motion.button
                  key={id}
                  type="button"
                  data-sparkle-cta="true"
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`${theme.label} — ${statsMap[id]}`}
                  onClick={(e) => handleCardClick(id, e.currentTarget)}
                  initial={false}
                  animate={{
                    y: yPos,
                    x: xTarget,
                    scale: isSwiping ? 1.04 : isActive ? 1.03 : 0.99,
                    rotateZ: isSwiping ? 3.5 : hoveredStack && !isActive ? (idx - activeIdx) * 0.45 : 0,
                  }}
                  transition={
                    reduced
                      ? {duration: 0}
                      : {
                          type: 'spring',
                          stiffness: isSwiping ? 420 : 290,
                          damping: isSwiping ? 18 : 22,
                          mass: 0.85,
                        }
                  }
                  whileTap={reduced ? undefined : {scale: 0.97}}
                  className="group absolute left-1 top-0 rounded-[16px] overflow-hidden text-left cursor-pointer border border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
                  style={{
                    width: `${cardWidth}px`,
                    aspectRatio: '1.58 / 1',
                    background: theme.cardGradient,
                    zIndex: isActive ? 40 : idx + 1,
                    boxShadow: isActive
                      ? `0 18px 36px -10px ${theme.glowColor}, 0 0 0 1px rgba(255,255,255,0.48) inset, 0 0 26px -4px ${theme.glowColor}`
                      : '0 8px 18px -10px rgba(39, 35, 51, 0.38), 0 1px 0 rgba(255,255,255,0.34) inset',
                  }}
                >
                  {/* Subtle glass sheen across every card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0.04)_44%,rgba(0,0,0,0.14)_100%)]"
                  />

                  {/* Holographic shimmer sweep on active card */}
                  {isActive && !reduced && (
                    <div aria-hidden="true" className="wallet-holo-shimmer" />
                  )}

                  {/* Card Face Layout */}
                  <div className="relative z-10 h-full p-3 flex flex-col justify-between text-white">
                    {/* Top peeking strip visible even when tucked inside wallet stack */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[10.5px] font-semibold tracking-wider text-white/90 truncate">
                          {theme.cardLabel}
                        </span>
                      </div>
                      <span className="font-mono text-[9.5px] text-white/75 shrink-0 tabular-nums">
                        {theme.lastFour}
                      </span>
                    </div>

                    {/* Full face details shown clearly on active card */}
                    <div className="flex items-center justify-between gap-2 my-auto">
                      <CardChipIcon className="w-6 h-4 shrink-0 drop-shadow-sm" />
                      <div className="w-7 h-7 rounded-lg bg-white/18 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5 text-white" />
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-[9px] uppercase tracking-wider text-white/70 leading-none">
                          {theme.shortLabel}
                        </span>
                        <span className="block font-display text-[13.5px] font-extrabold text-white leading-tight truncate mt-0.5 tabular-nums">
                          {statsMap[id]}
                        </span>
                      </div>
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="w-4 h-4 text-white/75 shrink-0">
                        <path d="M8.5 16.5a6.5 6.5 0 010-9M12 18.5a9.5 9.5 0 010-13M15.5 20a12.5 12.5 0 010-16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Compact Demo Mode Footer */}
      <div className="pt-3 border-t border-[var(--pl-border)] shrink-0">
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border text-[11px] ${
            isDemoMode
              ? 'bg-amber-500/14 border-amber-500/35 text-amber-800 dark:text-amber-200'
              : 'bg-[var(--pl-surface-muted)] border-[var(--pl-border)] text-[var(--pl-ink-muted)]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold truncate">
            <Sparkles className="w-3.5 h-3.5 text-[#F4C95D] shrink-0" />
            {isDemoMode ? 'Demo Active' : 'Judge Demo'}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleDemoMode}
              className="px-2.5 py-1 rounded-full bg-[var(--pl-ink)] text-[var(--pl-canvas)] text-[10px] font-bold hover:opacity-90 cursor-pointer"
            >
              {isDemoMode ? 'Exit' : 'Try'}
            </button>
            {isDemoMode && (
              <button
                type="button"
                onClick={onResetDemo}
                title="Reset demo data"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-black/10 dark:bg-white/10 hover:bg-black/20 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

/**
 * Mobile Bottom Wallet Bar: horizontal swipeable carousel of mini payment cards
 * where the active card centers and enlarges smoothly.
 */
export function MobileWalletBar({
  activeView,
  statsMap,
  onSelectView,
}: {
  activeView: NavView;
  statsMap: WalletStatMap;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Partial<Record<NavView, HTMLButtonElement | null>>>({});

  // Keep active card smoothly centered in horizontal bottom carousel
  useEffect(() => {
    const el = itemRefs.current[activeView];
    const container = scrollRef.current;
    if (!el || !container) return;
    const left = el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2;
    container.scrollTo({left, behavior: 'smooth'});
  }, [activeView]);

  return (
    <nav
      aria-label="Mobile wallet card navigation"
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-[var(--pl-glass-nav)]/95 backdrop-blur-xl border-t border-[var(--pl-border)] shadow-[0_-10px_30px_-14px_rgba(39,35,51,0.22)]"
    >
      <div
        ref={scrollRef}
        className="flex items-center gap-2.5 px-4 py-2 overflow-x-auto no-scrollbar snap-x snap-mandatory"
      >
        {SECTION_ORDER.map((id) => {
          const theme = SECTION_THEMES[id];
          const Icon = SECTION_ICONS[id];
          const active = id === activeView;
          return (
            <button
              key={id}
              ref={(el) => {
                itemRefs.current[id] = el;
              }}
              type="button"
              data-sparkle-cta="true"
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onSelectView(id, {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
              }}
              className="relative shrink-0 snap-center rounded-[12px] overflow-hidden text-left cursor-pointer border border-white/35 transition-all duration-300"
              style={{
                width: active ? '132px' : '108px',
                height: active ? '62px' : '50px',
                background: theme.cardGradient,
                opacity: active ? 1 : 0.78,
                transform: active ? 'translateY(-4px)' : 'translateY(0)',
                boxShadow: active
                  ? `0 10px 22px -6px ${theme.glowColor}, 0 0 0 1px rgba(255,255,255,0.4) inset`
                  : '0 4px 10px -6px rgba(0,0,0,0.35)',
              }}
            >
              {active && <div aria-hidden="true" className="wallet-holo-shimmer" />}
              <div className="relative z-10 h-full px-2.5 py-1.5 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9px] text-white/85 truncate">
                    {theme.shortLabel}
                  </span>
                  <Icon className="w-3 h-3 shrink-0 text-white/95" />
                </div>
                <span className="font-display text-[11px] font-bold leading-none truncate tabular-nums">
                  {statsMap[id]}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
