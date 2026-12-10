import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import type { UserRole, Expert, Student, AdvisoryProposal, Notification } from '../types';
import { api, TOKEN_STORAGE_KEY, UNAUTHORIZED_EVENT } from '../api/client';
import { toExpert, toProposal, toNotification, toUser } from '../api/mappers';

const USER_STORAGE_KEY = 'uniexpert_user';

type CurrentUser = Student | Expert;

interface AppContextType {
  currentRole: UserRole;
  currentUser: CurrentUser | null;
  isAuthenticated: boolean;
  experts: Expert[];
  proposals: AdvisoryProposal[];
  notifications: Notification[];
  /** True until the first load after sign-in has finished */
  loading: boolean;
  compareList: string[];
  loginAttempts: number;
  lockedUntil: Date | null;
  addToCompare: (expertId: string) => boolean;
  removeFromCompare: (expertId: string) => void;
  clearCompare: () => void;
  /** Reload experts, proposals and notifications from the server */
  refresh: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setAuthSession: (user: { id: string; name: string; role: UserRole; email?: string; department?: string }, role: UserRole, token: string) => void;
  logout: () => void;
  incrementLoginAttempts: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

function readStoredUser(): CurrentUser | null {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const user = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) ?? 'null');
    return token && user?.role ? user : null;
  } catch {
    return null;
  }
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(readStoredUser);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [proposals, setProposals] = useState<AdvisoryProposal[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(Boolean(currentUser));
  const [compareList, setCompareList] = useState<string[]>([]);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);
  const userId = currentUser?.id;

  const endSession = useCallback(() => {
    clearStoredSession();
    setCurrentUser(null);
    setExperts([]);
    setProposals([]);
    setNotifications([]);
    setCompareList([]);
    setLoading(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    const user = toUser(await api.getProfile());
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    setCurrentUser(user);
  }, []);

  const refresh = useCallback(async () => {
    const [faculty, list, notes] = await Promise.allSettled([api.getFaculty(), api.getProposals(), api.getNotifications()]);
    if (faculty.status === 'fulfilled') setExperts(faculty.value.map(toExpert));
    if (list.status === 'fulfilled') setProposals(list.value.map(toProposal));
    if (notes.status === 'fulfilled') setNotifications(notes.value.map(toNotification));
    setLoading(false);
  }, []);

  // Load everything after sign-in, then check for new notifications now and then
  useEffect(() => {
    if (!userId) return;
    refreshProfile().catch(() => {});
    refresh();
    const timer = window.setInterval(() => {
      api.getNotifications().then((n) => setNotifications(n.map(toNotification))).catch(() => {});
    }, 30000);
    return () => window.clearInterval(timer);
  }, [userId, refresh, refreshProfile]);

  // Expired token, or a sign-in / sign-out in another tab
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY || e.key === USER_STORAGE_KEY) setCurrentUser(readStoredUser());
    };
    window.addEventListener(UNAUTHORIZED_EVENT, endSession);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, endSession);
      window.removeEventListener('storage', onStorage);
    };
  }, [endSession]);

  const setAuthSession = useCallback<AppContextType['setAuthSession']>((user, role, token) => {
    const basic = toUser({ ...user, role });
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(basic));
    setLoading(true);
    setCurrentUser(basic);
    setLoginAttempts(0);
    setLockedUntil(null);
  }, []);

  const logout = useCallback(() => {
    api.logout();
    endSession();
  }, [endSession]);

  const addToCompare = useCallback((expertId: string) => {
    if (compareList.includes(expertId) || compareList.length >= 3) return false;
    setCompareList([...compareList, expertId]);
    return true;
  }, [compareList]);

  const removeFromCompare = useCallback((expertId: string) => {
    setCompareList((list) => list.filter((id) => id !== expertId));
  }, []);

  const clearCompare = useCallback(() => setCompareList([]), []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    api.markNotificationsRead(id).catch(() => {});
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    api.markNotificationsRead().catch(() => {});
  }, []);

  const incrementLoginAttempts = useCallback(() => {
    const attempts = loginAttempts + 1;
    setLoginAttempts(attempts);
    if (attempts >= 5) setLockedUntil(new Date(Date.now() + 15 * 60 * 1000));
  }, [loginAttempts]);

  return (
    <AppContext.Provider
      value={{
        currentRole: currentUser?.role ?? 'student',
        currentUser,
        isAuthenticated: Boolean(currentUser),
        experts,
        proposals,
        notifications,
        loading,
        compareList,
        loginAttempts,
        lockedUntil,
        addToCompare,
        removeFromCompare,
        clearCompare,
        refresh,
        refreshProfile,
        markNotificationRead,
        markAllNotificationsRead,
        setAuthSession,
        logout,
        incrementLoginAttempts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
