import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle, ChevronRight, ArrowRight } from 'lucide-react';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';

// BioShield scenario
const bioShieldScenario = {
  projectName: 'BioShield AI',
  teamReadiness: 25,
  required: ['scRNA-seq', 'Genomic Annotation', 'Bioinformatics Pipelines', 'Python/R', 'Nextflow', 'GNN', 'CRISPR Analysis'],
  teamSkills: ['Python', 'React', 'SQL', 'Docker', 'Machine Learning Basics'],
  covered: ['Python/R'],
  deficits: ['scRNA-seq', 'Genomic Annotation', 'Bioinformatics Pipelines', 'Nextflow', 'GNN', 'CRISPR Analysis'],
  coverageLabel: 'Team covers 2 of 7 required skills (28.6%)',
  coveragePct: 28.6,
  criticalBanner: 'Critical Domain Deficit Detected: 60% of biological prerequisites unaddressed',
};

// ECG scenario
const ecgScenario = {
  projectName: 'EdgeShield ECG Healthcare',
  teamReadiness: 100,
  required: ['TinyML', 'ARM Cortex-M4', 'C/C++ Embedded', 'BLE 5.0', 'AES-GCM', 'Python', 'MQTT'],
  teamSkills: ['Python', 'React', 'C/C++', 'BLE', 'MQTT', 'Machine Learning Basics'],
  covered: ['TinyML', 'ARM Cortex-M4', 'C/C++ Embedded', 'BLE 5.0', 'AES-GCM', 'Python', 'MQTT'],
  deficits: [],
  coverageLabel: 'Team covers 7 of 7 required skills (100%)',
  coveragePct: 100,
  successBanner: '100% Team Skill Coverage — No gaps detected!',
};

export default function SkillGapAnalysis() {
  const navigate = useNavigate();
  const [scenario, setScenario] = useState<'bioshield' | 'ecg'>('bioshield');

  const data = scenario === 'bioshield' ? bioShieldScenario : ecgScenario;
  const isBio = scenario === 'bioshield';

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Skill Gap Analysis</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Team readiness evaluation (ΔK = K<sub>req</sub> \ K<sub>team</sub>) for your capstone project
          </p>
        </div>
        {/* Toggle buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setScenario('bioshield')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
              isBio
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            BioShield AI Project
          </button>
          <button
            type="button"
            onClick={() => setScenario('ecg')}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
              !isBio
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            ECG Healthcare Project
          </button>
        </div>
      </div>

      {/* Scenario banner */}
      {isBio ? (
        <div className="flex items-start gap-3 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-2xl">
          <AlertTriangle className="text-[#DC2626] mt-0.5 flex-shrink-0" size={18} />
          <div>
            <p className="font-semibold text-[#991B1B] text-sm">{bioShieldScenario.criticalBanner}</p>
            <p className="text-xs text-[#991B1B] mt-0.5">
              Your team lacks specialized bioinformatics expertise required for this project. Consider finding a co-advisor.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl">
          <CheckCircle className="text-[#059669] mt-0.5 flex-shrink-0" size={18} />
          <p className="font-semibold text-[#065F46] text-sm">{ecgScenario.successBanner}</p>
        </div>
      )}

      {/* Team Readiness Score */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
        <h2 className="text-base font-semibold text-[#0F172A] mb-4">Team Readiness Score (R<sub>team</sub>)</h2>
        <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
          <div className="bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0]">
            <ScoreRing
              score={data.teamReadiness}
              size={120}
              strokeWidth={10}
              label="Readiness"
            />
          </div>
          <div className="flex-1 min-w-48 space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#64748B]">Competency Coverage</span>
                <span className="font-semibold text-[#0F172A]">{data.coveragePct}%</span>
              </div>
              <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    data.coveragePct >= 80 ? 'bg-[#059669]' :
                    data.coveragePct >= 50 ? 'bg-[#2563EB]' : 'bg-[#EF4444]'
                  }`}
                  style={{ width: `${data.coveragePct}%` }}
                />
              </div>
            </div>
            <p className="text-sm font-medium text-[#334155]">{data.coverageLabel}</p>
            {isBio && (
              <div className="text-xs text-[#64748B] space-y-0.5">
                <p>Formula: R<sub>team</sub> = |K<sub>team</sub> ∩ K<sub>req</sub>| / |K<sub>req</sub>| × 100</p>
                <p>= 2 ∩ 7 / 7 × 100 = <strong className="text-[#0F172A]">28.6%</strong></p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Required Skills */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">
          Required Skills (K<sub>req</sub>)
        </h2>
        <div className="flex flex-wrap gap-2">
          {data.required.map(skill => (
            <SkillChip
              key={skill}
              skill={skill}
              variant={data.covered.includes(skill) ? 'matched' : 'missing'}
            />
          ))}
        </div>
        <p className="text-xs text-[#64748B] mt-3">
          Green badges are covered by team; red badges are deficit gaps.
        </p>
      </div>

      {/* Team Skills */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">
          Team Skills (K<sub>team</sub>) — Abu Zafor & Anamul Haque
        </h2>
        <div className="flex flex-wrap gap-2">
          {data.teamSkills.map(skill => (
            <SkillChip key={skill} skill={skill} variant="matched" />
          ))}
        </div>
      </div>

      {/* Deficits */}
      {isBio && (
        <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
          <h2 className="text-sm font-semibold text-[#0F172A] mb-3">
            Skill Deficits (ΔK = K<sub>req</sub> \ K<sub>team</sub>)
          </h2>
          <div className="flex flex-wrap gap-2">
            {bioShieldScenario.deficits.map(skill => (
              <SkillChip key={skill} skill={skill} variant="missing" />
            ))}
          </div>
          <p className="text-xs text-[#DC2626] mt-3 font-medium">
            {bioShieldScenario.deficits.length} critical gaps — a co-advisor with bioinformatics expertise is strongly recommended.
          </p>
        </div>
      )}

      {/* Find Co-Advisor CTA */}
      {isBio && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate('/student/co-advisor')}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            Find Co-Advisor
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {!isBio && (
        <div className="card p-5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-[#059669] flex-shrink-0" size={22} />
              <div>
                <p className="font-semibold text-[#0F172A] text-sm">Your team is fully equipped!</p>
                <p className="text-xs text-[#065F46] mt-0.5">
                  All 7 required skills for EdgeShield ECG are covered. You can proceed to send proposals directly.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/discovery')}
              className="btn-secondary text-xs px-4 py-2 shrink-0"
            >
              Find Advisor <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
