import {Calendar, Clock, CreditCard, Edit3, Trash2, X} from 'lucide-react';
import type {Category, CurrencyCode, Transaction} from '../types/ledger';
import {formatMoney} from '../utils/analytics';
import {CategoryGlyph} from './CategoryGlyph';
import {PaymentMethodIcon} from './PaymentMethodIcon';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  category: Category | undefined;
  currency: CurrencyCode;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionDetailModal({
  transaction,
  category,
  currency,
  onClose,
  onEdit,
  onDelete,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  const color = category?.color ?? '#0D8A65';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-detail-title"
    >
      <div
        onClick={onClose}
        className="modal-backdrop-enter fixed inset-0 bg-black/45 backdrop-blur-[3px]"
        aria-hidden="true"
      />

      <div className="modal-panel-enter relative z-10 w-full max-w-md rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] overflow-hidden shadow-2xl">
        <div
          className="px-6 py-6 flex items-start justify-between gap-4"
          style={{backgroundColor: `${color}15`}}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
              style={{backgroundColor: color}}
            >
              <CategoryGlyph icon={category?.icon ?? 'layers'} className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold" style={{color}}>
                {category?.name ?? 'Expense'}
              </p>
              <h3
                id="tx-detail-title"
                className="font-display text-xl font-bold text-[var(--pl-ink)] truncate"
              >
                {transaction.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center py-3 rounded-2xl bg-[var(--pl-surface-muted)]">
            <span className="block text-xs font-medium text-[var(--pl-ink-muted)] mb-1">
              Amount Spent
            </span>
            <span className="font-display text-4xl font-extrabold text-[var(--pl-ink)] tabular-nums">
              -{formatMoney(transaction.amount, currency)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-[var(--pl-surface-muted)] space-y-1">
              <Calendar className="w-4 h-4 text-[var(--pl-ink-muted)]" />
              <span className="block text-[10px] text-[var(--pl-ink-muted)]">Date</span>
              <span className="font-semibold text-[var(--pl-ink)] tabular-nums">{transaction.date}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--pl-surface-muted)] space-y-1">
              <Clock className="w-4 h-4 text-[var(--pl-ink-muted)]" />
              <span className="block text-[10px] text-[var(--pl-ink-muted)]">Time</span>
              <span className="font-semibold text-[var(--pl-ink)] tabular-nums">{transaction.time}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--pl-surface-muted)] space-y-1">
              <CreditCard className="w-4 h-4 text-[var(--pl-ink-muted)]" />
              <span className="block text-[10px] text-[var(--pl-ink-muted)]">Method</span>
              <span className="font-semibold text-[var(--pl-ink)] text-[11px] block">
                <PaymentMethodIcon method={transaction.paymentMethod} showLabel />
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-[var(--pl-ink-muted)]">Notes</span>
            <p className="text-sm text-[var(--pl-ink)] leading-relaxed bg-[var(--pl-surface-muted)] rounded-2xl p-3.5">
              {transaction.description || 'No description added for this purchase.'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(transaction);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/18 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(transaction);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full text-xs font-semibold text-white bg-[#5B35A6] hover:bg-[#4A288C] transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Expense
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
