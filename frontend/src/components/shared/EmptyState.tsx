import React from 'react';
import { LucideIcon, FolderSearch } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = FolderSearch,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`card p-10 sm:p-12 text-center bg-white border border-[#E2E8F0] rounded-2xl flex flex-col items-center justify-center space-y-3 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
        <Icon size={24} strokeWidth={1.75} />
      </div>

      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-[#0F172A]">
          {title}
        </h3>
        <p className="text-sm text-[#64748B] leading-relaxed">
          {description}
        </p>
      </div>

      {action && (
        <div className="pt-2">
          <button
            type="button"
            onClick={action.onClick}
            className="btn-primary text-xs px-4 py-2"
          >
            {action.label}
          </button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;

