import {AlertTriangle, CheckCircle2, Sparkles} from 'lucide-react';
import {CURRENCIES} from '../data/defaults';
import type {BudgetSettings, Category, CurrencyCode} from '../types/ledger';
import {formatMoney, type DashboardStats} from '../utils/analytics';
import {CategoryGlyph} from './CategoryGlyph';
import {InteractiveProgressBar} from './InteractiveProgressBar';

interface PlannerViewProps {
  allowance: number;
  settings: BudgetSettings;
  categories: Category[];
  currency: CurrencyCode;
  stats: DashboardStats;
  onUpdateAllowance: (val: number) => void;
  onUpdateSettings: (patch: Partial<BudgetSettings>) => void;
  onUpdateCategoryBudget: (categoryId: string, budget: number) => void;
  onAutoBalance: () => void;
}

export function PlannerView({
  allowance,
  settings,
  categories,
  currency,
  stats,
  onUpdateAllowance,
  onUpdateSettings,
  onUpdateCategoryBudget,
  onAutoBalance,
}: PlannerViewProps) {
  const symbol = CURRENCIES[currency]?.symbol ?? '₹';
  const totalAllocated = categories
    .filter((c) => c.id !== 'savings')
    .reduce((s, c) => s + (c.budget || 0), 0);
  const allocationDiff = allowance - (totalAllocated + settings.monthlySavingsTarget);
  const overCount = categories.filter((c) => c.budget > 0 && (stats.spendByCategory[c.id] ?? 0) > c.budget).length;

  return (
    <div className="animate-view-enter space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Smart Budget Planner
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)] mt-1">
            Adjust every budget live — charts, alerts, and daily recommendations update instantly.
          </p>
        </div>

        <button
          type="button"
          data-sparkle-cta="true"
          onClick={onAutoBalance}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[var(--pl-ink)] text-[var(--pl-canvas)] text-xs sm:text-sm font-semibold hover:opacity-90 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-sparkle" />
          Auto-Balance Plan
        </button>
      </div>

      {/* Top Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="pl-card p-5 space-y-2.5">
          <label htmlFor="plan-allowance" className="text-xs font-semibold text-[var(--pl-ink-muted)] block">
            Monthly Pocket Money
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-[var(--pl-ink-muted)]">{symbol}</span>
            <input
              id="plan-allowance"
              type="number"
              min={0}
              step={100}
              value={allowance}
              onChange={(e) => onUpdateAllowance(Math.max(0, Number(e.target.value) || 0))}
              className="pl-input w-full h-11 pl-9 pr-4 rounded-xl font-display text-lg font-bold tabular-nums"
            />
          </div>
          <p className="text-[11px] text-[var(--pl-ink-muted)] tabular-nums">
            Recommended daily: <strong className="text-[var(--pl-ink)]">{formatMoney(stats.recommendedDaily, currency, {whole: true})}/day</strong>
          </p>
        </div>

        <div className="pl-card p-5 space-y-2.5">
          <label htmlFor="plan-weekly" className="text-xs font-semibold text-[var(--pl-ink-muted)] block">
            Weekly Spending Limit
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-[var(--pl-ink-muted)]">{symbol}</span>
            <input
              id="plan-weekly"
              type="number"
              min={0}
              step={100}
              value={settings.weeklyLimit}
              onChange={(e) => onUpdateSettings({weeklyLimit: Math.max(0, Number(e.target.value) || 0)})}
              className="pl-input w-full h-11 pl-9 pr-4 rounded-xl font-display text-lg font-bold tabular-nums"
            />
          </div>
          <p className="text-[11px] tabular-nums text-[var(--pl-ink-muted)]">
            This week: <strong className={stats.weeklySpent > settings.weeklyLimit ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}>{formatMoney(stats.weeklySpent, currency)}</strong> spent
          </p>
        </div>

        <div className="pl-card p-5 space-y-2.5">
          <label htmlFor="plan-savings" className="text-xs font-semibold text-[var(--pl-ink-muted)] block">
            Monthly Savings Target
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-[var(--pl-ink-muted)]">{symbol}</span>
            <input
              id="plan-savings"
              type="number"
              min={0}
              step={100}
              value={settings.monthlySavingsTarget}
              onChange={(e) => onUpdateSettings({monthlySavingsTarget: Math.max(0, Number(e.target.value) || 0)})}
              className="pl-input w-full h-11 pl-9 pr-4 rounded-xl font-display text-lg font-bold tabular-nums"
            />
          </div>
          <p className="text-[11px] text-[var(--pl-ink-muted)] tabular-nums">
            Currently unspent: <strong className="text-emerald-600 dark:text-emerald-400">{formatMoney(Math.max(0, stats.remaining), currency)}</strong>
          </p>
        </div>
      </div>

      {/* Allocation Health Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 rounded-2xl border text-xs sm:text-sm ${
          allocationDiff < 0 || overCount > 0
            ? 'bg-amber-500/12 border-amber-500/30 text-amber-800 dark:text-amber-200'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
        }`}
      >
        <span className="flex items-center gap-2 font-medium tabular-nums">
          {allocationDiff < 0 || overCount > 0 ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          {allocationDiff < 0
            ? `Your category budgets + savings exceed your allowance by ${formatMoney(Math.abs(allocationDiff), currency)}.`
            : overCount > 0
              ? `${overCount} ${overCount === 1 ? 'category is' : 'categories are'} currently over budget.`
              : `Nicely balanced! ${formatMoney(allocationDiff, currency)} left unallocated as bonus buffer.`}
        </span>
        <span className="font-semibold tabular-nums">
          Planned: {formatMoney(totalAllocated + settings.monthlySavingsTarget, currency, {whole: true})} / {formatMoney(allowance, currency, {whole: true})}
        </span>
      </div>

      {/* Planned vs Actual Category Table */}
      <div className="pl-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
            Planned vs Actual by Category
          </h2>
          <span className="text-xs text-[var(--pl-ink-muted)] hidden sm:inline">
            Edit any limit inline
          </span>
        </div>

        <div className="space-y-4">
          {categories.filter((c) => c.id !== 'savings').map((cat) => {
            const actual = stats.spendByCategory[cat.id] ?? 0;
            const pct = cat.budget > 0 ? Math.round((actual / cat.budget) * 100) : actual > 0 ? 100 : 0;
            const isOver = cat.budget > 0 && actual > cat.budget;
            const rem = cat.budget - actual;

            return (
              <div
                key={cat.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-center py-3 border-b last:border-b-0 border-[var(--pl-border)]"
              >
                <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{backgroundColor: cat.color}}
                  >
                    <CategoryGlyph icon={cat.icon} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--pl-ink)] truncate">{cat.name}</p>
                    <p className="text-[11px] text-[var(--pl-ink-muted)] tabular-nums">
                      Spent {formatMoney(actual, currency)} ·{' '}
                      <span className={isOver ? 'text-red-500 font-semibold' : ''}>
                        {cat.budget > 0
                          ? isOver
                            ? `${formatMoney(Math.abs(rem), currency)} over`
                            : `${formatMoney(rem, currency)} left`
                          : 'Flexible'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold tabular-nums text-[var(--pl-ink-muted)]">
                    <span>{cat.budget > 0 ? `${pct}% used` : 'No cap'}</span>
                    <span style={{color: isOver ? '#EF4444' : cat.color}}>
                      {isOver ? 'Over limit' : 'Within plan'}
                    </span>
                  </div>
                  <InteractiveProgressBar
                    value={actual}
                    max={cat.budget}
                    heightClass="h-2.5"
                    barBackground={isOver ? '#EF4444' : cat.color}
                    glowColor={isOver ? 'rgba(239,68,68,0.45)' : `${cat.color}66`}
                    label={cat.name}
                    spentText={`${formatMoney(actual, currency)} spent`}
                    limitText={cat.budget > 0 ? formatMoney(cat.budget, currency) : 'Flexible'}
                    remainingText={
                      cat.budget > 0
                        ? isOver
                          ? `${formatMoney(Math.abs(rem), currency)} over limit`
                          : `${formatMoney(rem, currency)} remaining`
                        : 'No cap set'
                    }
                  />
                </div>

                <div className="md:col-span-3 flex items-center justify-end gap-2">
                  <div className="relative w-32">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--pl-ink-muted)]">{symbol}</span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      aria-label={`${cat.name} budget limit`}
                      value={cat.budget}
                      onChange={(e) => onUpdateCategoryBudget(cat.id, Math.max(0, Number(e.target.value) || 0))}
                      className="pl-input w-full h-9 pl-7 pr-2.5 rounded-xl text-xs font-bold tabular-nums text-right"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
