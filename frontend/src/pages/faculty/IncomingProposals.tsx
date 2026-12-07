import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GitPullRequest, CheckCircle2, MessageSquare, XCircle, Clock, 
  Layers, Shield, ArrowLeft, AlertTriangle, Users, Inbox 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import type { AdvisoryProposal } from '../../types';

export const IncomingProposals: React.FC = () => {
  const navigate = useNavigate();
  const { proposals, updateProposal, updateExpertQuota, experts } = useApp();
  const faculty = experts[0]; // Md. Shohel Arman

  const [selectedProposalId, setSelectedProposalId] = useState<string>(
    proposals.length > 0 ? proposals[0].id : ''
  );

  const proposal = proposals.find((p) => p.id === selectedProposalId) || proposals[0];

  // Auto-move status to 'under_review' on open if it was 'submitted'
  useEffect(() => {
    if (proposal && proposal.state === 'submitted') {
      api.updateProposalStatus(proposal.id, 'under_review').catch((err) => {
        console.debug('Backend under_review sync:', err.message);
      });

      const updated: AdvisoryProposal = {
        ...proposal,
        state: 'under_review',
        updatedAt: new Date().toISOString(),
        timeline: [
          ...proposal.timeline,
          {
            id: `ev-${Date.now()}`,
            state: 'under_review',
            timestamp: new Date().toISOString(),
            actor: `${faculty.name} (Faculty)`,
            note: 'Proposal opened for detailed faculty technical evaluation',
          },
        ],
      };
      updateProposal(updated);
    }
  }, [proposal?.id]);

  const [confirmAcceptOpen, setConfirmAcceptOpen] = useState(false);
  const [showNegotiationForm, setShowNegotiationForm] = useState(false);
  const [negotiationNote, setNegotiationNote] = useState(
    'Scope needs to benchmark TinyML on ARM Cortex-M4 hardware with CMSIS-NN vs TensorFlow Lite comparison. Please add a hardware benchmarking milestone.'
  );

  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [declineReason, setDeclineReason] = useState('Out of domain scope for current lab semester');

  const handleAcceptProposal = async () => {
    if (!proposal) return;

    try {
      await api.updateProposalStatus(proposal.id, 'accepted');
    } catch (e: any) {
      if (e.status === 400) {
        toast.error(e.message);
        return;
      }
      console.warn('Backend proposal status update error:', e.message);
    }

    const updated: AdvisoryProposal = {
      ...proposal,
      state: 'accepted',
      updatedAt: new Date().toISOString(),
      timeline: [
        ...proposal.timeline,
        {
          id: `ev-${Date.now()}`,
          state: 'accepted',
          timestamp: new Date().toISOString(),
          actor: `${faculty.name} (Faculty)`,
          note: 'Proposal officially accepted for primary supervision. Active workspace provisioned and supervisory quota decremented.',
        },
      ],
    };

    updateProposal(updated);
    updateExpertQuota(proposal.expertId || faculty.id, 1);
    setConfirmAcceptOpen(false);
    toast.success(`Proposal accepted. Supervisory quota decremented: ${faculty.slotsUsed + 1}/${faculty.slotsTotal} slots assigned.`);
    
    setTimeout(() => {
      navigate('/faculty/workspace');
    }, 1500);
  };

  const handleSendNegotiation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal) return;

    try {
      await api.updateProposalStatus(proposal.id, 'negotiation');
    } catch (e: any) {
      console.warn('Backend negotiation status update error:', e.message);
    }

    const updated: AdvisoryProposal = {
      ...proposal,
      state: 'negotiation',
      negotiationNote,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...proposal.timeline,
        {
          id: `ev-${Date.now()}`,
          state: 'negotiation',
          timestamp: new Date().toISOString(),
          actor: `${faculty.name} (Faculty)`,
          note: negotiationNote,
        },
      ],
    };

    updateProposal(updated);
    setShowNegotiationForm(false);
    toast.success('Negotiation conditions dispatched to student team lead.');
  };

  const handleDeclineProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal) return;

    try {
      await api.updateProposalStatus(proposal.id, 'declined');
    } catch (e: any) {
      console.warn('Backend decline status update error:', e.message);
    }

    const updated: AdvisoryProposal = {
      ...proposal,
      state: 'declined',
      updatedAt: new Date().toISOString(),
      timeline: [
        ...proposal.timeline,
        {
          id: `ev-${Date.now()}`,
          state: 'declined',
          timestamp: new Date().toISOString(),
          actor: `${faculty.name} (Faculty)`,
          note: `Declined: ${declineReason}`,
        },
      ],
    };

    updateProposal(updated);
    setShowDeclineForm(false);
    toast.success('Proposal declined. Student prompted to review alternative advisors.');
  };

  if (!proposal) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <h2 className="text-lg font-bold">No Proposals Currently in Queue</h2>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Back button and Queue Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/faculty')}
          className="btn-secondary text-xs px-3.5 py-1.5 w-fit"
        >
          <ArrowLeft size={15} /> Back to Faculty Dashboard
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#64748B]">Review Queue:</span>
          <span className="status-badge-primary">
            {proposals.length} Solicitations
          </span>
        </div>
      </div>

      {/* Multiple proposals selector tab bar */}
      {proposals.length > 1 && (
        <div className="flex overflow-x-auto gap-2 pb-1">
          {proposals.map((p) => {
            const isSelected = p.id === proposal.id;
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

      {/* Main Review Card */}
      <div className="card p-5 sm:p-6 space-y-6 bg-white border border-[#E2E8F0] rounded-2xl">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="status-badge-primary font-mono">
                #{proposal.id.toUpperCase()}
              </span>
              <StatusBadge status={proposal.state} />
              <span className="text-xs text-[#64748B]">Fall 2026 Batch 41</span>
            </div>
            <h1 className="page-title">
              {proposal.projectTitle}
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Student Lead: <strong className="text-[#0F172A]">Abu Zafor</strong> (ID: 232-35-331) & <strong className="text-[#0F172A]">Anamul Haque</strong> · Software Engineering
            </p>
          </div>

          <div className="bg-[#F8FAFC] px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-left sm:text-right shrink-0">
            <span className="text-[11px] text-[#64748B] font-medium block">AI Fit Alignment</span>
            <span className="text-lg font-bold text-[#0F172A]">
              {proposal.aiAlignmentScore}% Match
            </span>
          </div>
        </div>

        {/* XAI Hybrid Decomposition Preview */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A] flex-wrap gap-2">
            <span className="flex items-center gap-1.5">
              <Layers size={14} className="text-[#2563EB]" />
              Explainable AI Alignment Breakdown
            </span>
            <span className="text-[11px] font-mono text-[#64748B] font-normal">FastEmbed Qdrant Engine</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-white border border-[#BFDBFE]">
              <span className="text-[11px] text-[#64748B] block">45% Vector Sim</span>
              <span className="font-semibold text-[#0F172A]">0.941 Cosine</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#A7F3D0]">
              <span className="text-[11px] text-[#64748B] block">30% Skill Overlap</span>
              <span className="font-semibold text-[#0F172A]">6 / 8 Matched</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#C7D2FE]">
              <span className="text-[11px] text-[#64748B] block">15% Credential Tier</span>
              <span className="font-semibold text-[#0F172A]">Tier {faculty.tier} Verified</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#FDE68A]">
              <span className="text-[11px] text-[#64748B] block">10% Bandwidth</span>
              <span className="font-semibold text-[#0F172A]">2 / 5 Slots Used</span>
            </div>
          </div>
        </div>

        {/* Project Synopsis */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-[#0F172A]">
            Project Statement Synopsis
          </h3>
          <p className="text-xs text-[#334155] leading-relaxed bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
            {proposal.synopsis}
          </p>
        </div>

        {/* Proposed Milestones */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#0F172A]">
            Student Proposed Milestones
          </h3>
          <div className="space-y-2">
            {proposal.milestones.map((m, idx) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-[#0F172A] block">{m.title}</span>
                    <span className="text-[11px] text-[#64748B]">{m.description}</span>
                  </div>
                </div>
                <span className="font-mono text-[#64748B] font-medium shrink-0">Due: {m.dueDate}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Negotiation Form Box (Conditional) */}
        {showNegotiationForm && (
          <form onSubmit={handleSendNegotiation} className="p-4 sm:p-5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="text-[#D97706]" size={16} />
              <span className="text-xs font-semibold text-[#92400E]">
                Specify Scope Negotiation Condition
              </span>
            </div>
            <textarea
              rows={3}
              value={negotiationNote}
              onChange={(e) => setNegotiationNote(e.target.value)}
              className="input text-xs leading-relaxed"
              required
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowNegotiationForm(false)}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs px-4 py-2">
                Dispatch Condition to Team
              </button>
            </div>
          </form>
        )}

        {/* Decline Form Box (Conditional) */}
        {showDeclineForm && (
          <form onSubmit={handleDeclineProposal} className="p-4 sm:p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-3">
            <div className="flex items-center gap-2">
              <XCircle className="text-[#DC2626]" size={16} />
              <span className="text-xs font-semibold text-[#991B1B]">
                Provide Institutional Decline Rationale
              </span>
            </div>
            <select
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="input text-xs"
            >
              <option value="Out of domain scope for current lab semester">Out of domain scope for current lab semester</option>
              <option value="Supervisory quota reached for hardware track">Supervisory quota reached for hardware track</option>
              <option value="Conflict of interest or insufficient hardware resources">Conflict of interest or insufficient hardware resources</option>
              <option value="Prerequisites not met by student group">Prerequisites not met by student group</option>
            </select>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDeclineForm(false)}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="btn-danger text-xs px-4 py-2">
                Confirm Decline Decision
              </button>
            </div>
          </form>
        )}

        {/* Action Decision Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
          <div className="text-xs text-[#64748B] flex items-center gap-1.5">
            <Clock size={14} className="text-[#2563EB]" />
            <span>Accepting assigns 1 of your remaining {Math.max(0, faculty.slotsTotal - faculty.slotsUsed)} slots.</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <button
              type="button"
              onClick={() => {
                setShowDeclineForm(true);
                setShowNegotiationForm(false);
              }}
              className="btn-secondary text-xs text-[#DC2626] hover:bg-[#FEF2F2] border-[#FECACA] flex-1 sm:flex-none justify-center px-3.5 py-2"
            >
              <XCircle size={14} /> Decline
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNegotiationForm(true);
                setShowDeclineForm(false);
              }}
              className="btn-secondary text-xs flex-1 sm:flex-none justify-center px-3.5 py-2"
            >
              <MessageSquare size={14} /> Request Negotiation
            </button>

            <button
              type="button"
              onClick={() => setConfirmAcceptOpen(true)}
              className="btn-primary text-xs px-4 py-2 flex-1 sm:flex-none justify-center"
            >
              <CheckCircle2 size={14} /> Accept Proposal
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmAcceptOpen}
        onClose={() => setConfirmAcceptOpen(false)}
        onConfirm={handleAcceptProposal}
        title="Accept Capstone Supervision"
        message={`Are you sure you want to formally accept "${proposal.projectTitle}" as primary advisor? This will decrement your available quota by 1 and provision the collaboration workspace.`}
        confirmLabel="Accept & Provision Workspace"
      />
    </div>
  );
};

export default IncomingProposals;

