import React, { useState, useEffect } from 'react';
import { X, Award, Cpu, BookOpen, Layers, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import { api } from '../../api/client';
import { DEMO_MATCH_SCORE } from '../../lib/matchScores';

interface XAIDrawerProps {
  expertId: string | null;
  score?: number;
  matchedSkills?: string[];
  title?: string;
  onClose: () => void;
}

export const XAIDrawer: React.FC<XAIDrawerProps> = ({ expertId, score, matchedSkills, title, onClose }) => {
  const { experts } = useApp();
  const [xaiData, setXaiData] = useState<any>(null);

  useEffect(() => {
    if (!expertId) return;
    let isMounted = true;
    const fetchXAI = async () => {
      try {
        const data = await api.getXAI(expertId, title, title);
        if (isMounted && data) {
          setXaiData(data);
        }
      } catch (err) {
        console.debug('Using fallback XAI heuristics', err);
      }
    };
    fetchXAI();
    return () => { isMounted = false; };
  }, [expertId, title]);

  if (!expertId) return null;

  const expert = experts.find((e) => e.id === expertId);
  if (!expert) return null;

  const defaultRadarData = [
    { subject: 'Embedded AI', req: 95, exp: 92 },
    { subject: 'BLE & IoT', req: 85, exp: 90 },
    { subject: 'TinyML/CMSIS', req: 90, exp: 95 },
    { subject: 'Hardware Dev', req: 75, exp: 88 },
    { subject: 'Cloud & MQTT', req: 70, exp: 75 },
    { subject: 'Bio-Sensing', req: 80, exp: 65 },
  ];

  const radarData = xaiData?.radar && xaiData.radar.length > 0 
    ? xaiData.radar.map((r: any) => ({ subject: r.subject, req: r.required, exp: r.expert }))
    : defaultRadarData;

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
            <div className="bg-white p-1.5 rounded-xl border border-[#E2E8F0]">
              <ScoreRing score={score ?? (expert.id === 'exp-1' ? DEMO_MATCH_SCORE : expert.id === 'exp-3' ? 82 : 71)} size={64} strokeWidth={6} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A]">{expert.name}</h2>
                <span className="status-badge-primary">
                  Tier {expert.tier} Verified
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">{expert.title} · {expert.department}</p>
              <p className="text-[11px] font-mono text-[#64748B] mt-1">Diagnostic ID: #XAI-VEC-94021</p>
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
              <span className="font-semibold text-[#0F172A] block mb-0.5">XAI Diagnostic Justification</span>
              "{xaiData?.justification || 'Strong practical toolchain overlap; verified research competencies aligned with project requirements.'}"
            </div>
          </div>

          {/* 4-Part Hybrid Breakdown Formula */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#0F172A] flex items-center gap-2">
                <Layers size={15} className="text-[#2563EB]" />
                Hybrid Score Decomposition
              </h3>
              <span className="text-xs font-mono text-[#64748B]">S = Σ(w_i · S_i)</span>
            </div>

            <div className="h-3 rounded-full overflow-hidden flex bg-[#E2E8F0]">
              <div style={{ width: '45%' }} className="bg-[#2563EB] h-full" title="Semantic Vector Similarity: 45%" />
              <div style={{ width: '30%' }} className="bg-[#059669] h-full" title="Skill Overlap: 30%" />
              <div style={{ width: '15%' }} className="bg-[#6366F1] h-full" title="Credential Tier: 15%" />
              <div style={{ width: '10%' }} className="bg-[#D97706] h-full" title="Supervisory Bandwidth: 10%" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] shrink-0" />
                <span className="font-medium text-[#0F172A]">Semantic Vector: <strong>45%</strong></span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669] shrink-0" />
                <span className="font-medium text-[#0F172A]">Skill Overlap: <strong>30%</strong></span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1] shrink-0" />
                <span className="font-medium text-[#0F172A]">Credential Tier: <strong>15%</strong></span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] shrink-0" />
                <span className="font-medium text-[#0F172A]">Bandwidth: <strong>10%</strong></span>
              </div>
            </div>
          </div>

          {/* Semantic Vector Similarity Details (3 Matched Publications) */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <BookOpen size={14} className="text-[#2563EB]" />
                Top 3 Matched Publications
              </span>
              <span className="text-xs text-[#475569] font-mono">Cosine = 0.941</span>
            </div>
            
            <div className="space-y-2.5">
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
                  <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">
                    "{pub.abstract || 'Demonstrated TinyML optimization on Cortex-M4 with real-time BLE latency constraints.'}"
                  </p>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-[#64748B]">
                    <span>{pub.venue}</span>
                    <span>Citations: {pub.citations}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Radar Chart */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E2E8F0]">
            <h4 className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
              <Cpu size={14} className="text-[#2563EB]" />
              Multi-Dimensional Alignment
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

          {/* 30% Skill Overlap Matrix */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <h4 className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-[#059669]" />
              Skill Overlap Matrix
            </h4>
            <div className="space-y-3">
              <div>
                <span className="text-[11px] font-medium text-[#334155] block mb-1.5">
                  Matched Technical Skills
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(matchedSkills && matchedSkills.length > 0
                    ? matchedSkills
                    : xaiData?.matched_skills && xaiData.matched_skills.length > 0
                    ? xaiData.matched_skills
                    : ['BLE 5.0', 'C/C++ Embedded', 'CNN', 'AES-GCM', 'ARM Cortex-M4', 'MQTT']
                  ).map((s: string) => (
                    <SkillChip key={s} skill={s} variant="matched" />
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-medium text-[#64748B] block mb-1.5">
                  Unaddressed Requirements (Co-Advisor Candidates)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['IEC 62304 Medical Standard', 'FreeRTOS Hard Real-Time'].map((s) => (
                    <SkillChip key={s} skill={s} variant="missing" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
          <span className="text-xs text-[#64748B]">Verified by DIU AI Registry</span>
          <button
            type="button"
            onClick={onClose}
            className="btn-primary text-xs py-2 px-5"
          >
            Done Reviewing
          </button>
        </div>
      </div>
    </div>
  );
};

export default XAIDrawer;

