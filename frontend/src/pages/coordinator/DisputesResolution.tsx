import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import EmptyState from '../../components/shared/EmptyState';
import DisputeList, { type Dispute } from '../../components/shared/DisputeList';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

function ReplyBox({ id, onDone }: { id: string; onDone: () => void }) {
  const [text, setText] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.resolveDispute(id, text.trim());
      toast.success('Dispute resolved');
      onDone();
    } catch (err) {
      toast.error(errorText(err));
    }
  };
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input className="input" placeholder="Decision or action taken" aria-label="Resolution" required minLength={3} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="btn-primary text-xs">Resolve</button>
    </form>
  );
}

export default function DisputesResolution() {
  const disputes = useLoad<Dispute[]>(() => api.getDisputes());

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5 pb-12">
      <PageHeader title="Disputes" description="Problems reported by students and advisors." />
      <LoadState loading={disputes.loading} error={disputes.error} onRetry={disputes.reload} />
      {disputes.data?.length === 0 && <EmptyState title="No disputes" description="Nothing has been reported." />}
      {disputes.data && <DisputeList disputes={disputes.data} renderAction={(d) => <ReplyBox id={d.id} onDone={disputes.reload} />} />}
    </div>
  );
}
