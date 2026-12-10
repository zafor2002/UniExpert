import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, AlertTriangle, ChevronRight } from 'lucide-react';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import { useApp } from '../../context/AppContext';
import { projectSkills } from '../../lib/projectSkills';
import type { Student } from '../../types';

export default function SkillGapAnalysis() {
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const team = (currentUser as Student).skills ?? [];
  const required = projectSkills();
  const has = new Set(team.map((s) => s.toLowerCase()));
  const missing = required.filter((s) => !has.has(s.toLowerCase()));
  const coverage = required.length ? Math.round(((required.length - missing.length) / required.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <PageHeader title="Skill Gap" description="Compares the skills your project needs with the skills on your profile." />

      {required.length === 0 ? (
        <EmptyState
          title="Analyse a project first"
          description="Write your problem statement; the system will list the skills it needs."
          action={{ label: 'New proposal', onClick: () => navigate('/student/proposals/new') }}
        />
      ) : (
        <>
          <div
            className={`flex items-start gap-3 p-4 rounded-2xl border ${missing.length ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]' : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'}`}
          >
            {missing.length ? <AlertTriangle size={18} className="shrink-0" /> : <CheckCircle size={18} className="shrink-0" />}
            <p className="text-sm font-semibold">
              {missing.length ? `${missing.length} of ${required.length} required skills are not on your profile` : 'Your profile covers every required skill'}
            </p>
          </div>

          <section className="card p-5 sm:p-6 flex items-center gap-6 flex-wrap">
            <ScoreRing score={coverage} size={110} strokeWidth={10} label="Coverage" />
            <div className="flex-1 min-w-[220px] space-y-2">
              <h2 className="text-sm">Required by your project</h2>
              <div className="flex flex-wrap gap-2">
                {required.map((s) => <SkillChip key={s} skill={s} variant={has.has(s.toLowerCase()) ? 'matched' : 'missing'} />)}
              </div>
              <p className="text-xs text-[#64748B]">Green is on your profile, red is missing.</p>
            </div>
          </section>

          <section className="card p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm">Skills on your profile</h2>
              <Link to="/student/profile" className="text-xs text-[#2563EB] hover:underline">Edit</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {team.length ? team.map((s) => <SkillChip key={s} skill={s} variant="neutral" />) : <p className="text-xs text-[#64748B]">None added yet.</p>}
            </div>
          </section>

          <div className="flex justify-end">
            <button type="button" onClick={() => navigate(missing.length ? '/student/co-advisor' : '/student/discovery')} className="btn-primary">
              {missing.length ? 'Find a co-advisor' : 'Find advisors'} <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
