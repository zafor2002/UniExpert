import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Filter, RotateCcw, Users, BookOpen, GitCompare, Calendar, X, Sparkles, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import EmptyState from '../../components/shared/EmptyState';
import XAIDrawer from './XAIDrawer';
import { api } from '../../api/client';
import PageHeader from '../../components/shared/PageHeader';
import { saveMatchScores, DEMO_MATCH_SCORE, DEMO_PROJECT_TITLE } from '../../lib/matchScores';

// Fallback Match data
const MATCH_SCORES: Record<string, number> = {
  'exp-1': DEMO_MATCH_SCORE,
  'exp-2': 71,
  'exp-3': 82,
  'exp-4': 65,
  'exp-5': 58,
};

const MATCHED_SKILLS: Record<string, string[]> = {
  'exp-1': ['BLE 5.0', 'C/C++ Embedded', 'CNN', 'AES-GCM', 'ARM Cortex-M4', 'MQTT'],
  'exp-2': [],
  'exp-3': ['CNN'],
  'exp-4': [],
  'exp-5': [],
};

const AVATAR_COLORS = [
  'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
  'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
  'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]',
  'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]',
  'bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]',
];

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function tierBadge(tier: number) {
  if (tier === 1) return 'status-badge-primary';
  if (tier === 2) return 'status-badge-secondary';
  return 'status-badge-warning';
}

type AvailFilter = 'all' | 'available' | 'nearing';

interface Filters {
  departments: string[];
  tiers: number[];
  availability: AvailFilter;
  industryOnly: boolean;
}

const DEPARTMENTS = [
  'Software Engineering',
  'Computer Science',
  'Bioinformatics',
  'Data Science',
  'Cybersecurity',
  'Robotics & Automation',
  'Information Technology',
  'Pharmacy',
  'Industry'
];
const TIERS = [1, 2, 3];

const DEFAULT_FILTERS: Filters = {
  departments: [],
  tiers: [],
  availability: 'all',
  industryOnly: false,
};

const PAGE_SIZE = 10;

