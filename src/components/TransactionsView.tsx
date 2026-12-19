import {useMemo, useState} from 'react';
import {Edit3, Plus, RotateCcw, Search, Trash2} from 'lucide-react';
import {getTodayStr} from '../data/defaults';
import {
  PAYMENT_METHODS,
  type Category,
  type CurrencyCode,
  type Transaction,
} from '../types/ledger';
import {formatMoney} from '../utils/analytics';
import {EmptyWalletIllustration} from './BrandVisuals';
import {CategoryGlyph} from './CategoryGlyph';
import {PaymentMethodIcon} from './PaymentMethodIcon';

interface TransactionsViewProps {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyCode;
  initialCategoryFilter: string;
  highlightedId: string | null;
  onCategoryFilterChange: (catId: string) => void;
  onOpenAdd: (defaultCatId?: string) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onViewDetails: (tx: Transaction) => void;
}

type SortOption = 'recent' | 'oldest' | 'highest' | 'lowest';
type DateRange = 'all' | 'today' | 'week' | 'month';

export function TransactionsView({
  transactions,
  categories,
  currency,
  initialCategoryFilter,
  highlightedId,
  onCategoryFilterChange,
  onOpenAdd,
  onEdit,
  onDelete,
  onViewDetails,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filtered = useMemo(() => {
    const today = getTodayStr();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 6);
    const weekStr = weekAgo.toISOString().slice(0, 10);
    const monthPrefix = today.slice(0, 7);
    const q = search.trim().toLowerCase();

    return transactions
      .filter((tx) => {
        if (initialCategoryFilter !== 'all' && tx.categoryId !== initialCategoryFilter) return false;
        if (paymentFilter !== 'all' && tx.paymentMethod !== paymentFilter) return false;
        if (dateRange === 'today' && tx.date !== today) return false;
        if (dateRange === 'week' && tx.date < weekStr) return false;
        if (dateRange === 'month' && !tx.date.startsWith(monthPrefix)) return false;
        if (q) {
          const catName = catMap.get(tx.categoryId)?.name.toLowerCase() ?? '';
          const match =
            tx.title.toLowerCase().includes(q) ||
            tx.description.toLowerCase().includes(q) ||
            tx.paymentMethod.toLowerCase().includes(q) ||
            catName.includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
        if (sortBy === 'highest') return b.amount - a.amount;
        if (sortBy === 'lowest') return a.amount - b.amount;
        return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
      });
  }, [transactions, initialCategoryFilter, paymentFilter, dateRange, search, sortBy, catMap]);

  const filteredTotal = filtered.reduce((s, t) => s + t.amount, 0);
  const hasActiveFilters =
    initialCategoryFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all' || search.trim() !== '';

  const resetAll = () => {
    onCategoryFilterChange('all');
    setPaymentFilter('all');
    setDateRange('all');
    setSearch('');
    setSortBy('recent');
  };

  return (
    <div className="animate-view-enter space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Transaction History
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)] mt-1 tabular-nums">
            Showing {filtered.length} of {transactions.length} transactions ·{' '}
            <strong className="text-[var(--pl-ink)]">{formatMoney(filteredTotal, currency)}</strong>
          </p>
        </div>

        <button
          type="button"
          data-sparkle-cta="true"
          onClick={() => onOpenAdd(initialCategoryFilter === 'all' ? undefined : initialCategoryFilter)}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold shadow-md shadow-[#5B35A6]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="pl-card p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--pl-ink-soft)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses, notes, or payment..."
              className="pl-input w-full h-10 pl-10 pr-4 rounded-xl text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={initialCategoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="pl-input w-full h-10 px-3 rounded-xl text-xs font-semibold"
            >
              <option value="all" className="text-black">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="text-black">{c.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRange)}
              className="pl-input w-full h-10 px-3 rounded-xl text-xs font-semibold"
            >
              <option value="all" className="text-black">Any Date</option>
              <option value="today" className="text-black">Today</option>
              <option value="week" className="text-black">Last 7 Days</option>
              <option value="month" className="text-black">This Month</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort transactions"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="pl-input w-full h-10 px-3 rounded-xl text-xs font-semibold"
            >
              <option value="recent" className="text-black">Most Recent</option>
              <option value="oldest" className="text-black">Oldest First</option>
              <option value="highest" className="text-black">Highest Amount</option>
              <option value="lowest" className="text-black">Lowest Amount</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', ...PAYMENT_METHODS].map((pm) => {
              const active = paymentFilter === pm;
              return (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentFilter(pm)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#5B35A6] text-white shadow-sm'
                      : 'bg-[var(--pl-surface-muted)] text-[var(--pl-ink-muted)] hover:text-[var(--pl-ink)]'
                  }`}
                >
                  {pm === 'all' ? (
                    'All Payments'
                  ) : (
                    <PaymentMethodIcon method={pm as typeof PAYMENT_METHODS[number]} showLabel />
                  )}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Ledger Rows */}
      <div className="pl-card p-4 sm:p-6">
        {filtered.length === 0 ? (
          <div className="py-14 px-4 text-center flex flex-col items-center gap-3">
            <EmptyWalletIllustration className="w-36 h-28" />
            <h3 className="font-display text-lg font-bold text-[var(--pl-ink)]">
              Plot twist: nothing matched!
            </h3>
            <p className="text-xs sm:text-sm text-[var(--pl-ink-muted)] max-w-sm">
              Either your savings discipline is legendary, or your filters are a little too strict.
            </p>
            <div className="flex gap-2 mt-1">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                data-sparkle-cta="true"
                onClick={() => onOpenAdd()}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#5B35A6] hover:bg-[#4A288C] text-white cursor-pointer"
              >
                Add Expense
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--pl-border)]">
            {filtered.map((tx) => {
              const cat = catMap.get(tx.categoryId);
              const isNew = tx.id === highlightedId;
              return (
                <li
                  key={tx.id}
                  className={`group flex items-center justify-between gap-3 py-3.5 px-3 -mx-3 rounded-2xl hover:bg-[var(--pl-surface-muted)] transition-colors ${
                    isNew ? 'animate-row-highlight' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onViewDetails(tx)}
                    className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-sm"
                      style={{backgroundColor: cat?.color ?? '#64748B'}}
                    >
                      <CategoryGlyph icon={cat?.icon ?? 'layers'} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--pl-ink)] truncate">
                        {tx.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--pl-ink-muted)] tabular-nums mt-0.5">
                        <span>{tx.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.time}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{color: cat?.color}} className="font-semibold">{cat?.name ?? 'Other'}</span>
                        <span aria-hidden="true">·</span>
                        <PaymentMethodIcon method={tx.paymentMethod} showLabel className="text-[11px] font-medium text-[var(--pl-ink)]" />
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-display text-sm sm:text-base font-bold text-[var(--pl-ink)] tabular-nums whitespace-nowrap">
                      -{formatMoney(tx.amount, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      aria-label={`Edit ${tx.title}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-emerald-500/15 hover:text-emerald-600 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(tx)}
                      aria-label={`Delete ${tx.title}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-red-500/15 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
