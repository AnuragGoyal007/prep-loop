// PrepLoop REST API Client for React
const isUnifiedHost = typeof window !== 'undefined' && (
  window.location.port === '5000' ||
  window.location.hostname.endsWith('.vercel.app') ||
  (window.location.protocol === 'https:' && !window.location.hostname.includes('localhost'))
);

export const BASE_URL = isUnifiedHost ? '/api' : 'http://localhost:5000/api';
const TOKEN_KEY = 'prepLoop.jwt_token';

export function getToken() {
  if (typeof localStorage === 'undefined') return '';
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (typeof localStorage === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function request(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return { success: true, data };
  } catch (error) {
    console.warn(`[PrepAPI] ${endpoint} failed:`, error.message);
    return { success: false, error: error.message };
  }
}

export async function isBackendOnline() {
  try {
    const res = await fetch(`${BASE_URL}/scheduler/slots`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

// 1. Authentication Endpoints
export const auth = {
  async register(userData) {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    if (res.success && res.data?.token) {
      setToken(res.data.token);
    }
    return res;
  },

  async login(credentials) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    if (res.success && res.data?.token) {
      setToken(res.data.token);
    }
    return res;
  },

  async googleAuth(profileData) {
    const res = await request('/auth/google', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
    if (res.success && res.data?.token) {
      setToken(res.data.token);
    }
    return res;
  },

  async getMe() {
    return await request('/auth/me', { method: 'GET' });
  },

  async updateProfile(profileData) {
    return await request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },

  async changePassword(passwordData) {
    return await request('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
  },

  logout() {
    setToken('');
  }
};

// 2. Questions / Spaced Repetition Endpoints
export const questions = {
  async getAll() {
    return await request('/questions', { method: 'GET' });
  },

  async add(questionData) {
    return await request('/questions', {
      method: 'POST',
      body: JSON.stringify(questionData)
    });
  },

  async update(id, questionData) {
    return await request(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(questionData)
    });
  },

  async delete(id) {
    return await request(`/questions/${id}`, { method: 'DELETE' });
  },

  async getDue() {
    return await request('/questions/due', { method: 'GET' });
  },

  async getStats() {
    return await request('/questions/stats', { method: 'GET' });
  },

  async resetSM2(id) {
    return await request(`/questions/${id}/reset`, { method: 'POST' });
  },

  async getActivity() {
    return await request('/questions/activity', { method: 'GET' });
  }
};

// 3. Scheduler Endpoints
export const scheduler = {
  async getSlots() {
    return await request('/scheduler/slots', { method: 'GET' });
  },

  async createSlot(slotData) {
    return await request('/scheduler/slots', {
      method: 'POST',
      body: JSON.stringify(slotData)
    });
  },

  async deleteSlot(id) {
    return await request(`/scheduler/slots/${id}`, { method: 'DELETE' });
  },

  async getBookings() {
    return await request('/scheduler/bookings', { method: 'GET' });
  },

  async bookSlot(slotId, requesterName) {
    return await request('/scheduler/bookings', {
      method: 'POST',
      body: JSON.stringify({ slotId, requesterName })
    });
  },

  async cancelBooking(id) {
    return await request(`/scheduler/bookings/${id}`, { method: 'DELETE' });
  },

  async submitFeedback(bookingId, feedbackData) {
    return await request(`/scheduler/bookings/${bookingId}/feedback`, {
      method: 'POST',
      body: JSON.stringify(feedbackData)
    });
  }
};

// 4. CS Core Sheets Endpoints
export const sheets = {
  async getTopics(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/sheets/core?${query}` : '/sheets/core';
    return await request(endpoint, { method: 'GET' });
  },

  async getTopicById(topicId) {
    return await request(`/sheets/core/${topicId}`, { method: 'GET' });
  },

  async toggleBookmark(topicId) {
    return await request(`/sheets/bookmark/${topicId}`, { method: 'POST' });
  }
};

export default {
  BASE_URL,
  getToken,
  setToken,
  request,
  isBackendOnline,
  auth,
  questions,
  scheduler,
  sheets
};
