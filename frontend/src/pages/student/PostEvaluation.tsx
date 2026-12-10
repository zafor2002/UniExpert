import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import LoadState from '../../components/shared/LoadState';
import { useLoad } from '../../lib/useLoad';
import type { AdvisoryProposal } from '../../types';

const Stars: React.FC<{ value: number; onChange?: (n: number) => void }> = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} className="p-0.5">
        <Star size={22} className={n <= value ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#CBD5E1]'} />
      </button>
    ))}
  </div>
);

const EvaluationCard: React.FC<{ proposal: AdvisoryProposal }> = ({ proposal }) => {
  const { refresh } = useApp();
  const existing = useLoad<{ rating: number; comment: string } | null>(() => api.getEvaluation(proposal.id), [proposal.id]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      toast.error('Choose a rating first.');
      return;
    }
    setBusy(true);
    try {
      await api.submitEvaluation(proposal.id, { rating, comment: comment.trim() });
      toast.success('Thank you for your feedback');
      await Promise.all([existing.reload(), refresh()]);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card p-5 sm:p-6 space-y-3">
      <div>
        <h2 className="text-base">{proposal.projectTitle}</h2>
        <p className="text-xs text-[#64748B]">Advisor: {proposal.expertName}</p>
      </div>
      <LoadState loading={existing.loading} error={existing.error} onRetry={existing.reload} />
      {!existing.loading && !existing.error && existing.data && (
        <div className="space-y-2">
          <Stars value={existing.data.rating} />
          {existing.data.comment && <p className="text-sm text-[#475569]">{existing.data.comment}</p>}
          <p className="text-xs text-[#059669]">You have submitted this evaluation.</p>
        </div>
      )}
      {!existing.loading && !existing.error && !existing.data && (
        <form onSubmit={submit} className="space-y-3">
          <Stars value={rating} onChange={setRating} />
          <textarea className="input" rows={3} placeholder="How was the supervision? (optional)" aria-label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="btn-primary text-xs">Submit evaluation</button>
          </div>
        </form>
      )}
    </section>
  );
};

export const PostEvaluation: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, loading } = useApp();
  const accepted = proposals.filter((p) => p.state === 'accepted');

  return (
    <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Evaluation" description="Rate your advisor once per project. The average is shown to other students." />
      {loading && <LoadState loading />}
      {!loading && accepted.length === 0 && (
        <EmptyState
          title="Nothing to evaluate yet"
          description="You can rate an advisor after they accept your project."
          action={{ label: 'My requests', onClick: () => navigate('/student/proposals') }}
        />
      )}
      {accepted.map((p) => <EvaluationCard key={p.id} proposal={p} />)}
    </div>
  );
};

export default PostEvaluation;
