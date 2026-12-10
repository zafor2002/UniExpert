import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Flag, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import StatusBadge from '../../components/shared/StatusBadge';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';
import DisputeList from '../../components/shared/DisputeList';
import { formatDay } from '../../lib/format';
import { asUtc } from '../../api/mappers';
import { useLoad } from '../../lib/useLoad';
import { cn } from '../../lib/utils';
import type { AdvisoryProposal, FSMState } from '../../types';

const STEPS: { state: FSMState; label: string }[] = [
  { state: 'submitted', label: 'Submitted' },
  { state: 'under_review', label: 'Under review' },
  { state: 'negotiation', label: 'Changes' },
  { state: 'accepted', label: 'Accepted' },
];

const CLOSED: FSMState[] = ['declined', 'expired', 'draft'];

export const MyRequests: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, loading, refresh } = useApp();
  const disputes = useLoad(() => api.getDisputes());
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [selectedId, setSelectedId] = useState('');
  const [revision, setRevision] = useState<{ id: string; text: string } | null>(null);
  const [dispute, setDispute] = useState<{ subject: string; details: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const open = proposals.filter((p) => !CLOSED.includes(p.state));
  const closed = proposals.filter((p) => CLOSED.includes(p.state));
  const list = tab === 'open' ? open : closed;
  const selected = list.find((p) => p.id === selectedId) ?? list[0];

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      await refresh();
      toast.success(done);
      return true;
    } catch (e) {
      toast.error(errorText(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const resubmit = (p: AdvisoryProposal) =>
    run(async () => {
      const text = revision?.id === p.id ? revision.text.trim() : '';
      if (text && text !== p.synopsis) await api.updateProposal(p.id, { problem_statement: text });
      await api.updateProposalStatus(p.id, 'submitted');
      setTab('open');
    }, 'Sent to your advisor');

  const sendDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispute || !selected) return;
    const ok = await run(() => api.raiseDispute({ ...dispute, proposal_id: selected.id }), 'Reported to the coordinator');
    if (ok) {
      setDispute(null);
      disputes.reload();
    }
  };

  const step = selected ? STEPS.findIndex((s) => s.state === selected.state) : -1;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="My Requests"
        description="Track each proposal and respond to your advisor."
        actions={
          <div className="flex bg-white border border-[#E2E8F0] p-1 rounded-xl">
            {(['open', 'closed'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn('px-3.5 py-1.5 rounded-lg text-xs font-medium', tab === t ? 'bg-[#2563EB] text-white' : 'text-[#64748B]')}
              >
                {t === 'open' ? `Open (${open.length})` : `Closed (${closed.length})`}
              </button>
            ))}
          </div>
        }
      />

      {loading && <LoadState loading />}
      {!loading && !selected && (
        <EmptyState
          title={tab === 'open' ? 'No open requests' : 'Nothing here'}
          description={tab === 'open' ? 'Find an advisor and send them your proposal.' : 'Declined, expired and withdrawn requests appear here.'}
          action={tab === 'open' ? { label: 'Find advisors', onClick: () => navigate('/student/discovery') } : undefined}
        />
      )}

      {list.length > 1 && (
        <div className="flex overflow-x-auto gap-2 pb-1">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 border max-w-[260px] truncate',
                p.id === selected?.id ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]' : 'bg-white border-[#E2E8F0]'
              )}
            >
              {p.projectTitle}
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <StatusBadge status={selected.state} />
                <span className="text-xs text-[#64748B]">Sent {formatDay(asUtc(selected.createdAt))}</span>
              </div>
              <h2 className="text-lg">{selected.projectTitle}</h2>
              <p className="text-xs text-[#64748B] mt-1">
                Advisor: <strong className="text-[#0F172A]">{selected.expertName}</strong>
                {selected.coAdvisorName && ` · Co-advisor: ${selected.coAdvisorName}`}
              </p>
            </div>
            {selected.matchScore != null && <span className="status-badge-available self-start">{selected.matchScore}% match</span>}
          </div>

          {step >= 0 && (
            <ol className="grid grid-cols-4 gap-2">
              {STEPS.map((s, i) => (
                <li key={s.state} className="text-center">
                  <span
                    className={cn(
                      'mx-auto w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold',
                      i < step ? 'bg-[#059669] text-white' : i === step ? 'bg-[#2563EB] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                    )}
                  >
                    {i < step ? <Check size={14} /> : i + 1}
                  </span>
                  <span className="block text-[11px] mt-1.5 text-[#475569]">{s.label}</span>
                </li>
              ))}
            </ol>
          )}

          {(selected.state === 'submitted' || selected.state === 'under_review') && selected.slaDeadline && (
            <p className="text-xs text-[#64748B]">The advisor should respond by {formatDay(asUtc(selected.slaDeadline))}.</p>
          )}
          {selected.advisorNote && (
            <p className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
              Advisor's note: “{selected.advisorNote}”
            </p>
          )}

          {selected.state === 'negotiation' ? (
            <div>
              <label className="label" htmlFor="revision">Revise your problem statement</label>
              <textarea
                id="revision"
                rows={5}
                className="input leading-relaxed"
                value={revision?.id === selected.id ? revision.text : selected.synopsis}
                onChange={(e) => setRevision({ id: selected.id, text: e.target.value })}
              />
            </div>
          ) : (
            <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">{selected.synopsis}</p>
          )}

          {selected.milestones.length > 0 && (
            <ul className="space-y-1.5">
              {selected.milestones.map((m) => (
                <li key={m.id} className="flex justify-between gap-3 text-xs p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className={m.isCompleted ? 'line-through text-[#64748B]' : ''}>{m.title}</span>
                  <span className="font-mono text-[#64748B] whitespace-nowrap">{formatDay(m.dueDate)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-2 justify-end pt-3 border-t border-[#F1F5F9]">
            <button type="button" className="btn-secondary text-xs mr-auto" onClick={() => setDispute(dispute ? null : { subject: '', details: '' })}>
              <Flag size={13} /> Report a problem
            </button>
            {(selected.state === 'submitted' || selected.state === 'negotiation') && (
              <button type="button" disabled={busy} className="btn-secondary text-xs" onClick={() => run(() => api.updateProposalStatus(selected.id, 'draft'), 'Request withdrawn')}>
                Withdraw
              </button>
            )}
            {(selected.state === 'negotiation' || selected.state === 'draft' || selected.state === 'expired') && (
              <button type="button" disabled={busy} className="btn-primary text-xs" onClick={() => resubmit(selected)}>
                <RefreshCw size={13} /> Send again
              </button>
            )}
            {selected.state === 'declined' && (
              <button type="button" className="btn-primary text-xs" onClick={() => navigate('/student/discovery')}>
                Find another advisor
              </button>
            )}
          </div>

          {dispute && (
            <form onSubmit={sendDispute} className="space-y-2 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <input className="input" placeholder="Subject" aria-label="Subject" minLength={3} maxLength={150} required value={dispute.subject} onChange={(e) => setDispute({ ...dispute, subject: e.target.value })} />
              <textarea className="input" rows={3} placeholder="What happened? (at least 10 characters)" aria-label="Details" minLength={10} required value={dispute.details} onChange={(e) => setDispute({ ...dispute, details: e.target.value })} />
              <div className="flex justify-end">
                <button type="submit" disabled={busy} className="btn-primary text-xs">Send to coordinator</button>
              </div>
            </form>
          )}
        </div>
      )}

      {!!disputes.data?.length && (
        <section className="space-y-3">
          <h2 className="text-sm">Problems you reported</h2>
          <DisputeList disputes={disputes.data} />
        </section>
      )}
    </div>
  );
};

export default MyRequests;
