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
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

let cachedCsrfToken = null;
let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(fn) {
  onUnauthorizedCallback = fn;
}

function readCookie(name) {
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

// Automatically attach Django CSRF token on mutating requests (supports both proxy & cross-origin localhost/Vercel)
api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    let token = readCookie('csrftoken') || cachedCsrfToken;
    if (!token) {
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
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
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
