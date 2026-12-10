// Server responses (snake_case) to the shapes the screens use
import type { UserRole, Expert, Student, AdvisoryProposal, Notification, QuotaStatus, VerificationTier } from '../types';

export function toExpert(f: any): Expert {
  return {
    id: f.id,
    name: f.name,
    email: f.email ?? '',
    role: f.is_industry ? 'mentor' : 'faculty',
    department: f.department ?? '',
    title: f.title ?? '',
    tier: (f.tier ?? 3) as VerificationTier,
    tierVerified: Boolean(f.tier_verified),
    officeRoom: f.office_room ?? '',
    slotsUsed: f.slots_used ?? 0,
    slotsTotal: f.slots_total ?? 0,
    quotaStatus: (f.quota_status ?? 'available') as QuotaStatus,
    researchAreas: f.research_areas ?? [],
    skills: f.skills ?? [],
    hIndex: f.h_index ?? 0,
    publications: (f.publications ?? []).map((p: any, i: number) => ({ id: p.id ?? `${f.id}-pub-${i}`, ...p })),
    rating: f.rating ?? null,
    ratingCount: f.rating_count ?? 0,
    bio: f.bio ?? '',
    isIndustry: Boolean(f.is_industry),
  };
}

/** The signed-in user, from /profile/me or the login response */
export function toUser(u: any): Student | Expert {
  const base = { id: u.id, name: u.name, email: u.email ?? '', role: u.role as UserRole, department: u.department ?? '' };
  if (u.role === 'student') {
    return {
      ...base,
      role: 'student',
      studentId: u.student_id ?? '',
      batch: u.batch ?? 0,
      section: u.section ?? '',
      degree: u.degree ?? '',
      skills: u.skills ?? [],
      github: u.github ?? '',
      linkedin: u.linkedin ?? '',
    };
  }
  if (u.role === 'faculty' || u.role === 'mentor') {
    return { ...toExpert(u), ...base, role: u.role, isIndustry: u.role === 'mentor' };
  }
  return base as unknown as Expert;
}

export function toProposal(p: any): AdvisoryProposal {
  return {
    id: p.id,
    studentId: p.student_id,
    studentName: p.student_name ?? 'Student',
    expertId: p.primary_advisor_id,
    expertName: p.advisor_name ?? 'Advisor',
    coAdvisorId: p.co_advisor_id ?? '',
    coAdvisorName: p.co_advisor_name ?? '',
    projectTitle: p.title,
    synopsis: p.problem_statement ?? '',
    methodology: p.methodology ?? '',
    teamMembers: p.team_members ?? [],
    advisorNote: p.advisor_note ?? '',
    matchScore: p.match_score ?? null,
    state: p.status,
    slaDeadline: p.sla_deadline ?? '',
    createdAt: p.created_at,
    milestones: (p.milestones ?? []).map((m: any) => ({
      id: m.id,
      title: m.title,
      description: m.description ?? '',
      dueDate: m.due_date ?? '',
      isCompleted: Boolean(m.is_completed),
    })),
  };
}

export function toNotification(n: any): Notification {
  return {
    id: n.id,
    type: n.kind ?? 'system',
    title: n.title,
    message: n.message,
    timestamp: asUtc(n.created_at),
    read: Boolean(n.is_read),
    link: n.link || undefined,
  };
}

/** The server stores UTC times without a zone marker */
export function asUtc(value: string): string {
  if (!value) return new Date().toISOString();
  const iso = value.replace(' ', 'T');
  return /Z$|[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`;
}
