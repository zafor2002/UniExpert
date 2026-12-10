import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertTriangle, User } from 'lucide-react';
import { api } from '../../api/client';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import { projectSkills } from '../../lib/projectSkills';
import type { Student } from '../../types';

interface CoAdvisor {
  id: string;
  name: string;
  title: string;
  department: string;
  synergy_score: number;
  gap_skills_covered: string[];
  slots_available: number;
}

interface Result {
  required_skills: string[];
  covered_by_team_and_primary: string[];
  unaddressed_gap_delta_k: string[];
  recommended_co_advisors: CoAdvisor[];
}

export default function CoAdvisorOptimizer() {
  const navigate = useNavigate();
  const { experts, proposals, currentUser } = useApp();
  const [skills] = useState(projectSkills);
  const [chosenId, setPrimaryId] = useState('');
  const primaryId = chosenId || proposals[0]?.expertId || experts[0]?.id || '';
  const teamKey = ((currentUser as Student).skills ?? []).join('|');
  // The answer remembers which advisor it was for, so an old one is never shown for a new choice
  const [answer, setAnswer] = useState<{ id: string; data: Result | null } | null>(null);
  const result = answer?.id === primaryId ? answer.data : null;
  const failed = answer?.id === primaryId && !answer.data;

  useEffect(() => {
    if (!primaryId || !skills.length) return;
    let active = true;
    api
      .optimizeCoAdvisor({ primary_advisor_id: primaryId, required_skills: skills, team_skills: teamKey ? teamKey.split('|') : [] })
      .then((data: Result) => active && setAnswer({ id: primaryId, data }))
      .catch(() => active && setAnswer({ id: primaryId, data: null }));
    return () => {
      active = false;
    };
  }, [primaryId, skills, teamKey]);

  const total = result?.required_skills.length || 0;
  const percent = (count: number) => (total ? Math.round((count / total) * 100) : 0);
  const covered = result?.covered_by_team_and_primary.length || 0;
  const gap = result?.unaddressed_gap_delta_k || [];
  const useful = (result?.recommended_co_advisors || []).filter((c) => c.gap_skills_covered.length > 0);
  const best = useful[0];

  if (!skills.length) {
    return (
      <EmptyState
        title="Analyse a project first"
        description="Write your problem statement so the system knows which skills you need."
        action={{ label: 'New proposal', onClick: () => navigate('/student/proposals/new') }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="Co-Advisor Optimizer"
        description="Suggests co-advisors who cover the skills your primary advisor does not"
      />

      <div className="card p-5 bg-white border border-[#E2E8F0] rounded-2xl space-y-4">
        <label className="block text-xs font-semibold text-[#0F172A]">
          Primary advisor
          <select className="input mt-1.5 w-full" value={primaryId} onChange={(e) => setPrimaryId(e.target.value)}>
            {experts.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <p className="text-xs font-medium text-[#64748B] mb-2">Skills your project needs</p>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <span key={s} className="skill-chip-neutral">{s}</span>
            ))}
          </div>
        </div>
      </div>

      {failed && (
        <p className="card p-4 text-sm text-[#B91C1C]">Could not reach the optimizer. Check that the backend is running.</p>
      )}
      {!failed && !result && <p className="card p-4 text-sm text-[#64748B]">Finding co-advisors…</p>}

      {result && (
        <div className="card p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-[#D97706] flex-shrink-0 mt-0.5" size={18} />
            <div className="space-y-2">
              <p className="font-semibold text-[#92400E] text-sm">
                Your team and the primary advisor cover {percent(covered)}% ({covered} of {total} skills)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {gap.length ? (
                  gap.map((s) => <span key={s} className="skill-chip-missing">{s}</span>)
                ) : (
                  <span className="text-xs text-[#92400E]">No gap: a co-advisor is optional.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {result && gap.length > 0 && !best && (
        <p className="card p-4 text-sm text-[#475569]">No registered expert covers the missing skills.</p>
      )}

      {useful.slice(0, 3).map((c, index) => (
        <div key={c.id} className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl space-y-4">
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-semibold text-[#0F172A] text-lg">{c.name}</h2>
              <p className="text-xs text-[#64748B]">{c.title} · {c.department}</p>
            </div>
            <span className={index === 0 ? 'status-badge-primary' : 'status-badge-neutral'}>
              Synergy {c.synergy_score}%
            </span>
          </div>
          <p className="text-sm text-[#334155]">
            Coverage goes from {percent(covered)}% to{' '}
            <strong className="text-[#059669]">{percent(covered + c.gap_skills_covered.length)}%</strong>.{' '}
            {c.slots_available} supervision slot(s) free.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {c.gap_skills_covered.map((s) => (
              <span key={s} className="skill-chip-matched">{s}</span>
            ))}
          </div>
          <button
            type="button"
            disabled={c.slots_available === 0}
            onClick={() => navigate(`/student/proposal-modal?expertId=${primaryId}&coAdvisorId=${c.id}`)}
            className={`${index === 0 ? 'btn-primary' : 'btn-secondary'} w-full py-2 text-sm`}
          >
            <User size={16} />
            Add as co-advisor to the proposal
          </button>
        </div>
      ))}

      <div className="flex justify-between items-center pt-2 gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => navigate('/student/skill-gap')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:underline"
        >
          <ArrowLeft size={14} /> Back to Skill Gap Analysis
        </button>
        <button type="button" onClick={() => navigate(`/student/proposal-modal?expertId=${primaryId}`)} className="btn-secondary text-xs px-4 py-2">
          Write proposal without a co-advisor <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
