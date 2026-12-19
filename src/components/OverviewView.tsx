import {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Flame,
  HeartPulse,
  PiggyBank,
  Plus,
  ReceiptText,
  Sparkles,
  TrendingUp,
  Trophy,
  Wallet,
} from 'lucide-react';
import {
  CURRENCIES,
  HERO_ROTATING_LINES,
  HERO_WALLET_IMAGE,
  STUDENT_DESK_IMAGE,
} from '../data/defaults';
import {useAnimatedNumber} from '../hooks/useAnimatedNumber';
import type {LedgerDataset, NavView, Transaction} from '../types/ledger';
import {formatMoney, getFirstName, type DashboardStats} from '../utils/analytics';
import {getTiltHandlers, staggerStyle} from '../utils/tilt';
import {BrandMark, FloatingCoin, PocketMascot} from './BrandVisuals';
import {CategoryGlyph} from './CategoryGlyph';
import {IllustrationImage} from './IllustrationImage';
import {InteractiveProgressBar} from './InteractiveProgressBar';
import {MagneticButton, ScrollReveal} from './MotionPrimitives';
import {PaymentMethodIcon} from './PaymentMethodIcon';

interface OverviewViewProps {
  dataset: LedgerDataset;
  stats: DashboardStats;
  pulseKey: number;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onOpenAddExpense: (categoryId?: string) => void;
  onSelectView: (view: NavView) => void;
  onFilterByCategory: (categoryId: string) => void;
  onViewTransaction: (tx: Transaction) => void;
}

const HERO_SPARKLES = [
  {className: '-top-2 left-[14%] w-4 h-4 text-[#F4C95D]', dur: '3.6s', delay: '0s'},
  {className: 'top-[12%] -right-2 w-5 h-5 text-[#5B35A6]', dur: '4.1s', delay: '0.8s'},
  {className: 'top-[44%] -left-4 w-3.5 h-3.5 text-[#F4C95D]', dur: '3.4s', delay: '1.5s'},
  {className: 'bottom-[24%] -right-3 w-4 h-4 text-[#6EE7B7]', dur: '4.4s', delay: '2.1s'},
  {className: '-top-5 right-[24%] w-3.5 h-3.5 text-[#A78BFA]', dur: '3.9s', delay: '0.4s'},
  {className: 'bottom-[10%] left-[10%] w-3 h-3 text-[#F4C95D]', dur: '4.7s', delay: '1.9s'},
];

