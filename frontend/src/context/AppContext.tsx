import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import type { UserRole, Expert, Student, AdvisoryProposal, Notification } from '../types';
import { mockStudents, mockExperts, mockProposals, mockNotifications, officeHoursTemplate } from '../data/mockData';
import { api, TOKEN_STORAGE_KEY } from '../api/client';

const USER_STORAGE_KEY = 'uniexpert_user';
const PENDING_MFA_KEY = 'uniexpert_pending_mfa';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface AppState {
  currentRole: UserRole;
  currentUser: Student | Expert | null;
  darkMode: boolean;
  experts: Expert[];
  proposals: AdvisoryProposal[];
  notifications: Notification[];
  compareList: string[];
  isAuthenticated: boolean;
  mfaRequired: boolean;
  loginAttempts: number;
  lockedUntil: Date | null;
  vectorSearchOnline: boolean;
}

interface AppContextType extends AppState {
  setRole: (role: UserRole) => void;
  toggleDarkMode: () => void;
  addToCompare: (expertId: string) => boolean;
  removeFromCompare: (expertId: string) => void;
  clearCompare: () => void;
  updateProposal: (proposal: AdvisoryProposal) => void;
  addProposal: (proposal: AdvisoryProposal) => void;
  updateExpertQuota: (expertId: string, delta: number) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (n: Notification) => void;
  login: (email: string, _password: string, targetRole?: UserRole) => { success: boolean; message: string; requiresMfa?: boolean; role?: UserRole };
  setAuthSession: (user: Partial<Student | Expert> & { id: string; name: string; role: UserRole }, role: UserRole, token?: string) => void;
  logout: () => void;
  submitMfa: (code: string) => { success: boolean; message: string; role?: UserRole };
  incrementLoginAttempts: () => void;
  resetLockout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const roleUserMap: Record<UserRole, Student | Expert> = {
  student: mockStudents[0],
  faculty: mockExperts[0],
  mentor: mockExperts[3],
  coordinator: { id: 'coord-1', name: 'Prof. Dr. Syed Akhter Hossain', email: 'coord@diu.edu.bd', role: 'coordinator', department: 'Software Engineering' } as unknown as Expert,
  admin: { id: 'admin-1', name: 'System Administrator', email: 'admin@diu.edu.bd', role: 'admin', department: 'IT' } as unknown as Expert,
  auditor: { id: 'audit-1', name: 'DIU Quality Assurance Cell', email: 'qa@diu.edu.bd', role: 'auditor', department: 'QA' } as unknown as Expert,
};

function isTokenExpired(token: string, storedExpiresAt?: number): boolean {
  if (!token) return true;
  if (storedExpiresAt && Date.now() >= storedExpiresAt) {
    return true;
  }
  if (token.startsWith('mock_jwt_')) {
    return false;
  }
  try {
    const parts = token.split('.');
    // Support both standard 3-part JWT and backend 2-part HMAC payload.sig tokens
    const payloadB64 = parts.length === 3 ? parts[1] : parts.length === 2 ? parts[0] : null;
    if (!payloadB64) return false;
    const normalized = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (typeof payload.exp === 'number') {
      return Date.now() >= payload.exp * 1000;
    }
    if (typeof payload.exp === 'string') {
      const expTime = new Date(payload.exp).getTime();
      return !Number.isNaN(expTime) && Date.now() >= expTime;
    }
  } catch {
    // Ignore decode errors for opaque tokens
  }
  return false;
}

function buildUserForRole(role: UserRole, overrides?: Record<string, any> | null): Student | Expert {
  const base = roleUserMap[role] || mockStudents[0];
  if (!overrides) return base;
  const cleaned: Record<string, any> = {};
  for (const [key, val] of Object.entries(overrides)) {
    if (val !== undefined && val !== null && val !== '') {
      if (Array.isArray(val) && val.length === 0) continue;
      cleaned[key] = val;
    }
  }
  return { ...base, ...cleaned, role } as Student | Expert;
}

function persistSession(user: Student | Expert, role: UserRole, token?: string) {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        id: user.id,
        role,
        name: user.name,
        email: user.email,
        department: user.department,
        studentId: (user as Student).studentId,
        skills: (user as Student).skills,
        expiresAt: Date.now() + SESSION_TTL_MS,
      })
    );
    sessionStorage.removeItem(PENDING_MFA_KEY);
  } catch {
    // ignore storage quota errors
  }
}

function clearStoredSession() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(PENDING_MFA_KEY);
  } catch {
    // ignore
  }
}

