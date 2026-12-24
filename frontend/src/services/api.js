import axios from 'axios';
import { sanitizeErrorText } from '../utils/security';

const TOKEN_KEY = 'divine_bhakti_admin_token';
const ADMIN_KEY = 'divine_bhakti_admin_user';
const ALLOWED_ADMIN_ROLES = ['admin', 'superadmin'];

export const isMockApiEnabled = () =>
  !import.meta.env.PROD &&
  String(import.meta.env.VITE_USE_MOCK_API).toLowerCase() === 'true';

export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const parsed = JSON.parse(atob(padded));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const isValidAdminToken = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload) return false;
  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) {
    return false;
  }
  if (payload.role && !ALLOWED_ADMIN_ROLES.includes(String(payload.role).toLowerCase())) {
    return false;
  }
  return true;
};

export const isTokenExpired = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp * 1000 <= Date.now();
};

export const getStoredToken = () => {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
};

export const getStoredAdmin = () => {
  const raw = localStorage.getItem(ADMIN_KEY) || sessionStorage.getItem(ADMIN_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const setStoredToken = (token, rememberMe = false) => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (!token) return;
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
};

export const setStoredAdmin = (admin, rememberMe = false) => {
  localStorage.removeItem(ADMIN_KEY);
  sessionStorage.removeItem(ADMIN_KEY);
  if (!admin) return;
  const serialized = JSON.stringify({
    id: admin.id || admin._id || '',
    email: admin.email || '',
    name: admin.name || '',
    role: admin.role || 'admin',
  });
  if (rememberMe) {
    localStorage.setItem(ADMIN_KEY, serialized);
  } else {
    sessionStorage.setItem(ADMIN_KEY, serialized);
  }
};

export const setStoredAuth = ({ token, admin }, rememberMe = false) => {
  setStoredToken(token, rememberMe);
  setStoredAdmin(admin, rememberMe);
};

export const clearStoredToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
  sessionStorage.removeItem(ADMIN_KEY);
};

const DEFAULT_API_URL = 'https://healthy-purple-narwhal-74.hostingersite.com/api';

export const resolvedBaseUrl = (() => {
  const raw = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).trim();
  if (raw.startsWith('/')) {
    return raw.replace(/\/+$/, '') || '/api';
  }
  try {
    const url = new URL(raw);
    if (
      url.protocol === 'https:' ||
      (!import.meta.env.PROD &&
        url.protocol === 'http:' &&
        (url.hostname === 'localhost' || url.hostname === '127.0.0.1'))
    ) {
      const normalizedPath =
        url.pathname === '/' || url.pathname === '' ? '/api' : url.pathname.replace(/\/+$/, '');
      return `${url.origin}${normalizedPath}`;
    }
  } catch {
    // Fallback to safe HTTPS backend
  }
  return DEFAULT_API_URL;
})();

const api = axios.create({
  baseURL: resolvedBaseUrl,
  timeout: 90000,
});

let onUnauthorizedCallback = null;

export const registerUnauthorizedHandler = (callback) => {
  onUnauthorizedCallback = callback;
};

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      if (!isMockApiEnabled() && !isValidAdminToken(token)) {
        clearStoredToken();
        if (typeof onUnauthorizedCallback === 'function') {
          onUnauthorizedCallback();
        }
        return Promise.reject(new Error('Session expired. Please sign in again.'));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isLoginRequest =
      requestUrl.includes('/admin/login') || requestUrl.includes('/auth/login');

    if ((status === 401 || status === 403) && !isLoginRequest) {
      clearStoredToken();
      if (typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback();
      }
    }

    if (import.meta.env.DEV) {
      console.error(`[API ERROR] ${error?.config?.method?.toUpperCase() || 'REQ'} ${requestUrl} -> ${status || 'NETWORK'}`, error?.response?.data?.message || error?.message);
    }

    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const msg = error?.response?.data?.message;
  const detail = error?.response?.data?.error;
  const raw =
    msg && detail && typeof detail === 'string' && detail !== msg
      ? `${msg}: ${detail}`
      : msg || detail || error?.message;
  return sanitizeErrorText(raw, fallback);
};

export const AUTH_STORAGE_KEYS = { TOKEN_KEY, ADMIN_KEY };
export default api;
