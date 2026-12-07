import type { Student } from '@/types';
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Search, TrendingUp, Bell, Plus, Calendar,
  ChevronRight, Layers, Shield, GraduationCap, CheckCircle2,
  AlertTriangle, Clock, Zap, Target, ExternalLink, MessageSquare,
  Sparkles, Check, ArrowRight, UserCheck, ShieldCheck, MapPin, Video
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '@/context/AppContext';
import { mockProposals } from '@/data/mockData';
import type { ProjectStage } from '@/types';
import MetricCard from '@/components/shared/MetricCard';
import StatusBadge from '@/components/shared/StatusBadge';
import StudentWelcomeHeader from '@/components/student/StudentWelcomeHeader';
import { cn } from '@/lib/utils';
import { DEMO_MATCH_SCORE } from '@/lib/matchScores';

// Next date falling on the given weekday (0 = Sunday), formatted like "Tuesday, Dec 08"
function nextWeekday(weekday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + ((weekday - date.getDay() + 7) % 7 || 7));
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: '2-digit' });
}

interface StageConfig {
  key: ProjectStage;
  label: string;
  stepNumber: number;
  route: string;
  icon: React.ReactNode;
  description: string;
}

const STAGES: StageConfig[] = [
  {
    key: 'problem_formulation',
    label: 'Problem Formulation',
    stepNumber: 1,
    route: '/student/proposals/new',
    icon: <FileText size={16} />,
    description: 'NLP entity extraction & domain classification',
  },
  {
    key: 'advisor_matching',
    label: 'Advisor Matching',
    stepNumber: 2,
    route: '/student/discovery',
    icon: <Search size={16} />,
    description: 'Semantic vector search & hybrid scoring',
  },
  {
    key: 'active_supervision',
    label: 'Active Supervision',
    stepNumber: 3,
    route: '/student/workspace',
    icon: <Layers size={16} />,
    description: 'Milestone tracking & weekly consultations',
  },
  {
    key: 'defense_ready',
    label: 'Defense Ready',
    stepNumber: 4,
    route: '/student/requests',
    icon: <Shield size={16} />,
    description: 'Thesis review & plagiarism verification',
  },
  {
    key: 'completed',
    label: 'Completed',
    stepNumber: 5,
    route: '/student/evaluation',
    icon: <GraduationCap size={16} />,
    description: 'BAETE accreditation audit & signoff',
  },
];

const CURRENT_STAGE: ProjectStage = 'active_supervision';
const DEFENSE_DATE = new Date('2026-12-20T00:00:00Z');

