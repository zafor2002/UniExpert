import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Calendar, GitPullRequest, MessageSquare, Star, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import MetricCard from '../../components/shared/MetricCard';
import StatusBadge from '../../components/shared/StatusBadge';
import LoadState from '../../components/shared/LoadState';
import EndorseDialog from '../../components/shared/EndorseDialog';
import { useLoad } from '../../lib/useLoad';
import { formatDay, getInitials } from '../../lib/format';
import type { Slot } from '../../lib/slots';
import type { AdvisoryProposal, Expert } from '../../types';

/** Home screen of both faculty members and industry mentors. */
export const FacultyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentRole, experts, proposals, loading } = useApp();
  const slots = useLoad<Slot[]>(() => api.getMyConsultations());
  const [endorsing, setEndorsing] = useState<AdvisoryProposal | null>(null);

  const me = currentUser as Expert;
  const listed = experts.find((e) => e.id === me.id);
  const used = listed?.slotsUsed ?? me.slotsUsed ?? 0;
  const total = listed?.slotsTotal ?? me.slotsTotal ?? 0;
  const pending = proposals.filter((p) => p.state === 'submitted' || p.state === 'under_review' || p.state === 'negotiation');
  const active = proposals.filter((p) => p.state === 'accepted');
  const booked = slots.data?.filter((s) => s.is_booked) ?? [];
  const base = `/${currentRole}`;

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <header className="card p-5 sm:p-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-lg font-bold text-[#1D4ED8] shrink-0">
          {getInitials(me.name)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="page-title">{me.name}</h1>
            {me.tier && <span className="status-badge-primary">Tier {me.tier}{me.tierVerified ? ' · Verified' : ''}</span>}
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">{[me.title, me.department].filter(Boolean).join(' · ')}</p>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Teams supervised" value={`${used} of ${total}`} subtext={listed?.quotaStatus === 'blackout' ? 'Not accepting new teams' : `${Math.max(0, total - used)} free`} variant="blue" icon={<Users size={16} />} />
        <MetricCard label="Waiting for you" value={pending.length} subtext="Respond within 7 days" variant="amber" icon={<GitPullRequest size={16} />} />
        <MetricCard label="Booked consultations" value={booked.length} subtext="Upcoming" variant="lavender" icon={<Calendar size={16} />} />
        <MetricCard label="Student rating" value={listed?.rating != null ? listed.rating.toFixed(1) : '—'} subtext={`${listed?.ratingCount ?? 0} evaluation(s)`} variant="mint" icon={<Star size={16} />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="card p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base">Requests waiting</h2>
              <Link to={`${base}/proposals`} className="text-xs text-[#2563EB] hover:underline">See all</Link>
            </div>
            <LoadState loading={loading} />
            {!loading && pending.length === 0 && <p className="text-sm text-[#64748B]">No requests right now.</p>}
            {pending.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => navigate(`${base}/proposals?id=${p.id}`)}
                className="w-full text-left p-4 rounded-xl border border-[#E2E8F0] hover:border-[#BFDBFE] space-y-1"
              >
                <span className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={p.state} />
                  <span className="text-xs text-[#64748B]">{p.studentName}</span>
                  {p.matchScore != null && <span className="text-xs text-[#64748B]">· {p.matchScore}% match</span>}
                </span>
                <span className="block text-sm font-semibold">{p.projectTitle}</span>
                <span className="block text-xs text-[#64748B] line-clamp-2">{p.synopsis}</span>
              </button>
            ))}
          </section>

          <section className="card p-5 sm:p-6 space-y-3">
            <h2 className="text-base">Active teams</h2>
            {!loading && active.length === 0 && <p className="text-sm text-[#64748B]">Teams you accept appear here.</p>}
            {active.map((p) => (
              <div key={p.id} className="p-4 rounded-xl border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{p.projectTitle}</p>
                  <p className="text-xs text-[#64748B]">
                    {p.teamMembers.join(', ') || p.studentName} · {p.milestones.filter((m) => m.isCompleted).length} of {p.milestones.length} milestones done
                  </p>
                </div>
                <div className="flex gap-2 shrink-0 flex-wrap">
                  <button type="button" className="btn-primary text-xs" onClick={() => setEndorsing(p)}><Award size={13} /> Endorse</button>
                  <button type="button" className="btn-secondary text-xs" onClick={() => navigate(`${base}/workspace?project=${p.id}`)}>Workspace</button>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm">Upcoming consultations</h2>
              <Link to={`${base}/calendar`} className="text-xs text-[#2563EB] hover:underline">Office hours</Link>
            </div>
            {slots.error && <p className="text-xs text-[#DC2626]">{slots.error}</p>}
            {slots.data && booked.length === 0 && <p className="text-xs text-[#64748B]">No bookings yet.</p>}
            {booked.slice(0, 4).map((s) => (
              <div key={s.id} className="p-3 rounded-xl border border-[#E2E8F0] text-xs">
                <p className="font-semibold">{s.booked_by_name}</p>
                <p className="text-[#64748B]">{formatDay(s.date)} · {s.start_time}–{s.end_time}</p>
                {s.agenda && <p className="text-[#475569] mt-0.5">{s.agenda}</p>}
              </div>
            ))}
          </section>
          <Link to={`${base}/chat`} className="btn-secondary w-full text-xs">
            <MessageSquare size={14} /> Open team chat
          </Link>
        </div>
      </div>

      {endorsing && <EndorseDialog project={endorsing} onClose={() => setEndorsing(null)} />}
    </div>
  );
};

export default FacultyDashboard;
