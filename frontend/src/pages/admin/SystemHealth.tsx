import { Activity, Database, Link2, RefreshCw, Search, Users } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import MetricCard from '../../components/shared/MetricCard';
import { api } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

interface Health {
  uptime_seconds: number;
  database_ms: number;
  database: string;
  indexed_experts: number;
  index_build_ms: number;
  live_connections: number;
  users: number;
  proposals: number;
  chat_messages: number;
  audit_blocks: number;
  audit_chain_valid: boolean;
  python: string;
}

function uptime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
}

export default function SystemHealth() {
  const health = useLoad<Health>(() => api.getHealth());
  const h = health.data;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="System Health"
        description="Measured on the server when this page loads."
        actions={<button type="button" onClick={health.reload} className="btn-secondary text-xs"><RefreshCw size={13} /> Refresh</button>}
      />
      <LoadState loading={health.loading} error={health.error} onRetry={health.reload} />
      {h && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard label="Server uptime" value={uptime(h.uptime_seconds)} subtext={`Python ${h.python}`} variant="blue" icon={<Activity size={16} />} />
          <MetricCard label="Database response" value={`${h.database_ms} ms`} subtext={h.database} variant="mint" icon={<Database size={16} />} />
          <MetricCard label="Search index" value={`${h.indexed_experts} experts`} subtext={`Read in ${h.index_build_ms} ms`} variant="lavender" icon={<Search size={16} />} />
          <MetricCard label="Live connections" value={h.live_connections} subtext="Chat and meeting sockets" icon={<Link2 size={16} />} />
          <MetricCard label="Accounts" value={h.users} subtext={`${h.proposals} proposals · ${h.chat_messages} messages`} icon={<Users size={16} />} />
          <MetricCard label="Audit chain" value={h.audit_chain_valid ? 'Intact' : 'Broken'} subtext={`${h.audit_blocks} blocks`} variant={h.audit_chain_valid ? 'mint' : 'rose'} icon={<Link2 size={16} />} />
        </div>
      )}
    </div>
  );
}
