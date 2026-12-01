import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  Briefcase,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import type { UserRole } from '../../types';
import toast from 'react-hot-toast';
import AuthShell from '../../components/shared/AuthShell';

const roleDashboards: Record<string, string> = {
  student: '/student/dashboard',
  faculty: '/faculty/dashboard',
  mentor: '/mentor/dashboard',
  coordinator: '/coordinator/dashboard',
  admin: '/admin/taxonomy',
  auditor: '/auditor/trail',
};

function resolvePostLoginPath(role: UserRole, fromPath?: string): string {
  const defaultPath = roleDashboards[role] ?? '/student/dashboard';
  if (!fromPath || !fromPath.startsWith(`/${role}`)) {
    return defaultPath;
  }
  return fromPath;
}

function formatCountdown(ms: number) {
  if (ms <= 0) return '0:00';
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, setAuthSession, incrementLoginAttempts, resetLockout, loginAttempts, lockedUntil, currentRole } = useApp();

  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const fromPath = fromState?.pathname ? `${fromState.pathname}${fromState.search || ''}` : undefined;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // If already authenticated, redirect to appropriate role dashboard
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate(resolvePostLoginPath(currentRole, fromPath), { replace: true });
    }
  }, [isAuthenticated, loading, currentRole, fromPath, navigate]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!lockedUntil) {
      setCountdown(0);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    const tick = () => {
      const remaining = lockedUntil.getTime() - Date.now();
      setCountdown(Math.max(0, remaining));
      if (remaining <= 0 && intervalRef.current) clearInterval(intervalRef.current);
    };
    tick();
    intervalRef.current = setInterval(tick, 500);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [lockedUntil]);

  const isLocked = lockedUntil && Date.now() < lockedUntil.getTime();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLocked) return;
    setLoading(true);

    // Determine target role based on email identity
    let targetRole: UserRole = 'student';
    const lowerEmail = email.toLowerCase();
    if (lowerEmail.includes('shohel') || lowerEmail.includes('arman') || lowerEmail.includes('faculty') || lowerEmail.includes('prof')) {
      targetRole = 'faculty';
    } else if (lowerEmail.includes('coord')) {
      targetRole = 'coordinator';
    } else if (lowerEmail.includes('admin')) {
      targetRole = 'admin';
    } else if (lowerEmail.includes('mentor') || lowerEmail.includes('sakib') || lowerEmail.includes('techbridge')) {
      targetRole = 'mentor';
    } else if (lowerEmail.includes('audit') || lowerEmail.includes('qa')) {
      targetRole = 'auditor';
    } else {
      targetRole = 'student';
    }

    const roleDisplayName: Record<string, string> = {
      student: 'Abu Zafor',
      faculty: 'Md. Shohel Arman',
      mentor: 'Engr. Sakib Al Hasan',
      coordinator: 'Prof. Dr. Syed Akhter Hossain',
      admin: 'System Administrator',
      auditor: 'DIU Quality Assurance Cell'
    };

    try {
      // 1. Try real backend API first
      const res = await api.login({ email: email.trim(), password });
      if (res && res.access_token) {
        const finalRole = (res.role || targetRole) as UserRole;
        const userObj: any = {
          id: res.user_id || `${finalRole}-1`,
          name: res.name || roleDisplayName[finalRole] || 'User',
          role: finalRole,
          email: res.email || email.trim().toLowerCase(),
          department: res.department,
        };
        setAuthSession(userObj, finalRole, res.access_token);
        setLoading(false);
        toast.success(`Welcome back, ${userObj.name}!`);
        navigate(resolvePostLoginPath(finalRole, fromPath), { replace: true });
        return;
      }
    } catch (err: any) {
      if (err?.message !== 'BACKEND_OFFLINE' && (err?.status === 401 || err?.status === 400 || err?.status === 403)) {
        setLoading(false);
        incrementLoginAttempts();
        const remaining = 5 - (loginAttempts + 1);
        if (remaining > 0) {
          toast.error(`${err.message} (${remaining} attempt${remaining !== 1 ? 's' : ''} left)`);
        } else {
          toast.error('Account temporarily locked due to failed attempts.');
        }
        return;
      }
      console.warn('Backend API offline, using local fallback:', err?.message);
    }

    // 2. Seamless local fallback for instant testing/demo when backend is offline
    const result = login(email, password, targetRole);
    setLoading(false);

    if (result.success) {
      const finalRole = (result.role || targetRole) as UserRole;
      if (result.requiresMfa) {
        toast.success('Credentials verified. Please complete MFA.');
        navigate('/mfa', { replace: true });
      } else {
        toast.success(`Signed in successfully as ${finalRole.toUpperCase()}.`);
        navigate(resolvePostLoginPath(finalRole, fromPath), { replace: true });
      }
    } else {
      incrementLoginAttempts();
      const remaining = 5 - (loginAttempts + 1);
      if (remaining > 0) {
        toast.error(`${result.message} (${remaining} attempt${remaining !== 1 ? 's' : ''} left)`);
      } else {
        toast.error('Account temporarily locked due to failed attempts.');
      }
    }
  }

  const demoAccounts = [
    { label: 'Student Lead', email: 'abu.zafor@diu.edu.bd', icon: <GraduationCap size={14} className="text-[#2563EB]" /> },
    { label: 'Faculty Advisor', email: 'shohel.arman@diu.edu.bd', icon: <BookOpen size={14} className="text-[#4F46E5]" /> },
    { label: 'Coordinator', email: 'coord@diu.edu.bd', icon: <LayoutDashboard size={14} className="text-[#D97706]" /> },
    { label: 'Administrator', email: 'admin@diu.edu.bd', icon: <Shield size={14} className="text-[#DC2626]" /> },
    { label: 'Industry Mentor', email: 'sakib@techbridge.io', icon: <Briefcase size={14} className="text-[#059669]" /> },
    { label: 'Auditor', email: 'qa@diu.edu.bd', icon: <UserCheck size={14} className="text-[#475569]" /> },
  ];

  return (
    <AuthShell
      subtitle="Daffodil International University — Academic Collaboration"
      footer={
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Shield size={14} className="text-[#059669]" />
          <span>AES-256 Encrypted · TLS 1.3 Transport Security</span>
        </div>
      }
    >
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[#0F172A]">Institutional Sign In</h1>
        <p className="text-xs text-[#64748B] mt-1">Access your research workspace with your DIU account.</p>
      </div>

      {/* Lockout banner */}
      {isLocked && countdown > 0 && (
        <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#991B1B] mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#991B1B]">Account temporarily locked.</p>
              <p className="text-xs text-[#991B1B] mt-0.5">
                Try again in <span className="font-mono font-semibold">{formatCountdown(countdown)}</span> minutes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resetLockout()}
            className="text-xs font-semibold text-[#991B1B] underline hover:text-[#7F1D1D] shrink-0"
          >
            Reset Lock
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="label">Institutional Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="email"
              className="input pl-10"
              placeholder="e.g. abu.zafor@diu.edu.bd"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">Password</label>
            <button
              type="button"
              onClick={() => toast('Contact DIU IT Helpdesk or use your .edu.bd account recovery portal.')}
              className="text-xs text-[#2563EB] hover:underline font-medium"
            >
              Forgot?
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="input pl-10 pr-10"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-2.5 text-sm font-medium mt-2"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      {/* Demo quick fill */}
      <div className="mt-6 pt-5 border-t border-[#F1F5F9]">
        <p className="text-xs font-medium text-[#64748B] mb-2.5">Quick Demo Accounts</p>
        <div className="grid grid-cols-2 gap-2">
          {demoAccounts.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                resetLockout();
                setEmail(acc.email);
                setPassword('password123');
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-[#0F172A] text-left text-xs font-medium transition-colors"
            >
              {acc.icon}
              <span className="truncate">{acc.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-[#64748B]">
        Don&apos;t have an institutional account?{' '}
        <Link to="/register" className="text-[#2563EB] font-medium hover:underline">
          Register here
        </Link>
      </div>
    </AuthShell>
  );
}
