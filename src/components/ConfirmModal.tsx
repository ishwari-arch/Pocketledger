import {AlertTriangle, X} from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        onClick={onCancel}
        className="modal-backdrop-enter fixed inset-0 bg-black/45 backdrop-blur-[3px]"
        aria-hidden="true"
      />
      <div className="modal-panel-enter relative z-10 w-full max-w-md rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-[var(--pl-surface-muted)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <span
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              danger
                ? 'bg-[#FBE1E5] text-[#B91C1C] dark:bg-red-500/20 dark:text-red-300'
                : 'bg-[#EDE7FA] text-[#5B35A6] dark:bg-purple-500/20 dark:text-purple-200'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </span>
          <div className="space-y-1.5 pr-6">
            <h3
              id="confirm-modal-title"
              className="font-display text-lg font-bold text-[var(--pl-ink)]"
            >
              {title}
            </h3>
            <p className="text-sm text-[var(--pl-ink-muted)] leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-4 rounded-full text-sm font-semibold bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] hover:opacity-85 transition-opacity cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-10 px-5 rounded-full text-sm font-semibold text-white transition-transform active:scale-[0.98] cursor-pointer ${
              danger
                ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                : 'bg-[#5B35A6] hover:bg-[#4A288C]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
