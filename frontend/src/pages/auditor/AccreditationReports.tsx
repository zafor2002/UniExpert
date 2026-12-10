import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';
import { api, errorText } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import MetricCard from '../../components/shared/MetricCard';
import LoadState from '../../components/shared/LoadState';
import { useLoad } from '../../lib/useLoad';

interface Report {
  generated_at: string;
  total_faculty: number;
  verified_faculty: number;
  over_limit: number;
  total_slots_cap: number;
  total_slots_used: number;
  total_students_supervised: number;
  total_proposals: number;
  is_merkle_valid: boolean;
  merkle_total_blocks: number;
  faculty_table: { name: string; title: string; tier: string; teams: number; cap: number; students: number; status: string }[];
}

const TERMS = ['Fall 2026', 'Spring 2026'];
const DEPARTMENTS = ['Software Engineering', 'Computer Science', 'Bioinformatics'];

export const AccreditationReports: React.FC = () => {
  const [term, setTerm] = useState(TERMS[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [exporting, setExporting] = useState(false);
  const report = useLoad<Report>(() => api.getAccreditationSummary(term, department), [term, department]);
  const data = report.data;

  const exportAs = async (format: 'pdf' | 'csv') => {
    setExporting(true);
    try {
      if (format === 'pdf') await api.downloadAccreditationPdf(term, department);
      else await api.downloadAccreditationCsv(term, department);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setExporting(false);
    }
  };

  const busiest = [...(data?.faculty_table ?? [])].sort((a, b) => b.teams - a.teams).slice(0, 8);

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="Reports"
        description="Supervision workload for accreditation review, built from current records."
        actions={
          <>
            <button type="button" disabled={exporting || !data} onClick={() => exportAs('csv')} className="btn-secondary text-xs"><Download size={13} /> CSV</button>
            <button type="button" disabled={exporting || !data} onClick={() => exportAs('pdf')} className="btn-primary text-xs"><Download size={13} /> PDF</button>
          </>
        }
      />

      <div className="flex flex-wrap gap-3">
        <select className="input !w-auto" aria-label="Term label" value={term} onChange={(e) => setTerm(e.target.value)}>
          {TERMS.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="input !w-auto" aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <LoadState loading={report.loading} error={report.error} onRetry={report.reload} />
      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Advisors" value={data.total_faculty} subtext={`${data.verified_faculty} tier verified`} variant="blue" />
            <MetricCard label="Teams" value={`${data.total_slots_used} of ${data.total_slots_cap}`} subtext={`${data.total_students_supervised} students on accepted proposals`} variant="lavender" />
            <MetricCard label="Over limit" value={data.over_limit} subtext="Advisors above their quota" variant={data.over_limit ? 'rose' : 'mint'} />
            <MetricCard label="Audit chain" value={data.is_merkle_valid ? 'Intact' : 'Broken'} subtext={`${data.merkle_total_blocks} records`} variant={data.is_merkle_valid ? 'mint' : 'rose'} />
          </div>

          <section className="card p-5 space-y-2">
            <h2 className="text-sm">Teams per advisor (top {busiest.length})</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={busiest}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                  <Tooltip contentStyle={{ borderColor: '#E2E8F0', borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="teams" fill="#2563EB" radius={[6, 6, 0, 0]} name="Teams" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B]">
                <tr><th className="px-4 py-3">Advisor</th><th className="px-4 py-3">Tier</th><th className="px-4 py-3">Teams</th><th className="px-4 py-3">Students</th><th className="px-4 py-3">Capacity</th></tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {data.faculty_table.map((f) => (
                  <tr key={f.name}>
                    <td className="px-4 py-2.5 font-medium">{f.name}<span className="block font-normal text-[#64748B]">{f.title}</span></td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{f.tier}</td>
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">{f.teams} / {f.cap}</td>
                    <td className="px-4 py-2.5 font-mono">{f.students}</td>
                    <td className="px-4 py-2.5">
                      <span className={f.status === 'Quota Maxed' ? 'status-badge-danger' : f.status === 'Nearing Cap' ? 'status-badge-warning' : 'status-badge-available'}>{f.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#94A3B8]">Generated {data.generated_at}</p>
        </>
      )}
    </div>
  );
};

export default AccreditationReports;
