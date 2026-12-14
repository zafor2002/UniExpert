import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Brain,
  Zap,
  BookOpen,
  Shield,
  GitBranch,
  Lock,
  Search,
  TrendingUp,
  GraduationCap,
  Briefcase,
  Eye,
  LayoutDashboard,
  UserCheck,
  ArrowRight,
  CheckCircle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const stats = [
  { label: 'User Roles', value: '6' },
  { label: 'Match Score Factors', value: '5' },
  { label: 'Response Window', value: '7 days' },
  { label: 'Audit Chain', value: 'SHA-256' },
];

const steps = [
  {
    num: '01',
    icon: <BookOpen className="w-5 h-5 text-[#2563EB]" />,
    title: 'Describe Your Problem',
    desc: 'Paste your unstructured capstone problem statement. No keyword tuning needed — just natural language.',
    badge: 'NLP Ingestion',
  },
  {
    num: '02',
    icon: <Brain className="w-5 h-5 text-[#4F46E5]" />,
    title: 'AI Extracts Domains & Skills',
    desc: 'The system picks out the skills and research areas in your text, and you can correct them.',
    badge: 'Skill Extraction',
  },
  {
    num: '03',
    icon: <Search className="w-5 h-5 text-[#059669]" />,
    title: 'Find & Connect with Experts',
    desc: 'Advisors are ranked by how well their research fits, with every part of the score explained.',
    badge: 'Hybrid Fit Ranking',
  },
];

