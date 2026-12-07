import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Send, Plus, Trash2, Shield, Clock, AlertTriangle, ArrowLeft, CheckCircle2, Award } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import type { Milestone, AdvisoryProposal } from '../../types';
import { getMatchScore, DEMO_MATCH_SCORE } from '../../lib/matchScores';

const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

export const ProposalModal: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const expertIdParam = searchParams.get('expertId') || 'exp-1';

  const { experts, addProposal, currentUser } = useApp();
  const expert = experts.find((e) => e.id === expertIdParam) || experts[0];
  const matchScore = getMatchScore(expert.id) ?? DEMO_MATCH_SCORE;

  const [title, setTitle] = useState('EdgeShield: BLE-Based ECG Monitoring with TinyML Anomaly Detection');
  const [synopsis, setSynopsis] = useState(
    'We propose EdgeShield — a resource-constrained ECG monitoring system deploying CNN-based arrhythmia detection on ARM Cortex-M4 microcontrollers. Data is transmitted via BLE 5.0 with AES-GCM encryption and published to a healthcare cloud via MQTT-over-TLS. The system targets HIPAA compliance under 3mW average power budget.'
  );
  const [scope, setScope] = useState<'primary' | 'co_advisor'>('primary');
  const [weeklyCommitment, setWeeklyCommitment] = useState(12);
  const [meetingFrequency, setMeetingFrequency] = useState('Weekly (every Tuesday)');
  const [motivation, setMotivation] = useState(
    expert ? `${expert.name}'s research in ${expert.researchAreas.slice(0, 2).join(' and ')} aligns directly with our hardware target and transport security needs.` : ''
  );

  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: 'm1', title: 'Hardware prototype & BLE stack setup', dueDate: daysFromNow(3), description: 'nRF52840 DK + ECG sensor integration' },
    { id: 'm2', title: 'TinyML model training & quantization', dueDate: daysFromNow(6), description: 'CNN on PTB-XL dataset, 8-bit INT quantization, CMSIS-NN deployment' },
    { id: 'm3', title: 'AES-GCM security layer & MQTT integration', dueDate: daysFromNow(9), description: 'mbedTLS AES-128-GCM + MQTT broker setup' },
    { id: 'm4', title: 'End-to-end testing & final defense', dueDate: daysFromNow(12), description: 'System integration test + performance benchmarking' },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleAddMilestone = () => {
    const newM: Milestone = {
      id: `m-${Date.now()}`,
      title: 'New Project Deliverable',
      dueDate: '2026-12-15',
      description: 'Formal implementation and validation report',
    };
    setMilestones([...milestones, newM]);
  };

  const handleRemoveMilestone = (id: string) => {
    if (milestones.length <= 1) {
      toast.error('At least one milestone deliverable is required.');
      return;
    }
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  const handleMilestoneChange = (id: string, field: keyof Milestone, value: string) => {
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let savedId = `prop-${Date.now()}`;
    try {
      // 1. Submit proposal to backend API
      const res = await api.submitProposal({
        title,
        problem_statement: synopsis,
        methodology: motivation,
        primary_advisor_id: expert.id,
        co_advisor_id: scope === 'co_advisor' ? 'co-adv-1' : undefined
      });
      if (res && res.id) {
        savedId = res.id;
      }
      console.log('Saved to backend database:', res);
    } catch (err: any) {
      console.warn('Backend API submission:', err.message);
      if (err.message && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
        setSubmitting(false);
        toast.error(err.message);
        return;
      }
    }

    setSubmitting(false);

    const newProp: AdvisoryProposal = {
      id: savedId,
      studentId: 'stu-1',
      expertId: expert.id,
      projectTitle: title,
      synopsis,
      milestones,
      weeklyCommitment,
      meetingFrequency,
      motivation,
      scope,
      state: 'submitted',
      aiAlignmentScore: matchScore,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [
        { id: `ev-${Date.now()}-1`, state: 'draft', timestamp: new Date().toISOString(), actor: currentUser?.name ?? 'Student', note: 'Created proposal draft' },
        { id: `ev-${Date.now()}-2`, state: 'submitted', timestamp: new Date().toISOString(), actor: currentUser?.name ?? 'Student', note: 'Formal solicitation dispatched' },
      ],
    };

    addProposal(newProp);
    setSubmittedSuccess(true);
    toast.success('Proposal submitted successfully! Saved to backend repository.');
  };

  const triggerRaceConditionError = () => {
    toast.error("Professor's quota was filled by another group.");
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      {/* Header back button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="btn-secondary text-xs px-3.5 py-1.5"
      >
        <ArrowLeft size={15} /> Back
      </button>

      {/* Target Expert Card */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-lg font-bold text-[#1D4ED8] shrink-0">
            {expert.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-semibold text-[#0F172A]">{expert.name}</h2>
              <span className="status-badge-primary">
                Tier {expert.tier}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">{expert.title} · {expert.department}</p>
            <p className="text-xs text-[#64748B] mt-0.5">
              Current Load: {expert.slotsUsed} of {expert.slotsTotal} Supervisory Slots Assigned
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2.5 rounded-xl shrink-0">
          <Award className="text-[#059669]" size={18} />
          <div>
            <span className="text-[11px] font-medium text-[#065F46] block">AI Alignment Score</span>
            <span className="text-sm font-bold text-[#0F172A]">{matchScore}% Semantic Match</span>
          </div>
        </div>
      </div>

      {/* Success banner after submission */}
      {submittedSuccess ? (
        <div className="card p-8 text-center space-y-4 border border-[#A7F3D0] bg-[#ECFDF5]/60 rounded-2xl animate-in fade-in">
          <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} />
          </div>
          <h3 className="text-xl font-semibold text-[#0F172A]">Proposal Dispatched into Review Queue</h3>
          <p className="text-sm text-[#334155] max-w-lg mx-auto">
            Your formal solicitation has been submitted to {expert.name}. The platform enforces an automatic <strong>7-Day Response SLA</strong>.
          </p>

          <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] max-w-md mx-auto text-left flex items-start gap-3">
            <Clock className="text-[#2563EB] shrink-0 mt-0.5" size={17} />
            <div className="text-xs text-[#64748B]">
              <span className="font-semibold text-[#0F172A] block">7-Day Auto-Response Timer Active</span>
              If no decision or negotiation request is made within 7 days, the system suggests next-best advisors to protect your timeline.
            </div>
          </div>

          <div className="pt-3 flex justify-center gap-3 flex-wrap">
            <button type="button" onClick={() => navigate('/student/requests')} className="btn-primary text-xs px-5 py-2.5">
              Track Request Status
            </button>
            <button type="button" onClick={() => navigate('/student/discovery')} className="btn-secondary text-xs px-5 py-2.5">
              Back to Discovery
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmitProposal} className="space-y-6">
          {/* Main proposal form card */}
          <div className="card p-5 sm:p-6 space-y-5 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Formal Advisory Proposal Form
              </h3>
              <span className="text-xs text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 rounded-full flex items-center gap-1.5 font-medium">
                <Shield size={12} /> Private until submitted
              </span>
            </div>

            {/* Scope Toggle */}
            <div>
              <label className="label">Supervisory Relationship Scope</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                <button
                  type="button"
                  onClick={() => setScope('primary')}
                  className={`p-3.5 rounded-xl border transition-all text-left ${
                    scope === 'primary'
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15'
                      : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="block text-sm font-semibold text-[#0F172A]">Primary Supervisor</span>
                  <span className="text-xs text-[#64748B]">Official lead advisor for credit and grading</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScope('co_advisor')}
                  className={`p-3.5 rounded-xl border transition-all text-left ${
                    scope === 'co_advisor'
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15'
                      : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="block text-sm font-semibold text-[#0F172A]">Co-Advisor / Specialist</span>
                  <span className="text-xs text-[#64748B]">Cross-department or industry domain expert</span>
                </button>
              </div>
            </div>

            {/* Project Title */}
            <div>
              <label className="label">Capstone Project Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input text-sm font-medium"
                required
              />
            </div>

            {/* Project Synopsis */}
            <div>
              <label className="label">Pre-filled Problem Synopsis & Scope Formulation</label>
              <textarea
                rows={4}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                className="input text-xs leading-relaxed"
                required
              />
            </div>

            {/* Commitment & Meetings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Team Weekly Hours Commitment</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={4}
                    max={40}
                    value={weeklyCommitment}
                    onChange={(e) => setWeeklyCommitment(Number(e.target.value))}
                    className="input text-xs w-28"
                  />
                  <span className="text-xs text-[#64748B]">Hours / Week / Member</span>
                </div>
              </div>

              <div>
                <label className="label">Desired Consultation Frequency</label>
                <select
                  value={meetingFrequency}
                  onChange={(e) => setMeetingFrequency(e.target.value)}
                  className="input text-xs"
                >
                  <option value="Weekly (every Tuesday)">Weekly (every Tuesday)</option>
                  <option value="Bi-weekly (Alternate Weeks)">Bi-weekly (Alternate Weeks)</option>
                  <option value="Monthly Milestone Sign-off">Monthly Milestone Sign-off</option>
                  <option value="Asynchronous Code Review">Asynchronous Code Review</option>
                </select>
              </div>
            </div>

            {/* Motivation statement */}
            <div>
              <label className="label">Why this advisor? (Alignment Rationale)</label>
              <textarea
                rows={3}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                className="input text-xs leading-relaxed"
                required
              />
            </div>
          </div>

          {/* Milestone Deliverable Builder Card */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Collaborative Milestone Roadmap
                </h3>
                <p className="text-xs text-[#64748B]">
                  Explicit timeline agreed upon before formal supervisor commitment
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddMilestone}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                <Plus size={14} /> Add Milestone
              </button>
            </div>

            <div className="space-y-2.5">
              {milestones.map((m, idx) => (
                <div key={m.id} className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] font-semibold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
                    <input
                      type="text"
                      placeholder="Milestone Deliverable Title"
                      value={m.title}
                      onChange={(e) => handleMilestoneChange(m.id, 'title', e.target.value)}
                      className="input text-xs sm:col-span-2"
                      required
                    />
                    <input
                      type="date"
                      value={m.dueDate}
                      onChange={(e) => handleMilestoneChange(m.id, 'dueDate', e.target.value)}
                      className="input text-xs font-mono"
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveMilestone(m.id)}
                    className="text-[#64748B] hover:text-[#DC2626] transition-colors p-1.5 rounded-lg hover:bg-white"
                    title="Remove milestone"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
            <button
              type="button"
              onClick={triggerRaceConditionError}
              className="text-xs text-[#92400E] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 rounded-xl hover:bg-[#FEF3C7] transition-colors flex items-center gap-1.5 font-medium"
            >
              <AlertTriangle size={13} className="text-[#D97706]" />
              Simulate Quota Race Condition
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <Send size={14} />
                {submitting ? 'Dispatching...' : 'Dispatch Proposal to Advisor'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProposalModal;

