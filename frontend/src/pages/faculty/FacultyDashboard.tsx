import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, BookOpen, Clock, AlertTriangle, ArrowRight, CheckCircle2, 
  XCircle, GitPullRequest, Calendar, Award, Bell, Shield, Layers, FileCheck,
  ShieldCheck, Lock, Sliders, CheckSquare, X, Sparkles, MessageSquare, FolderKanban
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import StatusBadge from '../../components/shared/StatusBadge';
import MetricCard from '../../components/shared/MetricCard';

const ACTIVE_PROPOSAL_ID = 'af8b2f33-bfe6-4e4f-82b7-18446b3275da';

export const FacultyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, experts } = useApp();
  const faculty = experts[0]; // Md. Shohel Arman

  const pendingProposals = proposals.filter((p) => p.state === 'submitted' || p.state === 'under_review' || p.state === 'negotiation');

  // Supervisory Endorsement Modal State
  const [endorseModalOpen, setEndorseModalOpen] = useState(false);
  const [submittingEndorsement, setSubmittingEndorsement] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState('Milestone 2: Prototype & Demo');
  const [signatureConfirmed, setSignatureConfirmed] = useState(true);
  const [latestEndorsement, setLatestEndorsement] = useState<any>(null);

  const [memberRatings, setMemberRatings] = useState([
    {
      member_id: 'stu-1',
      member_name: 'Abu Zafor',
      role: 'Team Lead & Embedded AI',
      telemetry: '12 Commits · 4 Tasks · ARM Cortex-M4 Firmware',
      points: 95,
      percentage: 32,
      qualitative_feedback: 'Demonstrated exceptional technical depth in BLE 5.0 GATT firmware and TinyML 1D-CNN pipeline.'
    },
    {
      member_id: 'stu-2',
      member_name: 'Anamul Haque',
      role: 'Full-Stack & Systems Lead',
      telemetry: '10 Commits · 6 Tasks · WebSockets & Merkle Ledger',
      points: 92,
      percentage: 28,
      qualitative_feedback: 'Engineered robust multi-tab WebSocket signaling, meeting room synchronization, and SHA-256 Merkle ledger.'
    },
    {
      member_id: 'stu-3',
      member_name: 'Rafi Ahmed',
      role: 'Backend & Security',
      telemetry: '8 Commits · 3 Tasks · JWT Middleware & SQLite',
      points: 88,
      percentage: 20,
      qualitative_feedback: 'Built clean JWT security guards and SQLite persistence models.'
    },
    {
      member_id: 'stu-4',
      member_name: 'Lamia Sultana',
      role: 'ML & Dataset Prep',
      telemetry: '6 Commits · 2 Tasks · IMU Dataset Normalization',
      points: 85,
      percentage: 20,
      qualitative_feedback: 'Cleaned and normalized 48k multi-modal sensor samples for embedded training.'
    }
  ]);

  // Fetch existing latest endorsement on load
  useEffect(() => {
    api.getLatestContributionEndorsement(ACTIVE_PROPOSAL_ID)
      .then((data) => {
        if (data) {
          setLatestEndorsement(data);
        }
      })
      .catch((err) => console.log('No prior endorsement found', err));
  }, []);

  const handleRatingChange = (index: number, field: string, value: any) => {
    const updated = [...memberRatings];
    updated[index] = { ...updated[index], [field]: value };
    setMemberRatings(updated);
  };

  const handleEndorseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureConfirmed) {
      toast.error('Please confirm the supervisory OBE certification checkbox.');
      return;
    }

    setSubmittingEndorsement(true);
    try {
      const payload = {
        supervisor_id: 'exp-1',
        supervisor_name: faculty.name || 'Md. Shohel Arman',
        milestone_title: selectedMilestone,
        ratings: memberRatings.map(m => ({
          member_id: m.member_id,
          member_name: m.member_name,
          role: m.role,
          points: Number(m.points),
          percentage: Number(m.percentage),
          qualitative_feedback: m.qualitative_feedback
        })),
        signature_confirmed: true
      };

      const result = await api.endorseContributions(ACTIVE_PROPOSAL_ID, payload);
      setLatestEndorsement(result);
      setEndorseModalOpen(false);
      toast.success(
        `Endorsed! Sealed on Merkle Ledger (Block #${result.merkle_block_index})`,
        { duration: 5000 }
      );
    } catch (err: any) {
      toast.error(`Endorsement failed: ${err.message}`);
    } finally {
      setSubmittingEndorsement(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Top Banner with Quota Meter */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-lg font-bold text-[#1D4ED8] shrink-0">
            {faculty.name.split(' ').filter((n) => !n.endsWith('.')).slice(0, 2).map((n) => n[0]).join('')}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="page-title">{faculty.name}</h1>
              <span className="status-badge-primary">
                Tier {faculty.tier} Verified
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {faculty.title} · Department of {faculty.department} · Daffodil International University
            </p>
            <p className="text-xs text-[#64748B] mt-1 font-mono">
              ORCID: 0000-0002-1234-5678 · h-index: {faculty.hIndex}
            </p>
          </div>
        </div>

        {/* Quota Meter */}
        <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] min-w-[260px]">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-[#64748B] font-medium">
              Supervisory Quota
            </span>
            <span className="font-semibold text-[#0F172A]">
              {faculty.slotsUsed} / {faculty.slotsTotal} Slots
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#2563EB] h-full transition-all duration-500 rounded-full"
              style={{ width: `${(faculty.slotsUsed / faculty.slotsTotal) * 100}%` }}
            />
          </div>
          <span className="text-[11px] text-[#64748B] block mt-1.5">
            {faculty.slotsTotal - faculty.slotsUsed} slots available for Fall 2026 capstones
          </span>
        </div>
      </div>

      {/* Faculty KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Supervisory Load"
          value={`${faculty.slotsUsed} / ${faculty.slotsTotal} Groups`}
          badge="40% Capacity"
          subtext="Within institutional threshold"
          variant="blue"
          icon={<Users size={17} />}
        />
        <MetricCard
          label="Inbound Queue"
          value={`${pendingProposals.length} Solicitations`}
          badge="Awaiting Decision"
          subtext="Mandatory 7-day SLA response required"
          variant="amber"
          icon={<GitPullRequest size={17} />}
        />
        <MetricCard
          label="Credential Tier"
          value={`Tier ${faculty.tier} ${['Associate', 'Senior', 'Chair'][faculty.tier - 1]}`}
          badge="Verified"
          subtext={`h-index: ${faculty.hIndex}`}
          variant="mint"
          icon={<Award size={17} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Pending Solicitations & Active Teams */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pending Solicitations Queue */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                  <GitPullRequest size={17} className="text-[#2563EB]" />
                  Inbound Capstone Solicitations ({pendingProposals.length})
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Student project statements awaiting supervisory review
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/faculty/proposals')}
                className="text-xs text-[#2563EB] font-medium hover:underline flex items-center gap-1"
              >
                Review Full Queue <ArrowRight size={13} />
              </button>
            </div>

            <div className="space-y-3">
              {pendingProposals.map((prop) => (
                <div
                  key={prop.id}
                  className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#BFDBFE] transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <StatusBadge status={prop.state} />
                        <span className="text-xs text-[#64748B]">Submitted by Abu Zafor (Team Lead)</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">
                        {prop.projectTitle}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                        {prop.synopsis}
                      </p>
                    </div>

                    <div className="text-right shrink-0 bg-white px-3 py-2 rounded-xl border border-[#E2E8F0]">
                      <span className="text-[11px] text-[#64748B] font-medium block">AI Fit</span>
                      <span className="text-sm font-bold text-[#0F172A]">
                        {prop.aiAlignmentScore}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0]">
                    <span className="text-xs font-mono text-[#64748B]">
                      SLA: 5 Days Remaining
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/faculty/proposals')}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Open Review & Decision
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Supervised Groups */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                  <Users size={17} className="text-[#2563EB]" />
                  Active Capstone Research Groups (2 Active)
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Under active supervisory guidance · OBE tracking
                </p>
              </div>
              <span className="status-badge-available">
                <ShieldCheck size={13} /> Merkle Audit Active
              </span>
            </div>

            <div className="space-y-3">
              {/* Group 1: Team BioShield AI */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-[#0F172A]">Team BioShield AI (Group #32)</span>
                      <span className="status-badge-available">
                        Stage 3: Active Supervision
                      </span>
                      {latestEndorsement && (
                        <span className="status-badge-available font-mono">
                          <CheckCircle2 size={11} /> Sealed #{latestEndorsement.merkle_block_index}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#475569] mt-1">
                      Topic: Autonomous Edge-AI Healthcare Monitoring via BLE 5.0 Sensor Fusion
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Members: Abu Zafor (Lead), Anamul Haque, Rafi Ahmed, Lamia Sultana
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setEndorseModalOpen(true)}
                      className="btn-primary text-xs py-1.5 px-3"
                    >
                      <Award size={13} /> Grade & Endorse
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/faculty/chat')}
                      className="btn-accent text-xs py-1.5 px-3"
                    >
                      <MessageSquare size={13} /> Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/faculty/workspace?tab=discussion')}
                      className="btn-secondary text-xs py-1.5 px-3"
                    >
                      <FolderKanban size={13} /> Workspace
                    </button>
                  </div>
                </div>

                {latestEndorsement && (
                  <div className="p-3 bg-white rounded-xl border border-[#A7F3D0] text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-[#065F46] font-medium flex-wrap gap-2">
                      <span className="flex items-center gap-1">
                        <Sparkles size={13} className="text-[#059669]" />
                        Latest Supervisory Endorsement ({latestEndorsement.milestone_title})
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        Hash: {latestEndorsement.block_hash ? `${latestEndorsement.block_hash.substring(0, 14)}...` : 'Verified'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      {latestEndorsement.ratings?.map((r: any, i: number) => (
                        <div key={i} className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                          <span className="font-semibold text-[#0F172A] block text-xs">{r.member_name}</span>
                          <span className="text-[11px] text-[#059669] font-medium">{r.points} Pts ({r.percentage}%)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Group 2: Team NeuroWear */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[#0F172A]">Team NeuroWear</span>
                    <span className="status-badge-primary">
                      Stage 4: Defense Ready
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Lead: Sadia Karim · Final thesis draft submitted for plagiarism scan
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/faculty/chat')}
                    className="btn-accent text-xs py-1.5 px-3"
                  >
                    <MessageSquare size={13} /> Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/faculty/workspace?tab=discussion')}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    <FolderKanban size={13} /> Workspace
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Messages, Consultations & Quick Actions */}
        <div className="space-y-6">
          <div className="card p-5 space-y-3.5 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                <MessageSquare size={16} className="text-[#2563EB]" />
                Live Student Messages
              </h2>
              <span className="status-badge-available">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                Live
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              Real-time feed from active capstone research teams
            </p>

            <div className="space-y-2.5">
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#0F172A]">Abu Zafor (BioShield Lead)</span>
                  <span className="text-[11px] font-mono text-[#64748B]">Today</span>
                </div>
                <p className="text-xs text-[#475569] line-clamp-2">
                  "Understood, Md. Shohel Arman. We're on track. M2 (Prototype Demo) is ready for review."
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#0F172A]">Lamia Sultana (BioShield ML)</span>
                  <span className="text-[11px] font-mono text-[#64748B]">Yesterday</span>
                </div>
                <p className="text-xs text-[#475569] line-clamp-2">
                  "Confusion matrix uploaded. False positive rate &lt; 2% on anomaly detection."
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/faculty/chat')}
              className="w-full btn-primary text-xs py-2"
            >
              <MessageSquare size={14} /> Open Full Team Chat
            </button>
          </div>

          <div className="card p-5 space-y-3.5 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
              <Calendar size={16} className="text-[#2563EB]" />
              Upcoming Consultations
            </h2>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#0F172A]">Team BioShield AI</span>
                  <span className="status-badge-primary font-mono text-[11px]">
                    Room 611
                  </span>
                </div>
                <p className="text-xs text-[#475569]">Tuesday · 14:00 – 14:45</p>
                <p className="text-xs text-[#64748B]">Agenda: TinyML BLE GATT benchmarking review</p>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#0F172A]">Team NeuroWear</span>
                  <span className="status-badge-available font-mono text-[11px]">
                    Google Meet
                  </span>
                </div>
                <p className="text-xs text-[#475569]">Thursday · 19:30 – 20:15</p>
                <p className="text-xs text-[#64748B]">Agenda: Pre-defense oral rehearsal</p>
              </div>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="card p-5 space-y-3 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-sm font-semibold text-[#0F172A]">Quick Management</h2>

            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => navigate('/faculty/chat')}
                className="w-full p-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-left font-medium text-[#1D4ED8] flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare size={14} /> Live Capstone Team Chat
                </span>
                <ArrowRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => navigate('/faculty/portfolio')}
                className="btn-secondary w-full justify-between px-3 py-2.5 text-xs"
              >
                <span>Research Portfolio & ORCID Sync</span>
                <ArrowRight size={14} className="text-[#64748B]" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/faculty/capacity')}
                className="btn-secondary w-full justify-between px-3 py-2.5 text-xs"
              >
                <span>Advisory Capacity & Blackout Dates</span>
                <ArrowRight size={14} className="text-[#64748B]" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/faculty/calendar')}
                className="btn-secondary w-full justify-between px-3 py-2.5 text-xs"
              >
                <span>Weekly Office Hours Configuration</span>
                <ArrowRight size={14} className="text-[#64748B]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Supervisory Milestone & Contribution Endorsement Modal */}
      {endorseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Award className="text-[#2563EB]" size={20} />
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Supervisory Milestone & Contribution Endorsement
                  </h2>
                </div>
                <p className="text-xs text-[#64748B]">
                  Evaluate individual member contributions under BAETE Criterion 4 & 5 rubrics
                </p>
                <div className="flex items-center gap-2 text-xs text-[#2563EB] font-medium pt-0.5 flex-wrap">
                  <span>Evaluating: <strong>Team BioShield AI (Group #32)</strong></span>
                  <span>·</span>
                  <span>Supervisor: <strong>{faculty.name}</strong></span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEndorseModalOpen(false)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEndorseSubmit} className="space-y-5">
              <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-2">
                <label className="label mb-0">
                  Evaluation Milestone / Cycle
                </label>
                <select
                  value={selectedMilestone}
                  onChange={(e) => setSelectedMilestone(e.target.value)}
                  className="input text-xs w-full"
                >
                  <option value="Milestone 1: Problem Formulation & SRS">Milestone 1: Problem Formulation & SRS (Oct 15, 2026)</option>
                  <option value="Milestone 2: Prototype & Demo">Milestone 2: Prototype & Demo (Nov 15, 2026 - Active)</option>
                  <option value="Milestone 3: Full Implementation">Milestone 3: Full Implementation (Dec 01, 2026)</option>
                  <option value="Final Capstone Defense & Oral Examination">Final Capstone Defense & Oral Examination (Dec 20, 2026)</option>
                </select>
              </div>

              {/* Individual Member Grade Cards */}
              <div className="space-y-3">
                <span className="text-xs font-semibold text-[#0F172A] block">
                  Individual Team Member Grading & Qualitative Feedback
                </span>

                {memberRatings.map((member, idx) => (
                  <div
                    key={member.member_id}
                    className="p-4 rounded-xl border border-[#E2E8F0] bg-white space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2 flex-wrap">
                          {member.member_name}
                          <span className="status-badge-primary">
                            {member.role}
                          </span>
                        </h4>
                        <span className="text-xs text-[#64748B] block mt-0.5">
                          Telemetry: {member.telemetry}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div>
                          <span className="text-[11px] text-[#64748B] font-medium block mb-1">Points (0–100)</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={member.points}
                            onChange={(e) => handleRatingChange(idx, 'points', e.target.value)}
                            className="input text-xs py-1.5 px-2.5 w-20 text-center font-semibold"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] text-[#64748B] font-medium block mb-1">Share (%)</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={member.percentage}
                            onChange={(e) => handleRatingChange(idx, 'percentage', e.target.value)}
                            className="input text-xs py-1.5 px-2.5 w-20 text-center font-semibold text-[#2563EB]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#64748B] block mb-1">
                        Supervisor Qualitative Remarks & Defense Feedback
                      </label>
                      <input
                        type="text"
                        value={member.qualitative_feedback}
                        onChange={(e) => handleRatingChange(idx, 'qualitative_feedback', e.target.value)}
                        placeholder="Add constructive feedback on code depth and defense readiness..."
                        className="input text-xs w-full bg-[#F8FAFC]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* OBE Certification Checkbox */}
              <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signatureConfirmed}
                    onChange={(e) => setSignatureConfirmed(e.target.checked)}
                    className="mt-0.5 rounded accent-[#059669]"
                  />
                  <span className="text-[#064E3B] leading-relaxed">
                    <strong>Formal Academic Certification:</strong> I hereby certify as Faculty Advisor that I have examined individual technical code authorship, meeting attendance, and oral contributions per BAETE Criteria 4 & 5.
                  </span>
                </label>
                <div className="text-[11px] text-[#065F46] flex items-center gap-1.5 pl-6 font-mono">
                  <ShieldCheck size={14} />
                  Submission seals an immutable block on the SHA-256 Merkle Ledger.
                </div>
              </div>

              <div className="flex justify-end items-center gap-3 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setEndorseModalOpen(false)}
                  className="btn-secondary text-xs px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEndorsement}
                  className="btn-primary text-xs px-5 py-2.5"
                >
                  <ShieldCheck size={15} />
                  {submittingEndorsement ? 'Sealing on Merkle Ledger...' : 'Sign & Seal on Merkle Ledger'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDashboard;
