import { Link, useNavigate } from 'react-router-dom';
import { Bell, Calendar, Check, ChevronRight, FilePlus, Inbox, Layers, Search, Star, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';
import { useApp } from '@/context/AppContext';
import { api, errorText } from '@/api/client';
import MetricCard from '@/components/shared/MetricCard';
import StatusBadge from '@/components/shared/StatusBadge';
import LoadState from '@/components/shared/LoadState';
import { useLoad } from '@/lib/useLoad';
import { formatDay, getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Student } from '@/types';

interface Slot {
  id: string;
  faculty_name: string;
  date: string;
  start_time: string;
  end_time: string;
  agenda: string;
}

const STAGES = [
  { label: 'Write the problem', route: '/student/proposals/new' },
  { label: 'Request an advisor', route: '/student/discovery' },
  { label: 'Supervision', route: '/student/workspace' },
  { label: 'Evaluation', route: '/student/evaluation' },
];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { currentUser, proposals, notifications, loading, refresh, markNotificationRead } = useApp();
  const consultations = useLoad<Slot[]>(() => api.getMyConsultations());
  const student = currentUser as Student;

  const active = proposals.find((p) => p.state === 'accepted');
  const shown = active ?? proposals[0];
  const done = shown?.milestones.filter((m) => m.isCompleted).length ?? 0;
  const total = shown?.milestones.length ?? 0;
  const progress = total ? Math.round((done / total) * 100) : 0;
  const stage = active ? (total > 0 && done === total ? 3 : 2) : proposals.length ? 1 : 0;
  const nextDue = active?.milestones
    .filter((m) => !m.isCompleted && m.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  const toggle = async (milestoneId: string, isCompleted: boolean) => {
    if (!shown) return;
    try {
      await api.updateMilestone(shown.id, milestoneId, { is_completed: isCompleted });
      await refresh();
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const subtitle = [
    student.studentId && `ID ${student.studentId}`,
    student.batch ? `Batch ${student.batch}` : '',
    student.section && `Section ${student.section}`,
    student.department,
  ].filter(Boolean).join(' · ');

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full pb-12">
      <header className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-sm font-bold text-[#1D4ED8] shrink-0">
            {getInitials(student.name)}
          </div>
          <div className="min-w-0">
            <h1 className="page-title">Welcome back, {student.name}</h1>
            <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>
          </div>
        </div>
        <button type="button" onClick={() => navigate('/student/proposals/new')} className="btn-primary self-start sm:self-auto">
          <FilePlus size={15} /> New proposal
        </button>
      </header>

      <nav className="card p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3" aria-label="Project stages">
        {STAGES.map((s, i) => (
          <Link key={s.label} to={s.route} className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-[#F8FAFC]">
            <span
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0',
                i < stage ? 'bg-[#059669] text-white' : i === stage ? 'bg-[#2563EB] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
              )}
            >
              {i < stage ? <Check size={14} /> : i + 1}
            </span>
            <span className={cn('text-xs leading-tight', i === stage ? 'font-semibold text-[#0F172A]' : 'text-[#64748B]')}>
              {s.label}
            </span>
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="My requests" value={proposals.length} subtext={`${proposals.filter((p) => p.state === 'accepted').length} accepted`} variant="blue" icon={<Inbox size={16} />} />
        <MetricCard label="Advisor match score" value={shown?.matchScore != null ? `${shown.matchScore}%` : '—'} subtext={shown?.expertName ?? 'No advisor yet'} variant="mint" icon={<Star size={16} />} />
        <MetricCard label="Milestones done" value={total ? `${done} of ${total}` : '—'} subtext={nextDue ? `Next due ${formatDay(nextDue.dueDate)}` : 'Nothing due'} variant="lavender" icon={<Layers size={16} />} />
        <MetricCard label="Booked consultations" value={consultations.data?.length ?? '—'} subtext="Upcoming" icon={<Calendar size={16} />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <LoadState loading />
          ) : !shown ? (
            <div className="card p-8 text-center space-y-3">
              <h2 className="text-base">No project yet</h2>
              <p className="text-sm text-[#64748B]">Describe your capstone problem and the system will rank matching advisors.</p>
              <button type="button" onClick={() => navigate('/student/proposals/new')} className="btn-primary mx-auto">
                Start a proposal
              </button>
            </div>
          ) : (
            <section className="card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-medium text-[#2563EB]">{active ? 'Active project' : 'Latest request'}</span>
                <StatusBadge status={shown.state} />
              </div>
              <h2 className="text-lg leading-snug">{shown.projectTitle}</h2>
              <p className="text-xs text-[#475569]">
                Advisor: <strong>{shown.expertName}</strong>
                {shown.coAdvisorName && <> · Co-advisor: <strong>{shown.coAdvisorName}</strong></>}
              </p>
              {shown.state === 'negotiation' && shown.advisorNote && (
                <p className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
                  Advisor asked for changes: “{shown.advisorNote}”
                </p>
              )}

              {total > 0 && (
                <div className="space-y-2.5 pt-3 border-t border-[#F1F5F9]">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">Milestones</span>
                    <span className="font-mono text-[#1D4ED8]">{progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div className="h-full bg-[#2563EB] transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  {shown.milestones.map((m) => (
                    <label key={m.id} className="flex items-start gap-3 p-3 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer">
                      <input type="checkbox" className="mt-0.5" checked={m.isCompleted} onChange={(e) => toggle(m.id, e.target.checked)} />
                      <span className="flex-1 min-w-0">
                        <span className={cn('block text-xs font-semibold', m.isCompleted && 'line-through text-[#64748B]')}>{m.title}</span>
                        {m.description && <span className="block text-[11px] text-[#64748B] mt-0.5">{m.description}</span>}
                      </span>
                      <span className="text-[11px] font-mono text-[#64748B] whitespace-nowrap">{formatDay(m.dueDate)}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F5F9] flex-wrap">
                <button type="button" onClick={() => navigate('/student/proposals')} className="btn-secondary text-xs">My requests</button>
                {active && (
                  <button type="button" onClick={() => navigate('/student/workspace')} className="btn-primary text-xs">
                    Open workspace <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card p-5 space-y-2">
            <h2 className="text-sm">Quick actions</h2>
            {[
              { to: '/student/discovery', label: 'Find advisors', icon: Search },
              { to: '/student/skill-gap', label: 'Check team skill gap', icon: TrendingUp },
              { to: '/student/consultation', label: 'Book a consultation', icon: Calendar },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="btn-secondary w-full !justify-start text-xs">
                <a.icon size={15} className="text-[#2563EB]" /> {a.label}
              </Link>
            ))}
          </section>

          <section className="card p-5 space-y-3">
            <h2 className="text-sm">Upcoming consultations</h2>
            {consultations.error && <p className="text-xs text-[#DC2626]">{consultations.error}</p>}
            {consultations.data?.length === 0 && <p className="text-xs text-[#64748B]">Nothing booked yet.</p>}
            {consultations.data?.slice(0, 3).map((c) => (
              <div key={c.id} className="p-3 rounded-xl border border-[#E2E8F0] text-xs space-y-0.5">
                <p className="font-semibold">{c.faculty_name}</p>
                <p className="text-[#64748B]">{formatDay(c.date)} · {c.start_time}–{c.end_time}</p>
                {c.agenda && <p className="text-[#475569]">{c.agenda}</p>}
              </div>
            ))}
          </section>

          <section className="card p-5 space-y-3">
            <h2 className="text-sm flex items-center gap-2"><Bell size={14} /> Recent alerts</h2>
            {notifications.length === 0 && <p className="text-xs text-[#64748B]">No alerts yet.</p>}
            {notifications.slice(0, 3).map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={cn('w-full text-left p-3 rounded-xl border', n.read ? 'border-[#E2E8F0]' : 'border-[#BFDBFE] bg-[#EFF6FF]/60')}
              >
                <span className="block text-xs font-semibold">{n.title}</span>
                <span className="block text-xs text-[#64748B] line-clamp-2">{n.message}</span>
                <span className="block text-[11px] text-[#94A3B8] mt-1">{formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}</span>
              </button>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
