import React from 'react';

interface PageHeaderProps {
  badgeText?: string;
  badgeSubtext?: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badgeText,
  badgeSubtext,
  title,
  description,
  icon,
  actions,
  className = '',
}) => {
  return (
    <div
      className={`card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${className}`}
    >
      <div className="space-y-1.5 max-w-2xl">
        {(badgeText || badgeSubtext) && (
          <div className="flex items-center flex-wrap gap-2 mb-1">
            {badgeText && (
              <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                {badgeText}
              </span>
            )}
            {badgeSubtext && (
              <span className="text-xs text-[#64748B]">{badgeSubtext}</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] shrink-0">
              {icon}
            </div>
          )}
          <h1 className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight">
            {title}
          </h1>
        </div>

        {description && (
          <p className="text-sm text-[#475569] leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;

