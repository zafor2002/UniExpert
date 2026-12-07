import React from 'react';
import { useLocation } from 'react-router-dom';
import { findNavItem } from '../../lib/nav';

interface PageHeaderProps {
  badgeText?: React.ReactNode;
  badgeSubtext?: React.ReactNode;
  badgeTone?: 'primary' | 'success';
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badgeText,
  badgeSubtext,
  badgeTone = 'primary',
  title,
  description,
  actions,
  className = '',
}) => {
  // Same icon as the sidebar entry of the current screen
  const Icon = findNavItem(useLocation().pathname).item?.icon;

  return (
    <div className={`card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${className}`}>
      <div className="flex items-start gap-3.5 min-w-0">
        {Icon && (
          <div className="hidden sm:flex w-11 h-11 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] items-center justify-center text-[#2563EB] shrink-0">
            <Icon size={20} />
          </div>
        )}
        <div className="min-w-0">
          {(badgeText || badgeSubtext) && (
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mb-1.5">
              {badgeText && (
                <span className={`whitespace-nowrap ${badgeTone === 'success' ? 'status-badge-available' : 'status-badge-primary'}`}>
                  {badgeText}
                </span>
              )}
              {badgeSubtext && <span className="text-xs text-[#64748B]">{badgeSubtext}</span>}
            </div>
          )}
          <h1 className="page-title">{title}</h1>
          {description && <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{description}</p>}
        </div>
      </div>

      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
};

export default PageHeader;
