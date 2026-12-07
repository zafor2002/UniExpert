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

export const getWsUrl = (path: string): string => {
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
}

export const TOKEN_STORAGE_KEY = 'uniexpert_token';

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
  if (token && !token.startsWith('mock_jwt_')) {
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

  async getSession(tokenOverride?: string) {
    const token = tokenOverride ?? getStoredToken();
    if (!token || token.startsWith('mock_jwt_')) {
      return null;
    }
    const res = await fetchWithTimeout(
      `${API_BASE}/auth/me`,
      {
        method: 'GET',
        headers: authHeaders({}, token),
      },
      5000
    );
    if (res.status === 401 || res.status === 403) {
      const error = new Error('SESSION_INVALID') as Error & { status?: number };
      error.status = res.status;
      throw error;
    }
    if (!res.ok) {
      if (res.status >= 500 || res.status === 404) {
        throw new Error('BACKEND_OFFLINE');
      }
      throw new Error('Failed to validate session');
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

  // Proposals
  async getProposals() {
    const res = await fetch(`${API_BASE}/proposals/`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch proposals');
    return res.json();
  },

  async submitProposal(payload: ProposalPayload) {
    const res = await fetch(`${API_BASE}/proposals/`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to submit proposal');
    }
    return res.json();
  },

  async updateProposalStatus(proposalId: string, newStatus: string) {
    const res = await fetch(`${API_BASE}/proposals/${proposalId}/status?new_status=${newStatus}`, {
      method: 'PUT',
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw Object.assign(new Error(body.detail || 'Failed to update proposal status'), { status: res.status });
    }
    return res.json();
  },

  // AI Matching & NLP Engine
  async getFaculty() {
    const res = await fetch(`${API_BASE}/matching/faculty`);
    if (!res.ok) throw new Error('Failed to fetch faculty profiles');
    return res.json();
  },

  async extractEntities(title: string, problemStatement: string) {
    const res = await fetch(`${API_BASE}/matching/extract-entities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, problem_statement: problemStatement }),
    });
    if (!res.ok) throw new Error('Failed to extract project entities');
    return res.json();
  },

  async discoverAdvisors(payload: { title?: string; problem_statement: string; team_skills?: string[]; department_filter?: string; min_tier?: number } | string) {
    const body = typeof payload === 'string' ? { problem_statement: payload } : payload;
    const res = await fetch(`${API_BASE}/matching/discover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Failed to discover advisors');
    return res.json();
  },

  async getXAI(expertId: string, title?: string, problemStatement?: string) {
    const params = new URLSearchParams();
    if (title) params.append('title', title);
    if (problemStatement) params.append('problem_statement', problemStatement);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE}/matching/xai/${expertId}${queryString}`);
    if (!res.ok) throw new Error('Failed to fetch XAI breakdown');
    return res.json();
  },

  async optimizeCoAdvisor(payload: { primary_advisor_id: string; required_skills: string[]; team_skills?: string[] }) {
    const res = await fetch(`${API_BASE}/matching/optimize-coadvisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to optimize co-advisors');
    return res.json();
  },

  // Team Chat
  async getChatHistory(channelId: string) {
    const res = await fetch(`${API_BASE}/chat/messages/${channelId}`);
    if (!res.ok) throw new Error('Failed to fetch chat history');
    return res.json();
  },

  async sendChatMessage(
    channelId: string,
    content: string,
    senderId?: string,
    senderName?: string,
    clientId?: string,
    clientMsgId?: string
  ) {
    const params = new URLSearchParams();
    if (senderId) params.set('sender_id', senderId);
    if (senderName) params.set('sender_name', senderName);
    if (clientId) params.set('client_id', clientId);
    if (clientMsgId) params.set('client_msg_id', clientMsgId);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE}/chat/messages${qs}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel_id: channelId, content }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  // Live Video Consultation & Meeting Messages
  async getMeetingMessages(roomId: string) {
    try {
      const res = await fetch(`${API_BASE}/meeting/rooms/${roomId}/messages`);
      if (!res.ok) return [];
      return res.json();
    } catch {
      return [];
    }
  },

  // Audit & Accreditation
  async getAuditTrail() {
    const res = await fetch(`${API_BASE}/audit/blocks`);
    if (!res.ok) throw new Error('Failed to fetch audit blocks');
    return res.json();
  },

  async verifyAuditLedger() {
    const res = await fetch(`${API_BASE}/audit/verify`);
    if (!res.ok) throw new Error('Failed to verify audit ledger');
    return res.json();
  },

  async getAccreditationSummary(term: string = 'Fall 2026', department: string = 'Software Engineering') {
    const params = new URLSearchParams({ term, department });
    const res = await fetch(`${API_BASE}/reports/accreditation/summary?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch accreditation summary');
    return res.json();
  },

  async downloadAccreditationPdf(term: string = 'Fall 2026', department: string = 'Software Engineering') {
    const params = new URLSearchParams({ term, department });
    const res = await fetch(`${API_BASE}/reports/accreditation/pdf?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to download accreditation PDF');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BAETE_Accreditation_Dossier_${term.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  async downloadAccreditationCsv(term: string = 'Fall 2026', department: string = 'Software Engineering') {
    const params = new URLSearchParams({ term, department });
    const res = await fetch(`${API_BASE}/reports/accreditation/csv?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to download accreditation CSV');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BAETE_Supervisory_Ledger_${term.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Supervisory Contribution Endorsements
  async endorseContributions(proposalId: string, payload: any) {
    const res = await fetch(`${API_BASE}/proposals/${proposalId}/endorse-contributions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to submit contribution endorsement');
    }
    return res.json();
  },

  async getContributionEndorsements(proposalId: string) {
    const res = await fetch(`${API_BASE}/proposals/${proposalId}/endorsements`);
    if (!res.ok) throw new Error('Failed to fetch endorsements');
    return res.json();
  },

  async getLatestContributionEndorsement(proposalId: string) {
    const res = await fetch(`${API_BASE}/proposals/${proposalId}/endorsements/latest`);
    if (!res.ok) throw new Error('Failed to fetch latest endorsement');
    return res.json();
  },
};
