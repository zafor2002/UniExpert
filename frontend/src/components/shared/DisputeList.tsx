import React from 'react';
import { asUtc } from '../../api/mappers';
import { formatDay } from '../../lib/format';

export interface Dispute {
  id: string;
  raised_by: string;
  role: string;
  project_title: string;
  subject: string;
  details: string;
  status: 'open' | 'resolved';
  resolution: string;
  created_at: string;
}

interface DisputeListProps {
  disputes: Dispute[];
  /** Extra controls under an open item (the coordinator's reply box) */
  renderAction?: (dispute: Dispute) => React.ReactNode;
}

const DisputeList: React.FC<DisputeListProps> = ({ disputes, renderAction }) => (
  <div className="space-y-3">
    {disputes.map((d) => (
      <article key={d.id} className="card p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm">{d.subject}</h3>
            <p className="text-[11px] text-[#64748B]">
              {d.raised_by} ({d.role}) · {formatDay(asUtc(d.created_at))}
              {d.project_title && ` · ${d.project_title}`}
            </p>
          </div>
          <span className={d.status === 'open' ? 'status-badge-warning' : 'status-badge-available'}>
            {d.status === 'open' ? 'Open' : 'Resolved'}
          </span>
        </div>
        <p className="text-xs text-[#475569] leading-relaxed whitespace-pre-line">{d.details}</p>
        {d.resolution && (
          <p className="text-xs p-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
            Coordinator: {d.resolution}
          </p>
        )}
        {d.status === 'open' && renderAction?.(d)}
      </article>
    ))}
  </div>
);

export default DisputeList;
