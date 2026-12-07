import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GitCompare, ArrowLeft, Star, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import EmptyState from '../../components/shared/EmptyState';
import { getMatchScore, DEMO_MATCH_SCORE } from '../../lib/matchScores';

export const ExpertComparison: React.FC = () => {
  const navigate = useNavigate();
  const { compareList, experts, removeFromCompare, clearCompare } = useApp();

  const selectedExperts = experts.filter((e) => compareList.includes(e.id));

  const MATCH_SCORES: Record<string, number> = {
    'exp-1': DEMO_MATCH_SCORE,
    'exp-2': 71,
    'exp-3': 82,
    'exp-4': 65,
    'exp-5': 58,
  };
  const scoreOf = (id: string) => getMatchScore(id) ?? MATCH_SCORES[id] ?? 60;

  const MATCHED_SKILLS: Record<string, string[]> = {
    'exp-1': ['BLE 5.0', 'C/C++ Embedded', 'CNN', 'AES-GCM', 'ARM Cortex-M4', 'MQTT'],
    'exp-2': ['Bioinformatics Pipelines', 'Python', 'GNN'],
    'exp-3': ['CNN', 'TensorFlow', 'PyTorch'],
    'exp-4': ['Docker', 'Kubernetes', 'CI/CD'],
    'exp-5': ['Agile', 'UML', 'Requirements Engineering'],
  };

  const MISSING_SKILLS: Record<string, string[]> = {
    'exp-1': ['IEC 62304 Medical SW'],
    'exp-2': ['BLE 5.0', 'ARM Cortex-M4', 'AES-GCM'],
    'exp-3': ['BLE 5.0', 'Hardware Dev', 'MQTT'],
    'exp-4': ['TinyML', 'Embedded C/C++', 'ECG Biosignals'],
    'exp-5': ['TinyML', 'BLE 5.0', 'Embedded Hardware'],
  };

  if (selectedExperts.length < 2) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <EmptyState
          icon={GitCompare}
          title="Comparative Matrix Requires Candidates"
          description="Select between 2 and 3 faculty or industry mentors from the discovery catalog to compare them side by side."
          action={{
            label: 'Return to Discovery Catalog',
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
          <span className="text-xs text-[#64748B] font-medium">Comparing {selectedExperts.length} of 3 Candidates</span>
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-[#DC2626] font-medium hover:bg-[#FEF2F2] flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-[#E2E8F0] transition-colors"
          >
            <X size={14} /> Clear Matrix
          </button>
        </div>
      </div>

      {/* Main Comparison Table Card */}
      <div className="card overflow-x-auto bg-white border border-[#E2E8F0] rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="p-4 w-48 text-xs font-semibold text-[#64748B]">
                Evaluation Criterion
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
              <td className="p-4 font-semibold text-[#0F172A]">
                AI Match Score
                <span className="block text-[11px] font-normal text-[#64748B]">Hybrid NLP Vector Fit</span>
              </td>
              {selectedExperts.map((exp) => {
                const score = scoreOf(exp.id);
                const isHighest = score === Math.max(...selectedExperts.map((e) => scoreOf(e.id)));
                return (
                  <td key={exp.id} className="p-4">
                    <div className="flex items-center gap-3">
                      <ScoreRing score={score} size={48} strokeWidth={5} />
                      <div className="space-y-1">
                        <span className="text-base font-bold text-[#0F172A] block">{score}%</span>
                        {isHighest && (
                          <span className="status-badge-available">
                            Top Match
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Matched Skills */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Matched Technical Skills
                <span className="block text-[11px] font-normal text-[#64748B]">Prerequisites Addressed</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {(MATCHED_SKILLS[exp.id] || []).length > 0 ? (
                      MATCHED_SKILLS[exp.id].map((s) => (
                        <SkillChip key={s} skill={s} variant="matched" />
                      ))
                    ) : (
                      <span className="text-[#64748B] italic">No direct keyword overlap</span>
                    )}
                  </div>
                </td>
              ))}
            </tr>

            {/* Missing Skills */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Skill Deficits (ΔK)
                <span className="block text-[11px] font-normal text-[#64748B]">Uncovered Requirements</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {(MISSING_SKILLS[exp.id] || []).map((s) => (
                      <SkillChip key={s} skill={s} variant="missing" />
                    ))}
                  </div>
                </td>
              ))}
            </tr>

            {/* Total Citations */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">
                Academic Citations
                <span className="block text-[11px] font-normal text-[#64748B]">Total Scored Citations</span>
              </td>
              {selectedExperts.map((exp) => {
                const cits = exp.publications.reduce((sum, p) => sum + p.citations, 0) || (exp.isIndustry ? 0 : 73);
                return (
                  <td key={exp.id} className="p-4 font-medium text-[#0F172A]">
                    {cits} Citations
                  </td>
                );
              })}
            </tr>

            {/* h-Index */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                h-Index
                <span className="block text-[11px] font-normal text-[#64748B]">Productivity & Impact</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 font-mono font-semibold text-[#0F172A]">
                  h={exp.hIndex || 0}
                </td>
              ))}
            </tr>

            {/* Recent Publications */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">
                Recent Pubs (Last 3 Yrs)
                <span className="block text-[11px] font-normal text-[#64748B]">2023 – 2026 Volume</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 font-medium text-[#0F172A]">
                  {exp.publications.filter((p) => p.year >= 2023).length} Indexed Papers
                </td>
              ))}
            </tr>

            {/* Supervisory Capacity */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Supervisory Capacity
                <span className="block text-[11px] font-normal text-[#64748B]">Anti-Burnout Quota</span>
              </td>
              {selectedExperts.map((exp) => {
                const isFull = exp.quotaStatus === 'full';
                return (
                  <td key={exp.id} className="p-4">
                    <span className={isFull ? 'status-badge-danger' : 'status-badge-available'}>
                      {exp.slotsUsed} of {exp.slotsTotal} Slots Used {isFull ? '(Full)' : ''}
                    </span>
                  </td>
                );
              })}
            </tr>

            {/* Office Hours Availability */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#0F172A]">
                Office Hours
                <span className="block text-[11px] font-normal text-[#64748B]">Regular Consultation Days</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4 text-[#334155]">
                  {exp.officeHours.length > 0 ? (
                    exp.officeHours.slice(0, 2).map((oh) => `${oh.day} (${oh.startTime})`).join(', ')
                  ) : (
                    <span className="text-[#64748B] italic">By Appointment</span>
                  )}
                </td>
              ))}
            </tr>

            {/* Average Rating */}
            <tr>
              <td className="p-4 font-semibold text-[#0F172A]">
                Student Satisfaction
                <span className="block text-[11px] font-normal text-[#64748B]">Historical Rubric Score</span>
              </td>
              {selectedExperts.map((exp) => (
                <td key={exp.id} className="p-4">
                  <div className="flex items-center gap-1 font-semibold text-[#0F172A]">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    {exp.rating} / 5.0
                  </div>
                </td>
              ))}
            </tr>

            {/* Bottom Actions */}
            <tr className="bg-[#F8FAFC]">
              <td className="p-4 font-semibold text-[#64748B]">Action Decision</td>
              {selectedExperts.map((exp) => {
                const isFull = exp.quotaStatus === 'full';
                return (
                  <td key={exp.id} className="p-4">
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => navigate(`/student/proposal-modal?expertId=${exp.id}`)}
                      className="btn-primary w-full text-xs justify-center py-2.5"
                    >
                      <Send size={13} />
                      {isFull ? 'Quota Full' : 'Send Proposal'}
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

