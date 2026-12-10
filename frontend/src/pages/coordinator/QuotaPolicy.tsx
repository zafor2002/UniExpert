import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

type Policy = { tier1: number; tier2: number; tier3: number };

export default function QuotaPolicy() {
  const policy = useLoad<Policy>(() => api.getQuotaPolicy());
  const [draft, setDraft] = useState<Partial<Policy>>({});
  const [confirm, setConfirm] = useState(false);
  const value = (key: keyof Policy) => draft[key] ?? policy.data?.[key] ?? 0;

  const save = async () => {
    try {
      const result = await api.saveQuotaPolicy({ tier1: value('tier1'), tier2: value('tier2'), tier3: value('tier3') });
      await policy.reload();
      setDraft({});
      toast.success(`Policy saved. ${result.advisors_changed} advisor limit(s) changed.`);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirm(true);
  };

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Quota Policy" description="Maximum teams per advisor, by tier." />
      <LoadState loading={policy.loading} error={policy.error} onRetry={policy.reload} />
      {policy.data && (
        <form onSubmit={submit} className="card p-5 sm:p-6 space-y-4">
          {(['tier1', 'tier2', 'tier3'] as const).map((key, i) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <label htmlFor={key} className="text-sm font-semibold">Tier {i + 1}{i === 0 && ' (highest)'}</label>
              <input id={key} type="number" min={0} max={15} required className="input !w-24 text-center" value={value(key)} onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })} />
            </div>
          ))}
          <p className="text-xs text-[#64748B]">Saving applies these limits to every advisor. Nobody drops below the teams they already have.</p>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary text-xs">Save and apply</button>
          </div>
        </form>
      )}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={save}
        title="Apply to all advisors?"
        message="Individual limits that advisors set themselves will be replaced."
        confirmLabel="Apply"
      />
    </div>
  );
}
