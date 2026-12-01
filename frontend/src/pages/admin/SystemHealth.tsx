import React, { useState } from 'react';
import { 
  Activity, Server, Database, Cpu, CheckCircle2, AlertTriangle, 
  Clock, Shield, RefreshCw, Lock, KeyRound 
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';
import { mockSystemHealth } from '../../data/mockData';

export const SystemHealth: React.FC = () => {
  const [mfaUnlocked, setMfaUnlocked] = useState(false);
  const [totpCode, setTotpCode] = useState('');

  const latencyHistory = [
    { time: '00:00', ms: 32 }, { time: '02:00', ms: 34 }, { time: '04:00', ms: 30 },
    { time: '06:00', ms: 38 }, { time: '08:00', ms: 45 }, { time: '10:00', ms: 38 },
    { time: '12:00', ms: 52 }, { time: '14:00', ms: 42 }, { time: '16:00', ms: 38 },
    { time: '18:00', ms: 35 }, { time: '20:00', ms: 36 }, { time: '22:00', ms: 38 },
  ];

  const handleUnlockMfa = (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode === '123456') {
      setMfaUnlocked(true);
      toast.success('Admin privileged operations unlocked.');
    } else {
      toast.error('Invalid TOTP token. Enter demo code 123456.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Top Header */}
      <div className="card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="status-badge-available">
              Cluster Operational
            </span>
            <span className="text-xs text-[#64748B]">· Telemetry & Infrastructure Health</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0F172A]">System Health & Vector Engine Diagnostics</h1>
          <p className="text-xs text-[#64748B] mt-1">
            Real-time monitoring of Qdrant HNSW vector search, FastAPI gateway, and Celery NLP queues
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] px-3.5 py-2 rounded-xl font-semibold">
          <Activity size={14} className="text-[#2563EB] animate-pulse" />
          <span>All 4 Pods Nominal</span>
        </div>
      </div>

      {/* 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-stretch">
        {/* Card 1: Uptime */}
        <div className="card p-5 space-y-1 flex flex-col justify-between h-full">
          <span className="text-xs font-medium text-[#64748B] block">Cluster Availability</span>
          <span className="text-2xl font-extrabold text-[#059669] block tabular-nums">
            {mockSystemHealth.uptime}%
          </span>
          <span className="text-[11px] text-[#64748B] mt-1 block">Target: 99.50% SLA</span>
        </div>

        {/* Card 2: Latency */}
        <div className="card p-5 space-y-1 flex flex-col justify-between h-full">
          <span className="text-xs font-medium text-[#64748B] block">Qdrant p95 Latency</span>
          <span className="text-2xl font-extrabold text-[#2563EB] block tabular-nums">
            {mockSystemHealth.qdrantLatency} ms
          </span>
          <span className="text-[11px] text-[#64748B] mt-1 block">Target: &lt; 200 ms</span>
        </div>

        {/* Card 3: Queue Depth */}
        <div className="card p-5 space-y-1 flex flex-col justify-between h-full">
          <span className="text-xs font-medium text-[#64748B] block">NLP Queue Depth</span>
          <span className="text-2xl font-extrabold text-[#0F172A] block tabular-nums">
            {mockSystemHealth.queueDepth} Jobs
          </span>
          <span className="text-[11px] text-[#059669] font-medium mt-1 block">Zero Backlog Spill</span>
        </div>

        {/* Card 4: Last Backup */}
        <div className="card p-5 space-y-1 flex flex-col justify-between h-full">
          <span className="text-xs font-medium text-[#64748B] block">Snapshot Backup</span>
          <span className="text-lg font-bold text-[#0F172A] mt-1 block tabular-nums">
            3 Hours Ago
          </span>
          <span className="text-[11px] text-[#059669] font-medium mt-1 block">SHA-256 Verified</span>
        </div>
      </div>

      {/* Latency History Chart */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Vector Retrieval p95 Latency (24h Trend)
            </h2>
            <p className="text-xs text-[#64748B]">FastEmbed 384-dimensional dense semantic query response time</p>
          </div>
          <span className="status-badge-primary font-mono">Avg: 38ms</span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={latencyHistory}>
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8F0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontSize: '12px',
                  color: '#334155',
                }}
              />
              <Line type="monotone" dataKey="ms" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3, fill: '#2563EB' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* NLP Fallback Event Log Table */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <AlertTriangle size={18} className="text-[#D97706]" />
            NLP Fallback Event Log (BM25 Fallbacks)
          </h2>
          <span className="text-xs text-[#64748B] font-mono">2 Logged Incidents</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] font-semibold">
                <th className="p-3">Timestamp</th>
                <th className="p-3">Trigger Query / Event</th>
                <th className="p-3">Degradation Cause</th>
                <th className="p-3">Mitigation Action</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr className="hover:bg-[#F8FAFC] transition-colors">
                <td className="p-3 font-mono text-[#64748B]">2026-11-09 14:11:02</td>
                <td className="p-3 font-medium text-[#0F172A]">Single-cell RNA FASTQ Seurat Pipeline</td>
                <td className="p-3 text-[#D97706]">Qdrant HNSW socket read timeout (&gt; 500ms)</td>
                <td className="p-3 text-[#64748B]">BM25-Okapi keyword match fallback invoked</td>
                <td className="p-3 text-[#059669] font-semibold">Resolved (38ms)</td>
              </tr>
              <tr className="hover:bg-[#F8FAFC] transition-colors">
                <td className="p-3 font-mono text-[#64748B]">2026-11-06 09:30:19</td>
                <td className="p-3 font-medium text-[#0F172A]">FPGA Zynq CNN Quantization Inference</td>
                <td className="p-3 text-[#D97706]">Vector node garbage collection pause</td>
                <td className="p-3 text-[#64748B]">BM25 fallback served to client with warning flag</td>
                <td className="p-3 text-[#059669] font-semibold">Resolved (44ms)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* MFA-Protected Admin Area */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Lock size={18} className="text-[#2563EB]" />
          <h2 className="text-base font-bold text-[#0F172A]">
            MFA-Protected Administrative Operations
          </h2>
        </div>

        {!mfaUnlocked ? (
          <form onSubmit={handleUnlockMfa} className="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] max-w-md space-y-3">
            <p className="text-xs text-[#64748B] leading-relaxed">
              Destructive cluster commands (Database Flush, Vector Store Purge, System Freeze) require hardware TOTP token re-authentication.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit TOTP (Demo: 123456)"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="input text-xs font-mono"
                maxLength={6}
                required
              />
              <button type="submit" className="btn-primary text-xs shrink-0 px-4 py-2">
                Unlock Operations
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-[#059669] text-xs font-bold">
              <CheckCircle2 size={16} /> Authenticated via TOTP Hardware Key
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => toast.success('Vector database snapshot taken.')}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                Snapshot Qdrant Vectors
              </button>
              <button
                onClick={() => toast.success('Celery job queue purged.')}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                Purge Ingest Queues
              </button>
              <button
                onClick={() => setMfaUnlocked(false)}
                className="btn-secondary text-xs px-3.5 py-1.5 text-[#64748B]"
              >
                Lock Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemHealth;