const AdvisorDiscovery: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { experts, compareList, addToCompare, removeFromCompare, clearCompare, vectorSearchOnline } = useApp();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [xaiExpertId, setXaiExpertId] = useState<string | null>(null);
  const [liveScores, setLiveScores] = useState<Record<string, number>>(MATCH_SCORES);
  const [liveMatchedSkills, setLiveMatchedSkills] = useState<Record<string, string[]>>(MATCHED_SKILLS);
  const [searchTopic, setSearchTopic] = useState(() => {
    const q = searchParams.get('q');
    return q || sessionStorage.getItem('uniexpert_title') || sessionStorage.getItem('uniexpert_problem') || DEMO_PROJECT_TITLE;
  });
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Synchronize when URL search param ?q= changes (e.g. from top navbar or direct URL)
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== searchTopic) {
      setSearchTopic(q);
    }
  }, [searchParams]);

  const handleTopicChange = (newTopic: string) => {
    setSearchTopic(newTopic);
    if (newTopic.trim()) {
      setSearchParams({ q: newTopic }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchAiMatches = async () => {
      try {
        setIsAiLoading(true);
        let skills: string[] = [];
        try {
          const stored = sessionStorage.getItem('uniexpert_skills');
          if (stored) skills = JSON.parse(stored);
        } catch (_) {}

        const results = await api.discoverAdvisors({
          title: searchTopic,
          problem_statement: searchTopic,
          team_skills: skills
        });
        if (isMounted && Array.isArray(results) && results.length > 0) {
          const scoreMap: Record<string, number> = {};
          const skillMap: Record<string, string[]> = {};
          results.forEach((r: any) => {
            scoreMap[r.id] = r.match_score;
            skillMap[r.id] = r.matched_skills || [];
          });
          setLiveScores(scoreMap);
          saveMatchScores(scoreMap);
          setLiveMatchedSkills(skillMap);
        }
      } catch (err) {
        console.debug('AI backend offline, using heuristic fallback', err);
      } finally {
        if (isMounted) setIsAiLoading(false);
      }
    };

    const timer = setTimeout(fetchAiMatches, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchTopic]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const toggleDept = (d: string) =>
    setFilters((f) => ({
      ...f,
      departments: f.departments.includes(d)
        ? f.departments.filter((x) => x !== d)
        : [...f.departments, d],
    }));

  const toggleTier = (t: number) =>
    setFilters((f) => ({
      ...f,
      tiers: f.tiers.includes(t) ? f.tiers.filter((x) => x !== t) : [...f.tiers, t],
    }));

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const filtered = experts
    .filter((e) => {
      if (filters.departments.length > 0 && !filters.departments.includes(e.department)) return false;
      if (filters.tiers.length > 0 && !filters.tiers.includes(e.tier)) return false;
      if (filters.availability === 'available' && e.quotaStatus !== 'available') return false;
      if (filters.availability === 'nearing' && e.quotaStatus !== 'nearing') return false;
      if (filters.industryOnly && !e.isIndustry) return false;
      return true;
    })
    .sort((a, b) => {
      const scoreB = liveScores[b.id] ?? MATCH_SCORES[b.id] ?? 50;
      const scoreA = liveScores[a.id] ?? MATCH_SCORES[a.id] ?? 50;
      return scoreB - scoreA;
    });

  const handleCompare = (expertId: string) => {
    if (compareList.includes(expertId)) {
      removeFromCompare(expertId);
      return;
    }
    if (compareList.length >= 3) {
      toast.error('You can compare a maximum of 3 candidates simultaneously.');
      return;
    }
    addToCompare(expertId);
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-5 pb-12">
      {/* BM25 banner */}
      {!vectorSearchOnline && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl">
          <AlertTriangle size={16} className="text-[#D97706] shrink-0" />
          <span className="text-xs text-[#92400E] font-medium">
            Vector search offline. Displaying keyword-matched results (
            <span className="font-mono font-semibold">BM25 fallback active</span>).
          </span>
        </div>
      )}

      <PageHeader
        title="Advisor Discovery"
        description={
          <>
            <span className="font-semibold text-[#0F172A]">
              {filtered.length} expert{filtered.length !== 1 ? 's' : ''} matched
            </span>{' '}
            — ranked by semantic and skill match
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="btn-secondary text-xs lg:hidden"
          >
            <Filter size={14} />
            {filtersOpen ? 'Hide filters' : 'Show filters'}
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Filter sidebar */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 shrink-0 card p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`}>
          <div className="flex items-center justify-between mb-5">
            <span className="font-semibold text-[#0F172A] flex items-center gap-1.5 text-sm">
              <Filter size={15} className="text-[#64748B]" />
              Filters
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#475569] hover:text-[#0F172A] font-medium flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]"
            >
              <RotateCcw size={11} />
              Reset
            </button>
          </div>

          {/* Department */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
              Department
            </p>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.departments.length === 0}
                  onChange={() => setFilters((f) => ({ ...f, departments: [] }))}
                  className="accent-[#2563EB] rounded"
                />
                <span className="text-xs text-[#334155]">All Departments</span>
              </label>
              {DEPARTMENTS.map((d) => (
                <label key={d} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.departments.includes(d)}
                    onChange={() => toggleDept(d)}
                    className="accent-[#2563EB] rounded"
                  />
                  <span className="text-xs text-[#334155]">{d}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Verification Tier */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
              Verification Tier
            </p>
            <div className="space-y-1.5">
              {TIERS.map((t) => (
                <label key={t} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.tiers.includes(t)}
                    onChange={() => toggleTier(t)}
                    className="accent-[#2563EB] rounded"
                  />
                  <span className="text-xs text-[#334155]">Tier {t}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
              Availability
            </p>
            <div className="space-y-1.5">
              {(['all', 'available', 'nearing'] as AvailFilter[]).map((opt) => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="availability"
                    checked={filters.availability === opt}
                    onChange={() => setFilters((f) => ({ ...f, availability: opt }))}
                    className="accent-[#2563EB]"
                  />
                  <span className="text-xs text-[#334155]">
                    {opt === 'all' ? 'All' : opt === 'available' ? 'Available Only' : 'Nearing Quota'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Industry Only toggle */}
          <div className="pt-3 border-t border-[#F1F5F9]">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-medium text-[#334155]">Industry Only</span>
              <button
                type="button"
                role="switch"
                aria-checked={filters.industryOnly}
                onClick={() => setFilters((f) => ({ ...f, industryOnly: !f.industryOnly }))}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 ${
                  filters.industryOnly ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                    filters.industryOnly ? 'translate-x-4.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>
          </div>

        </aside>

        {/* Main results column */}
        <div className="flex-1 min-w-0 space-y-5 w-full">
          {/* Dynamic AI Query Bar */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-card">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] shrink-0">
                <Sparkles size={17} />
              </div>
              <div className="flex-1 min-w-0">
                <label className="text-xs font-medium text-[#64748B] block mb-0.5">
                  AI Semantic Discovery Query
                </label>
                <input
                  type="text"
                  value={searchTopic}
                  onChange={(e) => handleTopicChange(e.target.value)}
                  placeholder="Type your capstone project title or problem statement to re-rank faculty in real time..."
                  className="w-full text-sm font-medium text-[#0F172A] bg-transparent focus:outline-none placeholder:font-normal placeholder:text-[#94A3B8]"
                />
              </div>
              {isAiLoading && (
                <span className="text-xs font-mono text-[#2563EB] animate-pulse shrink-0">Ranking...</span>
              )}
            </div>
          </div>

          {filtered.length === 0 && (
            <EmptyState
              icon={Users}
              title="No experts match your current filters"
              description="Try loosening your department, availability, or tier criteria to see matching faculty and industry mentors."
              action={{
                label: 'Reset All Filters',
                onClick: resetFilters,
              }}
            />
          )}

          {/* Expert cards */}
          <div className="space-y-4">
            {filtered.slice(0, visibleCount).map((expert, idx) => {
              const score = liveScores[expert.id] ?? MATCH_SCORES[expert.id] ?? 50;
              const matchedSkills = liveMatchedSkills[expert.id] ?? MATCHED_SKILLS[expert.id] ?? [];
              const isFull = expert.quotaStatus === 'full';
              const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
              const inCompare = compareList.includes(expert.id);

              return (
                <div
                  key={expert.id}
                  className={`card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl ${isFull ? 'opacity-75' : 'card-hover'}`}
                >
                  {isFull && (
                    <div className="flex items-center gap-2 mb-4 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl">
                      <AlertTriangle size={15} className="text-[#DC2626] shrink-0" />
                      <span className="text-xs text-[#991B1B] font-medium">
                        Supervisory Quota Full for Current Semester (Co-Advisory or Consultation Only)
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
                    {/* Avatar */}
                    <div
                      className={`${avatarColor} rounded-2xl w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-base font-bold shrink-0`}
                    >
                      {getInitials(expert.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-[#0F172A]">{expert.name}</h3>
                        <span className={tierBadge(expert.tier)}>
                          Tier {expert.tier} Verified
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {expert.title} · {expert.department}
                      </p>

                      {/* Quota badge */}
                      <div className="mt-2.5">
                        {isFull ? (
                          <span className="status-badge-danger">
                            {expert.slotsUsed} of {expert.slotsTotal} — Quota Full
                          </span>
                        ) : (
                          <span className="status-badge-available">
                            {expert.slotsUsed} of {expert.slotsTotal} slots used
                          </span>
                        )}
                      </div>

                      {/* Matched skills */}
                      {matchedSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {matchedSkills.map((sk) => (
                            <SkillChip key={sk} skill={sk} variant="matched" />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Score ring */}
                    <div className="shrink-0 bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0]">
                      <ScoreRing score={score} size={66} strokeWidth={6} label="Match" />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 mt-5 pt-4 border-t border-[#F1F5F9]">
                    <button
                      type="button"
                      onClick={() => setXaiExpertId(expert.id)}
                      className="btn-secondary text-xs px-3 py-1.5"
                    >
                      <BookOpen size={13} className="text-[#2563EB]" />
                      Why this match?
                    </button>

                    <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] transition-colors">
                      <input
                        type="checkbox"
                        checked={inCompare}
                        onChange={() => handleCompare(expert.id)}
                        className="accent-[#2563EB]"
                      />
                      <span className="text-xs font-medium text-[#475569] flex items-center gap-1">
                        <GitCompare size={13} />
                        Compare
                      </span>
                    </label>

                    <div className="ml-auto flex items-center gap-2">
                      {isFull && (
                        <button
                          type="button"
                          onClick={() => navigate('/student/consultation')}
                          className="btn-secondary text-xs px-3 py-1.5"
                        >
                          <Calendar size={13} />
                          Book Consultation
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => navigate(`/student/proposal-modal?expertId=${expert.id}`)}
                        className="btn-primary text-xs px-4 py-2"
                      >
                        Send Advisory Proposal
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length > visibleCount && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <button type="button" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)} className="btn-secondary text-xs px-5">
                Show more experts
              </button>
              <span className="text-xs text-[#64748B]">
                Showing {visibleCount} of {filtered.length}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Compare floating bar */}
      {compareList.length >= 2 && (
        <div className="fixed bottom-6 left-0 right-0 z-40 flex items-center justify-center pointer-events-none px-4">
          <div className="bg-white text-[#0F172A] border border-[#E2E8F0] px-5 py-3 rounded-2xl shadow-xl flex items-center gap-4 pointer-events-auto">
            <GitCompare size={17} className="text-[#2563EB]" />
            <span className="font-medium text-sm">
              Comparing {compareList.length} expert{compareList.length !== 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={() => navigate('/student/compare')}
              className="btn-primary text-xs px-4 py-2"
            >
              Compare Now
            </button>
            <button
              type="button"
              onClick={clearCompare}
              className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-lg hover:bg-[#F1F5F9] transition-colors"
              aria-label="Clear compare"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* XAI Drawer */}
      <XAIDrawer
        expertId={xaiExpertId}
        score={xaiExpertId ? (liveScores[xaiExpertId] ?? MATCH_SCORES[xaiExpertId]) : undefined}
        matchedSkills={xaiExpertId ? (liveMatchedSkills[xaiExpertId] ?? MATCHED_SKILLS[xaiExpertId]) : undefined}
        title={searchTopic}
        onClose={() => setXaiExpertId(null)}
      />
    </div>
  );
};

export default AdvisorDiscovery;
