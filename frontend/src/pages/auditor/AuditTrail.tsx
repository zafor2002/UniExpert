import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Download, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { api } from '../../api/client';
import { asUtc } from '../../api/mappers';
import { useLoad } from '../../lib/useLoad';

interface Block {
  block_index: number;
  timestamp: string;
  event_type: string;
  actor_id: string;
  payload: string;
  prev_hash: string;
  block_hash: string;
}

export const AuditTrail: React.FC = () => {
  const ledger = useLoad<{ blocks: Block[]; valid: boolean }>(async () => {
    const [blocks, check] = await Promise.all([api.getAuditTrail(), api.verifyAuditLedger()]);
    return { blocks, valid: check.valid };
  });
  const [event, setEvent] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<number | null>(null);

  const blocks = ledger.data?.blocks ?? [];
  const events = [...new Set(blocks.map((b) => b.event_type))].sort();
  const rows = blocks
    .filter((b) => (!event || b.event_type === event) && `${b.actor_id} ${b.payload} ${b.block_hash}`.toLowerCase().includes(search.toLowerCase()))
    .reverse();

  const exportCsv = () => {
    const quote = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      'block,time,event,actor,payload,previous_hash,hash',
      ...rows.map((b) => [b.block_index, b.timestamp, b.event_type, b.actor_id, b.payload, b.prev_hash, b.block_hash].map(quote).join(',')),
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit_trail.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-5 pb-12">
      <PageHeader
        title="Audit Trail"
        description="Each record carries the hash of the one before it, so an edit breaks the chain."
        actions={
          <>
            <button type="button" onClick={ledger.reload} className="btn-secondary text-xs"><RefreshCw size={13} /> Verify again</button>
            <button type="button" onClick={exportCsv} disabled={!rows.length} className="btn-secondary text-xs"><Download size={13} /> CSV</button>
          </>
        }
      />
      <LoadState loading={ledger.loading} error={ledger.error} onRetry={ledger.reload} />
      {ledger.data && (
        <>
          <div className={`flex items-center gap-3 p-4 rounded-2xl border text-sm font-semibold ${ledger.data.valid ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]' : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'}`}>
            {ledger.data.valid ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
            {ledger.data.valid ? `Chain intact — ${blocks.length} records checked` : 'Chain broken: a record has been changed'}
          </div>
          <div className="flex flex-wrap gap-3">
            <select className="input !w-auto" aria-label="Event type" value={event} onChange={(e) => setEvent(e.target.value)}>
              <option value="">All events</option>
              {events.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
            <input className="input max-w-xs" placeholder="Search actor, content or hash" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {rows.length === 0 && <p className="card p-5 text-sm text-[#64748B]">No records yet.</p>}
          <div className="space-y-2">
            {rows.map((b) => (
              <article key={b.block_index} className="card p-3.5">
                <button type="button" className="w-full flex items-start gap-3 text-left" aria-expanded={open === b.block_index} onClick={() => setOpen(open === b.block_index ? null : b.block_index)}>
                  {open === b.block_index ? <ChevronDown size={15} className="mt-0.5" /> : <ChevronRight size={15} className="mt-0.5" />}
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold break-words">#{b.block_index} · {b.event_type}</span>
                    <span className="block text-xs text-[#64748B]">{b.actor_id} · {new Date(asUtc(b.timestamp)).toLocaleString('en-GB')}</span>
                  </span>
                  <span className="hidden sm:block font-mono text-[11px] text-[#94A3B8]">{b.block_hash.slice(0, 16)}…</span>
                </button>
                {open === b.block_index && (
                  <div className="mt-3 pl-7 space-y-1 font-mono text-[11px] text-[#475569] break-all">
                    <p>Hash: {b.block_hash}</p>
                    <p>Previous: {b.prev_hash}</p>
                    <pre className="whitespace-pre-wrap bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3">{b.payload}</pre>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AuditTrail;
