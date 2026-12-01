import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle, AlertTriangle, User, Info, X, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';
import { mockExperts } from '../../data/mockData';

const drTanvir = mockExperts.find(e => e.id === 'exp-2')!;
const engSakib = mockExperts.find(e => e.id === 'exp-4')!;

const chartData = [
  { name: 'Without Dr. Tanvir', coverage: 40 },
  { name: 'With Dr. Tanvir', coverage: 92 },
];

export default function CoAdvisorOptimizer() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePropose = async () => {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    setSubmitting(false);
    setModalOpen(false);
    toast.success('Co-advisory proposal sent to Dr. Tanvir Ahmed.');
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Co-Advisor Optimizer</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Set-cover optimization to maximize team skill coverage with minimal supervisory overhead
        </p>
      </div>

      {/* Current State Info */}
      <div className="card p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-[#D97706] flex-shrink-0 mt-0.5" size={18} />
          <div>
            <p className="font-semibold text-[#92400E] text-sm">Current Coverage: 40%</p>
            <p className="text-xs text-[#92400E] mt-0.5">
              BioShield AI project — Your team (Abu Zafor + Anamul) + primary advisor covers 40% of required bioinformatics skills.
              The optimizer identified 1 optimal co-advisor to maximize coverage.
            </p>
          </div>
        </div>
      </div>

      {/* Primary Recommendation */}
      <div className="card p-5 sm:p-6 bg-white border border-[#BFDBFE] rounded-2xl space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="status-badge-primary">
            Optimal Co-Advisor Match
          </span>
        </div>

        {/* Advisor header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8] font-bold text-lg shrink-0">
            {drTanvir.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-[#0F172A] text-lg">{drTanvir.name}</h2>
            <p className="text-xs text-[#64748B]">{drTanvir.title} · {drTanvir.department}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="status-badge-primary">
                h-index {drTanvir.hIndex}
              </span>
              <span className="status-badge-available">
                <Star size={11} className="fill-current" /> {drTanvir.rating}
              </span>
            </div>
          </div>
        </div>

        {/* Impact statement */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-sm text-[#334155]">
            Adding <span className="font-semibold text-[#0F172A]">Dr. Tanvir Ahmed</span> increases team coverage from{' '}
            <span className="text-[#DC2626] font-semibold">40%</span> to{' '}
            <span className="text-[#059669] font-semibold">92%</span>.
          </p>
        </div>

        {/* Skills this advisor brings */}
        <div>
          <p className="text-xs font-medium text-[#64748B] mb-2">
            Skills this advisor contributes
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['scRNA-seq', 'Genomic Annotation', 'Bioinformatics Pipelines', 'Nextflow', 'GNN', 'CRISPR Analysis'].map((skill) => (
              <span key={skill} className="skill-chip-matched">{skill}</span>
            ))}
          </div>
        </div>

        {/* Before / After coverage bar */}
        <div>
          <p className="text-xs font-medium text-[#64748B] mb-3">
            Coverage Comparison
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#64748B]">Without Co-Advisor</span>
                <span className="font-semibold text-[#DC2626]">40%</span>
              </div>
              <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div className="h-full bg-[#EF4444] rounded-full" style={{ width: '40%' }} />
              </div>
            </div>
            <ArrowRight size={16} className="text-[#2563EB] flex-shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#64748B]">With Dr. Tanvir</span>
                <span className="font-semibold text-[#059669]">92%</span>
              </div>
              <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div className="h-full bg-[#059669] rounded-full transition-all duration-1000" style={{ width: '92%' }} />
              </div>
            </div>
          </div>
          <p className="text-xs text-[#64748B] mt-3">
            Remaining gap after adding Dr. Tanvir: <span className="skill-chip-missing ml-1">CRISPR Analysis</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-primary w-full py-2.5 text-sm"
        >
          <User size={16} />
          Propose Co-Advisory Collaboration
        </button>
      </div>

      {/* Simulation Chart */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-4">Coverage Simulation</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12, fill: '#64748B' }} />
            <Tooltip formatter={(value: any) => [`${value}%`, 'Coverage']} />
            <Bar dataKey="coverage" radius={[6, 6, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 0 ? '#EF4444' : '#059669'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-6 mt-3 text-xs text-[#64748B]">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block" />Without Dr. Tanvir (40%)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block" />With Dr. Tanvir (92%)</span>
        </div>
      </div>

      {/* Not Recommended card */}
      <div className="card p-4 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-2xl">
        <div className="flex items-start gap-3">
          <Info className="text-[#64748B] flex-shrink-0 mt-0.5" size={17} />
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              {engSakib.name} (Cloud DevOps)
            </p>
            <p className="text-xs text-[#64748B] mt-0.5">
              Adding Engr. Sakib adds <strong>0% biological coverage</strong> — not recommended for this deficit.
              His skills (AWS, Kubernetes, Docker) do not overlap with BioShield AI requirements.
            </p>
          </div>
        </div>
      </div>

      {/* Proposal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#0F172A]">Confirm Co-Advisory Proposal</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-lg hover:bg-[#F1F5F9]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 mb-6">
              <p className="text-xs text-[#64748B]">
                You are proposing a co-advisory collaboration with:
              </p>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                <p className="font-semibold text-sm text-[#0F172A]">{drTanvir.name}</p>
                <p className="text-xs text-[#64748B]">{drTanvir.title} · {drTanvir.department}</p>
              </div>
              <div className="flex items-start gap-2.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3.5">
                <CheckCircle size={15} className="text-[#2563EB] mt-0.5 flex-shrink-0" />
                <p className="text-xs text-[#334155]">
                  This proposal will be sent for review. Dr. Tanvir Ahmed will have 7 days to respond.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 btn-secondary py-2 text-xs"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePropose}
                className="flex-1 btn-primary py-2 text-xs"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </>
                ) : 'Send Proposal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center pt-2 gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => navigate('/student/skill-gap')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:underline"
        >
          <ArrowLeft size={14} /> Back to Skill Gap Analysis
        </button>
        <button
          type="button"
          onClick={() => navigate('/student/proposal-modal')}
          className="btn-secondary text-xs px-4 py-2"
        >
          Go to Proposal Composer <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
