import React, { useState } from 'react';
import { Mail, Award, BookOpen, Globe, Share2, Upload, CheckCircle2, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import ScoreRing from '../../components/shared/ScoreRing';
import SkillChip from '../../components/shared/SkillChip';
import type { Student } from '../../types';

export const StudentProfile: React.FC = () => {
  const { currentUser } = useApp();
  const student = currentUser as Student;

  const [skills, setSkills] = useState<string[]>(student?.skills || ['Python', 'React', 'C/C++', 'BLE', 'MQTT', 'Machine Learning Basics']);
  const [newSkill, setNewSkill] = useState('');
  const [github, setGithub] = useState(student?.github || 'zafor2002');
  const [linkedin, setLinkedin] = useState(student?.linkedin || 'abu-zafor');
  const [cvName, setCvName] = useState<string | null>('Abu_Zafor_CV_2026.pdf');
  const [isEditing, setIsEditing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 5 MB limit
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File exceeds the 5 MB limit. Please compress or upload a smaller file.');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF documents are allowed for curriculum vitae.');
      return;
    }

    setCvName(file.name);
    toast.success('CV uploaded and parsed successfully.');
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error('Skill already present.');
      return;
    }
    setSkills([...skills, newSkill.trim()]);
    setNewSkill('');
    toast.success(`Skill "${newSkill.trim()}" added to student profile.`);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    toast.success('Student profile updated successfully.');
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Top Banner / Header */}
      <div className="card p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 bg-white border border-[#E2E8F0] rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-xl font-bold text-[#1D4ED8] shrink-0">
            {(student?.name || 'Student').split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="page-title">{student?.name || 'Abu Zafor'}</h1>
              <span className="status-badge-available">
                Active Student
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-1">
              Student ID: <span className="font-mono font-medium text-[#0F172A]">{student?.studentId || '232-35-331'}</span> · Batch {student?.batch || 41} (Section {student?.section || 'A'})
            </p>
            <p className="text-xs text-[#64748B] mt-0.5">
              Department of {student?.department || 'Software Engineering'} · Daffodil International University
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
          <ScoreRing score={student?.profileCompletion || 78} size={60} strokeWidth={6} />
          <div>
            <span className="text-xs text-[#64748B] font-medium block">Profile Score</span>
            <span className="text-sm font-semibold text-[#0F172A]">78% Complete</span>
            <span className="text-[11px] text-[#64748B] block">Add IEEE/ACM links to reach 100%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Left Column: Academic Credentials */}
        <div className="card p-5 sm:p-6 flex flex-col justify-between gap-5 bg-white border border-[#E2E8F0] rounded-2xl h-full">
          <div className="space-y-5">
          <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
            <Award size={17} className="text-[#2563EB]" />
            Academic Details
          </h2>

          <div className="space-y-3.5 text-sm">
            <div>
              <label className="text-xs font-medium text-[#64748B]">Degree Program</label>
              <div className="font-medium text-[#0F172A] mt-0.5 text-xs">
                {student?.degree || 'B.Sc. in Software Engineering'}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#64748B]">Institutional Email</label>
              <div className="font-mono text-xs text-[#0F172A] mt-0.5 flex items-center gap-1.5">
                <Mail size={13} className="text-[#64748B]" />
                {student?.email || 'abu.zafor@diu.edu.bd'}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#64748B]">Current Semester</label>
              <div className="font-medium text-[#0F172A] mt-0.5 text-xs">
                Fall 2026 (Final Capstone Term)
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#64748B]">Capstone Project Track</label>
              <div className="font-medium text-[#0F172A] mt-0.5 text-xs">
                Embedded AI & Healthcare Telemetry
              </div>
            </div>
          </div>

          <hr className="border-[#F1F5F9]" />

          {/* Online Profiles */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              Developer Portfolios
            </h3>

            <div>
              <label className="text-xs text-[#64748B] flex items-center gap-1 mb-1">
                <Globe size={13} /> GitHub Profile
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="input text-xs"
                />
              ) : (
                <a
                  href={`https://github.com/${github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono text-[#2563EB] hover:underline flex items-center gap-1 font-medium"
                >
                  github.com/{github}
                </a>
              )}
            </div>

            <div>
              <label className="text-xs text-[#64748B] flex items-center gap-1 mb-1">
                <Share2 size={13} /> LinkedIn Profile
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="input text-xs"
                />
              ) : (
                <a
                  href={`https://linkedin.com/in/${linkedin}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono text-[#2563EB] hover:underline flex items-center gap-1 font-medium"
                >
                  linkedin.com/in/{linkedin}
                </a>
              )}
            </div>
          </div>

          </div>
          <div className="pt-1">
            {isEditing ? (
              <button type="button" onClick={handleSaveProfile} className="btn-primary w-full text-xs justify-center py-2.5">
                Save Information
              </button>
            ) : (
              <button type="button" onClick={() => setIsEditing(true)} className="btn-secondary w-full text-xs justify-center py-2.5">
                Edit Profiles
              </button>
            )}
          </div>
        </div>

        {/* Center & Right Column: Skills & CV Upload */}
        <div className="md:col-span-2 space-y-6">
          {/* Technical Skills Portfolio */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <BookOpen size={17} className="text-[#2563EB]" />
                  Verified Student Skill Matrix
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Used by the matching engine to compute team competency overlap
                </p>
              </div>
              <span className="status-badge-neutral font-mono">
                {skills.length} Registered
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((s) => (
                <SkillChip
                  key={s}
                  skill={s}
                  variant="neutral"
                  onRemove={() => handleRemoveSkill(s)}
                />
              ))}
            </div>

            <form onSubmit={handleAddSkill} className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Add a new skill (e.g. FreeRTOS, TinyML, Docker)..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="input text-xs flex-1"
              />
              <button type="submit" className="btn-secondary text-xs px-4 py-2 shrink-0">
                Add Skill
              </button>
            </form>
          </div>

          {/* Curriculum Vitae (PDF Upload with 5MB validation) */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <FileText size={17} className="text-[#2563EB]" />
                  Academic Curriculum Vitae (CV)
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Parsed automatically for candidate research indexing
                </p>
              </div>
              <span className="text-xs text-[#64748B]">PDF · Max 5.0 MB</span>
            </div>

            {cvName && (
              <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-white border border-[#A7F3D0] text-[#059669]">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-[#0F172A] block truncate">{cvName}</span>
                    <span className="text-xs text-[#475569]">2.4 MB · Indexed for matching</span>
                  </div>
                </div>
                <span className="status-badge-available shrink-0">
                  <CheckCircle2 size={13} /> Indexed
                </span>
              </div>
            )}

            <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-7 text-center hover:border-[#2563EB] hover:bg-[#EFF6FF]/30 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Upload PDF CV"
              />
              <Upload size={28} className="mx-auto text-[#2563EB] mb-2" />
              <p className="text-sm font-medium text-[#0F172A]">
                Click to browse or drag and drop your updated CV
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                Max 5 MB, strictly .pdf format
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
