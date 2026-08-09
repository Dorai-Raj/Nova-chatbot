/**
 * Tiny API client for the Charle backend.
 *
 * All requests go through `/api` — in development Vite proxies that path to
 * the Express server, so no CORS config or absolute URLs are needed.
 */

const TOKEN_KEY = 'charle_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Error type that also carries the HTTP status code. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** Shared fetch wrapper: attaches the auth token and parses JSON. */
async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.message || data?.error || `Request failed (${res.status})`, res.status);
  }
  return data;
}

// --- Auth ---
export const login = (name, email) =>
  api('/auth/login', { method: 'POST', body: { name, email } });
export const fetchMe = () => api('/auth/me');
export const logout = () => api('/auth/logout', { method: 'POST' });

// --- Chat history ---
export const fetchChats = () => api('/chats');
export const createChat = (title) => api('/chats', { method: 'POST', body: { title } });
export const fetchChat = (id) => api(`/chats/${id}`);
export const renameChat = (id, title) =>
  api(`/chats/${id}`, { method: 'PATCH', body: { title } });
export const deleteChat = (id) => api(`/chats/${id}`, { method: 'DELETE' });

// --- AI ---
export const sendMessage = (chatId, message) =>
  api('/chat', { method: 'POST', body: { chatId, message } });
