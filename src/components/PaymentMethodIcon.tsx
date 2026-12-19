import {Banknote, Building2, CreditCard} from 'lucide-react';
import type {PaymentMethod} from '../types/ledger';

interface PaymentMethodIconProps {
  method: PaymentMethod;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

/**
 * Tasteful authentic vector brand marks for PhonePe, Google Pay, and UPI,
 * plus clean Lucide icons for Cash, Cards, and Bank Transfer.
 * Visual prototype indicator only — no real payment processing.
 */
export function PaymentMethodIcon({
  method,
  size = 'sm',
  showLabel = false,
  className = '',
}: PaymentMethodIconProps) {
  const dim = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';

  const renderMark = () => {
    if (method === 'PhonePe') {
      return (
        <span
          className={`inline-flex items-center justify-center rounded-md bg-[#5F259F] text-white shrink-0 shadow-xs ${
            size === 'md' ? 'w-6 h-6 text-[13px]' : 'w-[18px] h-[18px] text-[10.5px]'
          } font-bold leading-none select-none`}
          title="PhonePe"
          aria-hidden="true"
        >
          {/* Stylized PhonePe 'पे' emblem */}
          <svg viewBox="0 0 24 24" className="w-[74%] h-[74%]" fill="none">
            <path
              d="M6.5 7.5H17.5M14.5 7.5V16.8M9.5 7.5V11.2C9.5 13 10.7 13.8 12.2 13.8C13.4 13.8 14.2 13.2 14.5 12.7M9.2 4.6L14.5 7.5"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    }

    if (method === 'Google Pay') {
      return (
        <span
          className={`inline-flex items-center justify-center rounded-md bg-white border border-[#E4DCF2] shrink-0 shadow-xs ${
            size === 'md' ? 'w-6 h-6' : 'w-[18px] h-[18px]'
          }`}
          title="Google Pay"
          aria-hidden="true"
        >
          {/* Official 4-color Google 'G' mark */}
          <svg viewBox="0 0 24 24" className="w-[76%] h-[76%]">
            <path
              fill="#4285F4"
              d="M21.8 12.23c0-.71-.06-1.4-.18-2.05H12v3.87h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.46z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.97-3.46.97-2.66 0-4.91-1.8-5.72-4.21H2.87v2.64A10 10 0 0 0 12 22z"
            />
            <path
              fill="#FBBC05"
              d="M6.28 13.73A6.01 6.01 0 0 1 5.96 12c0-.6.11-1.18.32-1.73V7.63H2.87A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.37l3.21-2.64z"
            />
            <path
              fill="#EA4335"
              d="M12 6.06c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3 14.76 2 12 2a10 10 0 0 0-9.13 5.63l3.41 2.64c.81-2.41 3.06-4.21 5.72-4.21z"
            />
          </svg>
        </span>
      );
    }

    if (method === 'UPI') {
      return (
        <span
          className={`inline-flex items-center justify-center rounded-md bg-white border border-[#E4DCF2] shrink-0 shadow-xs ${
            size === 'md' ? 'w-6 h-6' : 'w-[18px] h-[18px]'
          }`}
          title="UPI"
          aria-hidden="true"
        >
          {/* Official-style BHIM/UPI dual chevron arrows */}
          <svg viewBox="0 0 24 24" className="w-[80%] h-[80%]">
            <path d="M5 4L14.5 12L5 20L8.8 12L5 4Z" fill="#F47920" />
            <path d="M10.5 4L20 12L10.5 20L14.3 12L10.5 4Z" fill="#0C8B44" />
          </svg>
        </span>
      );
    }

    if (method === 'Cash') {
      return <Banknote className={`${dim} text-[#2F9E66] shrink-0`} aria-hidden="true" />;
    }

    if (method === 'Bank Transfer') {
      return <Building2 className={`${dim} text-[#3B82F6] shrink-0`} aria-hidden="true" />;
    }

    return <CreditCard className={`${dim} text-[#5B35A6] shrink-0`} aria-hidden="true" />;
  };

  if (!showLabel) return <span className={`inline-flex items-center ${className}`}>{renderMark()}</span>;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {renderMark()}
      <span>{method}</span>
    </span>
  );
}