function readStoredSession(): { isAuth: boolean; role: UserRole; user: Student | Expert; mfaPending: boolean } {
  let savedRole: UserRole = 'student';
  let savedUser: Student | Expert = mockStudents[0];
  let isAuth = false;
  let mfaPending = false;

  if (typeof window === 'undefined') {
    return { isAuth, role: savedRole, user: savedUser, mfaPending };
  }

  try {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    const savedUserStr = localStorage.getItem(USER_STORAGE_KEY);
    if (savedToken && savedUserStr) {
      const u = JSON.parse(savedUserStr);
      if (u.role && roleUserMap[u.role as UserRole] && !isTokenExpired(savedToken, u.expiresAt)) {
        savedRole = u.role as UserRole;
        savedUser = buildUserForRole(savedRole, u);
        isAuth = true;
      } else {
        clearStoredSession();
      }
    } else if (savedToken && !savedUserStr) {
      // Half-written token without user payload -> clean up stale state
      clearStoredSession();
    }

    if (!isAuth) {
      const pendingStr = sessionStorage.getItem(PENDING_MFA_KEY);
      if (pendingStr) {
        const p = JSON.parse(pendingStr);
        if (p.role && roleUserMap[p.role as UserRole]) {
          savedRole = p.role as UserRole;
          savedUser = buildUserForRole(savedRole, p.user);
          mfaPending = true;
        }
      }
    }
  } catch {
    clearStoredSession();
  }

  return { isAuth, role: savedRole, user: savedUser, mfaPending };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const initial = readStoredSession();
    return {
      currentRole: initial.role,
      currentUser: initial.user,
      darkMode: false,
      experts: mockExperts,
      proposals: mockProposals,
      notifications: mockNotifications,
      compareList: [],
      isAuthenticated: initial.isAuth,
      mfaRequired: initial.mfaPending,
      loginAttempts: 0,
      lockedUntil: null,
      vectorSearchOnline: true,
    };
  });

  const syncBackendData = useCallback(() => {
    // Fetch live 50 faculty profiles from backend SQLite
    api.getFaculty()
      .then((facList) => {
        if (facList && Array.isArray(facList) && facList.length > 0) {
          const mapped = facList.map((f: any) => ({
            id: f.id,
            name: f.name,
            email: `${f.id}@diu.edu.bd`,
            role: f.is_industry ? ('mentor' as const) : ('faculty' as const),
            department: f.department,
            title: f.title,
            tier: f.tier,
            slotsUsed: f.slots_used,
            slotsTotal: f.slots_total,
            quotaStatus: f.quota_status,
            researchAreas: f.research_areas || [],
            skills: f.skills || [],
            hIndex: f.h_index || 10,
            publications: f.publications || [],
            bio: f.bio || '',
            isIndustry: Boolean(f.is_industry),
            rating: 4.8,
            officeHours: officeHoursTemplate,
          }));
          setState(prev => ({ ...prev, experts: mapped }));
        }
      })
      .catch((err) => {
        console.warn('Backend faculty sync fallback:', err.message);
      });

    // Attempt to fetch saved proposals from backend API
    api.getProposals()
      .then((backendProps) => {
        if (backendProps && backendProps.length > 0) {
          const mapped = backendProps.map((bp: any) => ({
            id: bp.id,
            studentId: bp.student_id,
            expertId: bp.primary_advisor_id,
            projectTitle: bp.title,
            synopsis: bp.problem_statement,
            milestones: [
              { id: 'm1', title: 'Architecture Review', dueDate: '2026-11-20', description: 'Core system specs' },
              { id: 'm2', title: 'Implementation Validation', dueDate: '2026-12-10', description: 'Live prototype tests' }
            ],
            weeklyCommitment: 10,
            meetingFrequency: 'Weekly',
            motivation: bp.methodology || '',
            scope: bp.co_advisor_id ? 'co_advisor' : 'primary',
            state: bp.status,
            aiAlignmentScore: 92,
            createdAt: bp.created_at,
            updatedAt: bp.created_at,
            timeline: [
              { id: `ev-${bp.id}`, state: bp.status, timestamp: bp.created_at, actor: 'System', note: 'Synced from backend database' }
            ]
          }));
          setState(prev => {
            const existingIds = new Set(prev.proposals.map(p => p.id));
            const uniqueNew = mapped.filter((p: any) => !existingIds.has(p.id));
            return {
              ...prev,
              proposals: [...uniqueNew, ...prev.proposals]
            };
          });
        }
      })
      .catch((err) => {
        console.warn('Backend proposals sync:', err.message);
      });
  }, []);

  // Validate saved backend session on startup & sync backend data
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (token && !token.startsWith('mock_jwt_')) {
      api.getSession(token)
        .then((sessionUser) => {
          if (sessionUser && sessionUser.role && roleUserMap[sessionUser.role as UserRole]) {
            const role = sessionUser.role as UserRole;
            const hydratedUser = buildUserForRole(role, {
              id: sessionUser.user_id,
              name: sessionUser.name,
              email: sessionUser.email,
              department: sessionUser.department,
              studentId: sessionUser.student_id,
              batch: sessionUser.batch,
              section: sessionUser.section,
              degree: sessionUser.degree,
              skills: sessionUser.skills,
              title: sessionUser.title,
              slotsUsed: sessionUser.slots_used,
              slotsTotal: sessionUser.slots_total,
            });
            persistSession(hydratedUser, role, token);
            setState(prev => ({
              ...prev,
              isAuthenticated: true,
              currentRole: role,
              currentUser: hydratedUser,
            }));
          }
        })
        .catch((err: any) => {
          if (err?.message === 'SESSION_INVALID' || err?.status === 401 || err?.status === 403) {
            clearStoredSession();
            setState(prev => ({
              ...prev,
              isAuthenticated: false,
              mfaRequired: false,
              currentRole: 'student',
              currentUser: mockStudents[0],
            }));
          }
        });
    }
  }, []);

  // Sync faculty & proposals initially and whenever user logs in
  useEffect(() => {
    syncBackendData();
  }, [syncBackendData, state.isAuthenticated]);

  // Keep auth session synchronized across browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY || e.key === USER_STORAGE_KEY) {
        const next = readStoredSession();
        setState(prev => ({
          ...prev,
          isAuthenticated: next.isAuth,
          mfaRequired: next.mfaPending,
          currentRole: next.role,
          currentUser: next.user,
        }));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setRole = useCallback((role: UserRole) => {
    const nextUser = roleUserMap[role];
    setState(prev => {
      if (prev.isAuthenticated) {
        persistSession(nextUser, role);
      }
      return {
        ...prev,
        currentRole: role,
        currentUser: nextUser,
      };
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState(prev => {
      const next = !prev.darkMode;
      if (next) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      return { ...prev, darkMode: next };
    });
  }, []);

  const addToCompare = useCallback((expertId: string) => {
    let success = false;
    setState(prev => {
      if (prev.compareList.includes(expertId)) return prev;
      if (prev.compareList.length >= 3) return prev;
      success = true;
      return { ...prev, compareList: [...prev.compareList, expertId] };
    });
    return success;
  }, []);

  const removeFromCompare = useCallback((expertId: string) => {
    setState(prev => ({ ...prev, compareList: prev.compareList.filter(id => id !== expertId) }));
  }, []);

  const clearCompare = useCallback(() => {
    setState(prev => ({ ...prev, compareList: [] }));
  }, []);

  const updateProposal = useCallback((proposal: AdvisoryProposal) => {
    setState(prev => ({
      ...prev,
      proposals: prev.proposals.map(p => p.id === proposal.id ? proposal : p),
    }));
  }, []);

  const addProposal = useCallback((proposal: AdvisoryProposal) => {
    setState(prev => ({
      ...prev,
      proposals: [proposal, ...prev.proposals.filter(p => p.id !== proposal.id)],
    }));
  }, []);

  const updateExpertQuota = useCallback((expertId: string, delta: number) => {
    setState(prev => ({
      ...prev,
      experts: prev.experts.map(e => {
        if (e.id !== expertId) return e;
        const newUsed = Math.max(0, Math.min(e.slotsTotal, e.slotsUsed + delta));
        const quotaStatus = newUsed >= e.slotsTotal ? 'full' :
          newUsed >= e.slotsTotal - 1 ? 'nearing' : 'available';
        return { ...e, slotsUsed: newUsed, quotaStatus };
      }),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === id ? { ...n, read: true } : n),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, read: true })),
    }));
  }, []);

  const addNotification = useCallback((n: Notification) => {
    setState(prev => ({ ...prev, notifications: [n, ...prev.notifications] }));
  }, []);

  const setAuthSession = useCallback((user: Partial<Student | Expert> & { id: string; name: string; role: UserRole }, role: UserRole, token?: string) => {
    const mergedUser = buildUserForRole(role, user);
    const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null) || `mock_jwt_${role}_${Date.now()}`;
    persistSession(mergedUser, role, activeToken);
    setState(prev => ({
      ...prev,
      isAuthenticated: true,
      currentRole: role,
      currentUser: mergedUser,
      mfaRequired: false,
      loginAttempts: 0,
      lockedUntil: null,
    }));
  }, []);

  const login = useCallback((email: string, _password: string, targetRole?: UserRole) => {
    const normalizedEmail = email.trim().toLowerCase();
    // Permissive institutional check for seamless demo & test experience
    const validDomain =
      normalizedEmail.includes('diu.edu.bd') ||
      normalizedEmail.includes('.edu.bd') ||
      normalizedEmail.includes('@techbridge.io') ||
      normalizedEmail.includes('diu') ||
      normalizedEmail.includes('student') ||
      normalizedEmail.includes('faculty');
    if (validDomain) {
      const requiresMfa = normalizedEmail.includes('admin') || normalizedEmail.includes('coord');
      const resolvedRole: UserRole = targetRole || (
        normalizedEmail.includes('shohel') || normalizedEmail.includes('arman') || normalizedEmail.includes('faculty') ? 'faculty' :
        normalizedEmail.includes('coord') ? 'coordinator' :
        normalizedEmail.includes('admin') ? 'admin' :
        normalizedEmail.includes('mentor') || normalizedEmail.includes('sakib') || normalizedEmail.includes('techbridge') ? 'mentor' :
        normalizedEmail.includes('audit') || normalizedEmail.includes('qa') ? 'auditor' : 'student'
      );
      const user = buildUserForRole(resolvedRole, {
        email: normalizedEmail,
      });

      if (requiresMfa) {
        clearStoredSession();
        try {
          sessionStorage.setItem(PENDING_MFA_KEY, JSON.stringify({ role: resolvedRole, user }));
        } catch {
          // ignore
        }
      } else {
        const token = 'mock_jwt_' + resolvedRole + '_' + Date.now();
        persistSession(user, resolvedRole, token);
      }

      setState(prev => ({
        ...prev,
        isAuthenticated: !requiresMfa,
        mfaRequired: requiresMfa,
        currentRole: resolvedRole,
        currentUser: user,
        loginAttempts: 0,
        lockedUntil: null
      }));

      return { success: true, message: 'Authentication successful.', requiresMfa, role: resolvedRole };
    }
    return { success: false, message: 'Please enter a valid institutional email ending in .edu.bd' };
  }, []);

  const resetLockout = useCallback(() => {
    setState(prev => ({ ...prev, loginAttempts: 0, lockedUntil: null }));
  }, []);

  const logout = useCallback(() => {
    api.logout();
    clearStoredSession();
    setState(prev => ({
      ...prev,
      isAuthenticated: false,
      mfaRequired: false,
      currentRole: 'student',
      currentUser: mockStudents[0]
    }));
  }, []);

  const submitMfa = useCallback((code: string) => {
    if (code === '123456') {
      let resolvedRole: UserRole = state.currentRole;
      let resolvedUser: Student | Expert = state.currentUser || roleUserMap[resolvedRole] || mockStudents[0];
      try {
        const pendingStr = sessionStorage.getItem(PENDING_MFA_KEY);
        if (pendingStr) {
          const parsed = JSON.parse(pendingStr);
          if (parsed.role && roleUserMap[parsed.role as UserRole]) {
            resolvedRole = parsed.role as UserRole;
            resolvedUser = buildUserForRole(resolvedRole, parsed.user);
          }
        }
      } catch {
        // ignore
      }

      const token = 'mock_jwt_mfa_' + resolvedRole + '_' + Date.now();
      persistSession(resolvedUser, resolvedRole, token);

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        mfaRequired: false,
        currentRole: resolvedRole,
        currentUser: resolvedUser,
      }));
      return { success: true, message: 'Authentication successful.', role: resolvedRole };
    }
    return { success: false, message: 'Invalid MFA code.' };
  }, [state.currentRole, state.currentUser]);

  const incrementLoginAttempts = useCallback(() => {
    setState(prev => {
      const attempts = prev.loginAttempts + 1;
      const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      return { ...prev, loginAttempts: attempts, lockedUntil };
    });
  }, []);

  return (
    <AppContext.Provider value={{
      ...state,
      setRole,
      toggleDarkMode,
      addToCompare,
      removeFromCompare,
      clearCompare,
      updateProposal,
      addProposal,
      updateExpertQuota,
      markNotificationRead,
      markAllNotificationsRead,
      addNotification,
      login,
      setAuthSession,
      logout,
      submitMfa,
      incrementLoginAttempts,
      resetLockout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

