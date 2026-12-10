import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MessageSquare, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import StatusBadge from '../../components/shared/StatusBadge';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { formatDay } from '../../lib/format';
import { asUtc } from '../../api/mappers';
import { cn } from '../../lib/utils';

export const IncomingProposals: React.FC = () => {
  const [params] = useSearchParams();
  const { currentUser, proposals, loading, refresh } = useApp();
  const [selectedId, setSelectedId] = useState(params.get('id') ?? '');
  const proposal = proposals.find((p) => p.id === selectedId) ?? proposals[0];
  const [reply, setReply] = useState<{ kind: 'negotiation' | 'declined'; note: string } | null>(null);
  const [confirmAccept, setConfirmAccept] = useState(false);
  const [busy, setBusy] = useState(false);

  const mine = proposal?.expertId === currentUser?.id;
  const open = proposal && ['submitted', 'under_review', 'negotiation'].includes(proposal.state);

  // Opening a new request tells the student it is being read
  const unread = mine && proposal?.state === 'submitted' ? proposal.id : '';
  useEffect(() => {
    if (unread) api.updateProposalStatus(unread, 'under_review').then(refresh).catch(() => {});
  }, [unread, refresh]);

  const move = async (status: string, note: string, done: string) => {
    if (!proposal) return;
    setBusy(true);
    try {
      await api.updateProposalStatus(proposal.id, status, note);
      await refresh();
      setReply(null);
      toast.success(done);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const sendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply) return;
    move(reply.kind, reply.note.trim(), reply.kind === 'declined' ? 'Request declined' : 'Changes requested');
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Proposals" description="Accept, ask for changes, or decline." />
      {loading && <LoadState loading />}
      {!loading && !proposal && <EmptyState title="No proposals yet" description="Requests from students will appear here." />}

      {proposal && (
        <div className="grid lg:grid-cols-3 gap-5 items-start">
          <ul className="space-y-2">
            {proposals.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => { setSelectedId(p.id); setReply(null); }}
                  className={cn('w-full text-left card p-3.5 space-y-1', p.id === proposal.id && 'border-[#2563EB] ring-2 ring-[#2563EB]/15')}
                >
                  <StatusBadge status={p.state} />
                  <span className="block text-sm font-semibold">{p.projectTitle}</span>
                  <span className="block text-xs text-[#64748B]">{p.studentName} · {formatDay(asUtc(p.createdAt))}</span>
                </button>
              </li>
            ))}
          </ul>

          <article className="lg:col-span-2 card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg">{proposal.projectTitle}</h2>
                <p className="text-xs text-[#64748B]">
                  {proposal.studentName}
                  {proposal.teamMembers.length > 0 && ` · Team: ${proposal.teamMembers.join(', ')}`}
                </p>
                {!mine && <p className="text-xs text-[#4F46E5] mt-1">You are the co-advisor. {proposal.expertName} decides.</p>}
              </div>
              {proposal.matchScore != null && <span className="status-badge-available shrink-0">{proposal.matchScore}% match</span>}
            </div>

            <section>
              <h3 className="text-xs mb-1">Problem statement</h3>
              <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">{proposal.synopsis}</p>
            </section>
            {proposal.methodology && (
              <section>
                <h3 className="text-xs mb-1">Planned approach</h3>
                <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">{proposal.methodology}</p>
              </section>
            )}
            {proposal.milestones.length > 0 && (
              <section>
                <h3 className="text-xs mb-1.5">Milestones</h3>
                <ul className="space-y-1.5">
                  {proposal.milestones.map((m) => (
                    <li key={m.id} className="flex justify-between gap-3 text-xs p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                      <span>{m.title}</span>
                      <span className="font-mono text-[#64748B] whitespace-nowrap">{formatDay(m.dueDate)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {proposal.advisorNote && (
              <p className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">Your note: “{proposal.advisorNote}”</p>
            )}

            {open && mine && (
              <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                <button type="button" disabled={busy} className="btn-secondary text-xs mr-auto" onClick={() => setReply({ kind: 'declined', note: '' })}>
                  <X size={13} /> Decline
                </button>
                <button type="button" disabled={busy} className="btn-secondary text-xs" onClick={() => setReply({ kind: 'negotiation', note: '' })}>
                  <MessageSquare size={13} /> Ask for changes
                </button>
                <button type="button" disabled={busy} className="btn-accent text-xs" onClick={() => setConfirmAccept(true)}>
                  <Check size={13} /> Accept
                </button>
              </div>
            )}

            {reply && (
              <form onSubmit={sendReply} className="space-y-2 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <label className="label" htmlFor="note">{reply.kind === 'declined' ? 'Reason for declining' : 'What should the student change?'}</label>
                <textarea id="note" className="input" rows={3} required value={reply.note} onChange={(e) => setReply({ ...reply, note: e.target.value })} />
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-secondary text-xs" onClick={() => setReply(null)}>Cancel</button>
                  <button type="submit" disabled={busy} className={cn('text-xs', reply.kind === 'declined' ? 'btn-danger' : 'btn-primary')}>Send</button>
                </div>
              </form>
            )}
          </article>
        </div>
      )}

      <ConfirmDialog
        open={confirmAccept}
        onClose={() => setConfirmAccept(false)}
        onConfirm={() => move('accepted', '', 'Proposal accepted. The workspace is open.')}
        title="Accept this team?"
        message="One of your supervision slots will be used."
        confirmLabel="Accept"
      />
    </div>
  );
};

export default IncomingProposals;
