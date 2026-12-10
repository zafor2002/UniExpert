import type { QuotaStatus, VerificationTier } from '../types';

export interface FacultyRow {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  title: string;
  tier: VerificationTier;
  tier_verified: boolean;
  h_index: number;
  slots_used: number;
  slots_total: number;
  quota_status: QuotaStatus;
}

export interface Allocation {
  faculty: FacultyRow[];
  proposals_by_status: Record<string, number>;
  unmatched_students: { id: string; name: string; department: string; open_requests: number }[];
}
