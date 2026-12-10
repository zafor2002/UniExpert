import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';
import type { Allocation, FacultyRow } from '../../lib/governance';

export default function FacultyVerification() {
  const allocation = useLoad<Allocation>(() => api.getAllocation());
  const [search, setSearch] = useState('');
  const [onlyPending, setOnlyPending] = useState(true);

  const update = async (f: FacultyRow, changes: { tier?: number; tier_verified?: boolean }) => {
    try {
      await api.updateFacultyGovernance(f.id, changes);
      await allocation.reload();
      toast.success(`${f.name} updated`);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const rows = (allocation.data?.faculty ?? []).filter(
    (f) => (!onlyPending || !f.tier_verified) && f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto w-full space-y-5 pb-12">
      <PageHeader title="Faculty Verification" description="Set each advisor's tier (Tier 1 is the highest) after checking their credentials." />
      <div className="flex flex-wrap items-center gap-3">
        <input className="input max-w-xs" placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="text-xs flex items-center gap-2">
          <input type="checkbox" checked={onlyPending} onChange={(e) => setOnlyPending(e.target.checked)} /> Only unverified
        </label>
      </div>
      <LoadState loading={allocation.loading} error={allocation.error} onRetry={allocation.reload} />
      {allocation.data && rows.length === 0 && <p className="card p-5 text-sm text-[#64748B]">Nobody matches.</p>}
      <div className="space-y-2.5">
        {rows.map((f) => (
          <article key={f.id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm">{f.name}</h2>
              <p className="text-xs text-[#64748B]">{f.title} · {f.department} · h-index {f.h_index} · {f.email}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select className="input !w-auto !py-1.5 text-xs" aria-label={`Tier of ${f.name}`} value={f.tier} onChange={(e) => update(f, { tier: Number(e.target.value) })}>
                {[1, 2, 3].map((t) => <option key={t} value={t}>Tier {t}</option>)}
              </select>
              {f.tier_verified ? (
                <button type="button" className="btn-secondary text-xs" onClick={() => update(f, { tier_verified: false })}>
                  <BadgeCheck size={13} className="text-[#059669]" /> Verified · Undo
                </button>
              ) : (
                <button type="button" className="btn-primary text-xs" onClick={() => update(f, { tier_verified: true })}>Verify</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
