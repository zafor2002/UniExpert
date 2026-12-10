import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Plus, AlertTriangle, Search, Sparkles, RefreshCw, Award } from 'lucide-react';
import { toast } from 'react-hot-toast';
import SkillChip from '../../components/shared/SkillChip';
import PageHeader from '../../components/shared/PageHeader';
import { api, errorText } from '../../api/client';

interface Skill {
  id: string;
  name: string;
  importance: number;
}

const AUTOCOMPLETE_SUGGESTIONS = [
  'Python', 'React', 'Docker', 'Kubernetes', 'TensorFlow', 'PyTorch',
  'TypeScript', 'Go', 'Rust', 'Java', 'FreeRTOS', 'FPGA', 'CUDA',
  'AWS', 'GCP', 'Azure', 'MongoDB', 'PostgreSQL', 'Redis', 'YOLO',
  'scRNA-seq', 'CRISPR Analysis', 'GNN', 'Solidity', 'Zero-Knowledge Proofs',
  'Spring Boot', 'Terraform', 'Nextflow', 'UML / SysML', 'Agile / Scrum'
];

function importanceLabel(val: number): string {
  if (val >= 0.75) return 'High';
  if (val >= 0.5) return 'Medium';
  return 'Low';
}

const EntityReview: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState(() => sessionStorage.getItem('uniexpert_title') ?? '');
  const [problem, setProblem] = useState(() => sessionStorage.getItem('uniexpert_problem') ?? '');
  const [extracted, setExtracted] = useState<any>(() => {
    try {
      return JSON.parse(sessionStorage.getItem('uniexpert_extracted') || 'null');
    } catch {
      return null;
    }
  });
  const toSkills = (names: string[] = []): Skill[] =>
    names.map((name, i) => ({ id: `s-${i}-${name}`, name, importance: i < 3 ? 1.0 : 0.8 }));
  const [skills, setSkills] = useState<Skill[]>(() => toSkills(extracted?.prerequisite_skills));
  const domains: string[] = extracted?.all_domains ?? [];

  const [isExtracting, setIsExtracting] = useState(false);
  const [addInput, setAddInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const handleExtractWithAi = async () => {
    if (!problem.trim()) {
      toast.error('Please enter a problem statement to analyze.');
      return;
    }
    setIsExtracting(true);
    try {
      const data = await api.extractEntities(title, problem);
      setExtracted(data);
      setSkills(toSkills(data.prerequisite_skills));
      sessionStorage.setItem('uniexpert_title', title);
      sessionStorage.setItem('uniexpert_problem', problem);
      sessionStorage.setItem('uniexpert_extracted', JSON.stringify(data));
      toast.success(`Found ${data.all_domains?.length ?? 0} domains and ${data.prerequisite_skills?.length ?? 0} skills`);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setIsExtracting(false);
    }
  };

  const filtered = AUTOCOMPLETE_SUGGESTIONS.filter(
    (s) =>
      addInput.length > 0 &&
      s.toLowerCase().includes(addInput.toLowerCase()) &&
      !skills.find((sk) => sk.name.toLowerCase() === s.toLowerCase()),
  );

  const addSkill = (name: string) => {
    if (!name.trim()) return;
    if (skills.find((s) => s.name.toLowerCase() === name.trim().toLowerCase())) return;
    setSkills((prev) => [
      ...prev,
      { id: `s${Date.now()}`, name: name.trim(), importance: 0.8 },
    ]);
    setAddInput('');
    setShowSuggestions(false);
  };

  const removeSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  const updateImportance = (id: string, val: number) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, importance: val } : s)));
  };

  const handleSearch = () => {
    sessionStorage.setItem('uniexpert_title', title);
    sessionStorage.setItem('uniexpert_problem', problem);
    sessionStorage.setItem('uniexpert_skills', JSON.stringify(skills.map(({ name, importance }) => ({ name, importance }))));
    navigate(`/student/discovery?q=${encodeURIComponent(title || problem)}`);
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="Review Extracted Skills"
        description="Review extracted domains and prerequisite technical skills before ranking advisors."
      />

      {/* Interactive Title & Description Input Box */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
            <Sparkles size={15} className="text-[#2563EB]" />
            Project statement
          </span>
          <span className="text-xs font-mono text-[#64748B]">
            {problem.length} characters
          </span>
        </div>

        <div>
          <label className="label">Project Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Scalable Single-Cell RNA Sequencing Analysis via scRNA-seq"
            className="input w-full text-sm font-medium text-[#0F172A]"
          />
        </div>

        <div>
          <label className="label">Problem Statement / Technical Description</label>
          <textarea
            rows={3}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="Describe the capstone problem statement, hardware constraints, datasets, and proposed algorithms..."
            className="input w-full text-sm text-[#334155] leading-relaxed resize-y"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleExtractWithAi}
            disabled={isExtracting || !problem.trim()}
            className="btn-primary text-xs px-4 py-2"
          >
            {isExtracting ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Reading…</span>
              </>
            ) : (
              <>
                <Brain size={15} />
                <span>Extract skills again</span>
              </>
            )}
          </button>
        </div>
      </div>

      {extracted?.complexity_level && (
        <div className="card p-5 flex items-center gap-3.5">
          <Award size={20} className="text-[#2563EB] shrink-0" />
          <p className="text-sm text-[#475569]">
            Estimated complexity: <strong className="text-[#0F172A]">{extracted.complexity_label}</strong> (level {extracted.complexity_level} of 5)
          </p>
        </div>
      )}

      {domains.length > 0 && (
        <div className="card p-5 sm:p-6">
          <h2 className="text-sm mb-3">Detected domains</h2>
          <div className="flex flex-wrap gap-2">
            {domains.map((d) => <span key={d} className="status-badge-primary">{d}</span>)}
          </div>
        </div>
      )}

      {/* Extracted Skills */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#4F46E5]" />
          Required skills and their importance
        </h2>

        {skills.length === 0 && (
          <div className="flex items-center gap-2 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl mb-4">
            <AlertTriangle size={15} className="text-[#DC2626]" />
            <span className="text-xs text-[#991B1B] font-medium">
              At least one technical skill is required for matching.
            </span>
          </div>
        )}

        <div className="space-y-2.5">
          {skills.map((sk) => {
            const label = importanceLabel(sk.importance);
            const labelColor =
              label === 'High'
                ? 'text-[#0F172A] font-semibold'
                : label === 'Medium'
                ? 'text-[#334155]'
                : 'text-[#64748B]';
            return (
              <div
                key={sk.id}
                className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <SkillChip skill={sk.name} variant="matched" onRemove={() => removeSkill(sk.id)} />
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs w-14 text-right ${labelColor}`}>{label}</span>
                  <input
                    type="range"
                    min={0.3}
                    max={1.0}
                    step={0.1}
                    value={sk.importance}
                    onChange={(e) => updateImportance(sk.id, parseFloat(e.target.value))}
                    className="w-28 accent-[#2563EB]"
                    aria-label={`Importance for ${sk.name}`}
                  />
                  <span className="text-xs font-mono text-[#64748B] w-8">{sk.importance.toFixed(1)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add skill */}
        <div className="mt-4 relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={addInput}
                onChange={(e) => {
                  setAddInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addSkill(addInput);
                }}
                placeholder="Add a custom prerequisite skill…"
                className="input pl-10 w-full"
              />
              {showSuggestions && filtered.length > 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-[#E2E8F0] rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filtered.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onMouseDown={() => addSkill(s)}
                      className="w-full text-left px-4 py-2 text-xs hover:bg-[#EFF6FF] text-[#334155] transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => addSkill(addInput)}
              disabled={!addInput.trim()}
              className="btn-primary px-4 text-xs"
            >
              <Plus size={15} />
              Add
            </button>
          </div>
        </div>
      </div>

      <button type="button" onClick={handleSearch} disabled={skills.length === 0} className="btn-primary w-full py-3 text-sm">
        <Search size={16} />
        <span>Confirm and find advisors</span>
      </button>
    </div>
  );
};

export default EntityReview;
