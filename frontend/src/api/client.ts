// API client for connecting the frontend to the backend REST and WebSocket services

const DEFAULT_PROD_API = 'https://uniexpert-backend.onrender.com/api';

export const resolveApiBase = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (envUrl && envUrl.trim()) {
    let clean = envUrl.trim().replace(/\/+$/, '');
    if (!clean.endsWith('/api')) clean += '/api';
    return clean;
  }
  // When running in production on Vercel or any remote domain
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && !window.location.hostname.includes('127.0.0.1')) {
    return DEFAULT_PROD_API;
  }
  // Local development fallback
  return '/api';
};

export const API_BASE = resolveApiBase();

const buildWsUrl = (path: string): string => {
  const customWs = import.meta.env.VITE_WS_BASE_URL as string | undefined;
  if (customWs && customWs.trim()) {
    const base = customWs.trim().replace(/\/+$/, '');
    return `${base}/${path.replace(/^\/+/, '')}`;
  }

  const base = resolveApiBase();
  let wsBase: string;
  if (base.startsWith('https://')) {
    wsBase = 'wss://' + base.slice(8);
  } else if (base.startsWith('http://')) {
    wsBase = 'ws://' + base.slice(7);
  } else {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsBase = `${protocol}//${window.location.host}${base}`;
  }

  return `${wsBase}/${path.replace(/^\/+/, '')}`;
};

