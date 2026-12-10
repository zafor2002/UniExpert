import { AlertTriangle, CheckCircle2, GitPullRequest, Users } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import MetricCard from '../../components/shared/MetricCard';
import StatusBadge from '../../components/shared/StatusBadge';
import LoadState from '../../components/shared/LoadState';
import { api } from '../../api/client';
import { useLoad } from '../../lib/useLoad';
import type { Allocation } from '../../lib/governance';

export default function AllocationDashboard() {
  const allocation = useLoad<Allocation>(() => api.getAllocation());
  const data = allocation.data;
  const counts = data?.proposals_by_status ?? {};
  const open = (counts.submitted ?? 0) + (counts.under_review ?? 0) + (counts.negotiation ?? 0);
  const used = data?.faculty.reduce((n, f) => n + f.slots_used, 0) ?? 0;
  const total = data?.faculty.reduce((n, f) => n + f.slots_total, 0) ?? 0;
  const busiest = [...(data?.faculty ?? [])].sort((a, b) => b.slots_used / (b.slots_total || 1) - a.slots_used / (a.slots_total || 1));

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Allocation Dashboard" description="Supervision load and students still without an advisor." />
      <LoadState loading={allocation.loading} error={allocation.error} onRetry={allocation.reload} />
      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Slots filled" value={`${used} of ${total}`} subtext={`${data.faculty.length} advisors`} variant="blue" icon={<Users size={16} />} />
            <MetricCard label="Open requests" value={open} subtext="Awaiting a decision" variant="amber" icon={<GitPullRequest size={16} />} />
            <MetricCard label="Accepted" value={counts.accepted ?? 0} subtext={`${counts.declined ?? 0} declined · ${counts.expired ?? 0} expired`} variant="mint" icon={<CheckCircle2 size={16} />} />
            <MetricCard label="Students without advisor" value={data.unmatched_students.length} variant="rose" icon={<AlertTriangle size={16} />} />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <section className="lg:col-span-2 card overflow-hidden">
              <h2 className="text-base p-5 pb-3">Advisor load</h2>
              <div className="max-h-[480px] overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-[#64748B] sticky top-0">
                    <tr><th className="px-5 py-2.5">Advisor</th><th className="px-3 py-2.5">Department</th><th className="px-3 py-2.5">Teams</th><th className="px-3 py-2.5">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {busiest.map((f) => (
                      <tr key={f.id}>
                        <td className="px-5 py-2.5 font-medium">{f.name}</td>
                        <td className="px-3 py-2.5 text-[#64748B]">{f.department}</td>
                        <td className="px-3 py-2.5 font-mono whitespace-nowrap">{f.slots_used} / {f.slots_total}</td>
                        <td className="px-3 py-2.5"><StatusBadge status={f.quota_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card p-5 space-y-2">
              <h2 className="text-base">Without an advisor</h2>
              {data.unmatched_students.length === 0 && <p className="text-sm text-[#64748B]">Every student is matched.</p>}
              {data.unmatched_students.map((s) => (
                <div key={s.id} className="p-3 rounded-xl border border-[#E2E8F0] text-xs">
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-[#64748B]">{s.department} · {s.open_requests} open request(s)</p>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
