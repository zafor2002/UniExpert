import React from 'react';

export type MetricVariant = 'default' | 'mint' | 'blue' | 'lavender' | 'amber' | 'rose';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  badge?: string;
  icon?: React.ReactNode;
  variant?: MetricVariant;
  className?: string;
}

const variantStyles: Record<MetricVariant, { iconBox: string; value: string; badge: string }> = {
  default: {
    iconBox: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  },
  mint: {
    iconBox: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
  },
  blue: {
    iconBox: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  lavender: {
    iconBox: 'bg-[#EEF2FF] text-[#4F46E5] border-[#C7D2FE]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
  },
  amber: {
    iconBox: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  },
  rose: {
    iconBox: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
    value: 'text-[#0F172A]',
    badge: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  badge,
  icon,
  variant = 'default',
  className = '',
}) => {
  const styles = variantStyles[variant];

  return (
    <div
      className={`p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-[#CBD5E1] flex flex-col justify-between h-full ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#64748B]">
            {label}
          </span>
          {icon && (
            <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBox}`}>
              {icon}
            </div>
          )}
        </div>

        <div className="mt-3">
          <span className={`block text-2xl font-bold tracking-tight tabular-nums leading-tight ${styles.value}`}>
            {value}
          </span>
        </div>
      </div>

      {(subtext || badge) && (
        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 flex-wrap">
          {subtext ? (
            <span className="text-xs text-[#64748B] leading-snug">
              {subtext}
            </span>
          ) : (
            <span />
          )}
          {badge && (
            <span className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md border whitespace-nowrap shrink-0 ${styles.badge}`}>
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MetricCard;

