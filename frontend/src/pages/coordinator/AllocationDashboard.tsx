import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, AlertTriangle, RefreshCw, Filter, 
  UserPlus, CheckCircle2, Flame, ShieldAlert, Award, PieChart 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import MetricCard from '../../components/shared/MetricCard';

export const AllocationDashboard: React.FC = () => {
  const { experts } = useApp();

  const [semester, setSemester] = useState('Fall 2026');
  const [program, setProgram] = useState('SWE');
  const [track, setTrack] = useState('All');
  const [countdown, setCountdown] = useState(60);

  // 60-second auto-refresh countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const facultyLoadData = experts.slice(0, 6).map((exp) => ({
    name: exp.name.split(' ').slice(0, 2).join(' '),
    load: exp.slotsUsed,
    cap: exp.slotsTotal,
    status: exp.slotsUsed >= exp.slotsTotal ? 'overload' : (exp.slotsTotal - exp.slotsUsed <= 1 ? 'nearing' : 'normal'),
  }));

  const maxedFaculty = experts.filter((e) => e.slotsUsed >= e.slotsTotal);
  const totalSlotsUsed = experts.reduce((acc, e) => acc + e.slotsUsed, 0);
  const totalSlotsTotal = experts.reduce((acc, e) => acc + e.slotsTotal, 0);

  const unallocatedTeams = [
    { id: 'team-101', name: 'NeuroPredict', topic: 'EEG Anomaly Classification with Spiking NN', size: 3 },
    { id: 'team-102', name: 'AgriSense IoT', topic: 'LoRaWAN Soil Moisture Predictive Analytics', size: 4 },
    { id: 'team-103', name: 'MedChain Ledger', topic: 'Decentralized EHR with Zero-Knowledge Proofs', size: 3 },
  ];

  const handleAssignCoAdvisor = (teamName: string) => {
    toast.success(`Assigned Md. Shohel Arman as co-advisor for ${teamName}.`);
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Top Banner */}
      <div className="card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="status-badge-primary">
              Institutional Administration
            </span>
            <span className="text-xs text-[#64748B]">· Department Coordinator Workspace</span>
          </div>
          <h1 className="text-xl font-bold text-[#0F172A]">Capstone Supervisory Allocation Heatmap</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Balancing advisor quotas and resolving multidisciplinary student team deficits
          </p>
        </div>

        {/* 60s Auto-refresh indicator */}
        <div className="flex items-center gap-2 bg-[#F8FAFC] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-mono text-[#334155]">
          <RefreshCw size={14} className="text-[#2563EB] animate-spin" />
          <span>Auto-refreshing in: <strong>{countdown}s</strong></span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard
          label="Allocated Teams"
          value="126 Groups"
          badge="88.9%"
          subtext="126 of 142 Total Groups Matched"
          variant="blue"
          icon={<Users size={16} className="text-[#2563EB]" />}
        />
        <MetricCard
          label="Allocation Velocity"
          value="On Track"
          badge="BAETE Met"
          subtext="Zero SLA violations this cycle"
          variant="mint"
          icon={<CheckCircle2 size={16} className="text-[#0F766E]" />}
        />
        <MetricCard
          label="Unallocated Teams"
          value="16 Groups"
          badge="In Queue"
          subtext="Awaiting multidisciplinary advisor match"
          variant="amber"
          icon={<AlertTriangle size={16} className="text-[#B45309]" />}
        />
        <MetricCard
          label="Maxed Capacity"
          value={`${maxedFaculty.length} Faculty`}
          badge={`Quota Cap`}
          subtext={maxedFaculty.length > 0 ? `${maxedFaculty[0].name} reached cap` : 'All faculty have remaining capacity'}
          variant="rose"
          icon={<Flame size={16} className="text-[#DC2626]" />}
        />
      </div>

      {/* Overload Alert Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
        <Flame className="text-amber-600 shrink-0 mt-0.5" size={18} />
        <div className="text-xs text-amber-900">
          <span className="font-bold block mb-0.5">Faculty Workload Alert:</span>
          Prof. Md. Rafiqul Islam has reached the maximum institutional cap of 5/5 groups. 2 incoming machine-learning solicitations have been automatically diverted to the Department Reassignment Pool.
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="card p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#64748B]" />
          <span className="font-semibold text-[#0F172A]">Filter Scope:</span>
        </div>

        <div>
          <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input text-xs py-1.5">
            <option value="Fall 2026">Term: Fall 2026 (Active)</option>
            <option value="Spring 2026">Term: Spring 2026</option>
            <option value="Fall 2025">Term: Fall 2025</option>
          </select>
        </div>

        <div>
          <select value={program} onChange={(e) => setProgram(e.target.value)} className="input text-xs py-1.5">
            <option value="SWE">Program: Software Engineering</option>
            <option value="CSE">Program: Computer Science & Eng.</option>
            <option value="CIS">Program: Computing & Info Systems</option>
          </select>
        </div>

        <div>
          <select value={track} onChange={(e) => setTrack(e.target.value)} className="input text-xs py-1.5">
            <option value="All">Track: All Capstone Tracks</option>
            <option value="Embedded">Track: Embedded & IoT</option>
            <option value="AI">Track: Artificial Intelligence</option>
            <option value="Bio">Track: Health & Bioinformatics</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Load Distribution Heatmap Chart */}
        <div className="card p-6 md:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">
              Faculty Supervisory Load Heatmap
            </h2>
            <span className="text-[11px] text-[#64748B] font-mono">Capacity vs Assigned</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={facultyLoadData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" domain={[0, 6]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#334155' }} width={90} />
                <Tooltip />
                <Bar dataKey="load" radius={[0, 6, 6, 0]}>
                  {facultyLoadData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.status === 'overload' ? '#EF4444' : entry.status === 'nearing' ? '#F59E0B' : '#059669'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-6 text-xs text-[#64748B] pt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
              <span>Available (&lt; 3)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
              <span>Nearing Cap (3-4)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
              <span>Quota Reached (5/5)</span>
            </div>
          </div>
        </div>

        {/* Unallocated Student Teams Queue */}
        <div className="card p-6 md:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Users size={18} className="text-[#2563EB]" />
              Unallocated Student Teams
            </h2>
            <span className="status-badge-warning font-mono">
              16 Pending Ingest
            </span>
          </div>

          <div className="space-y-3">
            {unallocatedTeams.map((team) => (
              <div
                key={team.id}
                className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0F172A]">{team.name}</span>
                    <span className="text-[10px] text-[#64748B]">({team.size} Members)</span>
                  </div>
                  <p className="text-[#64748B] mt-0.5">{team.topic}</p>
                </div>

                <button
                  onClick={() => handleAssignCoAdvisor(team.name)}
                  className="btn-primary text-[11px] py-1.5 px-3 shrink-0"
                >
                  <UserPlus size={12} /> Assign Co-Advisor
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllocationDashboard;

