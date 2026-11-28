import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const roleDashboards: Record<string, string> = {
  student: '/student/dashboard',
  faculty: '/faculty/dashboard',
  mentor: '/mentor/dashboard',
  coordinator: '/coordinator/dashboard',
  admin: '/admin/taxonomy',
  auditor: '/auditor/trail',
};

interface AuthShellProps {
  subtitle: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Shared minimal layout frame for institutional sign-in, registration, and verification pages. */
export const AuthShell: React.FC<AuthShellProps> = ({
  subtitle,
  maxWidthClass = 'max-w-md',
  children,
  footer,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated, currentRole } = useApp();
  const dashboardPath = roleDashboards[currentRole] || '/student/dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center mb-7">
        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? dashboardPath : '/')}
          className="inline-flex items-center gap-2.5 mb-2 hover:opacity-90 transition-opacity"
          title="UniExpert Home"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
            <Sparkles size={18} />
          </div>
          <span className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Uni<span className="text-[#2563EB]">Expert</span>
          </span>
        </button>
        <p className="text-xs text-[#64748B]">{subtitle}</p>
      </div>

      <div className={`w-full ${maxWidthClass} bg-white rounded-2xl shadow-card border border-[#E2E8F0] p-7 sm:p-8`}>
        {children}
      </div>

      {footer && <div className="mt-6">{footer}</div>}
    </div>
  );
};

export default AuthShell;
