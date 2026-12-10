import React from 'react';
import { asUtc } from '../../api/mappers';
import { formatDay } from '../../lib/format';

export interface Endorsement {
  id: string;
  supervisor_name: string;
  milestone_title: string;
  ratings: { member_id: string; member_name: string; role: string; points: number; percentage: number; qualitative_feedback?: string }[];
  merkle_block_index: number;
  block_hash: string;
  created_at: string;
}

const EndorsementList: React.FC<{ endorsements: Endorsement[] }> = ({ endorsements }) => (
  <div className="space-y-3">
    {endorsements.map((e) => (
      <article key={e.id} className="card p-5 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-sm">{e.milestone_title}</h3>
            <p className="text-xs text-[#64748B]">{e.supervisor_name} · {formatDay(asUtc(e.created_at))}</p>
          </div>
          <span className="status-badge-neutral font-mono" title={e.block_hash}>
            Audit block #{e.merkle_block_index}
          </span>
        </div>
        <div className="space-y-2">
          {e.ratings.map((r) => (
            <div key={r.member_id} className="text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-semibold">{r.member_name}</span>
                <span className="font-mono text-[#475569]">{r.points} points · {r.percentage}%</span>
              </div>
              <div className="h-1.5 mt-1 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full bg-[#2563EB]" style={{ width: `${Math.min(100, r.percentage)}%` }} />
              </div>
              {r.qualitative_feedback && <p className="text-[#64748B] mt-1">{r.qualitative_feedback}</p>}
            </div>
          ))}
        </div>
      </article>
    ))}
  </div>
);

export default EndorsementList;