const features = [
  {
    icon: <Brain className="w-5 h-5 text-[#2563EB]" />,
    iconBg: 'bg-[#EFF6FF] border-[#BFDBFE]',
    title: 'Semantic Expert Matching',
    desc: "Compares the words of your problem with each advisor's research areas, skills and publications.",
    tag: 'TF-IDF',
  },
  {
    icon: <Eye className="w-5 h-5 text-[#4F46E5]" />,
    iconBg: 'bg-[#EEF2FF] border-[#C7D2FE]',
    title: 'Explainable AI (XAI)',
    desc: 'Five-part score: text similarity, skill overlap, publications, current load and tier.',
    tag: '5-Part Score',
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-[#2563EB]" />,
    iconBg: 'bg-[#EFF6FF] border-[#BFDBFE]',
    title: 'Skill Gap Optimizer (ΔK)',
    desc: 'Detects missing team competencies and uses set-cover optimization to propose targeted co-advisors.',
    tag: 'Set Cover',
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#059669]" />,
    iconBg: 'bg-[#ECFDF5] border-[#A7F3D0]',
    title: 'Anti-Burnout Quotas',
    desc: 'A limit on teams per advisor stops one person from being overloaded.',
    tag: 'Fair Capacity',
  },
  {
    icon: <GitBranch className="w-5 h-5 text-[#4F46E5]" />,
    iconBg: 'bg-[#EEF2FF] border-[#C7D2FE]',
    title: 'Collaboration FSM',
    desc: 'Formal state workflow from Draft through Negotiation to Accepted with 7-day auto-response SLAs.',
    tag: 'FSM Engine',
  },
  {
    icon: <Lock className="w-5 h-5 text-[#334155]" />,
    iconBg: 'bg-[#F8FAFC] border-[#E2E8F0]',
    title: 'Immutable Audit Trail',
    desc: 'Every milestone, state transition, and quota change is SHA-256 hash-chained, so later edits can be detected.',
    tag: 'Merkle Ledger',
  },
];

const roles = [
  { icon: <GraduationCap className="w-5 h-5 text-[#2563EB]" />, title: 'Student Lead', desc: 'Formulate problems, review extracted skills, explore matches, and manage milestones.', bg: 'bg-[#EFF6FF] border-[#BFDBFE]' },
  { icon: <BookOpen className="w-5 h-5 text-[#4F46E5]" />, title: 'Faculty Advisor', desc: 'Review proposals, manage research citations, supervise active groups, and set quotas.', bg: 'bg-[#EEF2FF] border-[#C7D2FE]' },
  { icon: <Briefcase className="w-5 h-5 text-[#059669]" />, title: 'Industry Mentor', desc: 'Offer industry experience, supervise or co-advise teams, and publish office hours.', bg: 'bg-[#ECFDF5] border-[#A7F3D0]' },
  { icon: <LayoutDashboard className="w-5 h-5 text-[#D97706]" />, title: 'Department Coordinator', desc: 'Monitor supervision load, verify faculty tiers, set quotas and resolve disputes.', bg: 'bg-[#FFFBEB] border-[#FDE68A]' },
  { icon: <Shield className="w-5 h-5 text-[#DC2626]" />, title: 'System Administrator', desc: 'Manage the skill list, user roles and accounts, and check system health.', bg: 'bg-[#FEF2F2] border-[#FECACA]' },
  { icon: <UserCheck className="w-5 h-5 text-[#475569]" />, title: 'Institutional Auditor', desc: 'Verify SHA-256 Merkle chain integrity and export supervision reports as PDF or CSV.', bg: 'bg-[#F8FAFC] border-[#E2E8F0]' },
];

const roleDashboards: Record<string, string> = {
  student: '/student/dashboard',
  faculty: '/faculty/dashboard',
  mentor: '/mentor/dashboard',
  coordinator: '/coordinator/dashboard',
  admin: '/admin/taxonomy',
  auditor: '/auditor/trail',
};

export default function LandingPage() {
  const { isAuthenticated, currentRole } = useApp();
  const navigate = useNavigate();
  const dashboardPath = roleDashboards[currentRole] || '/student/dashboard';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#DBEAFE] via-[#E8EEFF] to-[#D1FAE5]/85 text-[#0F172A] font-sans">
      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#EFF6FF]/90 backdrop-blur-md border-b border-[#BFDBFE]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? dashboardPath : '/')}
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
            title={isAuthenticated ? 'Go to Dashboard' : 'UniExpert Home'}
          >
            <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
              <Sparkles size={15} />
            </div>
            <span className="text-lg font-bold text-[#0F172A] tracking-tight">
              Uni<span className="text-[#2563EB]">Expert</span>
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary text-xs px-4 py-2">
                Go to Dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-xs px-4 py-2">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-xs px-4 py-2">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#DBEAFE]/85 via-[#EFF6FF] to-[#E0E7FF]/85 border-b border-[#CBD5E1]/70">
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#3B82F6]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#6366F1]/15 blur-3xl" />
        <div className="relative pt-32 pb-16 sm:pt-36 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-[#E2E8F0] shadow-card rounded-full px-4 py-1.5 text-xs font-medium text-[#475569] mb-7">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>Fall 2026 Academic Term — Daffodil International University</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0F172A] tracking-tight mb-5 leading-[1.12] max-w-4xl mx-auto">
            Describe your problem.
            <br />
            <span className="text-[#2563EB]">Find your right advisor.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#475569] max-w-2xl mx-auto mb-9 leading-relaxed">
            UniExpert replaces static directories with a problem-first semantic matchmaking platform.
            Extract research skills, balance supervision loads, and collaborate transparently.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary px-6 py-3 text-sm">
                Go to Workspace Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary px-6 py-3 text-sm">
                  Start Capstone Match <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="btn-secondary px-6 py-3 text-sm">
                  Institutional Sign In
                </Link>
              </>
            )}
          </div>

          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="bg-white/95 rounded-2xl p-5 border border-[#BFDBFE] shadow-card text-center">
                <div className="text-2xl font-bold text-[#0F172A] tracking-tight">{s.value}</div>
                <div className="text-xs text-[#64748B] mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 sm:py-20 bg-[#E0E7FF]/45 border-b border-[#BFDBFE]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 rounded-full mb-3">
              Workflow Pipeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              How UniExpert Works
            </h2>
            <p className="text-sm text-[#475569] mt-2">
              From natural language problem statement to supervisory collaboration in three clear stages.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 items-stretch">
            {steps.map((step) => (
              <div key={step.num} className="bg-white/95 rounded-2xl p-6 border border-[#BFDBFE] shadow-card flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-white text-[#1D4ED8] border border-[#BFDBFE]">
                      {step.num}
                    </span>
                    <span className="text-xs font-medium text-[#64748B]">
                      {step.badge}
                    </span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mb-4">
                    {step.icon}
                  </div>
                  <h3 className="font-semibold text-[#0F172A] text-base mb-1.5">{step.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed text-justify">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 sm:py-20 bg-[#DBEAFE]/45 border-b border-[#BFDBFE]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 rounded-full mb-3">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Engineered for Academic Research & Governance
            </h2>
            <p className="text-sm text-[#475569] mt-2">
              Combining semantic vector AI with institutional anti-burnout quotas and immutable audit logs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {features.map((f) => (
              <div key={f.title} className="bg-white/95 p-6 rounded-2xl border border-[#BFDBFE] shadow-card transition-all hover:shadow-card-hover flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${f.iconBg}`}>
                    {f.icon}
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] font-medium">
                    {f.tag}
                  </span>
                </div>
                <h3 className="font-semibold text-base text-[#0F172A] mb-1.5">{f.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed text-justify">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role-Based Collaboration */}
      <section className="py-16 sm:py-20 bg-[#E0E7FF]/55 border-b border-[#BFDBFE]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 rounded-full mb-3">
              Tailored Workspaces
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Role-Based Collaboration
            </h2>
            <p className="text-sm text-[#475569] mt-2">
              Dedicated, specialized workflows for all six university capstone participants.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {roles.map((r) => (
              <div key={r.title} className="bg-white/95 p-5 rounded-2xl border border-[#BFDBFE] shadow-card flex items-start gap-3.5 h-full">
                <div className={`p-2.5 rounded-xl border ${r.bg} shrink-0`}>
                  {r.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-[#0F172A] mb-1">{r.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed text-justify">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-[#DBEAFE]/75 via-[#EEF2FF]/80 to-[#D1FAE5]/60 text-center px-4">
        <div className="max-w-3xl mx-auto bg-white/95 rounded-2xl p-8 sm:p-10 border border-[#BFDBFE] shadow-card">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] mx-auto mb-4">
            <Zap size={20} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-2.5">
            Ready to find your capstone advisor?
          </h2>
          <p className="text-sm text-[#475569] max-w-lg mx-auto mb-7">
            Join student teams and faculty across Daffodil International University on the structured expert discovery platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary px-6 py-3 text-sm">
              Register with Institutional Email <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-xs text-[#64748B]">
            {['Role-based access', 'Transparent match scoring', 'Tamper-evident records'].map((t) => (
              <span key={t} className="flex items-center gap-1.5 font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-[#059669]" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-[#CBD5E1] text-xs text-center py-5 px-4">
        © 2026 Daffodil International University — UniExpert Capstone Collaboration Platform
      </footer>
    </div>
  );
}
