import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GitPullRequest, CheckCircle2, Clock, AlertCircle, RefreshCw, Send, 
  ArrowRight, MessageSquare, ChevronRight, UserCheck, ShieldAlert, Inbox 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import StatusBadge from '../../components/shared/StatusBadge';
import type { FSMState, AdvisoryProposal } from '../../types';

const FSM_STEPS: { state: FSMState; label: string }[] = [
  { state: 'draft', label: 'Draft' },
  { state: 'submitted', label: 'Submitted' },
  { state: 'under_review', label: 'Under Review' },
  { state: 'negotiation', label: 'Negotiation' },
  { state: 'accepted', label: 'Accepted' },
];

export const MyRequests: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, updateProposal, experts } = useApp();

  const [activeTab, setActiveTab] = useState<'active' | 'expired'>('active');
  const [selectedProposalId, setSelectedProposalId] = useState<string>(
    proposals.length > 0 ? proposals[0].id : ''
  );
  const [revisionText, setRevisionText] = useState(
    'Added Milestone 2.5: Benchmark CMSIS-NN 8-bit quantized kernel against TensorFlow Lite for Microcontrollers on nRF52840 (ARM Cortex-M4 @ 64MHz). Will record execution cycle count and RAM consumption.'
  );
  const [submittingRevision, setSubmittingRevision] = useState(false);

  const activeProposals = proposals.filter((p) => p.state !== 'declined');
  const expiredProposals = proposals.filter((p) => p.state === 'declined');

  const currentList = activeTab === 'active' ? activeProposals : expiredProposals;
  const negotiationProp = currentList.find((p) => p.id === selectedProposalId) || currentList[0] || proposals[0];

  const targetAdvisor = experts.find((e) => e.id === negotiationProp?.expertId) || experts[0];

  const handleResubmitRevision = async () => {
    if (!negotiationProp) return;
    setSubmittingRevision(true);

    try {
      await api.updateProposalStatus(negotiationProp.id, 'submitted');
    } catch (err: any) {
      console.warn('Backend proposal revision status update:', err.message);
    }

    setSubmittingRevision(false);
    const updated: AdvisoryProposal = {
      ...negotiationProp,
      state: 'submitted',
      updatedAt: new Date().toISOString(),
      timeline: [
        ...negotiationProp.timeline,
        {
          id: `ev-${Date.now()}`,
          state: 'submitted',
          timestamp: new Date().toISOString(),
          actor: 'Abu Zafor (Student)',
          note: `Revised roadmap submitted: ${revisionText.slice(0, 80)}...`,
        },
      ],
    };
    updateProposal(updated);
    toast.success('Revised roadmap submitted successfully. Advisor has been notified.');
  };

  const getStepStatus = (stepState: FSMState, currentState: FSMState) => {
    const order: FSMState[] = ['draft', 'submitted', 'under_review', 'negotiation', 'accepted'];
    const currentIndex = order.indexOf(currentState);
    const stepIndex = order.indexOf(stepState);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  const fsmOrder: FSMState[] = ['draft', 'submitted', 'under_review', 'negotiation', 'accepted'];
  const currentFsmIdx = negotiationProp ? Math.max(0, fsmOrder.indexOf(negotiationProp.state)) : 0;
  const fsmProgressPct = `${Math.round((currentFsmIdx / (FSM_STEPS.length - 1)) * 100)}%`;

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Title & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A] flex items-center gap-2">
            <GitPullRequest className="text-[#2563EB]" size={20} />
            Supervisory Solicitation Lifecycle
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track proposal stages, revisions, and advisor responses
          </p>
        </div>

        <div className="flex bg-white border border-[#E2E8F0] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'active'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Active Pipeline ({activeProposals.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('expired')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'expired'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Historical & Expired ({expiredProposals.length})
          </button>
        </div>
      </div>

      {/* Proposal selector if more than 1 in current list */}
      {currentList.length > 1 && (
        <div className="flex overflow-x-auto gap-2 pb-1">
          {currentList.map((p) => {
            const isSelected = p.id === negotiationProp?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProposalId(p.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors shrink-0 border ${
                  isSelected
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <Inbox size={14} className={isSelected ? 'text-[#2563EB]' : 'text-[#64748B]'} />
                <span className="max-w-[200px] truncate">{p.projectTitle}</span>
                <span className="text-[11px] opacity-75">({p.state})</span>
              </button>
            );
          })}
        </div>
      )}

      {negotiationProp && (
        <div className="space-y-6">
          {/* Main active request card */}
          <div className="card p-5 sm:p-6 space-y-6 bg-white border border-[#E2E8F0] rounded-2xl">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-xs font-mono font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full border border-[#BFDBFE]">
                    #{negotiationProp.id.toUpperCase()}
                  </span>
                  <StatusBadge status={negotiationProp.state} />
                  <span className="text-xs text-[#64748B]">{new Date(negotiationProp.createdAt).toLocaleDateString()}</span>
                </div>
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  {negotiationProp.projectTitle}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Target Advisor: <strong className="text-[#0F172A]">{targetAdvisor.name}</strong> · {targetAdvisor.department}
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0 bg-[#F8FAFC] px-4 py-2.5 rounded-xl border border-[#E2E8F0]">
                <span className="text-[11px] font-medium text-[#64748B] block">AI Alignment Fit</span>
                <span className="text-base font-bold text-[#0F172A]">
                  {negotiationProp.aiAlignmentScore}% Match
                </span>
              </div>
            </div>

            {/* Horizontal FSM Stepper */}
            <div className="pt-1">
              <span className="text-xs font-semibold text-[#0F172A] block mb-4">
                Lifecycle Progression
              </span>

              <div className="relative flex items-center justify-between">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[#E2E8F0] -z-0" />
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#2563EB] transition-all duration-500 -z-0"
                  style={{ width: fsmProgressPct }}
                />

                {FSM_STEPS.map((step) => {
                  const status = getStepStatus(step.state, negotiationProp.state);
                  return (
                    <div key={step.state} className="flex flex-col items-center z-10 bg-white px-2">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs transition-colors ${
                          status === 'completed'
                            ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                            : status === 'current'
                            ? 'bg-[#2563EB] text-white ring-4 ring-[#2563EB]/20'
                            : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        {status === 'completed' ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          <span>{FSM_STEPS.indexOf(step) + 1}</span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] mt-2 ${
                          status === 'current'
                            ? 'text-[#0F172A] font-semibold'
                            : status === 'completed'
                            ? 'text-[#065F46] font-medium'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Negotiation Feedback Thread */}
            {negotiationProp.state === 'negotiation' && (
              <div className="p-5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="text-[#D97706]" size={16} />
                  <span className="text-xs font-semibold text-[#92400E]">
                    Advisor Scope Negotiation Condition
                  </span>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-[#FDE68A] text-xs text-[#334155] leading-relaxed">
                  "{negotiationProp.negotiationNote}"
                </div>

                <div className="space-y-2 pt-1">
                  <label className="label text-[#0F172A]">
                    Draft Revised Scope & Roadmap
                  </label>
                  <textarea
                    rows={3}
                    value={revisionText}
                    onChange={(e) => setRevisionText(e.target.value)}
                    className="input text-xs leading-relaxed"
                  />
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleResubmitRevision}
                      disabled={submittingRevision}
                      className="btn-primary text-xs px-5 py-2"
                    >
                      <RefreshCw size={14} className={submittingRevision ? 'animate-spin' : ''} />
                      {submittingRevision ? 'Resubmitting...' : 'Re-submit Revised Roadmap'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Audit Timeline History */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold text-[#0F172A] block">
                Lifecycle Timeline
              </span>
              <div className="space-y-2">
                {negotiationProp.timeline.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 text-xs p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-semibold text-[#0F172A] capitalize">
                          {event.state.replace('_', ' ')}: {event.actor}
                        </span>
                        <span className="text-[11px] text-[#64748B] font-mono">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {event.note && (
                        <p className="text-[#475569] mt-1">{event.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expired State / Fallback Suggestions Tab */}
      {activeTab === 'expired' && (
        <div className="space-y-6">
          <div className="card p-5 sm:p-6 space-y-5 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="status-badge-neutral font-mono">
                  #PROP-EXPIRED-8802
                </span>
                <span className="ml-2">
                  <StatusBadge status="expired" />
                </span>
                <h2 className="text-base font-semibold text-[#0F172A] mt-2">
                  Wearable IoT Bio-Patch with Cloud Analytics
                </h2>
                <p className="text-xs text-[#64748B]">Solicitation to: Prof. Md. Rafiqul Islam (Expired Nov 05, 2026)</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3">
              <ShieldAlert className="text-[#DC2626] shrink-0 mt-0.5" size={17} />
              <div className="text-xs text-[#991B1B]">
                <span className="font-semibold block mb-0.5">7-Day Response SLA Expired</span>
                The professor reached the supervisory quota limit (5/5) without completing this solicitation. Re-submission is disabled.
              </div>
            </div>

            {/* Next-best Advisor Recommendations */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <UserCheck size={15} className="text-[#2563EB]" />
                Recommended Next-Best Faculty Advisors
              </h3>
              <p className="text-xs text-[#64748B]">
                Ranked by semantic similarity to unblock your proposal:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#0F172A] block">Md. Shohel Arman</span>
                    <span className="text-[11px] text-[#64748B]">Software Engineering · 3/5 Slots</span>
                    <span className="text-[11px] font-medium text-[#1D4ED8] block mt-0.5">78% Semantic Fit</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/student/proposal-modal?expertId=exp-5')}
                    className="btn-secondary text-xs py-1.5 px-3 shrink-0"
                  >
                    Transfer <ArrowRight size={12} />
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#0F172A] block">Dr. Tanvir Ahmed</span>
                    <span className="text-[11px] text-[#64748B]">Pharmacy / Bio · 1/4 Slots</span>
                    <span className="text-[11px] font-medium text-[#1D4ED8] block mt-0.5">71% Semantic Fit</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/student/proposal-modal?expertId=exp-2')}
                    className="btn-secondary text-xs py-1.5 px-3 shrink-0"
                  >
                    Transfer <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRequests;

