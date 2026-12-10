import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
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
  const { isAuthenticated, setAuthSession, incrementLoginAttempts, loginAttempts, lockedUntil, currentRole } = useApp();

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

    try {
      const res = await api.login({ email: email.trim(), password });
      const role = res.role as UserRole;
      setAuthSession(
        { id: res.user_id, name: res.name, role, email: res.email, department: res.department },
        role,
        res.access_token,
      );
      toast.success(`Welcome back, ${res.name}!`);
      navigate(resolvePostLoginPath(role, fromPath), { replace: true });
    } catch (err: any) {
      if (err?.message === 'BACKEND_OFFLINE') {
        toast.error('Cannot reach the server. Please try again in a moment.');
      } else {
        incrementLoginAttempts();
        const remaining = 5 - (loginAttempts + 1);
        toast.error(
          remaining > 0
            ? `${err.message} (${remaining} attempt${remaining !== 1 ? 's' : ''} left)`
            : 'Too many failed attempts. Please wait before trying again.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      subtitle="Daffodil International University — Academic Collaboration"
      footer={
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Shield size={14} className="text-[#059669]" />
          <span>Passwords are stored only as salted hashes</span>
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
              placeholder="you@diu.edu.bd"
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

      <div className="mt-6 text-center text-xs text-[#64748B]">
        Don&apos;t have an institutional account?{' '}
        <Link to="/register" className="text-[#2563EB] font-medium hover:underline">
          Register here
        </Link>
      </div>
    </AuthShell>
  );
}
