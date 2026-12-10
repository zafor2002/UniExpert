import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface LoadStateProps {
  loading: boolean;
  error?: string;
  onRetry?: () => void;
}

/** Spinner while loading, or the error with a retry button. */
const LoadState: React.FC<LoadStateProps> = ({ loading, error, onRetry }) => {
  if (loading) {
    return (
      <div className="card p-10 flex justify-center" role="status" aria-label="Loading">
        <span className="w-6 h-6 rounded-full border-2 border-[#BFDBFE] border-t-[#2563EB] animate-spin" />
      </div>
    );
  }
  if (!error) return null;
  return (
    <div className="card p-8 flex flex-col items-center gap-3 text-center">
      <AlertTriangle size={22} className="text-[#D97706]" />
      <p className="text-sm text-[#475569]">{error}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary text-xs">
          Try again
        </button>
      )}
    </div>
  );
};

export default LoadState;
