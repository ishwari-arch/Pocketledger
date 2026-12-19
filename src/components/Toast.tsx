import {CheckCircle2, Sparkles, X} from 'lucide-react';

export interface ToastData {
  id: number;
  message: string;
  celebration?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({toast, onDismiss}: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-24 z-[65] flex justify-end pointer-events-none"
    >
      <div
        key={toast.id}
        className={`animate-toast-in pointer-events-auto flex items-center gap-3 max-w-md px-4 py-3 rounded-2xl text-xs sm:text-[13px] font-medium shadow-2xl border ${
          toast.celebration
            ? 'bg-[#5B35A6] text-white border-[#F4C95D]/50'
            : 'bg-[#272333] text-white border-[#A78BFA]/30'
        }`}
      >
        {toast.celebration ? (
          <Sparkles className="w-4 h-4 text-[#F4C95D] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
        )}
        <span className="tabular-nums leading-snug">{toast.message}</span>

        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={toast.onAction}
            className="ml-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {toast.actionLabel}
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-auto p-1 -mr-1 rounded-full text-white/70 hover:text-white transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
