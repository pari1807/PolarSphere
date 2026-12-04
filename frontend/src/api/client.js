import axios from 'axios';

export const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export const API_BASE_URL = `${API_ORIGIN}/api`;

export function resolveApiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

export function resolveBackendUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${cleanPath}`;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

const AUTH_TOKEN_KEY = 'polarsphere_auth_token';
const AUTH_USER_KEY = 'polarsphere_auth_user';
let cachedCsrfToken = null;
let onUnauthorizedCallback = null;

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function decodeJwtUser(token) {
  if (!token || token.split('.').length !== 3) return null;
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = '='.repeat((4 - (b64.length % 4)) % 4);
    const claims = JSON.parse(atob(b64 + pad));
    if (!claims?.exp || claims.exp * 1000 <= Date.now()) return null;
    return {
      id: claims.id ?? Number(claims.sub),
      username: claims.username,
      email: claims.email || '',
      role: claims.role || 'public',
      role_display: claims.role_display || 'Member',
      is_staff: Boolean(claims.is_staff),
      is_superuser: Boolean(claims.is_superuser),
    };
  } catch {
    return null;
  }
}

export function getCachedAuthUser() {
  const token = getAuthToken();
  const jwtUser = decodeJwtUser(token);
  if (!jwtUser) return null;
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (raw) return { ...jwtUser, ...JSON.parse(raw) };
  } catch {
    // Fallback to decoded JWT claims
  }
  return jwtUser;
}

export function setAuthToken(token, userObj = null) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    if (userObj) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userObj));
  } catch {
    // Ignore storage quota / disabled storage errors
  }
}

export function clearAuthToken() {
  cachedCsrfToken = null;
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function setUnauthorizedHandler(fn) {
  onUnauthorizedCallback = fn;
}

function readCookie(name) {
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

// Attach signed session token (survives cross-origin cookie blocking) & Django CSRF token
api.interceptors.request.use(async (config) => {
  const bearerToken = getAuthToken();
  if (bearerToken) {
    config.headers['Authorization'] = `Bearer ${bearerToken}`;
  }

  const method = (config.method || 'get').toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    let token = readCookie('csrftoken') || cachedCsrfToken;
    if (!token && !bearerToken) {
      try {
        const res = await axios.get(`${API_BASE_URL}/auth/csrf/`, { withCredentials: true });
        token = res.data?.csrfToken;
        cachedCsrfToken = token;
      } catch {
        // Proceed without blocking if CSRF endpoint unreachable
      }
    }
    if (token) {
      config.headers['X-CSRFToken'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response?.data?.csrfToken) {
      cachedCsrfToken = response.data.csrfToken;
    }
    if (response?.data?.token) {
      setAuthToken(response.data.token);
    }
    return response;
  },
  async (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const detail = error?.response?.data?.detail || '';

    // If Django rotated CSRF token on another domain (e.g. Render), refresh token once and retry
    if (
      status === 403 &&
      typeof detail === 'string' &&
      detail.toLowerCase().includes('csrf') &&
      error?.config &&
      !error.config._csrfRetried
    ) {
      error.config._csrfRetried = true;
      try {
        const csrfRes = await axios.get(`${API_BASE_URL}/auth/csrf/`, { withCredentials: true });
        if (csrfRes.data?.csrfToken) {
          cachedCsrfToken = csrfRes.data.csrfToken;
          error.config.headers['X-CSRFToken'] = cachedCsrfToken;
          return api.request(error.config);
        }
      } catch {
        // Fall through to standard error handling
      }
    }

    // Handle expired/missing session on protected API calls without hijacking login form errors
    if (
      (status === 401 || status === 403) &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/register') &&
      !url.includes('/admin-panel/') &&
      typeof onUnauthorizedCallback === 'function'
    ) {
      onUnauthorizedCallback(status, url);
    }
    return Promise.reject(error);
  }
);

export default api;
