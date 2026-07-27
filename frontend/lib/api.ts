/**
 * TalentMind AI API Client
 * Centralized service layer for FastAPI Backend connection
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatar_initials: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
  message: string;
}

// Token helper functions
export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('talentmind_auth_token');
};

export const setStoredToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('talentmind_auth_token', token);
  }
};

export const removeStoredToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('talentmind_auth_token');
  }
};

// Generic fetch wrapper with Authorization header injection
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'An unexpected API error occurred.';
    try {
      const errData = await response.json();
      errorDetail = errData.detail || errData.message || errorDetail;
    } catch {
      errorDetail = `HTTP ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

// ==================== AUTH API ====================

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const data = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      setStoredToken(data.token);
    }
    return data;
  },

  signup: async (userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    company?: string;
  }): Promise<AuthResponse> => {
    const data = await apiFetch<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (data.token) {
      setStoredToken(data.token);
    }
    return data;
  },

  getCurrentUser: async (): Promise<UserProfile> => {
    return apiFetch<UserProfile>('/api/auth/me');
  },

  logout: async (): Promise<void> => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout backend errors and clear local token regardless
    } finally {
      removeStoredToken();
    }
  },
};

// ==================== CORE PLATFORM APIS ====================

export const platformApi = {
  getJobs: async () => {
    return apiFetch('/api/jobs');
  },
  getCandidates: async (params: Record<string, any> = {}) => {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null) {
        query.append(key, String(params[key]));
      }
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiFetch(`/api/candidates${queryString}`);
  },
};