export const getWsUrl = (path: string): string => {
  const url = buildWsUrl(path);
  const token = getStoredToken();
  if (!token) return url;
  return `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
};

export function formatMessageTime(timestamp: string): string {
  if (!timestamp) return '';
  let str = timestamp.trim().replace(' ', 'T');
  if (!str.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(str)) {
    str += 'Z';
  }
  const date = new Date(str);
  return isNaN(date.getTime())
    ? ''
    : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: string;
  department: string;
  student_id?: string;
}

export interface ProposalPayload {
  title: string;
  problem_statement: string;
  methodology?: string;
  primary_advisor_id: string;
  co_advisor_id?: string;
  team_members?: string[];
  match_score?: number;
  milestones?: { title: string; description: string; due_date: string }[];
}

export const TOKEN_STORAGE_KEY = 'uniexpert_token';
export const UNAUTHORIZED_EVENT = 'uniexpert:unauthorized';

export function getStoredToken(): string | null {
  try {
    return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

export function authHeaders(extra: Record<string, string> = {}, tokenOverride?: string): Record<string, string> {
  const token = tokenOverride ?? getStoredToken();
  const headers: Record<string, string> = { ...extra };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (e: any) {
    if (e?.name === 'AbortError' || e?.name === 'TypeError' || String(e?.message).includes('fetch')) {
      throw new Error('BACKEND_OFFLINE');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function query(values: Record<string, string>): string {
  return new URLSearchParams(Object.entries(values).filter(([, v]) => v)).toString();
}

async function send(path: string, init: RequestInit & { json?: unknown } = {}): Promise<Response> {
  const { json, ...rest } = init;
  const headers = authHeaders(json === undefined ? {} : { 'Content-Type': 'application/json' });
  // The first request to a sleeping free-tier server can take a while
  const res = await fetchWithTimeout(
    `${API_BASE}${path}`,
    { ...rest, headers, body: json === undefined ? undefined : JSON.stringify(json) },
    20000
  );
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    const err = await res.json().catch(() => ({}));
    const detail = Array.isArray(err.detail) ? err.detail[0]?.msg : err.detail;
    throw Object.assign(new Error(detail || 'The server could not complete the request.'), { status: res.status });
  }
  return res;
}

// Responses are plain JSON; each screen declares the shape it reads
const request = (path: string, init?: RequestInit & { json?: unknown }): Promise<any> =>
  send(path, init).then((res) => res.json());
const get = (path: string) => request(path);
const post = (path: string, json?: unknown) => request(path, { method: 'POST', json });
const put = (path: string, json?: unknown) => request(path, { method: 'PUT', json });
const del = (path: string) => request(path, { method: 'DELETE' });

async function download(path: string, filename: string) {
  const blob = await (await send(path)).blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export function errorText(e: unknown): string {
  const message = e instanceof Error ? e.message : '';
  if (message === 'BACKEND_OFFLINE') return 'Cannot reach the server. Check your connection and try again.';
  return message || 'Something went wrong. Please try again.';
}

export const api = {
  // Auth
  async login(payload: LoginPayload) {
    const res = await fetchWithTimeout(
      `${API_BASE}/auth/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      5000
    );
    if (!res.ok) {
      let errMsg = 'Failed to login';
      try {
        const err = await res.json();
        errMsg = err.detail || errMsg;
      } catch {
        // ignore JSON parse failure
      }
      // If server returned 500, 502, 504 (e.g. proxy couldn't reach backend), mark as offline
      if (res.status >= 500 || res.status === 404) {
        throw new Error('BACKEND_OFFLINE');
      }
      const error = new Error(errMsg) as Error & { status?: number };
      error.status = res.status;
      throw error;
    }
    return res.json();
  },

  async register(payload: RegisterPayload) {
    const res = await fetchWithTimeout(
      `${API_BASE}/auth/register`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      6000
    );
    if (!res.ok) {
      if (res.status >= 500) throw new Error('BACKEND_OFFLINE');
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to register');
    }
    return res.json();
  },

  async logout() {
    try {
      await fetchWithTimeout(
        `${API_BASE}/auth/logout`,
        {
          method: 'POST',
          headers: authHeaders(),
        },
        3000
      );
    } catch {
      // Ignore offline/network errors on logout
    }
  },

  // Proposals and everything that hangs off one
  getProposals: () => get('/proposals/'),
  getProposal: (id: string) => get(`/proposals/${id}`),
  submitProposal: (payload: ProposalPayload) => post('/proposals/', payload),
  updateProposal: (id: string, payload: { title?: string; problem_statement?: string; methodology?: string; team_members?: string[] }) =>
    put(`/proposals/${id}`, payload),
  updateProposalStatus: (id: string, newStatus: string, note = '') =>
    put(`/proposals/${id}/status?${query({ new_status: newStatus, note })}`),
  addMilestone: (id: string, payload: { title: string; description?: string; due_date: string }) =>
    post(`/proposals/${id}/milestones`, payload),
  updateMilestone: (id: string, milestoneId: string, payload: { title?: string; description?: string; due_date?: string; is_completed?: boolean }) =>
    request(`/proposals/${id}/milestones/${milestoneId}`, { method: 'PATCH', json: payload }),
  deleteMilestone: (id: string, milestoneId: string) => del(`/proposals/${id}/milestones/${milestoneId}`),
  getLinks: (id: string) => get(`/proposals/${id}/links`),
  addLink: (id: string, payload: { title: string; url: string }) => post(`/proposals/${id}/links`, payload),
  deleteLink: (id: string, linkId: string) => del(`/proposals/${id}/links/${linkId}`),
  getEvaluation: (id: string) => get(`/proposals/${id}/evaluation`),
  submitEvaluation: (id: string, payload: { rating: number; comment: string }) => post(`/proposals/${id}/evaluation`, payload),
  endorseContributions: (id: string, payload: unknown) => post(`/proposals/${id}/endorse-contributions`, payload),
  getContributionEndorsements: (id: string) => get(`/proposals/${id}/endorsements`),
  getLatestContributionEndorsement: (id: string) => get(`/proposals/${id}/endorsements/latest`),

  // Matching engine
  getFaculty: () => get('/matching/faculty'),
  extractEntities: (title: string, problemStatement: string) =>
    post('/matching/extract-entities', { title, problem_statement: problemStatement }),
  discoverAdvisors: (payload: { title?: string; problem_statement: string; team_skills?: string[]; required_skills?: string[]; skill_weights?: Record<string, number>; department_filter?: string; min_tier?: number } | string) =>
    post('/matching/discover', typeof payload === 'string' ? { problem_statement: payload } : payload),
  getXAI: (expertId: string, title = '', problemStatement = '') =>
    get(`/matching/xai/${expertId}?${query({ title, problem_statement: problemStatement })}`),
  optimizeCoAdvisor: (payload: { primary_advisor_id: string; required_skills: string[]; team_skills?: string[] }) =>
    post('/matching/optimize-coadvisor', payload),

  // Own profile
  getProfile: () => get('/profile/me'),
  updateProfile: (payload: Record<string, unknown>) => put('/profile/me', payload),

  // Consultations
  getSlots: (facultyId: string) => get(`/consultations/slots/${facultyId}`),
  getMyConsultations: () => get('/consultations/mine'),
  addSlot: (payload: { date: string; start_time: string; end_time: string }) => post('/consultations/slots', payload),
  deleteSlot: (slotId: string) => del(`/consultations/slots/${slotId}`),
  bookSlot: (slotId: string, agenda: string) => post(`/consultations/slots/${slotId}/book`, { slot_id: slotId, agenda }),
  cancelSlot: (slotId: string) => post(`/consultations/slots/${slotId}/cancel`),

  // Coordinator
  getAllocation: () => get('/governance/allocation'),
  updateFacultyGovernance: (id: string, payload: { tier?: number; tier_verified?: boolean; slots_total?: number }) =>
    put(`/governance/faculty/${id}`, payload),
  getQuotaPolicy: () => get('/governance/quota-policy'),
  saveQuotaPolicy: (payload: { tier1: number; tier2: number; tier3: number }) => put('/governance/quota-policy', payload),
  getDisputes: () => get('/governance/disputes'),
  raiseDispute: (payload: { subject: string; details: string; proposal_id?: string }) => post('/governance/disputes', payload),
  resolveDispute: (id: string, resolution: string) => put(`/governance/disputes/${id}`, { resolution }),

  // Administrator
  getUsers: () => get('/admin/users'),
  updateUser: (id: string, payload: { role?: string; is_active?: boolean }) => put(`/admin/users/${id}`, payload),
  getTaxonomy: () => get('/admin/taxonomy'),
  addTaxonomyTerm: (payload: { name: string; aliases: string }) => post('/admin/taxonomy', payload),
  deleteTaxonomyTerm: (id: string) => del(`/admin/taxonomy/${id}`),
  reindex: () => post('/admin/reindex'),
  getHealth: () => get('/admin/health'),

  // Notifications
  getNotifications: () => get('/notifications/'),
  markNotificationsRead: (id = '') => post(`/notifications/read?${query({ notification_id: id })}`),

  // Team chat (the server takes the sender from the signed-in account)
  getChatHistory: (channelId: string) => get(`/chat/messages/${channelId}`),
  sendChatMessage: (channelId: string, content: string, clientId = '', clientMsgId = '') =>
    post(`/chat/messages?${query({ client_id: clientId, client_msg_id: clientMsgId })}`, { channel_id: channelId, content }),

  // Meeting chat
  getMeetingMessages: (roomId: string) => get(`/meeting/rooms/${roomId}/messages`).catch(() => []),

  updateMeetingAgenda: (roomId: string, items: unknown[]) => post(`/meeting/rooms/${roomId}/agenda`, items),

  // Audit and accreditation
  getAuditTrail: () => get('/audit/blocks'),
  verifyAuditLedger: () => get('/audit/verify'),
  getAccreditationSummary: (term: string, department: string) =>
    get(`/reports/accreditation/summary?${query({ term, department })}`),
  downloadAccreditationPdf: (term: string, department: string) =>
    download(`/reports/accreditation/pdf?${query({ term, department })}`, `BAETE_Accreditation_Dossier_${term.replace(/\s+/g, '_')}.pdf`),
  downloadAccreditationCsv: (term: string, department: string) =>
    download(`/reports/accreditation/csv?${query({ term, department })}`, `BAETE_Supervisory_Ledger_${term.replace(/\s+/g, '_')}.csv`),
};
