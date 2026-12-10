import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { useLoad } from '../../lib/useLoad';

export const CapacitySettings: React.FC = () => {
  const { refresh } = useApp();
  const profile = useLoad(() => api.getProfile());
  const [draft, setDraft] = useState<{ total?: number; accepting?: boolean }>({});
  const [busy, setBusy] = useState(false);

  const used = profile.data?.slots_used ?? 0;
  const total = draft.total ?? profile.data?.slots_total ?? 0;
  const accepting = draft.accepting ?? profile.data?.accepting ?? true;

  const save = async () => {
    setBusy(true);
    try {
      await api.updateProfile({ slots_total: total, accepting });
      await Promise.all([profile.reload(), refresh()]);
      setDraft({});
      toast.success('Capacity saved');
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Capacity & Quota" description="How many teams you can supervise." />
      <LoadState loading={profile.loading} error={profile.error} onRetry={profile.reload} />
      {profile.data && (
        <div className="card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm">Maximum teams</h2>
              <p className="text-xs text-[#64748B]">You supervise {used} now.</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" className="btn-secondary !px-2.5" aria-label="Decrease" disabled={total <= used} onClick={() => setDraft({ ...draft, total: total - 1 })}>
                <Minus size={15} />
              </button>
              <span className="w-8 text-center text-xl font-bold tabular-nums">{total}</span>
              <button type="button" className="btn-secondary !px-2.5" aria-label="Increase" disabled={total >= 15} onClick={() => setDraft({ ...draft, total: total + 1 })}>
                <Plus size={15} />
              </button>
            </div>
          </div>
          <label className="flex items-start gap-3 pt-4 border-t border-[#F1F5F9] cursor-pointer">
            <input type="checkbox" className="mt-1" checked={accepting} onChange={(e) => setDraft({ ...draft, accepting: e.target.checked })} />
            <span>
              <span className="block text-sm font-semibold">Accepting new teams</span>
              <span className="block text-xs text-[#64748B]">Turn off during leave or exam periods. Students cannot send you proposals.</span>
            </span>
          </label>
          <div className="flex justify-end">
            <button type="button" disabled={busy || Object.keys(draft).length === 0} className="btn-primary text-xs" onClick={save}>Save</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CapacitySettings;
