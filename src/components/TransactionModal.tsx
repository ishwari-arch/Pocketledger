import {useCallback, useEffect, useRef, useState, type FormEvent} from 'react';
import {AlertTriangle, Plus, Save, X} from 'lucide-react';
import {CURRENCIES, getTodayStr} from '../data/defaults';
import {
  PAYMENT_METHODS,
  type Category,
  type CurrencyCode,
  type PaymentMethod,
  type Transaction,
} from '../types/ledger';
import {formatMoney} from '../utils/analytics';
import {BrandMark} from './BrandVisuals';
import {CategoryGlyph} from './CategoryGlyph';
import {PaymentMethodIcon} from './PaymentMethodIcon';

interface TransactionModalProps {
  isOpen: boolean;
  editingTx: Transaction | null;
  defaultCategoryId?: string;
  categories: Category[];
  currency: CurrencyCode;
  monthlyAllowance: number;
  totalSpent: number;
  spendByCategory: Record<string, number>;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
}

const QUICK_AMOUNTS = [50, 120, 250, 500];

function getNowTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function TransactionModal({
  isOpen,
  editingTx,
  defaultCategoryId,
  categories,
  currency,
  monthlyAllowance,
  totalSpent,
  spendByCategory,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'food');
  const [date, setDate] = useState(getTodayStr());
  const [time, setTime] = useState(getNowTime());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{title?: string; amount?: string}>({});

  const titleRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      setRendered(true);
      setClosing(false);
      setErrors({});
      if (editingTx) {
        setTitle(editingTx.title);
        setAmountInput(String(editingTx.amount));
        setCategoryId(editingTx.categoryId);
        setDate(editingTx.date);
        setTime(editingTx.time);
        setPaymentMethod(editingTx.paymentMethod);
        setDescription(editingTx.description);
      } else {
        setTitle('');
        setAmountInput('');
        setCategoryId(defaultCategoryId || categories[0]?.id || 'food');
        setDate(getTodayStr());
        setTime(getNowTime());
        setPaymentMethod('UPI');
        setDescription('');
      }
      const t = window.setTimeout(() => titleRef.current?.focus(), 50);
      return () => window.clearTimeout(t);
    }

    if (rendered) {
      setClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 185);
    }
    return undefined;
  }, [isOpen, editingTx, defaultCategoryId, categories, rendered]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, handleClose]);

  if (!rendered) return null;

  const symbol = CURRENCIES[currency]?.symbol ?? '₹';
  const parsedPreview = Number(amountInput.replace(/,/g, '').trim());
  const validPreview = Number.isFinite(parsedPreview) && parsedPreview > 0 ? parsedPreview : 0;
  const baseSpent = editingTx ? totalSpent - editingTx.amount : totalSpent;
  const projectedRemaining = monthlyAllowance - (baseSpent + validPreview);

  const selectedCat = categories.find((c) => c.id === categoryId) ?? categories[0];
  const baseCatSpent =
    editingTx && editingTx.categoryId === categoryId
      ? (spendByCategory[categoryId] ?? 0) - editingTx.amount
      : spendByCategory[categoryId] ?? 0;
  const projectedCatRemaining = (selectedCat?.budget ?? 0) - (baseCatSpent + validPreview);
  const willExceedMonthly = validPreview > 0 && projectedRemaining < 0;
  const willExceedCat = validPreview > 0 && (selectedCat?.budget ?? 0) > 0 && projectedCatRemaining < 0;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();
    const cleaned = amountInput.replace(/,/g, '').trim();
    const parsed = Number(cleaned);

    const nextErr: {title?: string; amount?: string} = {};
    if (!trimmed) nextErr.title = 'Give this expense a name so future-you remembers!';
    if (!cleaned || !Number.isFinite(parsed) || parsed <= 0) {
      nextErr.amount = `Enter an amount greater than ${symbol}0.`;
    } else if (parsed > 500000) {
      nextErr.amount = `Maximum single entry is ${formatMoney(500000, currency, {whole: true})}.`;
    }

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    onSave(
      {
        title: trimmed,
        amount: Math.round(parsed * 100) / 100,
        categoryId,
        date: date || getTodayStr(),
        time: time || getNowTime(),
        paymentMethod,
        description: description.trim(),
      },
      editingTx?.id,
    );
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        onClick={handleClose}
        className={`fixed inset-0 bg-black/45 backdrop-blur-[4px] ${closing ? 'modal-backdrop-exit' : 'modal-backdrop-enter'}`}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 w-full max-w-[560px] max-h-[92vh] overflow-y-auto rounded-[28px] bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] shadow-2xl ${
          closing ? 'modal-panel-exit' : 'modal-panel-enter'
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-5 bg-[var(--pl-surface-muted)] border-b border-[var(--pl-border)]">
          <div className="flex items-center gap-3">
            <BrandMark className="w-9 h-9 shrink-0" />
            <div>
              <h2 id="tx-modal-title" className="font-display text-xl font-bold text-[var(--pl-ink)]">
                {editingTx ? 'Edit Expense' : 'Add Expense'}
              </h2>
              <p className="text-xs text-[var(--pl-ink-muted)]">
                {editingTx ? 'Update this plot twist cleanly.' : 'Log every ₹50 before it mysteriously vanishes.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close expense modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {/* Expense Name */}
          <div className="space-y-1.5">
            <label htmlFor="tx-title" className="block text-xs font-semibold text-[var(--pl-ink)]">
              Expense Name *
            </label>
            <input
              ref={titleRef}
              id="tx-title"
              type="text"
              maxLength={70}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({...p, title: undefined}));
              }}
              placeholder="e.g., Library printouts or cold coffee"
              className="pl-input w-full h-11 px-4 rounded-xl text-sm"
            />
            {errors.title && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {errors.title}
              </p>
            )}
          </div>

          {/* Amount + Quick Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="tx-amount" className="block text-xs font-semibold text-[var(--pl-ink)]">
                Amount ({currency}) *
              </label>
              {selectedCat && selectedCat.budget > 0 && (
                <span className="text-[11px] text-[var(--pl-ink-muted)] tabular-nums">
                  {selectedCat.name}:{' '}
                  {projectedCatRemaining >= 0
                    ? `${formatMoney(projectedCatRemaining, currency)} left`
                    : `${formatMoney(Math.abs(projectedCatRemaining), currency)} over`}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-[var(--pl-ink-muted)]">
                {symbol}
              </span>
              <input
                id="tx-amount"
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^[0-9]*\.?[0-9]{0,2}$/.test(v) || v === '') {
                    setAmountInput(v);
                    if (errors.amount) setErrors((p) => ({...p, amount: undefined}));
                  }
                }}
                placeholder="0"
                className="pl-input w-full h-12 pl-10 pr-4 rounded-xl font-display text-lg font-bold tabular-nums"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(amt));
                    if (errors.amount) setErrors((p) => ({...p, amount: undefined}));
                  }}
                  className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] hover:bg-[var(--pl-accent-soft)] hover:text-[var(--pl-accent-ink)] transition-colors tabular-nums cursor-pointer"
                >
                  +{symbol}{amt}
                </button>
              ))}
            </div>
            {errors.amount && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {errors.amount}
              </p>
            )}
          </div>

          {/* Category Selector Grid */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[var(--pl-ink)]">Category</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
              {categories.map((cat) => {
                const active = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    aria-pressed={active}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: `${cat.color}1C`,
                            borderColor: cat.color,
                            boxShadow: `0 0 0 2px ${cat.color}30`,
                          }
                        : {
                            backgroundColor: 'var(--pl-surface-muted)',
                            borderColor: 'var(--pl-border)',
                          }
                    }
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{backgroundColor: cat.color}}
                    >
                      <CategoryGlyph icon={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-[var(--pl-ink)] truncate">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="tx-date" className="block text-xs font-semibold text-[var(--pl-ink)]">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-input w-full h-10 px-3 rounded-xl text-xs font-medium tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="tx-time" className="block text-xs font-semibold text-[var(--pl-ink)]">
                Time
              </label>
              <input
                id="tx-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="pl-input w-full h-10 px-3 rounded-xl text-xs font-medium tabular-nums"
              />
            </div>
          </div>

          {/* Payment Method Picker with Authentic Icons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--pl-ink)]">Payment Method</span>
              <span className="text-[10px] text-[var(--pl-ink-soft)]">
                Visual prototype only — no payment processed
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#EDE7FA] dark:bg-[#5B35A6]/35 border-[#5B35A6] text-[#5B35A6] dark:text-white shadow-xs'
                        : 'bg-[var(--pl-surface-muted)] border-[var(--pl-border)] text-[var(--pl-ink-muted)] hover:text-[var(--pl-ink)]'
                    }`}
                  >
                    <PaymentMethodIcon method={pm} showLabel />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label htmlFor="tx-desc" className="block text-xs font-semibold text-[var(--pl-ink)]">
              Description <span className="text-[var(--pl-ink-soft)] font-normal">(optional)</span>
            </label>
            <textarea
              id="tx-desc"
              rows={2}
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Split with hostel friends? Add a quick note..."
              className="pl-input w-full px-3.5 py-2.5 rounded-xl text-xs resize-none"
            />
          </div>

          {/* Live Impact Preview */}
          {validPreview > 0 && (
            <div
              className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-xs font-medium tabular-nums border ${
                willExceedMonthly || willExceedCat
                  ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {(willExceedMonthly || willExceedCat) && (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>
                {willExceedMonthly
                  ? `Wallet Emergency: This pushes you ${formatMoney(Math.abs(projectedRemaining), currency)} past your monthly allowance.`
                  : willExceedCat
                    ? `${selectedCat?.name} goes ${formatMoney(Math.abs(projectedCatRemaining), currency)} over its limit (${formatMoney(projectedRemaining, currency)} left overall).`
                    : `After this purchase: ${formatMoney(projectedRemaining, currency)} remaining this month.`}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="h-11 px-5 rounded-full text-sm font-semibold bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] hover:opacity-85 transition-opacity cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-sparkle-cta="true"
              className="h-11 px-6 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold inline-flex items-center gap-2 shadow-lg shadow-[#5B35A6]/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              {editingTx ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingTx ? 'Save Changes' : 'Add Expense'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