function daysUntil(target: Date): number {
  const diff = target.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, currentUser } = useApp();

  const student = currentUser as Student;
  const proposals = mockProposals;
  const daysLeft = daysUntil(DEFENSE_DATE);
  const currentStageIndex = STAGES.findIndex((s) => s.key === CURRENT_STAGE);
  const negotiationProposal = proposals.find((p) => p.state === 'negotiation');

  // Interactive milestone state
  const [milestones, setMilestones] = useState([
    {
      id: 'm1',
      title: 'Literature Review & Architecture Specification',
      dueDate: 'Oct 15, 2026',
      completed: true,
      deliverable: 'SRS Document v1.0',
    },
    {
      id: 'm2',
      title: 'BLE 5.0 GATT Firmware & ECG Analog Frontend',
      dueDate: 'Dec 10, 2026',
      completed: false,
      deliverable: 'Cortex-M4 Embedded C Codebase',
    },
    {
      id: 'm3',
      title: 'Quantized TinyML 1D-CNN Inference Kernel',
      dueDate: 'Dec 14, 2026',
      completed: false,
      deliverable: 'CMSIS-NN 8-bit Benchmark Report',
    },
    {
      id: 'm4',
      title: 'Final Capstone Thesis & Defense Presentation',
      dueDate: 'Dec 18, 2026',
      completed: false,
      deliverable: 'BAETE Criterion 4 & 5 Dossier',
    },
  ]);

  const completedCount = milestones.filter((m) => m.completed).length;
  const progressPercent = Math.round((completedCount / milestones.length) * 100);
  const activeMilestoneId = milestones.find((m) => !m.completed)?.id;

  const toggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = !m.completed;
          toast.success(
            updated
              ? `Milestone marked complete: ${m.title}`
              : `Milestone reverted to pending: ${m.title}`
          );
          return { ...m, completed: updated };
        }
        return m;
      })
    );
  };

  const consultations = [
    {
      id: 'c1',
      title: 'Weekly Supervisory Sync — Md. Shohel Arman',
      day: nextWeekday(2),
      time: '14:00 – 14:30',
      type: 'physical',
      location: 'Faculty Office Room 611, SE Building',
      advisor: 'Md. Shohel Arman',
    },
    {
      id: 'c2',
      title: 'Industry Cloud Review — Engr. Sakib Al Hasan',
      day: nextWeekday(4),
      time: '19:30 – 20:00',
      type: 'virtual',
      location: 'Google Meet (meet.google.com/uex-ble-sync)',
      advisor: 'Engr. Sakib Al Hasan',
    },
  ];

  const latestNotifications = useMemo(
    () => notifications.slice(0, 3),
    [notifications]
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full pb-12">
      {/* 1. Minimal Profile Header & Capstone Defense Countdown */}
      <StudentWelcomeHeader
        student={student}
        daysLeft={daysLeft}
        defenseDate={DEFENSE_DATE}
        defaultVariation="minimal"
        showSwitcher={false}
      />

      {/* 2. 5-Stage Capstone Lifecycle Horizontal Stepper */}
      <section className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xs font-medium text-[#64748B]">
              Capstone Lifecycle Roadmap
            </h2>
            <p className="text-sm text-[#0F172A] font-semibold mt-0.5">
              Current Stage: Active Supervision & Prototype Implementation
            </p>
          </div>
          <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
            Phase 3 of 5
          </span>
        </div>

        <div className="flex items-center gap-0 overflow-x-auto pb-2 pt-1">
          {STAGES.map((stage, idx) => {
            const isCurrent = idx === currentStageIndex;
            const isDone = idx < currentStageIndex;
            const isLast = idx === STAGES.length - 1;

            return (
              <React.Fragment key={stage.key}>
                <button
                  type="button"
                  onClick={() => navigate(stage.route)}
                  className="flex flex-col items-center flex-1 min-w-0 sm:flex-none sm:min-w-[125px] group cursor-pointer transition-all"
                >
                  <div
                    className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200',
                      isCurrent
                        ? 'bg-[#2563EB] text-white shadow-sm ring-4 ring-[#2563EB]/15'
                        : isDone
                        ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] group-hover:bg-[#D1FAE5]'
                        : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] group-hover:bg-[#EFF6FF] group-hover:text-[#0F172A]'
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2 size={17} className="text-[#059669]" />
                    ) : (
                      stage.icon
                    )}
                  </div>
                  <span
                    className={cn(
                      'mt-2 text-[10px] sm:text-xs text-center leading-tight max-w-[120px] transition-colors',
                      isCurrent
                        ? 'font-semibold text-[#0F172A]'
                        : isDone
                        ? 'font-medium text-[#065F46]'
                        : 'text-[#64748B] group-hover:text-[#0F172A]'
                    )}
                  >
                    {stage.label}
                  </span>
                  <span className="text-[11px] text-[#94A3B8] font-mono mt-0.5">
                    Step {stage.stepNumber}
                  </span>
                </button>
                {!isLast && (
                  <div
                    className={cn(
                      'hidden sm:block flex-1 h-0.5 mx-2 min-w-[24px] rounded-full transition-colors',
                      idx < currentStageIndex ? 'bg-[#10B981]' : 'bg-[#E2E8F0]'
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* 3. KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Lifecycle Status"
          value="Stage 3 of 5"
          badge="In Progress"
          subtext="On schedule"
          variant="blue"
          icon={<Layers size={16} />}
        />
        <MetricCard
          label="Primary Advisor Fit"
          value={`${DEMO_MATCH_SCORE}% Match`}
          badge="Embedded AI"
          subtext="Md. Shohel Arman"
          variant="mint"
          icon={<Zap size={16} />}
        />
        <MetricCard
          label="Team Skill Coverage"
          value="100% Core"
          badge="Balanced"
          subtext="Prerequisites met"
          variant="lavender"
          icon={<ShieldCheck size={16} />}
        />
        <MetricCard
          label="Defense SLA Clock"
          value={`${daysLeft} Days`}
          badge="Dec 20, 2026"
          subtext="Final submission"
          variant="default"
          icon={<Clock size={16} />}
        />
      </div>

      {/* 4. Main Two-Column Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Active Project & Negotiation Banner */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5 sm:p-6 bg-white rounded-2xl border border-[#E2E8F0] space-y-5">
            {/* Project Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-medium text-[#2563EB] flex items-center gap-1.5">
                  <Sparkles size={14} />
                  Active Capstone Project
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  Active Supervision
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] leading-snug">
                EdgeShield: BLE-Based ECG Monitoring with TinyML Anomaly Detection
              </h3>

              {/* Advisors and Weekly Sync Metadata Strip */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                  <GraduationCap size={14} className="text-[#2563EB] shrink-0" />
                  <span>Lead: Md. Shohel Arman (SWE)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                  <UserCheck size={14} className="text-[#4F46E5] shrink-0" />
                  <span>Mentor: Engr. Sakib Al Hasan (TechBridge)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#475569] bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                  <Clock size={14} className="text-[#64748B] shrink-0" />
                  <span>Weekly Sync: Tue 14:00</span>
                </span>
              </div>
            </div>

            {/* Flat Embedded Milestone Progress Bar */}
            <div className="pt-1 pb-2 space-y-2 border-t border-[#F1F5F9]">
              <div className="flex justify-between items-center text-xs pt-3">
                <span className="font-medium text-[#334155]">
                  Roadmap Milestone Progress
                  <span className="text-[#64748B] font-normal ml-1.5">
                    ({completedCount} of {milestones.length} cleared)
                  </span>
                </span>
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#2563EB] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Interactive Milestone Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                <span className="font-semibold text-[#0F172A]">Agreed Capstone Milestones</span>
                <span className="text-[#64748B]">Click any milestone to toggle status</span>
              </div>

              <div className="space-y-2.5">
                {milestones.map((m, idx) => {
                  const isActive = m.id === activeMilestoneId;
                  return (
                    <div
                      key={m.id}
                      onClick={() => toggleMilestone(m.id)}
                      className={cn(
                        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all cursor-pointer',
                        m.completed
                          ? 'bg-[#ECFDF5]/50 border-[#A7F3D0]'
                          : isActive
                          ? 'bg-[#EFF6FF]/35 border-[#BFDBFE] hover:border-[#93C5FD]'
                          : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                      )}
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div
                          className={cn(
                            'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold transition-colors mt-0.5 sm:mt-0',
                            m.completed
                              ? 'bg-[#059669] text-white'
                              : isActive
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          )}
                        >
                          {m.completed ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              'text-xs font-semibold leading-snug',
                              m.completed ? 'text-[#065F46] line-through opacity-85' : 'text-[#0F172A]'
                            )}
                          >
                            {m.title}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                            Deliverable: <span className="font-mono text-[#475569]">{m.deliverable}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-10 sm:pl-0">
                        <span className="text-[11px] font-mono text-[#64748B] whitespace-nowrap">
                          Due {m.dueDate}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center justify-center min-w-[78px] text-[11px] font-medium px-2 py-0.5 rounded-md border whitespace-nowrap',
                            m.completed
                              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                              : isActive
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                              : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
                          )}
                        >
                          {m.completed ? 'Completed' : isActive ? 'In Progress' : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-4 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#64748B]">
                Artifacts synced with Department Archive
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/student/requests')}
                  className="btn-secondary text-xs py-2 px-3.5"
                >
                  View Proposals
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/student/workspace')}
                  className="btn-primary text-xs py-2 px-4"
                >
                  Open Workspace <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* FSM Negotiation Solicitation Alert Card */}
          {negotiationProposal && (
            <div className="card-ai-lavender p-5 sm:p-6 rounded-2xl border border-[#C7D2FE] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#3730A3] flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-[#4F46E5]" />
                    Proposal Revision Requested
                  </span>
                  <span className="text-xs font-mono text-[#64748B]">
                    #{negotiationProposal.id}
                  </span>
                </div>
                <span className="status-badge-warning">In Negotiation</span>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E0E7FF] space-y-2">
                <h4 className="text-xs font-semibold text-[#0F172A]">
                  {negotiationProposal.projectTitle}
                </h4>
                {negotiationProposal.negotiationNote && (
                  <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed text-justify">
                    "{negotiationProposal.negotiationNote}"
                  </div>
                )}
                <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                  <span>Target Advisor: Md. Shohel Arman</span>
                  <span className="font-mono">
                    Updated {formatDate(negotiationProposal.updatedAt)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/student/requests')}
                  className="btn-primary text-xs py-2 px-4"
                >
                  Respond & Re-submit Roadmap <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (1 span): Quick Actions, Consultations, & Alerts */}
        <div className="space-y-6">
          {/* Quick Actions Panel */}
          <div className="card p-5 bg-white border border-[#E2E8F0] rounded-2xl space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Quick Actions
            </h2>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/student/proposals/new')}
                className="btn-primary justify-start gap-2.5 py-2.5 px-3.5 text-xs"
              >
                <Plus size={15} /> New Capstone Proposal
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/discovery')}
                className="btn-secondary justify-start gap-2.5 py-2.5 px-3.5 text-xs"
              >
                <Search size={15} className="text-[#2563EB]" /> Find Academic Advisors
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/skill-gap')}
                className="btn-secondary justify-start gap-2.5 py-2.5 px-3.5 text-xs"
              >
                <TrendingUp size={15} className="text-[#4F46E5]" /> Analyze Team Skill Gap
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/consultation')}
                className="btn-secondary justify-start gap-2.5 py-2.5 px-3.5 text-xs"
              >
                <Calendar size={15} className="text-[#059669]" /> Schedule Consultation Slot
              </button>
            </div>
          </div>

          {/* Upcoming Consultations Card */}
          <div className="card p-5 bg-white border border-[#E2E8F0] rounded-2xl space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Upcoming Consultations
              </h2>
              <button
                type="button"
                onClick={() => navigate('/student/consultation')}
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Book Slot
              </button>
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {consultations.map((c) => {
                const [, dateLabel = c.day] = c.day.split(', ');
                const [monthAbbr = 'NOV', dayNum = '17'] = dateLabel.split(' ');
                return (
                  <div
                    key={c.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-start gap-3"
                  >
                    <div className="w-10 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-[#64748B] leading-none">
                        {monthAbbr}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A] leading-tight mt-0.5 tabular-nums">
                        {dayNum}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0F172A] leading-snug">
                          {c.title.split(' — ')[0]}
                        </p>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shrink-0">
                          Confirmed
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] font-medium">
                        {c.advisor}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock size={11} /> {c.time}
                        </span>
                        <span className="inline-flex items-center gap-1 min-w-0">
                          {c.type === 'virtual' ? (
                            <Video size={11} className="text-[#2563EB] shrink-0" />
                          ) : (
                            <MapPin size={11} className="text-[#059669] shrink-0" />
                          )}
                          <span className="truncate">
                            {c.type === 'virtual' ? 'Google Meet Session' : 'Room 611, SE Building'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Alerts Feed */}
          <div className="card p-5 bg-white border border-[#E2E8F0] rounded-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Recent Alerts
              </h2>
              <span className="status-badge-primary">
                {notifications.filter((n) => !n.read).length} unread
              </span>
            </div>

            <div className="space-y-2.5">
              {latestNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={cn(
                    'p-3 rounded-xl border transition-colors cursor-pointer',
                    !n.read
                      ? 'bg-[#EFF6FF]/60 border-[#BFDBFE]'
                      : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold text-[#0F172A]">{n.title}</p>
                    <span className="text-[11px] text-[#94A3B8] font-mono">
                      {relativeTime(n.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
