import React, { useState } from 'react';
import { Award, CheckCircle2, XCircle, ExternalLink, BookOpen, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PendingFaculty {
  id: string;
  name: string;
  email: string;
  dept: string;
  title: string;
  pubsCount: number;
  hIndex: number;
  submittedAt: string;
}

export const FacultyVerification: React.FC = () => {
  const [pendingList, setPendingList] = useState<PendingFaculty[]>([
    {
      id: 'f-1',
      name: 'Md. Shohel Arman',
      email: 'shohel.arman@diu.edu.bd',
      dept: 'Software Engineering',
      title: 'Assistant Professor',
      pubsCount: 18,
      hIndex: 7,
      submittedAt: 'Nov 09, 2026',
    },
    {
      id: 'f-2',
      name: 'Dr. Nadia Sultana',
      email: 'nadia.cse@diu.edu.bd',
      dept: 'Computer Science',
      title: 'Senior Lecturer',
      pubsCount: 11,
      hIndex: 5,
      submittedAt: 'Nov 10, 2026',
    },
  ]);

  const [selectedFaculty, setSelectedFaculty] = useState<PendingFaculty | undefined>(pendingList[0]);
  const [selectedTier, setSelectedTier] = useState<1 | 2 | 3>(1);
  const [justification, setJustification] = useState(
    'Reviewed 18 publications on Scholar, h-index 7 confirmed. Promoted to verified Tier 1 capstone advisor.'
  );

  const handleApprove = () => {
    if (!selectedFaculty) return;
    toast.success(`${selectedFaculty.name} verified as Tier ${selectedTier} Advisor.`);
    const next = pendingList.filter((f) => f.id !== selectedFaculty.id);
    setPendingList(next);
    setSelectedFaculty(next[0]);
  };

  const handleReject = () => {
    if (!selectedFaculty) return;
    toast.error('Faculty accreditation rejected. Notification sent with revision note.');
    const next = pendingList.filter((f) => f.id !== selectedFaculty.id);
    setPendingList(next);
    setSelectedFaculty(next[0]);
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
          <Award className="text-[#2563EB]" size={22} />
          Faculty Accreditation & Verification Queue
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Verify academic credentials, publication citations, and assign institutional tier weight
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Left Column: Pending List */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">
            Pending Submissions ({pendingList.length})
          </h2>

          <div className="space-y-2">
            {pendingList.map((fac) => (
              <button
                key={fac.id}
                type="button"
                onClick={() => setSelectedFaculty(fac)}
                className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                  selectedFaculty?.id === fac.id
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20'
                    : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-[#0F172A]">{fac.name}</span>
                  <span className="text-[10px] text-[#64748B] font-mono">{fac.submittedAt}</span>
                </div>
                <p className="text-[11px] text-[#64748B]">{fac.title} · {fac.dept}</p>
                <div className="flex gap-3 text-[10px] text-[#2563EB] font-mono mt-1 font-semibold">
                  <span>{fac.pubsCount} Pubs</span>
                  <span>h-index: {fac.hIndex}</span>
                </div>
              </button>
            ))}

            {pendingList.length === 0 && (
              <div className="p-6 text-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                All pending submissions reviewed.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Verification Review & Tier Selection */}
        <div className="lg:col-span-2 card p-6 space-y-5">
          {!selectedFaculty ? (
            <div className="py-16 text-center space-y-2">
              <CheckCircle2 size={32} className="text-[#059669] mx-auto" />
              <h3 className="text-base font-semibold text-[#0F172A]">Verification queue cleared</h3>
              <p className="text-xs text-[#64748B]">No remaining faculty accreditation applications await review.</p>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-start pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">{selectedFaculty.name}</h3>
                  <p className="text-xs text-[#64748B]">{selectedFaculty.title} · {selectedFaculty.dept}</p>
                  <p className="text-[11px] font-mono text-[#64748B] mt-0.5">{selectedFaculty.email}</p>
                </div>
                <a
                  href="#scholar"
                  className="text-xs text-[#2563EB] hover:underline flex items-center gap-1 font-semibold"
                >
                  Verify on Google Scholar <ExternalLink size={12} />
                </a>
              </div>

              {/* Tier Selector */}
              <div className="space-y-2.5">
                <label className="label">
                  Assign Institutional Verification Tier
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { tier: 1, title: 'Tier 1: Associate', desc: '< 10 pubs, h < 5' },
                    { tier: 2, title: 'Tier 2: Senior', desc: '10–25 pubs, h 5–15' },
                    { tier: 3, title: 'Tier 3: Chair', desc: '> 25 pubs, h > 15' },
                  ].map((t) => (
                    <button
                      key={t.tier}
                      type="button"
                      onClick={() => setSelectedTier(t.tier as 1 | 2 | 3)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        selectedTier === t.tier
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#0F172A] ring-2 ring-[#2563EB]/20'
                          : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span className="text-xs font-bold block">{t.title}</span>
                      <span className="text-[10px] text-[#64748B] block mt-0.5">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mandatory Justification Note */}
              <div className="space-y-1.5">
                <label className="label">Institutional Justification Rationale (Mandatory for Audit Trail)</label>
                <textarea
                  rows={3}
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  className="input text-xs leading-relaxed"
                  required
                />
              </div>

              {/* Decision Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E8F0]">
                <button
                  onClick={handleReject}
                  className="btn-danger text-xs px-4 py-2"
                >
                  <XCircle size={14} /> Reject Accreditation
                </button>
                <button
                  onClick={handleApprove}
                  className="btn-primary text-xs px-5 py-2"
                >
                  <CheckCircle2 size={14} /> Approve & Grant Tier {selectedTier}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyVerification;

