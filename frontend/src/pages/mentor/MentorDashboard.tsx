import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Clock, Users, Calendar, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import SkillChip from '../../components/shared/SkillChip';
import MetricCard from '../../components/shared/MetricCard';

export const MentorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { experts } = useApp();
  const mentor = experts[3]; // Engr. Sakib Al Hasan
  const [requestStatus, setRequestStatus] = useState<'pending' | 'accepted' | 'declined'>('pending');

  const mentorInitials = mentor.name
    .split(' ')
    .filter((n) => !n.endsWith('.'))
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header Banner */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-lg font-bold text-[#3730A3] shrink-0">
            {mentorInitials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-[#0F172A]">{mentor.name}</h1>
              <span className="status-badge-secondary">
                Industry Mentor
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {mentor.title} · TechBridge Ltd. · 12+ Years Enterprise Architecture
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Track: Cloud Architecture, Kubernetes, DevOps, CI/CD
            </p>
          </div>
        </div>

        <div className="bg-[#F8FAFC] px-4 py-3 rounded-xl border border-[#E2E8F0] min-w-[210px] shrink-0">
          <span className="text-[11px] font-medium text-[#64748B] block">Mentorship Bandwidth</span>
          <span className="text-base font-bold text-[#0F172A]">
            {mentor.slotsUsed + (requestStatus === 'accepted' ? 1 : 0)} of {mentor.slotsTotal} Active Teams
          </span>
          <span className="text-[11px] text-[#64748B] block mt-0.5">Weekend & Evening Consultation</span>
        </div>
      </div>

      {/* Mentor KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Practitioner Track"
          value="Enterprise Cloud"
          badge="12+ Yrs Exp"
          subtext="Kubernetes, Terraform & CI/CD Pipelines"
          variant="lavender"
          icon={<Briefcase size={17} />}
        />
        <MetricCard
          label="Active Co-Supervision"
          value={`${mentor.slotsUsed + (requestStatus === 'accepted' ? 1 : 0)} of ${mentor.slotsTotal} Groups`}
          badge={requestStatus === 'accepted' ? 'Active' : '1 Slot Open'}
          subtext="Co-advising Team EdgeShield on IoT Cloud"
          variant="mint"
          icon={<Users size={17} />}
        />
        <MetricCard
          label="Monthly Commitment"
          value="4 Hours"
          badge="Evenings & Weekends"
          subtext="Direct architectural guidance & review"
          variant="blue"
          icon={<Clock size={17} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Request Queue & Industry Skill Toolchain */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
              <Briefcase size={17} className="text-[#2563EB]" />
              Industry Co-Supervision Requests ({requestStatus === 'pending' ? '1 Inbound' : '0 Inbound'})
            </h2>

            <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="status-badge-secondary">
                      Cloud Architecture Co-Advising
                    </span>
                    <span className="text-xs text-[#64748B]">Team EdgeShield</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    EdgeShield: Cloud MQTT-over-TLS Ingestion & Terraform Deployment
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    Student lead Abu Zafor requested 2 hours/month architectural review for AWS IoT Core vs Mosquitto on Kubernetes cluster.
                  </p>
                </div>
                <span className="status-badge-available shrink-0">89% Fit</span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] flex-wrap gap-2">
                <span className="text-xs text-[#64748B] font-mono">Suggested Slot: Saturday 20:00</span>
                {requestStatus === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestStatus('declined');
                        toast('Co-supervision request declined.');
                      }}
                      className="btn-secondary text-xs py-1.5 px-3"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestStatus('accepted');
                        toast.success('Co-supervision accepted! Added to active groups.');
                      }}
                      className="btn-primary text-xs py-1.5 px-3.5"
                    >
                      Accept Co-Supervision
                    </button>
                  </div>
                ) : (
                  <span className={requestStatus === 'accepted' ? 'status-badge-available' : 'status-badge-neutral'}>
                    {requestStatus === 'accepted' ? 'Accepted' : 'Declined'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="card p-5 sm:p-6 space-y-3 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Verified Industry Skill Toolchain
            </h2>
            <div className="flex flex-wrap gap-2">
              {mentor.skills.map((s) => (
                <SkillChip key={s} skill={s} variant="neutral" />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Office Hours & Onboarding Link */}
        <div className="space-y-6">
          <div className="card p-5 space-y-3.5 bg-white border border-[#E2E8F0] rounded-2xl">
            <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
              <Calendar size={16} className="text-[#2563EB]" />
              Evening Consultation Slots
            </h2>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                <span className="font-medium text-[#0F172A]">Friday (19:00 – 19:30)</span>
                <span className="status-badge-available">Open</span>
              </div>
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                <span className="font-medium text-[#0F172A]">Saturday (20:00 – 20:30)</span>
                <span className="status-badge-available">Open</span>
              </div>
            </div>
          </div>

          <div className="card p-5 space-y-3 bg-[#EEF2FF] border border-[#C7D2FE] rounded-2xl">
            <h3 className="text-sm font-semibold text-[#3730A3]">
              Mentor Onboarding Wizard
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              Adjust your verified company credentials, Git toolchains, or availability windows.
            </p>
            <button
              type="button"
              onClick={() => navigate('/mentor/onboarding')}
              className="btn-lavender text-xs w-full justify-center py-2.5"
            >
              Launch Onboarding Wizard <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentorDashboard;

