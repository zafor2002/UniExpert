import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GitCompare, ArrowLeft, Star, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import EmptyState from '../../components/shared/EmptyState';
import { getMatchScore } from '../../lib/matchScores';
import { projectSkills } from '../../lib/projectSkills';

export const ExpertComparison: React.FC = () => {
  const navigate = useNavigate();
  const { compareList, experts, removeFromCompare, clearCompare } = useApp();

  const selectedExperts = experts.filter((e) => compareList.includes(e.id));

  const scoreOf = (id: string) => getMatchScore(id);
  const required = projectSkills();
  const covers = (skills: string[], wanted: string) => skills.some((s) => s.toLowerCase() === wanted.toLowerCase());
  const best = Math.max(0, ...selectedExperts.map((e) => scoreOf(e.id) ?? 0));

  if (selectedExperts.length < 2) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <EmptyState
          icon={GitCompare}
          title="Choose experts to compare"
          description="Tick 2 or 3 advisors on the search screen to see them side by side."
          action={{
            label: 'Find advisors',
            onClick: () => navigate('/student/discovery'),
          }}
        />
      </div>
    );
  }

  // Helper to determine differential highlight
  const isScoreDifferent = selectedExperts.some((e, _, arr) => scoreOf(e.id) !== scoreOf(arr[0].id));

  return (
    <div className="max-w-6xl mx-auto w-full space-y-5 pb-12">
      {/* Top action header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => navigate('/student/discovery')}
          className="btn-secondary text-xs px-3.5 py-2"
        >
          <ArrowLeft size={15} /> Back to Advisor Discovery
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#64748B] font-medium">Comparing {selectedExperts.length} of 3</span>
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-[#DC2626] font-medium hover:bg-[#FEF2F2] flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-[#E2E8F0] transition-colors"
          >
            <X size={14} /> Clear
          </button>
        </div>
      </div>

      {/* Main Comparison Table Card */}
      <div className="card overflow-x-auto bg-white border border-[#E2E8F0] rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="p-4 w-48 text-xs font-semibold text-[#64748B]">
                Criterion
              </th>
              {selectedExperts.map((exp) => (
                <th key={exp.id} className="p-4 min-w-[260px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#0F172A]">{exp.name}</span>
                        <span className="status-badge-primary">
                          Tier {exp.tier}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] font-normal mt-0.5">{exp.title} · {exp.department}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(exp.id)}
                      className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-lg hover:bg-[#F1F5F9]"
                      title="Remove candidate"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F1F5F9] text-xs">
            {/* Match Score Row */}
            <tr className={isScoreDifferent ? 'bg-[#EFF6FF]/40' : ''}>
              <td className="p-4 font-semibold text-[#0F172A]">Match score</td>
              {selectedExperts.map((exp) => {
                const score = scoreOf(exp.id);
                return (
                  <td key={exp.id} className="p-4">
                    {score === undefined ? (
                      <span className="text-[#64748B]">Search with a topic to score</span>
                    ) : (
                      <div className="flex items-center gap-3">
                        <ScoreRing score={score} size={48} strokeWidth={5} />
                        {score === best && <span className="status-badge-available">Top match</span>}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                {required.length ? 'Your project skills' : 'Skills'}
                {required.length > 0 && <span className="block text-[11px] font-normal text-[#64748B]">Green covered, red missing</span>}
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {required.length
                      ? required.map((s) => <SkillChip key={s} skill={s} variant={covers(exp.skills, s) ? 'matched' : 'missing'} />)
                      : exp.skills.slice(0, 8).map((s) => <SkillChip key={s} skill={s} variant="neutral" />)}
                  </div>
                </td>
              ))}
            </tr>

            {/* Total Citations */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">
                Citations
                <span className="block text-[11px] font-normal text-[#64748B]">Of listed publications</span>
              </td>
              {selectedExperts.map((exp) => {
                const cits = exp.publications.reduce((sum, p) => sum + p.citations, 0);
                return (
                  <td key={exp.id} className="p-4 font-medium text-[#0F172A]">
                    {cits}
                  </td>
                );
              })}
            </tr>

            {/* h-Index */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                h-index
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 font-mono font-semibold text-[#0F172A]">
                  {exp.hIndex}
                </td>
              ))}
            </tr>

            {/* Recent Publications */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">
                Publications since 2023
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 font-medium text-[#0F172A]">
                  {exp.publications.filter((p) => p.year >= 2023).length}
                </td>
              ))}
            </tr>

            {/* Supervisory Capacity */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Supervision slots
              </td>
              {selectedExperts.map((exp) => {
                const isFull = exp.quotaStatus === 'full' || exp.quotaStatus === 'blackout';
                return (
                  <td key={exp.id} className="p-4">
                    <span className={isFull ? 'status-badge-danger' : 'status-badge-available'}>
                      {exp.slotsUsed} of {exp.slotsTotal} used
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">Office room</td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 text-[#334155]">{exp.officeRoom || '—'}</td>
              ))}
            </tr>

            {/* Average Rating */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Student rating
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4">
                  <div className="flex items-center gap-1 font-semibold text-[#0F172A]">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    {exp.rating == null ? 'No ratings yet' : `${exp.rating.toFixed(1)} / 5 (${exp.ratingCount})`}
                  </div>
                </td>
              ))}
            </tr>

            {/* Bottom Actions */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#64748B]">Action</td>
              {selectedExperts.map((exp) => {
                const isFull = exp.quotaStatus === 'full' || exp.quotaStatus === 'blackout';
                return (
                  <td key={exp.id} className="p-4">
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => navigate(`/student/proposal-modal?expertId=${exp.id}`)}
                      className="btn-primary w-full text-xs justify-center py-2.5"
                    >
                      <Send size={13} />
                      {isFull ? 'Not accepting' : 'Send proposal'}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpertComparison;

