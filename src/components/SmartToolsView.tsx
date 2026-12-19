import {useState} from 'react';
import {Calculator, HeartPulse, Plus, TrendingUp} from 'lucide-react';
import {CURRENCIES} from '../data/defaults';
import type {CurrencyCode} from '../types/ledger';
import {formatMoney, type DashboardStats} from '../utils/analytics';
import {InteractiveProgressBar} from './InteractiveProgressBar';

interface SmartToolsViewProps {
  currency: CurrencyCode;
  stats: DashboardStats;
  onQuickLogPurchase: (title: string, amount: number) => void;
}

export function SmartToolsView({currency, stats, onQuickLogPurchase}: SmartToolsViewProps) {
  const [itemName, setItemName] = useState('');
  const [priceInput, setPriceInput] = useState('450');

  const symbol = CURRENCIES[currency]?.symbol ?? '₹';
  const price = Math.max(0, Number(priceInput) || 0);
  const afterPurchase = stats.remaining - price;
  const impactPct = stats.allowance > 0 ? Math.round((price / stats.allowance) * 100) : 0;

  let verdict: {label: string; tone: string; message: string; bg: string; border: string};
  if (price <= 0) {
    verdict = {
      label: 'Enter a price',
      tone: 'var(--pl-ink-muted)',
      message: 'Type an item price and I will judge it lovingly.',
      bg: 'var(--pl-surface-muted)',
      border: 'var(--pl-border)',
    };
  } else if (afterPurchase < 0) {
    verdict = {
      label: 'Hard Pass (For Now)',
      tone: '#DC2626',
      message: `Your wallet just hid under the bed. This puts you ${formatMoney(Math.abs(afterPurchase), currency)} in the red.`,
      bg: 'rgba(239, 68, 68, 0.1)',
      border: 'rgba(239, 68, 68, 0.3)',
    };
  } else if (afterPurchase < stats.allowance * 0.2) {
    verdict = {
      label: 'Technically Yes...',
      tone: '#D97706',
      message: `Technically yes. Financially, let's discuss. It eats ${impactPct}% of your monthly pocket money and leaves very little cushion.`,
      bg: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(245, 158, 11, 0.3)',
    };
  } else {
    verdict = {
      label: 'Approved, Budget Boss!',
      tone: '#059669',
      message: `Go for it! You'll still have ${formatMoney(afterPurchase, currency)} left to survive the rest of ${stats.monthLabel}.`,
      bg: 'rgba(16, 185, 129, 0.12)',
      border: 'rgba(16, 185, 129, 0.3)',
    };
  }

  // Health gauge ring
  const score = stats.healthBreakdown.total;
  const r = 68;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const gaugeColor = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';

  return (
    <div className="animate-view-enter space-y-7">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
          Smart Student Tools
        </h1>
        <p className="text-sm text-[var(--pl-ink-muted)] mt-1">
          Decide before you swipe, predict your month end, and inspect your Financial Health Score.
        </p>
      </div>

      {/* Can I Afford It Calculator */}
      <section className="pl-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#5B35A6] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Calculator className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--pl-ink)]">
              Can I Afford It?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--pl-ink-muted)]">
              Test a purchase against your real remaining balance before spending.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="afford-item" className="text-xs font-semibold block">
                What are you eyeing?
              </label>
              <input
                id="afford-item"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Iced matcha & croissant"
                className="pl-input w-full h-11 px-4 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="afford-price" className="text-xs font-semibold block">
                Price ({currency})
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-[var(--pl-ink-muted)]">
                  {symbol}
                </span>
                <input
                  id="afford-price"
                  type="number"
                  min={0}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="pl-input w-full h-12 pl-9 pr-4 rounded-xl font-display text-lg font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[150, 450, 999, 2500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPriceInput(String(preset))}
                  className="px-3 py-1 rounded-full bg-[var(--pl-surface-muted)] text-xs font-semibold text-[var(--pl-ink)] hover:bg-emerald-500/15 tabular-nums cursor-pointer"
                >
                  {symbol}{preset}
                </button>
              ))}
            </div>
          </div>

          <div
            className="lg:col-span-7 rounded-3xl p-6 border space-y-5"
            style={{backgroundColor: verdict.bg, borderColor: verdict.border}}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide" style={{color: verdict.tone}}>
                  Suggested Decision
                </span>
                <h3 className="font-display text-2xl font-extrabold text-[var(--pl-ink)] mt-0.5">
                  {verdict.label}
                </h3>
              </div>
              {price > 0 && (
                <button
                  type="button"
                  data-sparkle-cta="true"
                  onClick={() => onQuickLogPurchase(itemName.trim() || 'Planned Purchase', price)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[var(--pl-ink)] text-[var(--pl-canvas)] text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5" /> Log as Expense
                </button>
              )}
            </div>

            <p className="text-sm text-[var(--pl-ink)] leading-relaxed">{verdict.message}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-black/10 dark:border-white/10 text-xs tabular-nums">
              <div>
                <span className="text-[var(--pl-ink-muted)] block">Current Balance</span>
                <strong className="font-display text-base text-[var(--pl-ink)]">
                  {formatMoney(stats.remaining, currency, {whole: true})}
                </strong>
              </div>
              <div>
                <span className="text-[var(--pl-ink-muted)] block">Purchase</span>
                <strong className="font-display text-base text-[var(--pl-ink)]">
                  -{formatMoney(price, currency, {whole: true})}
                </strong>
              </div>
              <div>
                <span className="text-[var(--pl-ink-muted)] block">After Purchase</span>
                <strong className={`font-display text-base ${afterPurchase < 0 ? 'text-red-600' : 'text-[var(--pl-ink)]'}`}>
                  {formatMoney(afterPurchase, currency, {whole: true})}
                </strong>
              </div>
              <div>
                <span className="text-[var(--pl-ink-muted)] block">Budget Impact</span>
                <strong className="font-display text-base text-[var(--pl-ink)]">{impactPct}%</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: End-of-Month Prediction + Financial Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 pl-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                End-of-Month Prediction
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">
                Estimated using your real spending pace.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 tabular-nums">
            <div className="p-4 rounded-2xl bg-[var(--pl-surface-muted)]">
              <span className="text-xs text-[var(--pl-ink-muted)] block mb-1">Expected Expenses</span>
              <span className="font-display text-2xl font-extrabold text-[var(--pl-ink)]">
                {formatMoney(stats.projectedTotalSpend, currency, {whole: true})}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--pl-surface-muted)]">
              <span className="text-xs text-[var(--pl-ink-muted)] block mb-1">Projected Balance</span>
              <span className={`font-display text-2xl font-extrabold ${stats.projectedEndBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                {formatMoney(stats.projectedEndBalance, currency, {whole: true})}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-[var(--pl-ink-muted)] leading-relaxed tabular-nums">
            <p>
              • Current daily burn rate: <strong className="text-[var(--pl-ink)]">{formatMoney(stats.dailyAverage, currency, {whole: true})}/day</strong>
            </p>
            <p>
              • Safe daily spend for remaining {stats.daysRemaining} days: <strong className="text-emerald-600 dark:text-emerald-400">{formatMoney(stats.recommendedDaily, currency, {whole: true})}/day</strong>
            </p>
            <p>
              • Savings opportunity: skipping just 1 impulse outing could lift your month-end cushion by ~<strong className="text-[var(--pl-ink)]">{formatMoney(350, currency, {whole: true})}</strong>.
            </p>
          </div>
        </section>

        <section className="lg:col-span-6 pl-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                Financial Health Score
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">
                Transparent 0–100 score based on three live factors.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-[164px] h-[164px] shrink-0">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-full animate-ring-halo"
                style={{background: `radial-gradient(circle, ${gaugeColor}33 0%, transparent 70%)`}}
              />
              <svg viewBox="0 0 164 164" className="relative z-10 w-full h-full -rotate-90">
                <circle cx="82" cy="82" r={r} fill="none" stroke="var(--pl-track)" strokeWidth="14" />
                <circle
                  cx="82"
                  cy="82"
                  r={r}
                  fill="none"
                  stroke={gaugeColor}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  style={{
                    transition: 'stroke-dashoffset 700ms cubic-bezier(0.22,1,0.36,1)',
                    filter: `drop-shadow(0 0 8px ${gaugeColor}66)`,
                  }}
                />
              </svg>
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
                <span className="font-display text-4xl font-extrabold text-[var(--pl-ink)] tabular-nums">
                  {score}
                </span>
                <span className="text-[11px] font-semibold text-[var(--pl-ink-muted)]">out of 100</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3 tabular-nums">
              {[
                {label: 'Budget Adherence', value: stats.healthBreakdown.budgetAdherence, max: 40, color: '#10B981'},
                {label: 'Savings Progress', value: stats.healthBreakdown.savingsProgress, max: 30, color: '#0EA5E9'},
                {label: 'Spending Consistency', value: stats.healthBreakdown.spendingConsistency, max: 30, color: '#F59E0B'},
              ].map((factor) => (
                <div key={factor.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[var(--pl-ink)]">{factor.label}</span>
                    <span className="text-[var(--pl-ink-muted)]">{factor.value}/{factor.max}</span>
                  </div>
                  <InteractiveProgressBar
                    value={factor.value}
                    max={factor.max}
                    heightClass="h-2.5"
                    barBackground={factor.color}
                    glowColor={`${factor.color}66`}
                    label={factor.label}
                    spentText={`${factor.value} pts`}
                    limitText={`${factor.max} pts`}
                    remainingText={`${Math.round((factor.value / factor.max) * 100)}% of factor score`}
                    tooltipAlign="right"
                  />
                </div>
              ))}
              <p className="text-[11px] text-[var(--pl-ink-muted)] pt-1 leading-relaxed">
                {stats.healthBreakdown.summary}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
