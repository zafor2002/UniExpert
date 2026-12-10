import React, { useState, useEffect } from 'react';
import { X, Award, Cpu, BookOpen, Layers, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import { api } from '../../api/client';

const SCORE_WEIGHTS = [
  { label: 'Text similarity', weight: 40, color: '#2563EB' },
  { label: 'Skill match', weight: 25, color: '#059669' },
  { label: 'Publications', weight: 15, color: '#6366F1' },
  { label: 'Free slots', weight: 10, color: '#D97706' },
  { label: 'Credential tier', weight: 10, color: '#64748B' },
];

interface XAIDrawerProps {
  expertId: string | null;
  score?: number;
  matchedSkills?: string[];
  title?: string;
  onClose: () => void;
}

export const XAIDrawer: React.FC<XAIDrawerProps> = ({ expertId, score, matchedSkills, title, onClose }) => {
  const { experts } = useApp();
  const [answer, setAnswer] = useState<{ id: string; data: any } | null>(null);
  const xaiData = answer?.id === expertId ? answer.data : null;

  useEffect(() => {
    if (!expertId) return;
    let isMounted = true;
    const fetchXAI = async () => {
      try {
        const savedProblem = title && title === sessionStorage.getItem('uniexpert_title') ? sessionStorage.getItem('uniexpert_problem') : null;
        const data = await api.getXAI(expertId, title, savedProblem || title);
        if (isMounted && data) {
          setAnswer({ id: expertId, data });
        }
      } catch (err) {
        console.debug('Could not load the match explanation', err);
      }
    };
    fetchXAI();
    return () => { isMounted = false; };
  }, [expertId, title]);

  if (!expertId) return null;

  const expert = experts.find((e) => e.id === expertId);
  if (!expert) return null;

  const radarData = (xaiData?.radar ?? []).map((r: any) => ({ subject: r.subject, req: r.required, exp: r.expert }));
  const matched: string[] = matchedSkills?.length ? matchedSkills : xaiData?.matched_skills ?? [];
  const missing = (xaiData?.radar ?? []).filter((r: any) => r.expert < r.required);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/20 backdrop-blur-xs flex justify-end transition-opacity">
      <div 
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E2E8F0] animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-label="Explainable AI Match Breakdown"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#E2E8F0] flex items-start justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-4">
            {score !== undefined && (
              <div className="bg-white p-1.5 rounded-xl border border-[#E2E8F0]">
                <ScoreRing score={score} size={64} strokeWidth={6} />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A]">{expert.name}</h2>
                <span className="status-badge-primary">
                  Tier {expert.tier}{expert.tierVerified ? ' · Verified' : ''}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">{expert.title} · {expert.department}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-white border border-transparent hover:border-[#E2E8F0] transition-colors"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Hint Variant Notice */}
          <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-start gap-3">
            <AlertCircle className="text-[#2563EB] shrink-0 mt-0.5" size={17} />
            <div className="text-xs text-[#334155] leading-relaxed">
              <span className="font-semibold text-[#0F172A] block mb-0.5">Why this advisor</span>
              {xaiData?.justification ?? 'Loading the explanation…'}
            </div>
          </div>

          {/* Five-factor score weights (same as the ranking service) */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#0F172A] flex items-center gap-2">
                <Layers size={15} className="text-[#2563EB]" />
                How the score is weighted
              </h3>
            </div>

            <div className="h-3 rounded-full overflow-hidden flex bg-[#E2E8F0]">
              {SCORE_WEIGHTS.map((w) => (
                <div key={w.label} style={{ width: `${w.weight}%`, backgroundColor: w.color }} className="h-full" title={`${w.label}: ${w.weight}%`} />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {SCORE_WEIGHTS.map((w) => (
                <div key={w.label} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: w.color }} />
                  <span className="font-medium text-[#0F172A]">{w.label}: <strong>{w.weight}%</strong></span>
                </div>
              ))}
            </div>
          </div>

          {/* Publications */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <BookOpen size={14} className="text-[#2563EB]" />
                Recent Publications
              </span>
            </div>
            
            <div className="space-y-2.5">
              {expert.publications.length === 0 && <p className="text-xs text-[#64748B]">No publications listed.</p>}
              {expert.publications.slice(0, 3).map((pub, idx) => (
                <div key={pub.id} className="p-3 rounded-xl bg-white border border-[#E2E8F0]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A] line-clamp-1">
                      {idx + 1}. {pub.title}
                    </span>
                    <span className="text-[11px] shrink-0 font-mono px-2 py-0.5 rounded-full bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]">
                      {pub.year}
                    </span>
                  </div>
                  {pub.abstract && <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">{pub.abstract}</p>}
                  <div className="flex items-center justify-between mt-2 text-[11px] text-[#64748B]">
                    <span>{pub.venue}</span>
                    <span>Citations: {pub.citations}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {radarData.length > 0 && (
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E2E8F0]">
            <h4 className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
              <Cpu size={14} className="text-[#2563EB]" />
              Required level vs advisor level
            </h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94A3B8' }} />
                  <Radar name="Project Req" dataKey="req" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} />
                  <Radar name="Expert Level" dataKey="exp" stroke="#059669" fill="#059669" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 text-xs mt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                <span className="text-[#64748B]">Required Competency</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                <span className="text-[#64748B]">Expert Proficiency</span>
              </div>
            </div>
          </div>
          )}

          {/* Skills */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <h4 className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-[#059669]" />
              Skills
            </h4>
            <div className="space-y-3">
              <div>
                <span className="text-[11px] font-medium text-[#334155] block mb-1.5">
                  Matched
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {matched.length === 0 && <span className="text-xs text-[#64748B]">No direct skill overlap.</span>}
                  {matched.map((s) => <SkillChip key={s} skill={s} variant="matched" />)}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-medium text-[#64748B] block mb-1.5">
                  Weaker areas (a co-advisor could help)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {missing.length === 0 && <span className="text-xs text-[#64748B]">None found.</span>}
                  {missing.map((r: any) => (
                    <SkillChip key={r.subject} skill={r.subject} variant="missing" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary text-xs py-2 px-5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default XAIDrawer;