export function OverviewView({
  dataset,
  stats,
  pulseKey,
  isDemoMode,
  onToggleDemoMode,
  onOpenAddExpense,
  onSelectView,
  onFilterByCategory,
  onViewTransaction,
}: OverviewViewProps) {
  const {profile, categories, transactions} = dataset;
  const currency = profile.currency;
  const symbol = CURRENCIES[currency]?.symbol ?? '₹';
  const firstName = getFirstName(profile.fullName);

  const [lineIndex, setLineIndex] = useState(0);
  const kpiTilt = getTiltHandlers(5, -5);
  const catTilt = getTiltHandlers(4.5, -5);
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const {scrollYProgress: heroProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], [0, -56]);
  const heroImgScale = useTransform(heroProgress, [0, 1], [1, 1.045]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setLineIndex((i) => (i + 1) % HERO_ROTATING_LINES.length);
    }, 4400);
    return () => window.clearInterval(id);
  }, []);

  const animatedRemaining = useAnimatedNumber(Math.abs(stats.remaining));
  const animatedSpent = useAnimatedNumber(stats.totalSpent);
  const animatedScore = useAnimatedNumber(stats.healthBreakdown.total);

  const isOver = stats.remaining < 0;
  const mascotMood =
    stats.percentSpent > 90
      ? 'emergency'
      : stats.percentSpent >= 70
        ? 'nervous'
        : stats.healthBreakdown.total >= 80
          ? 'proud'
          : 'happy';

  const featuredCats = categories.filter((c) => Boolean(c.clayImage)).slice(0, 4);
  const recentTxs = [...transactions]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const greetings = [
    `Hey, ${firstName}! Ready to control your financial drama?`,
    `Welcome back, Budget Boss!`,
    `Your wallet has entered the chat.`,
  ];
  const activeGreeting = greetings[lineIndex % greetings.length];

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* 1. LAVENDER DREAM × MINT × WARM CREAM HERO */}
      <section ref={heroRef} className="pl-hero relative overflow-hidden p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-[55%] h-full dot-matrix opacity-45 [mask-image:radial-gradient(ellipse_at_75%_40%,black_20%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#D8F5E2]/65 dark:bg-emerald-500/15 blur-3xl animate-aurora-a"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 w-[340px] h-[340px] rounded-full bg-[#FFE6C7]/60 dark:bg-amber-400/10 blur-3xl animate-aurora-b"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-[38%] w-[260px] h-[260px] rounded-full bg-[#D9E9FF]/50 dark:bg-sky-400/10 blur-3xl"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
          <div className="lg:col-span-6 xl:col-span-7 space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold text-[var(--pl-ink-muted)]">
                <span className="text-[#5B35A6] dark:text-[#C4B5FD]">
                  {activeGreeting}
                </span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span>{stats.monthLabel}</span>
              </div>

              <h1 className="font-display text-[2.35rem] sm:text-[3.3rem] lg:text-[3.85rem] font-extrabold tracking-[-0.032em] leading-[1.04] text-[var(--pl-ink)] text-balance">
                Little expenses.{' '}
                <span className="relative inline-block animate-emerald-text">
                  Big plot twists.
                  <svg
                    viewBox="0 0 320 20"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1.5 left-0 w-full h-3.5 text-[#F4C95D]"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 13C74 4 198 3 317 11"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      className="animate-brush-draw"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--pl-ink-muted)] max-w-xl leading-relaxed">
                Your pocket money is on a journey. Let&apos;s see where it goes.
              </p>

              <p
                key={lineIndex}
                className="text-xs sm:text-sm font-medium text-[#5B35A6] dark:text-[#D8CCF8] flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F4C95D] animate-sparkle" />
                <span>{HERO_ROTATING_LINES[lineIndex]}</span>
              </p>
            </div>

            {/* Balance Readout + Status */}
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-[var(--pl-ink-muted)]">
                      {isOver ? 'Over Allowance By' : 'Remaining Balance'}
                    </span>
                    <span
                      className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: stats.status.softBg,
                        color: stats.status.textColor,
                        border: `1px solid ${stats.status.border}`,
                      }}
                    >
                      {stats.status.label}
                    </span>
                  </div>
                  <div
                    key={`rem-${pulseKey}`}
                    className={`font-display text-[3.1rem] sm:text-[3.9rem] lg:text-[4.4rem] font-extrabold leading-none tracking-[-0.035em] tabular-nums ${
                      pulseKey > 0 ? 'animate-stat-pulse' : ''
                    } ${isOver ? 'text-[#B91C1C]' : 'text-[var(--pl-ink)]'}`}
                  >
                    {formatMoney(animatedRemaining, currency, {whole: true})}
                  </div>
                </div>

                <div className="flex items-center gap-6 pb-2 tabular-nums">
                  <div>
                    <span className="block text-xs text-[var(--pl-ink-muted)] mb-0.5">
                      Monthly Pocket Money
                    </span>
                    <span className="font-display text-xl sm:text-2xl font-bold text-[var(--pl-ink)]">
                      {formatMoney(stats.allowance, currency, {whole: true})}
                    </span>
                  </div>
                  <span className="h-9 w-px bg-[var(--pl-border-strong)]" />
                  <div>
                    <span className="block text-xs text-[var(--pl-ink-muted)] mb-0.5">
                      Total Spent
                    </span>
                    <span
                      key={`spent-${pulseKey}`}
                      className={`font-display text-xl sm:text-2xl font-bold text-[var(--pl-ink)] ${
                        pulseKey > 0 ? 'animate-stat-pulse' : ''
                      }`}
                    >
                      {formatMoney(animatedSpent, currency, {whole: true})}
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive Glowing Spending Progress Bar */}
              <div className="space-y-2 pt-1">
                <InteractiveProgressBar
                  value={stats.totalSpent}
                  max={stats.allowance}
                  heightClass="h-4"
                  barBackground={stats.status.gradient}
                  glowColor={stats.percentSpent > 90 ? 'rgba(225,29,72,0.4)' : stats.percentSpent >= 70 ? 'rgba(244,201,93,0.55)' : 'rgba(91,53,166,0.42)'}
                  label={`${stats.monthLabel} Budget`}
                  spentText={`${formatMoney(stats.totalSpent, currency)} spent`}
                  limitText={formatMoney(stats.allowance, currency)}
                  remainingText={
                    isOver
                      ? `${formatMoney(Math.abs(stats.remaining), currency)} over allowance`
                      : `${formatMoney(stats.remaining, currency)} remaining (${stats.savingsPercent}% saved)`
                  }
                  showThresholdTicks
                  tooltipAlign="center"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-[var(--pl-ink-muted)] tabular-nums">
                  <span>
                    <strong className="text-[var(--pl-ink)]">{Math.round(stats.percentSpent)}%</strong> used ·{' '}
                    {isOver
                      ? `${formatMoney(Math.abs(stats.remaining), currency)} over budget`
                      : `${formatMoney(stats.remaining, currency)} left (${stats.savingsPercent}% cushion)`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{color: stats.mood.color}}>
                    <span>{stats.mood.emojiLabel}</span>
                    <span>Mood: {stats.mood.mood}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  type="button"
                  data-sparkle-cta="true"
                  onClick={() => onOpenAddExpense()}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold shadow-lg shadow-[#5B35A6]/25 hover:shadow-[0_12px_28px_-6px_rgba(91,53,166,0.52)] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Expense</span>
                </MagneticButton>
                <MagneticButton
                  type="button"
                  data-sparkle-cta="true"
                  onClick={() => onSelectView('analytics')}
                  className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-[#D8F5E2] dark:bg-emerald-500/20 hover:opacity-90 text-[#1B4332] dark:text-[#D8F5E2] text-sm font-semibold cursor-pointer"
                >
                  <span>View Analytics</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
                {!isDemoMode && (
                  <MagneticButton
                    type="button"
                    data-sparkle-cta="true"
                    onClick={onToggleDemoMode}
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-[#FFE6C7]/75 dark:bg-amber-400/18 text-sm font-semibold text-[#7A4B00] dark:text-[#FFE6C7] hover:opacity-90 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 animate-sparkle" />
                    <span>Try Demo</span>
                  </MagneticButton>
                )}
              </div>

              {/* Tasteful Indian UPI Payment Method Preview Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-[var(--pl-ink-muted)]">
                <span className="font-semibold text-[var(--pl-ink)]">Track payments via:</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[var(--pl-surface-muted)] border border-[var(--pl-border)] shadow-xs">
                  <PaymentMethodIcon method="PhonePe" showLabel className="text-[#272333] dark:text-white font-semibold" />
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[var(--pl-surface-muted)] border border-[var(--pl-border)] shadow-xs">
                  <PaymentMethodIcon method="Google Pay" showLabel className="text-[#272333] dark:text-white font-semibold" />
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[var(--pl-surface-muted)] border border-[var(--pl-border)] shadow-xs">
                  <PaymentMethodIcon method="UPI" showLabel className="text-[#272333] dark:text-white font-semibold" />
                </span>
                <span className="text-[10px] text-[var(--pl-ink-soft)]">
                  Visual prototype · No live payments
                </span>
              </div>
            </div>
          </div>

          {/* Right: 3D Fintech Hero Illustration (Smartphone + UPI Motifs + Purple Wallet + ₹ Cash + Gold Coins) */}
          <div className="lg:col-span-6 xl:col-span-5 relative flex items-center justify-center">
            <div className="relative w-full max-w-[520px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[40px] bg-[radial-gradient(circle,rgba(91,53,166,0.2)_0%,rgba(216,245,226,0.4)_45%,transparent_75%)] blur-2xl animate-ring-halo"
              />

              {/* Twinkling sparkles around the 3D fintech illustration */}
              {HERO_SPARKLES.map((sp, i) => (
                <svg
                  key={`hero-sp-${i}`}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-20 animate-sparkle-rand ${sp.className}`}
                  style={{
                    filter: 'drop-shadow(0 0 6px currentColor)',
                    ['--sp-dur' as string]: sp.dur,
                    ['--sp-delay' as string]: sp.delay,
                  }}
                >
                  <path
                    d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
                    fill="currentColor"
                  />
                </svg>
              ))}

              <motion.div
                style={reduced ? undefined : {y: heroImgY, scale: heroImgScale}}
                className="relative rounded-[30px] bg-[#F8F5FF] border border-[#E8E1F5] dark:border-white/15 shadow-2xl overflow-hidden animate-float-gentle p-2 will-change-transform"
              >
                <IllustrationImage
                  src={HERO_WALLET_IMAGE}
                  alt="3D smartphone showing successful digital payment with purple wallet, Indian rupee notes, UPI-inspired arrows, and gold coins"
                  fallbackBg="#F8F5FF"
                  className="w-full aspect-[4/3] rounded-[24px]"
                  imgClassName="object-contain"
                  fallback={
                    <div className="flex flex-col items-center gap-2 p-6">
                      <BrandMark className="w-16 h-16" />
                      <span className="font-display text-sm font-bold text-[#272333]">PocketLedger</span>
                    </div>
                  }
                />
              </motion.div>

              <FloatingCoin
                symbol={symbol}
                className="hidden sm:block pointer-events-none absolute -top-5 -left-4 w-12 h-12 drop-shadow-xl animate-bg-coin z-20"
              />
              <FloatingCoin
                symbol={symbol}
                className="hidden sm:block pointer-events-none absolute -bottom-4 -right-3 w-11 h-11 drop-shadow-xl animate-bg-coin-alt z-20"
              />

              {/* Cute Reactive Mascot Badge */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 left-4 z-20 px-3.5 py-2 rounded-2xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] shadow-xl">
                <PocketMascot mood={mascotMood} className="w-10 h-10 animate-mascot" />
                <div className="pr-1">
                  <span className="block text-[10px] font-semibold text-[var(--pl-ink-muted)]">
                    Personality
                  </span>
                  <span className="font-display text-xs font-bold" style={{color: stats.personality.color}}>
                    {stats.personality.title}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SMART STUDENT DASHBOARD KPI GRID (Mint, Soft Blue, Peach, Warning/Purple accents) */}
      <section aria-label="Smart financial snapshot">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 tabular-nums">
          {[
            {
              label: 'Savings %',
              icon: <PiggyBank className="w-4 h-4 text-[#2F9E66]" />,
              tint: 'bg-[#D8F5E2]/45 dark:bg-emerald-500/12',
              glow: 'rgba(47, 158, 102, 0.28)',
              value: `${stats.savingsPercent}%`,
              valueClass: 'text-[#1E6B45] dark:text-[#86EFAC]',
              sub: `Goals: ${stats.savingsGoalProgress}% funded`,
              target: 'savings' as NavView,
            },
            {
              label: 'Daily Average',
              icon: <CalendarClock className="w-4 h-4 text-[#2563EB]" />,
              tint: 'bg-[#D9E9FF]/50 dark:bg-sky-500/12',
              glow: 'rgba(59, 130, 246, 0.26)',
              value: formatMoney(stats.dailyAverage, currency, {whole: true}),
              valueClass: 'text-[var(--pl-ink)]',
              sub: `7-day spend: ${formatMoney(stats.weeklySpent, currency, {whole: true})}`,
              target: 'analytics' as NavView,
            },
            {
              label: 'Health Score',
              icon: <HeartPulse className="w-4 h-4 text-[#5B35A6] dark:text-[#C4B5FD]" />,
              tint: 'bg-[#EDE7FA]/70 dark:bg-purple-500/16',
              glow: 'rgba(91, 53, 166, 0.3)',
              value: (
                <>
                  {Math.round(animatedScore)}
                  <span className="text-sm font-semibold text-[var(--pl-ink-muted)]">/100</span>
                </>
              ),
              valueClass: 'text-[#5B35A6] dark:text-[#D8CCF8]',
              sub: stats.healthBreakdown.label,
              target: 'tools' as NavView,
            },
            {
              label: 'Est. Month End',
              icon: <TrendingUp className="w-4 h-4 text-[#B45309]" />,
              tint: stats.projectedEndBalance >= 0
                ? 'bg-[#FFE6C7]/50 dark:bg-amber-500/12'
                : 'bg-[#FBE1E5]/75 dark:bg-rose-500/18',
              glow: stats.projectedEndBalance >= 0 ? 'rgba(244, 201, 93, 0.42)' : 'rgba(225, 29, 72, 0.3)',
              value: formatMoney(stats.projectedEndBalance, currency, {whole: true}),
              valueClass: stats.projectedEndBalance >= 0 ? 'text-[var(--pl-ink)]' : 'text-[#B91C1C] dark:text-rose-300',
              sub: `Top: ${stats.topCategory?.name ?? 'None'} · ${transactions.length} txns`,
              target: 'tools' as NavView,
            },
          ].map((kpi, idx) => (
            <ScrollReveal key={kpi.label} index={idx}>
              {idx === 0 ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-visible pb-3">
                  {/* Layered drifting smoke billowing directly below the cloud */}
                  <div
                    aria-hidden="true"
                    className="orb-smoke-plume pointer-events-none absolute -bottom-3 left-[4%] right-[4%] h-14 rounded-full blur-2xl"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 45%, rgba(45,212,191,0.58) 0%, rgba(124,58,237,0.34) 48%, transparent 80%)',
                      ['--smoke-dur' as string]: '7.8s',
                      ['--smoke-delay' as string]: '0s',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="orb-smoke-plume pointer-events-none absolute -bottom-1 left-[14%] right-[14%] h-9 rounded-full blur-xl opacity-85"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.82) 0%, rgba(216,245,226,0.7) 52%, transparent 82%)',
                      ['--smoke-dur' as string]: '6.2s',
                      ['--smoke-delay' as string]: '-1.6s',
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => onSelectView(kpi.target)}
                    style={{
                      ...staggerStyle(idx),
                      ['--card-glow' as string]: kpi.glow,
                    }}
                    {...kpiTilt}
                    className="tilt-card group relative z-10 w-full h-full min-h-[152px] px-7 pt-9 pb-6 flex flex-col justify-center text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E66] rounded-full"
                  >
                    {/* Sculpted Fluffy Cloud SVG Surface */}
                    <svg
                      viewBox="0 0 280 170"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_14px_26px_rgba(47,158,102,0.22)] transition-all duration-300 group-hover:drop-shadow-[0_20px_34px_rgba(47,158,102,0.34)]"
                    >
                      <defs>
                        <linearGradient id="kpiCloudLight" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="rgba(255,255,255,0.97)" />
                          <stop offset="56%" stopColor="rgba(232,251,240,0.94)" />
                          <stop offset="100%" stopColor="rgba(216,245,226,0.92)" />
                        </linearGradient>
                        <linearGradient id="kpiCloudDark" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="rgba(42,36,68,0.95)" />
                          <stop offset="60%" stopColor="rgba(22,52,48,0.92)" />
                          <stop offset="100%" stopColor="rgba(18,42,40,0.94)" />
                        </linearGradient>
                        <linearGradient id="kpiCloudGloss" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
                          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                        </linearGradient>
                      </defs>
                      {/* Light-mode cloud */}
                      <path
                        d="M58 152 C26 152 6 132 6 105 C6 82 22 63 45 59 C48 34 71 14 100 14 C114 14 127 19 137 28 C149 12 169 4 191 4 C226 4 252 30 251 62 C266 69 276 85 276 103 C276 130 254 152 224 152 Z"
                        fill="url(#kpiCloudLight)"
                        stroke="rgba(255,255,255,0.92)"
                        strokeWidth="2.5"
                        className="dark:hidden"
                      />
                      {/* Dark-mode cloud */}
                      <path
                        d="M58 152 C26 152 6 132 6 105 C6 82 22 63 45 59 C48 34 71 14 100 14 C114 14 127 19 137 28 C149 12 169 4 191 4 C226 4 252 30 251 62 C266 69 276 85 276 103 C276 130 254 152 224 152 Z"
                        fill="url(#kpiCloudDark)"
                        stroke="rgba(110,231,183,0.34)"
                        strokeWidth="2"
                        className="hidden dark:block"
                      />
                      {/* Soft upper puff specular highlight */}
                      <ellipse
                        cx="166"
                        cy="34"
                        rx="44"
                        ry="14"
                        fill="url(#kpiCloudGloss)"
                        className="opacity-70 dark:opacity-20"
                      />
                      <ellipse
                        cx="92"
                        cy="40"
                        rx="24"
                        ry="10"
                        fill="url(#kpiCloudGloss)"
                        className="opacity-60 dark:opacity-15"
                      />
                    </svg>

                    <div className="relative z-10 flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[var(--pl-ink-muted)]">{kpi.label}</span>
                      {kpi.icon}
                    </div>
                    <div className={`relative z-10 font-display text-2xl sm:text-3xl font-extrabold leading-tight ${kpi.valueClass}`}>
                      {kpi.value}
                    </div>
                    <p className="relative z-10 text-xs text-[var(--pl-ink-muted)] mt-1 truncate">
                      {kpi.sub}
                    </p>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectView(kpi.target)}
                  style={{
                    ...staggerStyle(idx),
                    ['--card-glow' as string]: kpi.glow,
                  }}
                  {...kpiTilt}
                  className={`pl-card pl-card-hover pl-cursor-glow tilt-card card-sheen w-full h-full p-5 text-left cursor-pointer ${kpi.tint}`}
                >
                  <div className="flex items-center justify-between mb-3 relative z-10">
                    <span className="text-xs font-semibold text-[var(--pl-ink-muted)]">{kpi.label}</span>
                    {kpi.icon}
                  </div>
                  <div className={`relative z-10 font-display text-2xl sm:text-3xl font-extrabold ${kpi.valueClass}`}>
                    {kpi.value}
                  </div>
                  <p className="relative z-10 text-xs text-[var(--pl-ink-muted)] mt-1 truncate">
                    {kpi.sub}
                  </p>
                </button>
              )}
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. FEATURED ILLUSTRATED CATEGORIES — SHINY CIRCULAR ORBS WITH SMOKE BELOW */}
      <section className="relative overflow-visible pb-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--pl-ink)]">
              Featured Campus Categories
            </h2>
            <p className="text-xs sm:text-sm text-[var(--pl-ink-muted)] mt-0.5">
              Tap any glowing circle to inspect its transactions, or hover its bar for live details.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectView('categories')}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#5B35A6] dark:text-[#C4B5FD] hover:underline cursor-pointer whitespace-nowrap"
          >
            All {categories.length} categories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          {/* Ambient drifting smoky ribbon flowing beneath the row of circles */}
          <div
            aria-hidden="true"
            className="row-smoke-band pointer-events-none absolute -bottom-5 left-[2%] right-[2%] h-32 rounded-full blur-[42px] opacity-55 dark:opacity-45 -z-0"
            style={{
              background:
                'radial-gradient(ellipse 35% 90% at 15% 65%, rgba(124,58,237,0.45) 0%, transparent 72%), radial-gradient(ellipse 35% 90% at 40% 55%, rgba(45,212,191,0.42) 0%, transparent 72%), radial-gradient(ellipse 35% 90% at 65% 70%, rgba(249,168,212,0.48) 0%, transparent 72%), radial-gradient(ellipse 35% 90% at 88% 58%, rgba(244,201,93,0.4) 0%, transparent 72%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {featuredCats.map((cat, idx) => {
              const spent = stats.spendByCategory[cat.id] ?? 0;
              const pct = cat.budget > 0 ? Math.round((spent / cat.budget) * 100) : 0;
              const clampedPct = Math.min(100, Math.max(0, pct));
              const rem = cat.budget - spent;
              const isOverCat = cat.budget > 0 && spent > cat.budget;
              const ringColor = isOverCat ? '#DC2626' : cat.color;
              const r = 82;
              const circ = 2 * Math.PI * r;
              const dashOffset = circ * (1 - clampedPct / 100);

              return (
                <ScrollReveal key={cat.id} index={idx} className="h-full">
                  <div className="group flex flex-col items-center text-center h-full">
                    {/* Circular Shiny Medallion + Smoke Plume Underneath */}
                    <div className="relative flex flex-col items-center justify-center w-full mb-5">
                      {/* Multi-layered colored smoke floating directly below each circular orb */}
                      <div
                        aria-hidden="true"
                        className="orb-smoke-plume pointer-events-none absolute -bottom-6 w-[180px] sm:w-[210px] h-16 rounded-full blur-2xl"
                        style={{
                          background: `radial-gradient(ellipse at 50% 45%, ${ringColor}88 0%, color-mix(in srgb, ${ringColor} 45%, #7C3AED) 42%, transparent 78%)`,
                          ['--smoke-dur' as string]: `${8.5 + idx * 1.4}s`,
                          ['--smoke-delay' as string]: `${idx * -1.8}s`,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="orb-smoke-plume pointer-events-none absolute -bottom-3 w-[124px] sm:w-[146px] h-10 rounded-full blur-xl opacity-80"
                        style={{
                          background: `radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.72) 0%, ${ringColor}66 55%, transparent 80%)`,
                          ['--smoke-dur' as string]: `${6.5 + idx * 1.1}s`,
                          ['--smoke-delay' as string]: `${idx * -1.1}s`,
                        }}
                      />

                      {/* Shiny Circular Interactive Button */}
                      <button
                        type="button"
                        {...catTilt}
                        onClick={() => onFilterByCategory(cat.id)}
                        aria-label={`${cat.name}: ${pct}% spent, view transactions`}
                        style={{
                          ['--card-glow' as string]: `${ringColor}66`,
                        }}
                        className="tilt-card relative z-10 w-[148px] h-[148px] sm:w-[180px] sm:h-[180px] rounded-full p-2.5 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
                      >
                        {/* Outer animated SVG progress halo ring */}
                        <svg
                          viewBox="0 0 180 180"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 w-full h-full -rotate-90 drop-shadow-[0_4px_12px_rgba(91,53,166,0.22)]"
                        >
                          <circle
                            cx="90"
                            cy="90"
                            r={r}
                            fill="none"
                            stroke="rgba(255,255,255,0.55)"
                            strokeWidth="6"
                            className="dark:stroke-white/15"
                          />
                          <circle
                            cx="90"
                            cy="90"
                            r={r}
                            fill="none"
                            stroke={ringColor}
                            strokeWidth="6.5"
                            strokeLinecap="round"
                            strokeDasharray={circ}
                            strokeDashoffset={dashOffset}
                            style={{
                              transition: 'stroke-dashoffset 780ms cubic-bezier(0.22, 1, 0.36, 1)',
                              filter: `drop-shadow(0 0 6px ${ringColor}AA)`,
                            }}
                          />
                        </svg>

                        {/* Inner glossy glass-coated circle image */}
                        <div
                          className="relative w-full h-full rounded-full overflow-hidden border-[3px] border-white/85 dark:border-white/30 bg-white dark:bg-[#1E1932]"
                          style={{
                            boxShadow: `0 18px 34px -10px ${ringColor}88, 0 0 0 1px rgba(255,255,255,0.5) inset, 0 10px 20px rgba(255,255,255,0.45) inset`,
                          }}
                        >
                          <IllustrationImage
                            src={cat.clayImage!}
                            alt={cat.name}
                            className="w-full h-full rounded-full"
                            imgClassName="rounded-full transition-transform duration-500 group-hover:scale-110"
                            fallbackBg={`${cat.color}1F`}
                            fallback={
                              <span style={{color: cat.color}}>
                                <CategoryGlyph icon={cat.icon} className="w-10 h-10" />
                              </span>
                            }
                          />

                          {/* Upper glossy dome highlight for jewel/orb shine */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full"
                            style={{
                              background:
                                'radial-gradient(ellipse 68% 42% at 34% 18%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.18) 46%, transparent 72%), radial-gradient(ellipse 90% 34% at 50% 98%, rgba(255,255,255,0.28) 0%, transparent 65%)',
                            }}
                          />

                          {/* Moving diagonal specular shine sweep */}
                          <div
                            aria-hidden="true"
                            className="orb-shine-sweep"
                            style={{animationDelay: `${idx * 0.9}s`}}
                          />
                        </div>

                        {/* Crisp circular percentage badge perched at bottom rim */}
                        <span
                          className="absolute -bottom-1 z-20 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white shadow-md tabular-nums border border-white/80"
                          style={{backgroundColor: ringColor}}
                        >
                          {isOverCat ? `${pct}%!` : `${pct}%`}
                        </span>
                      </button>
                    </div>

                    {/* Label & Interactive Progress Bar Below the Smoke */}
                    <div className="w-full max-w-[205px] space-y-2 tabular-nums mt-1">
                      <button
                        type="button"
                        onClick={() => onFilterByCategory(cat.id)}
                        className="font-display text-sm sm:text-base font-bold text-[var(--pl-ink)] hover:text-[#5B35A6] dark:hover:text-[#C4B5FD] transition-colors truncate block w-full cursor-pointer"
                      >
                        {cat.name}
                      </button>
                      <p className="text-[11px] sm:text-xs text-[var(--pl-ink-muted)]">
                        <strong className="text-[var(--pl-ink)]">
                          {formatMoney(spent, currency)}
                        </strong>{' '}
                        / {formatMoney(cat.budget, currency)}
                      </p>
                      <InteractiveProgressBar
                        value={spent}
                        max={cat.budget}
                        heightClass="h-2"
                        barBackground={ringColor}
                        glowColor={isOverCat ? 'rgba(220,38,38,0.45)' : `${cat.color}66`}
                        label={cat.name}
                        spentText={`${formatMoney(spent, currency)} spent`}
                        limitText={formatMoney(cat.budget, currency)}
                        remainingText={
                          cat.budget > 0
                            ? isOverCat
                              ? `${formatMoney(Math.abs(rem), currency)} over limit`
                              : `${formatMoney(rem, currency)} remaining`
                            : 'No monthly cap set'
                        }
                        tooltipAlign={idx === 0 ? 'left' : idx === featuredCats.length - 1 ? 'right' : 'center'}
                      />
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. RECENT TRANSACTIONS + STUDENT SNAPSHOT & RECAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Ledger with PhonePe / Google Pay / UPI Icons */}
        <section className="lg:col-span-7 pl-card animate-card-in p-6 space-y-5" style={staggerStyle(4)}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                Recent Transactions
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">
                Tap any item to view details, edit, or delete.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectView('transactions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B35A6] dark:text-[#C4B5FD] hover:underline cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTxs.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <ReceiptText className="w-8 h-8 mx-auto text-[var(--pl-ink-soft)]" />
              <p className="font-display text-base font-bold text-[var(--pl-ink)]">
                No transactions yet!
              </p>
              <p className="text-xs text-[var(--pl-ink-muted)]">
                Your money disappeared faster than your free lecture — wait, actually nothing is logged yet.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--pl-border)]">
              {recentTxs.map((tx) => {
                const cat = catMap.get(tx.categoryId);
                return (
                  <li key={tx.id}>
                    <button
                      type="button"
                      onClick={() => onViewTransaction(tx)}
                      className="w-full flex items-center justify-between gap-3 py-3.5 px-2 -mx-2 rounded-2xl hover:bg-[var(--pl-surface-muted)] transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                          style={{backgroundColor: cat?.color ?? '#5B35A6'}}
                        >
                          <CategoryGlyph icon={cat?.icon ?? 'layers'} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--pl-ink)] truncate">
                            {tx.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--pl-ink-muted)] tabular-nums mt-0.5">
                            <span>{tx.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>{cat?.name ?? 'Other'}</span>
                            <span aria-hidden="true">·</span>
                            <PaymentMethodIcon method={tx.paymentMethod} showLabel className="text-[11px] font-medium text-[var(--pl-ink)]" />
                          </div>
                        </div>
                      </div>
                      <span className="font-display text-sm sm:text-base font-bold text-[var(--pl-ink)] tabular-nums shrink-0">
                        -{formatMoney(tx.amount, currency)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Student Lifestyle Card & Monthly Recap */}
        <aside className="lg:col-span-5 pl-card animate-card-in overflow-hidden flex flex-col" style={staggerStyle(5)}>
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F5FF] p-2">
            <IllustrationImage
              src={STUDENT_DESK_IMAGE}
              alt="Student budgeting desk with purple wallet, mint notebook, warm peach coffee cup, smartphone, and gold coins"
              className="w-full h-full rounded-2xl"
              imgClassName="object-contain"
              fallbackBg="#F8F5FF"
              fallback={
                <div className="flex items-center justify-center h-full">
                  <Wallet className="w-12 h-12 text-[#5B35A6]" />
                </div>
              }
            />
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5B35A6] dark:text-[#C4B5FD]">
                Monthly Lifestyle Recap
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A6306] dark:text-[#F4C95D]">
                <Flame className="w-3.5 h-3.5 text-[#F4C95D]" />
                {dataset.settings.savingsStreakDays}-day streak
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                {stats.personality.title}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--pl-ink-muted)] mt-1 leading-relaxed">
                {stats.personality.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--pl-border)] text-xs tabular-nums">
              <div>
                <span className="block text-[var(--pl-ink-muted)]">Badges earned</span>
                <span className="font-display text-base font-bold text-[var(--pl-ink)] flex items-center gap-1 mt-0.5">
                  <Trophy className="w-4 h-4 text-[#F4C95D]" />
                  {stats.badges.filter((b) => b.unlocked).length}/{stats.badges.length}
                </span>
              </div>
              <div>
                <span className="block text-[var(--pl-ink-muted)]">Biggest plot twist</span>
                <span className="font-display text-base font-bold text-[var(--pl-ink)] truncate block mt-0.5">
                  {stats.biggestTx ? formatMoney(stats.biggestTx.amount, currency) : formatMoney(0, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-sparkle-cta="true"
              onClick={() => onSelectView('profile')}
              className="w-full h-10 rounded-full bg-[#EDE7FA] dark:bg-purple-500/20 hover:bg-[#5B35A6] hover:text-white text-[#5B35A6] dark:text-[#D8CCF8] text-xs font-semibold transition-colors cursor-pointer"
            >
              Personalize Student Profile
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
