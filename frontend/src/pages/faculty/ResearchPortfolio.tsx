import React, { useState } from 'react';
import { 
  BookOpen, RefreshCw, Upload, CheckCircle2, AlertCircle, Award, 
  ExternalLink, FileSpreadsheet, ChevronRight, Lock, Check 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { mockPublications } from '../../data/mockData';
import type { Publication } from '../../types';

type SyncState = 'idle' | 'queued' | 'fetching' | 'parsing' | 'indexed' | 'failed';

export const ResearchPortfolio: React.FC = () => {
  const { experts } = useApp();
  const faculty = experts[0];

  const [orcid, setOrcid] = useState('0000-0002-1234-5678');
  const [scholarId, setScholarId] = useState('shohel_arman_diu');
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [publications, setPublications] = useState<Publication[]>(mockPublications);

  const startSync = () => {
    setSyncState('queued');
    setTimeout(() => {
      setSyncState('fetching');
      setTimeout(() => {
        setSyncState('parsing');
        setTimeout(() => {
          setSyncState('indexed');
          toast.success('Publications and citations synchronized from Google Scholar.');
        }, 1200);
      }, 1500);
    }, 1000);
  };

  const simulateFailure = () => {
    setSyncState('queued');
    setTimeout(() => {
      setSyncState('fetching');
      setTimeout(() => {
        setSyncState('failed');
        toast.error('Google Scholar API timeout. Please retry or upload a bibtex/CSV.');
      }, 1500);
    }, 800);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSyncState('indexed');
      toast.success(`Parsed ${file.name}: 18 publications indexed.`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Top Banner */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="status-badge-primary">
              Scholar Registry
            </span>
            <span className="text-xs text-[#64748B]">Automated Semantic Indexer</span>
          </div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Research Portfolio & Academic Profile</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Synchronizes publications with Qdrant vector database for problem statement matching
          </p>
        </div>

        <div className="bg-[#F8FAFC] px-4 py-3 rounded-xl border border-[#E2E8F0] shrink-0">
          <span className="text-[11px] text-[#64748B] font-medium block">Current Metrics</span>
          <span className="text-sm font-bold text-[#0F172A]">18 Papers · h-index 7 · 213 Citations</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Sync Controls & Tier Progression */}
        <div className="space-y-6">
          {/* ORCID & Scholar Sync Card */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
              <RefreshCw size={17} className="text-[#2563EB]" />
              External Scholar Sync
            </h2>

            <div className="space-y-3">
              <div>
                <label className="label">ORCID iD (Verified)</label>
                <input
                  type="text"
                  value={orcid}
                  onChange={(e) => setOrcid(e.target.value)}
                  className="input text-xs font-mono"
                />
              </div>

              <div>
                <label className="label">Google Scholar User ID</label>
                <input
                  type="text"
                  value={scholarId}
                  onChange={(e) => setScholarId(e.target.value)}
                  className="input text-xs font-mono"
                />
              </div>

              {/* Sync Progress Status */}
              {syncState !== 'idle' && syncState !== 'failed' && (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A] capitalize">
                      Status: {syncState}...
                    </span>
                    {syncState === 'indexed' ? (
                      <CheckCircle2 size={16} className="text-[#059669]" />
                    ) : (
                      <RefreshCw size={14} className="text-[#2563EB] animate-spin" />
                    )}
                  </div>

                  <div className="w-full bg-[#E2E8F0] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#2563EB] h-full transition-all duration-300"
                      style={{
                        width:
                          syncState === 'queued'
                            ? '25%'
                            : syncState === 'fetching'
                            ? '55%'
                            : syncState === 'parsing'
                            ? '85%'
                            : '100%',
                      }}
                    />
                  </div>
                  <span className="text-[11px] text-[#64748B] block font-mono">
                    {syncState === 'queued' && 'Queued in background task worker...'}
                    {syncState === 'fetching' && 'Connecting to Google Scholar sync proxy...'}
                    {syncState === 'parsing' && 'Extracting publication abstracts & BibTeX tags...'}
                    {syncState === 'indexed' && 'Vectorized & indexed in Qdrant successfully.'}
                  </span>
                </div>
              )}

              {/* Sync Failure State with CSV Upload */}
              {syncState === 'failed' && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#991B1B]">
                      <span className="font-semibold block">Scholar Sync Failure</span>
                      External citation gateway timed out. Retry or upload a BibTeX/CSV export.
                    </div>
                  </div>

                  <label className="btn-secondary text-xs w-full justify-center cursor-pointer py-2">
                    <FileSpreadsheet size={14} /> Upload Publications CSV
                    <input type="file" accept=".csv,.bib" onChange={handleCsvUpload} className="hidden" />
                  </label>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={startSync}
                  disabled={syncState === 'queued' || syncState === 'fetching' || syncState === 'parsing'}
                  className="btn-primary text-xs flex-1 justify-center py-2"
                >
                  <RefreshCw size={13} /> Sync Publications
                </button>
                <button
                  type="button"
                  onClick={simulateFailure}
                  className="btn-secondary text-xs py-2 px-2.5 text-[#64748B]"
                  title="Simulate network failure"
                >
                  Simulate Error
                </button>
              </div>
            </div>
          </div>

          {/* Credential Tier Progression Card */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <Award size={17} className="text-[#2563EB]" />
                Credential Tier
              </h2>
              <span className="status-badge-primary">
                Tier 2 Active
              </span>
            </div>

            <p className="text-xs text-[#64748B]">
              Departmental tier determines ranking weight w<sub>4</sub> and supervisory delegation limits
            </p>

            <div className="space-y-2.5 pt-1">
              {/* Tier 1 */}
              <div className="p-3.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#059669] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={13} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">Tier 1: Associate Faculty</span>
                    <span className="status-badge-available text-[11px]">Cleared</span>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">≥ 5 Publications · M.Sc. or Ph.D. enrolled</p>
                </div>
              </div>

              {/* Tier 2 */}
              <div className="p-3.5 rounded-xl border border-[#2563EB] bg-[#EFF6FF] flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5 font-semibold text-xs">
                  2
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">Tier 2: Senior Researcher</span>
                    <span className="status-badge-primary text-[11px]">Current</span>
                  </div>
                  <p className="text-[11px] text-[#475569] mt-0.5">
                    ≥ 15 Publications · h-index ≥ 6 · Ph.D. Completed
                  </p>
                </div>
              </div>

              {/* Tier 3 */}
              <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] opacity-80 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#E2E8F0] text-[#64748B] flex items-center justify-center shrink-0 mt-0.5">
                  <Lock size={12} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#475569]">Tier 3: Distinguished Chair</span>
                    <span className="text-[11px] text-[#64748B]">Locked</span>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    ≥ 25 Publications · h-index ≥ 12 · IEEE/ACM Senior Member
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (2 spans): Indexed Publications List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                  <BookOpen size={17} className="text-[#2563EB]" />
                  Indexed Academic Publications ({publications.length})
                </h2>
                <p className="text-xs text-[#64748B]">
                  Dense semantic embeddings indexed using FastEmbed / Qdrant HNSW
                </p>
              </div>
              <span className="text-xs font-mono text-[#64748B]">Sort: Citations (Desc)</span>
            </div>

            <div className="space-y-3">
              {publications.map((pub, idx) => (
                <div
                  key={pub.id}
                  className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#BFDBFE] transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-semibold text-[#0F172A]">
                        {idx + 1}. {pub.title}
                      </h3>
                      <p className="text-[11px] text-[#64748B] mt-0.5 font-medium">
                        {pub.venue} · <span className="font-mono">{pub.year}</span>
                      </p>
                    </div>
                    <span className="status-badge-primary font-mono shrink-0">
                      {pub.citations} Citations
                    </span>
                  </div>

                  <p className="text-xs text-[#475569] line-clamp-2">
                    "{pub.abstract || 'Demonstrated TinyML optimization on Cortex-M4 with real-time BLE latency constraints.'}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                    <span className="font-mono">DOI: 10.1109/TBME.2024.94021</span>
                    <a
                      href="#scholar"
                      onClick={(e) => { e.preventDefault(); toast('Opening external Scholar record'); }}
                      className="text-[#2563EB] font-medium hover:underline flex items-center gap-1"
                    >
                      View on Scholar <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResearchPortfolio;

