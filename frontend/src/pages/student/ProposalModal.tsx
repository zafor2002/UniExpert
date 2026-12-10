import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Send, Plus, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import { getMatchScore } from '../../lib/matchScores';
import { getInitials } from '../../lib/format';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';

const emptyMilestone = () => ({ key: crypto.randomUUID(), title: '', description: '', due_date: '' });

export const ProposalModal: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { experts, currentUser, loading, refresh } = useApp();
  const expert = experts.find((e) => e.id === searchParams.get('expertId'));

  const [title, setTitle] = useState(() => sessionStorage.getItem('uniexpert_title') ?? '');
  const [synopsis, setSynopsis] = useState(() => sessionStorage.getItem('uniexpert_problem') ?? '');
  const [methodology, setMethodology] = useState('');
  const [team, setTeam] = useState(currentUser?.name ?? '');
  const [coAdvisorId, setCoAdvisorId] = useState(searchParams.get('coAdvisorId') ?? '');
  const [milestones, setMilestones] = useState(() => [emptyMilestone()]);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (loading) return <LoadState loading />;
  if (!expert) {
    return (
      <EmptyState
        title="Choose an advisor first"
        description="Pick an advisor from the search results, then send your proposal."
        action={{ label: 'Find advisors', onClick: () => navigate('/student/discovery') }}
      />
    );
  }

  const matchScore = getMatchScore(expert.id);
  const full = expert.quotaStatus === 'full' || expert.quotaStatus === 'blackout';

  const change = (key: string, field: 'title' | 'description' | 'due_date', value: string) =>
    setMilestones((list) => list.map((m) => (m.key === key ? { ...m, [field]: value } : m)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.submitProposal({
        title: title.trim(),
        problem_statement: synopsis.trim(),
        methodology: methodology.trim(),
        primary_advisor_id: expert.id,
        co_advisor_id: coAdvisorId || undefined,
        team_members: team.split(',').map((n) => n.trim()).filter(Boolean),
        match_score: matchScore,
        milestones: milestones
          .filter((m) => m.title.trim() && m.due_date)
          .map(({ title: t, description, due_date }) => ({ title: t.trim(), description, due_date })),
      });
      await refresh();
      setSent(true);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <button type="button" onClick={() => navigate(-1)} className="btn-secondary text-xs px-3.5 py-1.5">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-lg font-bold text-[#1D4ED8] shrink-0">
            {getInitials(expert.name)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg">{expert.name}</h2>
              <span className="status-badge-primary">Tier {expert.tier}</span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">{expert.title} · {expert.department}</p>
            <p className="text-xs text-[#64748B] mt-0.5">{expert.slotsUsed} of {expert.slotsTotal} supervision slots taken</p>
          </div>
        </div>
        {matchScore != null && <span className="status-badge-available self-start sm:self-auto">{matchScore}% match</span>}
      </div>

      {sent ? (
        <div className="card p-8 text-center space-y-4">
          <CheckCircle2 size={40} className="mx-auto text-[#059669]" />
          <h3 className="text-xl">Proposal sent</h3>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            {expert.name} has 7 days to respond. If there is no answer by then, the request expires and you can send it again.
          </p>
          <button type="button" onClick={() => navigate('/student/proposals')} className="btn-primary mx-auto">
            Track request
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          <div className="card p-5 sm:p-6 space-y-4">
            <h3 className="text-base">Your proposal</h3>
            <div>
              <label className="label" htmlFor="title">Project title</label>
              <input id="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="synopsis">Problem statement</label>
              <textarea id="synopsis" rows={5} className="input leading-relaxed" value={synopsis} onChange={(e) => setSynopsis(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="method">Planned approach (optional)</label>
              <textarea id="method" rows={3} className="input leading-relaxed" value={methodology} onChange={(e) => setMethodology(e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="team">Team members (separate names with commas)</label>
                <input id="team" className="input" value={team} onChange={(e) => setTeam(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="co">Co-advisor (optional)</label>
                <select id="co" className="input" value={coAdvisorId} onChange={(e) => setCoAdvisorId(e.target.value)}>
                  <option value="">None</option>
                  {experts
                    .filter((x) => x.id !== expert.id && x.quotaStatus !== 'full' && x.quotaStatus !== 'blackout')
                    .map((x) => <option key={x.id} value={x.id}>{x.name} — {x.department}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-base">Milestones</h3>
                <p className="text-xs text-[#64748B]">What you will deliver, and by when. Rows without a title and date are ignored.</p>
              </div>
              <button type="button" onClick={() => setMilestones([...milestones, emptyMilestone()])} className="btn-secondary text-xs">
                <Plus size={14} /> Add
              </button>
            </div>
            {milestones.map((m, i) => (
              <div key={m.key} className="flex gap-2 items-start">
                <div className="flex-1 grid sm:grid-cols-4 gap-2">
                  <input className="input sm:col-span-3" placeholder={`Milestone ${i + 1}`} aria-label={`Milestone ${i + 1} title`} value={m.title} onChange={(e) => change(m.key, 'title', e.target.value)} />
                  <input type="date" className="input" aria-label={`Milestone ${i + 1} due date`} value={m.due_date} onChange={(e) => change(m.key, 'due_date', e.target.value)} />
                </div>
                <button
                  type="button"
                  onClick={() => setMilestones(milestones.filter((x) => x.key !== m.key))}
                  disabled={milestones.length === 1}
                  className="p-2.5 rounded-lg text-[#64748B] hover:text-[#DC2626] disabled:opacity-30"
                  aria-label="Remove milestone"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 flex-wrap">
            {full && <p className="text-xs text-[#92400E] mr-auto">This advisor is not accepting new teams right now.</p>}
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary text-xs">Cancel</button>
            <button type="submit" disabled={submitting || full} className="btn-primary text-xs">
              <Send size={14} /> {submitting ? 'Sending…' : 'Send proposal'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProposalModal;
