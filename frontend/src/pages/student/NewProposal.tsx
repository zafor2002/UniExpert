import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Zap, Lock, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { mockECGProblemStatement } from '../../data/mockData';
import { api } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';

const MAX_CHARS = 5000;
const MIN_CHARS = 50;
const WARN_CHARS = 4500;

function getCharCountIndicator(count: number) {
  if (count === 0) return null;
  if (count < MIN_CHARS) {
    return {
      color: 'text-red-600',
      bg: 'bg-red-500',
      msg: 'Minimum 50 characters required',
      icon: <AlertCircle size={14} className="text-red-600" />,
    };
  }
  if (count >= MIN_CHARS && count < WARN_CHARS) {
    return {
      color: 'text-green-600',
      bg: 'bg-green-500',
      msg: null,
      icon: <CheckCircle size={14} className="text-green-600" />,
    };
  }
  if (count >= WARN_CHARS && count < MAX_CHARS) {
    return {
      color: 'text-amber-600',
      bg: 'bg-amber-500',
      msg: 'Approaching character limit',
      icon: <AlertTriangle size={14} className="text-amber-600" />,
    };
  }
  return {
    color: 'text-red-600',
    bg: 'bg-red-500',
    msg: 'Character limit reached',
    icon: <AlertCircle size={14} className="text-red-600" />,
  };
}

const NewProposal: React.FC = () => {
  const navigate = useNavigate();
  const { addProposal } = useApp();
  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);

  const charCount = problem.length;
  const indicator = getCharCountIndicator(charCount);
  const barWidth = Math.min((charCount / MAX_CHARS) * 100, 100);
  const isValid = charCount >= MIN_CHARS;

  const handleAnalyze = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const extracted = await api.extractEntities(title, problem);
      sessionStorage.setItem('uniexpert_problem', problem);
      sessionStorage.setItem('uniexpert_title', title);
      sessionStorage.setItem('uniexpert_extracted', JSON.stringify(extracted));
    } catch (err) {
      console.debug('Fallback to local mock parsing', err);
      sessionStorage.setItem('uniexpert_problem', problem);
      sessionStorage.setItem('uniexpert_title', title);
    } finally {
      setLoading(false);
      navigate('/student/entity-review');
    }
  };

  const handleLoadSample = () => {
    setProblem(mockECGProblemStatement);
    if (!title) setTitle('EdgeShield: BLE-Based ECG Monitoring with TinyML Anomaly Detection');
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 pb-12">
      <PageHeader
        title="New Proposal"
        description="Describe your capstone problem in plain language to extract prerequisite skills and match advisors."
        icon={<FileText size={20} />}
      />

      <div className="card p-5 sm:p-6 space-y-5 bg-white border border-[#E2E8F0] rounded-2xl">
        {/* Title */}
        <div>
          <label className="label">
            Project Title <span className="text-[#94A3B8] font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. EdgeShield: BLE ECG Monitoring System"
            className="input w-full"
          />
        </div>

        {/* Problem statement */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">
              Problem Statement <span className="text-[#DC2626]">*</span>
            </label>
            <span
              className={`text-xs font-mono font-medium ${
                charCount >= MAX_CHARS
                  ? 'text-[#DC2626]'
                  : charCount >= WARN_CHARS
                  ? 'text-[#D97706]'
                  : charCount >= MIN_CHARS
                  ? 'text-[#059669]'
                  : 'text-[#94A3B8]'
              }`}
            >
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
            </span>
          </div>

          <textarea
            value={problem}
            onChange={(e) => {
              if (e.target.value.length <= MAX_CHARS) setProblem(e.target.value);
            }}
            rows={10}
            placeholder="Describe your capstone problem in detail. Include the technical context, goals, constraints, and required expertise areas..."
            className="input w-full resize-none font-mono text-sm leading-relaxed"
          />

          <div className="mt-2">
            <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  charCount >= MAX_CHARS
                    ? 'bg-[#DC2626]'
                    : charCount >= WARN_CHARS
                    ? 'bg-[#D97706]'
                    : charCount >= MIN_CHARS
                    ? 'bg-[#059669]'
                    : 'bg-[#94A3B8]'
                }`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>

          {indicator?.msg && (
            <div className="flex items-center gap-1.5 mt-2">
              {indicator.icon}
              <span className={`text-xs font-medium ${indicator.color}`}>{indicator.msg}</span>
            </div>
          )}
          {charCount >= MIN_CHARS && charCount < WARN_CHARS && (
            <div className="flex items-center gap-1.5 mt-2">
              <CheckCircle size={14} className="text-[#059669]" />
              <span className="text-xs font-medium text-[#059669]">Good length</span>
            </div>
          )}
        </div>

        {/* Load sample button */}
        <div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="btn-secondary text-xs px-4 py-2"
          >
            <Zap size={14} className="text-[#2563EB]" />
            Load Sample Problem (ECG Healthcare)
          </button>
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-2.5 p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
          <Lock size={15} className="text-[#64748B] mt-0.5 shrink-0" />
          <p className="text-xs text-[#475569] leading-relaxed text-justify">
            <span className="font-semibold text-[#0F172A]">Privacy note:</span> Proposals remain private until you submit them to an expert.
          </p>
        </div>

        {/* Analyze button */}
        <div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!isValid || loading}
            className="btn-primary w-full py-3 text-sm"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span>Analyzing problem formulation…</span>
              </>
            ) : !isValid ? (
              <span>Need at least 50 characters</span>
            ) : (
              <>
                <Zap size={16} />
                <span>Analyze Problem Formulation</span>
              </>
            )}
          </button>

          {loading && (
            <div className="mt-4 space-y-2 animate-pulse">
              <div className="h-3 bg-[#E2E8F0] rounded w-3/4" />
              <div className="h-3 bg-[#E2E8F0] rounded w-1/2" />
              <div className="h-3 bg-[#E2E8F0] rounded w-5/6" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewProposal;
