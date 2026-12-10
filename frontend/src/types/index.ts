// Core TypeScript types for UniExpert

export type UserRole = 'student' | 'faculty' | 'mentor' | 'coordinator' | 'admin' | 'auditor';

export type VerificationTier = 1 | 2 | 3;

export type QuotaStatus = 'available' | 'nearing' | 'full' | 'blackout';

export type FSMState = 'draft' | 'submitted' | 'under_review' | 'negotiation' | 'accepted' | 'declined' | 'expired';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department: string;
}

export interface Student extends User {
  role: 'student';
  studentId: string;
  batch: number;
  section: string;
  degree: string;
  skills: string[];
  github?: string;
  linkedin?: string;
}

export interface Expert extends User {
  role: 'faculty' | 'mentor';
  title: string;
  tier: VerificationTier;
  tierVerified: boolean;
  officeRoom: string;
  slotsUsed: number;
  slotsTotal: number;
  quotaStatus: QuotaStatus;
  researchAreas: string[];
  skills: string[];
  hIndex: number;
  publications: Publication[];
  /** Average of student evaluations; null until there is one */
  rating: number | null;
  ratingCount: number;
  bio: string;
  isIndustry?: boolean;
}

export interface Publication {
  id: string;
  title: string;
  venue: string;
  year: number;
  citations: number;
  abstract?: string;
}

export interface ExtractedDomain {
  name: string;
  confidence: number;
  color: string;
}

export interface ExtractedSkill {
  id: string;
  name: string;
  importance: number; // 0.3 (Low) to 1.0 (High)
  isRequired: boolean;
}

export interface MatchResult {
  expert: Expert;
  matchScore: number; // 0-100
  matchedSkills: string[];
  missingSkills: string[];
  semanticScore: number;
  skillOverlapScore: number;
  credentialScore: number;
  bandwidthScore: number;
  matchedPublications: Publication[];
  hint: string;
}

export interface AdvisoryProposal {
  id: string;
  studentId: string;
  studentName: string;
  expertId: string;
  expertName: string;
  coAdvisorId: string;
  coAdvisorName: string;
  projectTitle: string;
  synopsis: string;
  methodology: string;
  teamMembers: string[];
  advisorNote: string;
  matchScore: number | null;
  state: FSMState;
  slaDeadline: string;
  createdAt: string;
  milestones: Milestone[];
}

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  description: string;
  isCompleted: boolean;
}

export interface Notification {
  id: string;
  type: 'fsm_transition' | 'quota_change' | 'consultation' | 'system' | 'evaluation';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface SkillGap {
  required: string[];
  covered: string[];
  deficits: string[];
  teamReadiness: number; // 0-100
  criticalDeficit: boolean;
  criticalDomain?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  userId: string;
  userRole: UserRole;
  ip: string;
  eventType: string;
  payload: Record<string, unknown>;
  hash: string;
  previousHash: string;
  valid: boolean;
}
