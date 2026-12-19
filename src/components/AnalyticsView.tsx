import {useMemo, useState} from 'react';
import {motion, useReducedMotion} from 'framer-motion';
import {Download, Printer} from 'lucide-react';
import type {LedgerDataset} from '../types/ledger';
import {exportReportCSV, formatMoney, type DashboardStats} from '../utils/analytics';

interface AnalyticsViewProps {
  dataset: LedgerDataset;
  stats: DashboardStats;
}

export function AnalyticsView({dataset, stats}: AnalyticsViewProps) {
  const {categories, transactions, profile} = dataset;
  const currency = profile.currency;
  const reduced = useReducedMotion();

  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const catSpendList = useMemo(() => {
    return categories
      .map((c) => ({cat: c, amount: stats.spendByCategory[c.id] ?? 0}))
      .filter((x) => x.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [categories, stats.spendByCategory]);

  // Donut geometry
  const donutSegments = useMemo(() => {
    const total = catSpendList.reduce((s, x) => s + x.amount, 0);
    if (total <= 0) return [];
    const r = 74;
    const circ = 2 * Math.PI * r;
    let accum = 0;
    return catSpendList.map((item) => {
      const frac = item.amount / total;
      const len = frac * circ;
      const offset = -accum * circ;
      accum += frac;
      return {...item, pct: Math.round(frac * 100), dashArray: `${len} ${circ - len}`, dashOffset: offset};
    });
  }, [catSpendList]);

  // Weekly 7-day bars
  const weeklyBars = useMemo(() => {
    const arr: {label: string; date: string; amount: number}[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      arr.push({
        label: d.toLocaleDateString('en-US', {weekday: 'short'}),
        date: iso,
        amount: stats.spendByDay[iso] ?? 0,
      });
    }
    return arr;
  }, [stats.spendByDay]);
  const maxWeekAmt = Math.max(100, ...weeklyBars.map((b) => b.amount));

  // Monthly cumulative trend line (last 14 days)
  const linePoints = useMemo(() => {
    const days: {label: string; date: string; cumulative: number}[] = [];
    let running = 0;
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      running += stats.spendByDay[iso] ?? 0;
      days.push({
        label: d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}),
        date: iso,
        cumulative: running,
      });
    }
    return days;
  }, [stats.spendByDay]);

  const maxLine = Math.max(stats.allowance || 1000, ...linePoints.map((p) => p.cumulative), 100);
  const svgW = 540;
  const svgH = 190;
  const padX = 28;
  const padY = 20;
  const coords = linePoints.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, linePoints.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - (pt.cumulative / maxLine) * (svgH - padY * 2);
    return {x, y, ...pt};
  });
  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1]?.x ?? padX} ${svgH - padY} L ${padX} ${svgH - padY} Z`;

  // Current month calendar heatmap
  const calendarDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: {day: number | null; iso: string; amount: number}[] = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push({day: null, iso: `pad-${i}`, amount: 0});
    for (let d = 1; d <= totalDays; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({day: d, iso, amount: stats.spendByDay[iso] ?? 0});
    }
    return cells;
  }, [stats.spendByDay]);

  const maxCalSpend = Math.max(1, ...calendarDays.map((c) => c.amount));
  const selectedDayTxs = selectedDay ? transactions.filter((t) => t.date === selectedDay) : [];

  const activeSlice = donutSegments.find((s) => s.cat.id === hoveredSlice);
  const saveVsSpendMax = Math.max(stats.totalSpent, Math.max(0, stats.remaining), stats.totalGoalSaved, 1);

  return (
    <div className="animate-view-enter space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Analytics &amp; Monthly Report
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)] mt-1">
            Every chart is live-computed from your stored transactions.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            data-sparkle-cta="true"
            onClick={() => exportReportCSV(dataset, stats)}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[var(--pl-surface-muted)] hover:opacity-85 text-[var(--pl-ink)] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Row 1: Donut + Weekly Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Donut */}
        <section className="lg:col-span-6 pl-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
              Category Spending Donut
            </h2>
            <p className="text-xs text-[var(--pl-ink-muted)]">Hover a slice or legend item to inspect.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-[196px] h-[196px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 196 196" className="w-full h-full -rotate-90">
                <circle cx="98" cy="98" r="74" fill="none" stroke="var(--pl-track)" strokeWidth="24" />
                {donutSegments.map((seg, i) => (
                  <motion.circle
                    key={seg.cat.id}
                    cx="98"
                    cy="98"
                    r="74"
                    fill="none"
                    stroke={seg.cat.color}
                    strokeWidth={hoveredSlice === seg.cat.id ? 29 : 24}
                    strokeDasharray={seg.dashArray}
                    initial={reduced ? undefined : {strokeDashoffset: seg.dashOffset + 465, opacity: 0.2}}
                    whileInView={{strokeDashoffset: seg.dashOffset, opacity: 1}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1]}}
                    className="transition-[stroke-width] duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredSlice(seg.cat.id)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="text-[11px] font-medium text-[var(--pl-ink-muted)] truncate max-w-full">
                  {activeSlice ? activeSlice.cat.name : 'Total Spent'}
                </span>
                <span className="font-display text-xl font-extrabold text-[var(--pl-ink)] tabular-nums">
                  {formatMoney(activeSlice ? activeSlice.amount : stats.totalSpent, currency, {whole: true})}
                </span>
                {activeSlice && (
                  <span className="text-[11px] font-bold" style={{color: activeSlice.cat.color}}>
                    {activeSlice.pct}%
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 max-h-52 overflow-y-auto pr-1">
              {donutSegments.length === 0 ? (
                <p className="text-xs text-[var(--pl-ink-muted)]">Add expenses to render your chart.</p>
              ) : (
                donutSegments.map((seg) => (
                  <div
                    key={seg.cat.id}
                    onMouseEnter={() => setHoveredSlice(seg.cat.id)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs tabular-nums transition-colors ${
                      hoveredSlice === seg.cat.id ? 'bg-[var(--pl-surface-muted)]' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor: seg.cat.color}} />
                      <span className="font-medium text-[var(--pl-ink)] truncate">{seg.cat.name}</span>
                    </span>
                    <span className="font-semibold text-[var(--pl-ink)] shrink-0">
                      {formatMoney(seg.amount, currency, {whole: true})} ({seg.pct}%)
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Weekly Bar Chart */}
        <section className="lg:col-span-6 pl-card p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                Weekly Expense Bars
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">Last 7 days spending breakdown.</p>
            </div>
            <span className="font-display text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatMoney(stats.weeklySpent, currency, {whole: true})}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 sm:gap-3.5 items-end h-48 pt-6">
            {weeklyBars.map((bar) => {
              const hPct = Math.max(bar.amount > 0 ? 10 : 3, (bar.amount / maxWeekAmt) * 100);
              return (
                <div key={bar.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[10px] font-bold text-[var(--pl-ink-muted)] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {formatMoney(bar.amount, currency, {whole: true})}
                  </span>
                  <div className="w-full max-w-[40px] h-[132px] rounded-2xl bg-[var(--pl-track)] flex items-end overflow-hidden p-0.5">
                    <motion.div
                      initial={reduced ? undefined : {scaleY: 0, opacity: 0.35}}
                      whileInView={{scaleY: 1, opacity: 1}}
                      viewport={{once: true, amount: 0.2}}
                      transition={{duration: 0.72, delay: weeklyBars.indexOf(bar) * 0.07, ease: [0.22, 1, 0.36, 1]}}
                      className="w-full rounded-xl origin-bottom"
                      style={{
                        height: `${hPct}%`,
                        background:
                          bar.amount > 0
                            ? 'linear-gradient(180deg, #2DD4BF 0%, #7C3AED 100%)'
                            : 'transparent',
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--pl-ink-muted)]">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Monthly Trend Line + Savings vs Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 pl-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                Cumulative Spending Trend
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">Last 14 days vs your monthly allowance.</p>
            </div>
            {stats.highestDay && (
              <span className="text-xs font-semibold text-[var(--pl-ink-muted)] tabular-nums text-right">
                Peak day: <strong className="text-[var(--pl-ink)]">{formatMoney(stats.highestDayAmount, currency, {whole: true})}</strong>
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full min-w-[420px] h-52">
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B35A6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#5B35A6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {/* Allowance dashed reference line */}
              {stats.allowance > 0 && (
                <line
                  x1={padX}
                  x2={svgW - padX}
                  y1={svgH - padY - (stats.allowance / maxLine) * (svgH - padY * 2)}
                  y2={svgH - padY - (stats.allowance / maxLine) * (svgH - padY * 2)}
                  stroke="#F4C95D"
                  strokeDasharray="5 5"
                  strokeWidth="1.8"
                />
              )}
              <motion.path
                d={areaPath}
                fill="url(#trendGrad)"
                initial={reduced ? undefined : {opacity: 0}}
                whileInView={{opacity: 1}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.9, delay: 0.2}}
              />
              <motion.path
                d={linePath}
                fill="none"
                stroke="#7C3AED"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? undefined : {pathLength: 0, opacity: 0.4}}
                whileInView={{pathLength: 1, opacity: 1}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 1.15, ease: [0.22, 1, 0.36, 1]}}
              />
              {coords.map((pt, i) => (
                <g key={pt.date}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#5B35A6" stroke="#FFFFFF" strokeWidth="1.8">
                    <title>{`${pt.label}: ${formatMoney(pt.cumulative, currency)}`}</title>
                  </circle>
                  {i % 3 === 0 && (
                    <text x={pt.x} y={svgH - 4} textAnchor="middle" fill="var(--pl-ink-muted)" fontSize="9.5">
                      {pt.label}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </section>

        <section className="lg:col-span-5 pl-card p-6 space-y-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
              Savings vs Expenses
            </h2>
            <p className="text-xs text-[var(--pl-ink-muted)]">Snapshot of where your allowance sits right now.</p>
          </div>

          <div className="space-y-4 tabular-nums">
            {[
              {label: 'Total Spent', value: stats.totalSpent, color: '#F97316'},
              {label: 'Remaining Cushion', value: Math.max(0, stats.remaining), color: '#10B981'},
              {label: 'Saved in Goals', value: stats.totalGoalSaved, color: '#0EA5E9'},
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[var(--pl-ink)]">{row.label}</span>
                  <span className="text-[var(--pl-ink)]">{formatMoney(row.value, currency, {whole: true})}</span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden" style={{backgroundColor: 'var(--pl-track)'}}>
                  <motion.div
                    initial={reduced ? undefined : {scaleX: 0}}
                    whileInView={{scaleX: 1}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.85, ease: [0.22, 1, 0.36, 1]}}
                    className="h-full rounded-full origin-left"
                    style={{width: `${Math.min(100, (row.value / saveVsSpendMax) * 100)}%`, backgroundColor: row.color}}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--pl-border)] text-xs text-[var(--pl-ink-muted)] flex justify-between">
            <span>Top category: <strong className="text-[var(--pl-ink)]">{stats.topCategory?.name ?? 'None'}</strong></span>
            <span>Biggest: <strong className="text-[var(--pl-ink)]">{stats.biggestTx ? formatMoney(stats.biggestTx.amount, currency, {whole: true}) : '—'}</strong></span>
          </div>
        </section>
      </div>

      {/* Row 3: Daily Expense Calendar */}
      <section className="pl-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
              Daily Expense Calendar — {stats.monthLabel}
            </h2>
            <p className="text-xs text-[var(--pl-ink-muted)]">Click any day with spending to inspect those purchases.</p>
          </div>
          {selectedDay && (
            <button type="button" onClick={() => setSelectedDay(null)} className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer">
              Clear selection
            </button>
          )}
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-[var(--pl-ink-muted)]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((cell) => {
            if (cell.day === null) return <div key={cell.iso} />;
            const intensity = cell.amount > 0 ? Math.min(1, 0.25 + (cell.amount / maxCalSpend) * 0.75) : 0;
            const isSelected = selectedDay === cell.iso;
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDay(cell.iso === selectedDay ? null : cell.iso)}
                className={`min-h-[54px] sm:min-h-[64px] rounded-2xl p-2 flex flex-col justify-between items-start border transition-all text-left cursor-pointer tabular-nums ${
                  isSelected ? 'ring-2 ring-[#5B35A6] border-[#5B35A6]' : 'border-[var(--pl-border)]'
                }`}
                style={{
                  backgroundColor:
                    cell.amount > 0
                      ? `rgba(91, 53, 166, ${intensity * 0.24})`
                      : 'var(--pl-surface-muted)',
                }}
              >
                <span className="text-xs font-bold text-[var(--pl-ink)]">{cell.day}</span>
                {cell.amount > 0 && (
                  <span className="text-[10px] font-bold text-[#3E2275] dark:text-[#EDE7FA] truncate w-full">
                    {formatMoney(cell.amount, currency, {whole: true})}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {selectedDay && (
          <div className="p-4 rounded-2xl bg-[var(--pl-surface-muted)] border border-[var(--pl-border)] space-y-2">
            <h3 className="font-display text-sm font-bold text-[var(--pl-ink)]">
              Expenses on {selectedDay}
            </h3>
            {selectedDayTxs.length === 0 ? (
              <p className="text-xs text-[var(--pl-ink-muted)]">No-spend day! Hero energy unlocked.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {selectedDayTxs.map((tx) => (
                  <li key={tx.id} className="flex justify-between gap-2">
                    <span className="font-medium text-[var(--pl-ink)]">{tx.title}</span>
                    <span className="font-bold tabular-nums">{formatMoney(tx.amount, currency)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
