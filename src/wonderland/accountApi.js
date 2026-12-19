// Production-ready multi-user API client.
// Uses VITE_API_BASE_URL in production (e.g., https://api.your-domain.com)
// and empty string locally so Vite dev proxy routes /api -> http://127.0.0.1:8080.

const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'cw_auth_token';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    signal: AbortSignal.timeout(8000),
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (HTTP ${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function registerUser({ name, email, password, confirmPassword }) {
  const data = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, confirmPassword }),
  });
  if (data.token) setStoredToken(data.token);
  return data.user;
}

export async function loginUser({ email, password }) {
  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.token) setStoredToken(data.token);
  return data.user;
}

export async function logoutUser() {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } finally {
    setStoredToken('');
  }
}

export async function fetchCurrentUser() {
  return apiRequest('/api/auth/me');
}

export async function fetchMyWishes() {
  return apiRequest('/api/users/me/wishes');
}

export async function saveMyWish({ wishText, personalMessage, stationery, stamp, sticker }) {
  return apiRequest('/api/users/me/wishes', {
    method: 'POST',
    body: JSON.stringify({ wishText, personalMessage, stationery, stamp, sticker }),
  });
}

export async function fetchPublicWonderland(slug) {
  return apiRequest(`/api/public/christmas/${encodeURIComponent(slug)}`);
}

export async function sendPublicLetter(slug, payload) {
  return apiRequest(`/api/public/christmas/${encodeURIComponent(slug)}/letters`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchPrivateMailbox() {
  return apiRequest('/api/mailbox');
}

export async function markMailboxLetterRead(id) {
  return apiRequest(`/api/mailbox/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
}

export async function toggleMailboxFavourite(id) {
  return apiRequest(`/api/mailbox/${encodeURIComponent(id)}/favourite`, { method: 'PATCH' });
}

export async function deleteMailboxLetter(id) {
  return apiRequest(`/api/mailbox/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
