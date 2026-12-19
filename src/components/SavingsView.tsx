import {useState, type FormEvent} from 'react';
import {Check, Flame, Plus, ShieldCheck, Trash2, Trophy, X} from 'lucide-react';
import {CURRENCIES} from '../data/defaults';
import type {ChallengeItem, CurrencyCode, SavingsGoal} from '../types/ledger';
import {formatMoney, type DashboardStats} from '../utils/analytics';
import {getTiltHandlers, staggerStyle} from '../utils/tilt';
import {CategoryGlyph} from './CategoryGlyph';
import {InteractiveProgressBar} from './InteractiveProgressBar';

interface SavingsViewProps {
  goals: SavingsGoal[];
  challenges: ChallengeItem[];
  streakDays: number;
  currency: CurrencyCode;
  stats: DashboardStats;
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onContributeGoal: (goalId: string, amount: number) => void;
  onDeleteGoal: (goal: SavingsGoal) => void;
  onToggleChallenge: (challengeId: string) => void;
}

function ProgressRing({percent, color, achieved}: {percent: number; color: string; achieved?: boolean}) {
  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative w-[92px] h-[92px] shrink-0 flex items-center justify-center">
      {/* Gentle breathing halo glow around savings progress ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-full animate-ring-halo"
        style={{
          background: `radial-gradient(circle, ${color}38 0%, transparent 70%)`,
        }}
      />
      {achieved && (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 text-amber-400 animate-sparkle"
          style={{filter: 'drop-shadow(0 0 5px #FBBF24)'}}
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z"
            fill="currentColor"
          />
        </svg>
      )}
      <svg width="92" height="92" viewBox="0 0 92 92" className="relative z-10 shrink-0">
        <circle cx="46" cy="46" r={radius} fill="none" stroke="var(--pl-track)" strokeWidth="8" />
        <circle
          cx="46"
          cy="46"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 46 46)"
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1)',
            filter: achieved ? `drop-shadow(0 0 6px ${color}88)` : undefined,
          }}
        />
        <text
          x="46"
          y="51"
          textAnchor="middle"
          fill="var(--pl-ink)"
          fontSize="16"
          fontWeight="800"
          fontFamily="Bricolage Grotesque, sans-serif"
        >
          {Math.round(clamped)}%
        </text>
      </svg>
    </div>
  );
}

export function SavingsView({
  goals,
  challenges,
  streakDays,
  currency,
  stats,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
  onToggleChallenge,
}: SavingsViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('3000');
  const [current, setCurrent] = useState('0');
  const [targetDate, setTargetDate] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [error, setError] = useState('');

  const symbol = CURRENCIES[currency]?.symbol ?? '₹';
  const emergencyGoal = goals.find((g) => g.isEmergency);
  const unlockedBadges = stats.badges.filter((b) => b.unlocked).length;
  const cardTilt = getTiltHandlers(4, -5);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const tName = name.trim();
    const tAmt = Number(target);
    const cAmt = Number(current) || 0;
    if (!tName) return setError('Please enter a goal name.');
    if (!Number.isFinite(tAmt) || tAmt <= 0) return setError('Target must be greater than 0.');
    onAddGoal({
      name: tName,
      targetAmount: Math.round(tAmt),
      currentAmount: Math.max(0, Math.round(cAmt)),
      targetDate: targetDate || '2027-03-31',
      isEmergency,
    });
    setModalOpen(false);
    setName('');
    setTarget('3000');
    setCurrent('0');
    setIsEmergency(false);
    setError('');
  };

  return (
    <div className="animate-view-enter space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Savings Goals &amp; Badges
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)] mt-1">
            Hit goals to trigger confetti celebrations and unlock student badges!
          </p>
        </div>

        <button
          type="button"
          data-sparkle-cta="true"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold shadow-md shadow-[#5B35A6]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* Emergency Fund Highlight + Streak Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 pl-hero p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <span className="w-13 h-13 rounded-2xl bg-[#5B35A6] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#5B35A6]/25">
                <ShieldCheck className="w-7 h-7" />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[#5B35A6] dark:text-[#C4B5FD]">
                  Emergency Fund Tracker
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--pl-ink)]">
                  {emergencyGoal ? emergencyGoal.name : 'Create an Emergency Fund'}
                </h2>
                <p className="text-xs text-[var(--pl-ink-muted)] mt-0.5 tabular-nums">
                  {emergencyGoal
                    ? `${formatMoney(emergencyGoal.currentAmount, currency)} saved of ${formatMoney(emergencyGoal.targetAmount, currency)} target`
                    : 'For surprise lab fees, flat tyres, or midnight hostel pizza crises.'}
                </p>
              </div>
            </div>

            {emergencyGoal && (
              <div className="flex items-center gap-4">
                <ProgressRing
                  percent={(emergencyGoal.currentAmount / emergencyGoal.targetAmount) * 100}
                  color="#5B35A6"
                  achieved={emergencyGoal.currentAmount >= emergencyGoal.targetAmount}
                />
                <button
                  type="button"
                  data-sparkle-cta="true"
                  onClick={() => onContributeGoal(emergencyGoal.id, 250)}
                  className="h-10 px-4 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  + Add {symbol}250
                </button>
              </div>
            )}
          </div>

          {emergencyGoal && (
            <InteractiveProgressBar
              value={emergencyGoal.currentAmount}
              max={emergencyGoal.targetAmount}
              heightClass="h-3"
              barBackground="linear-gradient(90deg, #5B35A6, #7E57C2, #34D399)"
              glowColor="rgba(91,53,166,0.45)"
              label={emergencyGoal.name}
              spentText={`${formatMoney(emergencyGoal.currentAmount, currency)} saved`}
              limitText={formatMoney(emergencyGoal.targetAmount, currency)}
              remainingText={
                emergencyGoal.currentAmount >= emergencyGoal.targetAmount
                  ? 'Emergency fund fully funded!'
                  : `${formatMoney(emergencyGoal.targetAmount - emergencyGoal.currentAmount, currency)} left to target`
              }
            />
          )}
        </div>

        <div className="lg:col-span-4 pl-card card-sheen p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-[var(--pl-ink-muted)]">Savings Streak</span>
            <Flame className="w-5 h-5 text-amber-500 animate-sparkle" />
          </div>
          <div className="relative z-10 font-display text-4xl font-extrabold text-[var(--pl-ink)] tabular-nums">
            {streakDays} <span className="text-lg font-bold text-[var(--pl-ink-muted)]">days</span>
          </div>
          <p className="relative z-10 text-xs text-[var(--pl-ink-muted)]">
            {unlockedBadges}/{stats.badges.length} badges unlocked · {stats.savingsGoalProgress}% total goals funded.
          </p>
        </div>
      </div>

      {/* Savings Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {goals.map((goal, idx) => {
          const pct = goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
          const done = goal.currentAmount >= goal.targetAmount;
          const accent = done ? '#10B981' : goal.isEmergency ? '#0D8A65' : '#0EA5E9';

          return (
            <div
              key={goal.id}
              {...cardTilt}
              style={{
                ...staggerStyle(idx, 60),
                ['--card-glow' as string]: done ? 'rgba(16,185,129,0.52)' : `${accent}40`,
              }}
              className={`pl-card pl-card-hover tilt-card animate-card-in overflow-visible p-6 flex flex-col justify-between gap-5 ${
                done ? 'border-emerald-500/45 shadow-[0_0_24px_-6px_rgba(16,185,129,0.35)]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[var(--pl-ink)] truncate">
                      {goal.name}
                    </h3>
                    {done && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                        Achieved!
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--pl-ink-muted)] tabular-nums">
                    Target date: {goal.targetDate}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteGoal(goal)}
                  aria-label={`Delete ${goal.name}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-red-500/12 hover:text-red-500 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-4 tabular-nums">
                <ProgressRing percent={pct} color={accent} achieved={done} />
                <div className="space-y-1">
                  <span className="font-display text-2xl font-extrabold text-[var(--pl-ink)] block">
                    {formatMoney(goal.currentAmount, currency, {whole: true})}
                  </span>
                  <span className="text-xs text-[var(--pl-ink-muted)] block">
                    of {formatMoney(goal.targetAmount, currency, {whole: true})}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">
                    {done
                      ? 'Goal unlocked — treat yourself responsibly!'
                      : `${formatMoney(goal.targetAmount - goal.currentAmount, currency, {whole: true})} to go`}
                  </span>
                </div>
              </div>

              <InteractiveProgressBar
                value={goal.currentAmount}
                max={goal.targetAmount}
                heightClass="h-2.5"
                barBackground={accent}
                glowColor={`${accent}66`}
                label={goal.name}
                spentText={`${formatMoney(goal.currentAmount, currency)} saved`}
                limitText={formatMoney(goal.targetAmount, currency)}
                remainingText={
                  done
                    ? 'Goal achieved!'
                    : `${formatMoney(goal.targetAmount - goal.currentAmount, currency)} left to save`
                }
              />

              <div className="flex items-center gap-2 pt-2 border-t border-[var(--pl-border)]">
                {[100, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    data-sparkle-cta="true"
                    onClick={() => onContributeGoal(goal.id, amt)}
                    className="flex-1 h-9 rounded-full bg-[var(--pl-surface-muted)] hover:bg-[#5B35A6] hover:text-white text-xs font-semibold text-[var(--pl-ink)] transition-colors tabular-nums cursor-pointer"
                  >
                    + {symbol}{amt}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Gamification Badges + Monthly Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 pl-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Achievement Badges
            </h2>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {unlockedBadges} / {stats.badges.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {stats.badges.map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                  badge.unlocked
                    ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_16px_-8px_rgba(16,185,129,0.5)]'
                    : 'bg-[var(--pl-surface-muted)] border-[var(--pl-border)] opacity-70'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-black/10 dark:bg-white/10 text-[var(--pl-ink-muted)]'
                  }`}
                >
                  <CategoryGlyph icon={badge.icon} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[var(--pl-ink)]">{badge.name}</p>
                  <p className="text-[11px] text-[var(--pl-ink-muted)] mt-0.5 leading-snug">
                    {badge.description}
                  </p>
                  <span className="inline-block mt-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {badge.unlocked ? 'Unlocked · ' : 'Progress · '}
                    {badge.progressLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 pl-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
              Monthly Challenges
            </h2>
            <p className="text-xs text-[var(--pl-ink-muted)] mt-0.5">
              Check off mini-wins to build momentum.
            </p>
          </div>

          <ul className="space-y-2.5">
            {challenges.map((ch) => (
              <li key={ch.id}>
                <button
                  type="button"
                  data-sparkle-cta="true"
                  onClick={() => onToggleChallenge(ch.id)}
                  className={`w-full p-3.5 rounded-2xl border flex items-start gap-3 text-left transition-all cursor-pointer ${
                    ch.completed
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-[var(--pl-surface-muted)] border-[var(--pl-border)] hover:border-emerald-500/40'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      ch.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-[var(--pl-ink-soft)]'
                    }`}
                  >
                    {ch.completed && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm font-semibold ${
                        ch.completed ? 'line-through text-[var(--pl-ink-muted)]' : 'text-[var(--pl-ink)]'
                      }`}
                    >
                      {ch.title}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5 font-medium">
                      {ch.reward}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Add Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div onClick={() => setModalOpen(false)} className="modal-backdrop-enter fixed inset-0 bg-black/45 backdrop-blur-[3px]" />
          <div className="modal-panel-enter relative z-10 w-full max-w-md rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">Create Savings Goal</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--pl-surface-muted)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold block mb-1">Goal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., New Earbuds or Concert Ticket"
                  className="pl-input w-full h-11 px-4 rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Target Amount</label>
                  <input type="number" min={1} value={target} onChange={(e) => setTarget(e.target.value)} className="pl-input w-full h-11 px-3 rounded-xl text-sm tabular-nums" />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Saved So Far</label>
                  <input type="number" min={0} value={current} onChange={(e) => setCurrent(e.target.value)} className="pl-input w-full h-11 px-3 rounded-xl text-sm tabular-nums" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Target Date</label>
                <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="pl-input w-full h-11 px-3 rounded-xl text-sm" />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--pl-ink)] cursor-pointer">
                <input type="checkbox" checked={isEmergency} onChange={(e) => setIsEmergency(e.target.checked)} className="accent-emerald-600" />
                Mark as Emergency Fund
              </label>
              {error && <p className="text-xs font-medium text-red-500">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="h-10 px-4 rounded-full text-xs font-semibold bg-[var(--pl-surface-muted)] cursor-pointer">Cancel</button>
                <button type="submit" data-sparkle-cta="true" className="h-10 px-5 rounded-full text-xs font-semibold bg-[#5B35A6] text-white hover:bg-[#4A288C] cursor-pointer">Create Goal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
