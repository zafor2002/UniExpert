import React, { useState } from 'react';
import { UserCheck, ShieldAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { EmptyState } from '../../components/shared/EmptyState';

export const DisputesResolution: React.FC = () => {
  const [disputes, setDisputes] = useState([
    {
      id: 'disp-1',
      team: 'Team NeuroWear (Batch 41)',
      faculty: 'Prof. Md. Rafiqul Islam',
      issue: 'Proposal SLA Expired (7-Day Limit Reached with Quota Maxed)',
      suggestedAdvisor: 'Md. Shohel Arman (Embedded AI)',
      status: 'pending',
    },
    {
      id: 'disp-2',
      team: 'Team BioGenomics (Batch 40)',
      faculty: 'Dr. Tanvir Ahmed',
      issue: 'Interdisciplinary Co-advising Disagreement on Milestone Deliverable 3',
      suggestedAdvisor: 'Departmental Mediation Session',
      status: 'pending',
    },
  ]);

  const handleResolve = (id: string, action: string) => {
    toast.success(`Dispute resolved via: ${action}. Team notified.`);
    setDisputes(disputes.filter((d) => d.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
          <ShieldAlert className="text-[#2563EB]" size={22} />
          Supervisory Disputes & Expired-Request Resolution
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Departmental mediation queue for unblocking stalled capstone relationships
        </p>
      </div>

      <div className="space-y-4">
        {disputes.map((d) => (
          <div
            key={d.id}
            className="card p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <span className="status-badge-warning font-mono inline-block">
                  Case #{d.id.toUpperCase()}
                </span>
                <h3 className="text-base font-bold text-[#0F172A] mt-1.5">
                  {d.team} — {d.faculty}
                </h3>
                <p className="text-xs text-[#DC2626] font-semibold mt-0.5">
                  Issue: {d.issue}
                </p>
              </div>

              <span className="text-xs text-[#64748B]">Awaiting Coordinator Intervention</span>
            </div>

            <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-xs">
              <span className="text-[#475569] block mb-0.5 font-semibold">
                Recommended Resolution
              </span>
              <p className="text-[#334155] font-medium">
                Reassign student group to <strong className="text-[#0F172A]">{d.suggestedAdvisor}</strong> to avoid capstone project delay.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                onClick={() => handleResolve(d.id, 'Direct Mediation Meeting Scheduled')}
                className="btn-secondary text-xs px-4 py-2"
              >
                Schedule Mediation
              </button>
              <button
                onClick={() => handleResolve(d.id, `Reassigned to ${d.suggestedAdvisor}`)}
                className="btn-primary text-xs px-4 py-2"
              >
                <UserCheck size={14} /> Execute Administrative Reassignment
              </button>
            </div>
          </div>
        ))}

        {disputes.length === 0 && (
          <EmptyState
            icon={ShieldAlert}
            title="No active supervisory disputes"
            description="No stalled capstone allocations or expired advisor requests are currently in the mediation queue."
          />
        )}
      </div>
    </div>
  );
};

export default DisputesResolution;

