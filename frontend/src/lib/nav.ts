import type { ElementType } from 'react';
import {
  LayoutDashboard,
  User,
  FilePlus,
  Search,
  TrendingUp,
  Inbox,
  CalendarClock,
  FolderKanban,
  Star,
  BookOpen,
  FileText,
  Users,
  Sliders,
  Calendar,
  ListChecks,
  ShieldCheck,
  Settings2,
  Eye,
  ClipboardList,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import type { UserRole } from '../types';

export interface NavItem {
  label: string;
  path: string;
  icon: ElementType;
}

export const navConfig: Record<UserRole, NavItem[]> = {
  student: [
    { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/student/profile', icon: User },
    { label: 'New Proposal', path: '/student/proposals/new', icon: FilePlus },
    { label: 'Find Advisors', path: '/student/discovery', icon: Search },
    { label: 'Skill Gap', path: '/student/skill-gap', icon: TrendingUp },
    { label: 'My Requests', path: '/student/proposals', icon: Inbox },
    { label: 'Consultation', path: '/student/consultation', icon: CalendarClock },
    { label: 'Workspace', path: '/student/workspace', icon: FolderKanban },
    { label: 'Contributions', path: '/student/contributions', icon: BarChart3 },
    { label: 'Team Chat', path: '/student/chat', icon: MessageSquare },
    { label: 'Evaluation', path: '/student/evaluation', icon: Star },
  ],
  faculty: [
    { label: 'Dashboard', path: '/faculty/dashboard', icon: LayoutDashboard },
    { label: 'Supervision Workspace', path: '/faculty/workspace', icon: FolderKanban },
    { label: 'Team Chat & Messages', path: '/faculty/chat', icon: MessageSquare },
    { label: 'Incoming Proposals', path: '/faculty/proposals', icon: FileText },
    { label: 'Research Portfolio', path: '/faculty/portfolio', icon: BookOpen },
    { label: 'Capacity & Quota', path: '/faculty/quota', icon: Sliders },
    { label: 'Calendar Settings', path: '/faculty/calendar', icon: Calendar },
  ],
  mentor: [
    { label: 'Dashboard', path: '/mentor/dashboard', icon: LayoutDashboard },
    { label: 'Request Queue', path: '/mentor/requests', icon: ListChecks },
    { label: 'Workspace', path: '/mentor/workspace', icon: FolderKanban },
    { label: 'Team Chat', path: '/mentor/chat', icon: MessageSquare },
    { label: 'Office Hours', path: '/mentor/calendar', icon: Calendar },
    { label: 'My Profile', path: '/mentor/profile', icon: User },
  ],
  coordinator: [
    { label: 'Allocation Dashboard', path: '/coordinator/dashboard', icon: LayoutDashboard },
    { label: 'Faculty Verification', path: '/coordinator/verification', icon: ShieldCheck },
    { label: 'Quota Policy', path: '/coordinator/quota', icon: Sliders },
    { label: 'Disputes', path: '/coordinator/disputes', icon: Users },
  ],
  admin: [
    { label: 'Taxonomy', path: '/admin/taxonomy', icon: Settings2 },
    { label: 'RBAC & Users', path: '/admin/rbac', icon: ShieldCheck },
    { label: 'System Health', path: '/admin/health', icon: Star },
  ],
  auditor: [
    { label: 'Audit Trail', path: '/auditor/trail', icon: ClipboardList },
    { label: 'Reports', path: '/auditor/reports', icon: Eye },
  ],
};

// Routes that render the same screen as a menu entry
const aliases: Record<string, string> = {
  '/student/new-proposal': '/student/proposals/new',
  '/student/requests': '/student/proposals',
  '/student/scheduler': '/student/consultation',
  '/faculty/capacity': '/faculty/quota',
  '/mentor/onboarding': '/mentor/profile',
  '/mentor/proposals': '/mentor/requests',
};

// Screens without their own menu entry: [parent menu path, label]
const subPages: Record<string, [string, string]> = {
  '/student/entity-review': ['/student/proposals/new', 'Entity Review'],
  '/student/compare': ['/student/discovery', 'Compare Experts'],
  '/student/co-advisor': ['/student/skill-gap', 'Co-Advisor Optimizer'],
  '/student/proposal-modal': ['/student/discovery', 'Send Proposal'],
};

/** Menu entry for a URL, plus the sub-page label when the URL sits below that entry. */
export function findNavItem(pathname: string): { item?: NavItem; subLabel?: string } {
  const sub = subPages[pathname];
  const path = sub ? sub[0] : aliases[pathname] ?? pathname;
  const item = Object.values(navConfig).flat().find((n) => n.path === path);
  return { item, subLabel: sub?.[1] };
}
