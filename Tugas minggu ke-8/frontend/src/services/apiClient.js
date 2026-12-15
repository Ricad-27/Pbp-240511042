const API_BASE = import.meta.env.VITE_API_BASE || '/api';
let csrfToken = null;
let csrfPromise = null;

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));
  if (payload?.csrfToken) csrfToken = payload.csrfToken;
  if (!response.ok) {
    const error = new Error(payload.message || `Permintaan API gagal (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function ensureCsrf() {
  if (csrfToken) return;
  if (!csrfPromise) {
    csrfPromise = (async () => {
      const response = await fetch(`${API_BASE}/auth/csrf`, {
        method: 'GET', credentials: 'include', headers: { Accept: 'application/json' }
      });
      await parseResponse(response);
    })().finally(() => { csrfPromise = null; });
  }
  await csrfPromise;
}

export async function apiRequest(path, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  if (isMutation) await ensureCsrf();

  const headers = {
    Accept: 'application/json',
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(isMutation ? { 'X-CSRF-Token': csrfToken } : {}),
    ...options.headers
  };
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    credentials: 'include',
    headers,
    body: options.body === undefined || typeof options.body === 'string'
      ? options.body
      : JSON.stringify(options.body)
  });
  return parseResponse(response);
}

export function clearCsrfToken() {
  csrfToken = null;
  csrfPromise = null;
}

export const apiContract = {
  auth: { register: '/auth/register', login: '/auth/login', logout: '/auth/logout', session: '/auth/session', csrf: '/auth/csrf' },
  profile: '/users/me',
  weightLogs: '/weight-logs',
  calorieLogs: '/calorie-logs',
  habits: '/habits',
  programs: '/programs'
};
