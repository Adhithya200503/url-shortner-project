import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

let inMemoryCsrfToken = null;
let csrfFetchPromise = null;
let unauthorizedHandler = null;

export const registerUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const getApiBaseUrl = () => API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const readXsrfCookie = () => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const ensureCsrfToken = async () => {
  const cookieToken = readXsrfCookie();
  if (cookieToken) {
    inMemoryCsrfToken = cookieToken;
    return cookieToken;
  }
  if (inMemoryCsrfToken) {
    return inMemoryCsrfToken;
  }
  if (!csrfFetchPromise) {
    csrfFetchPromise = axios
      .get(`${API_BASE_URL}/api/auth/csrf`, { withCredentials: true })
      .then((res) => {
        inMemoryCsrfToken = res.data?.token || readXsrfCookie() || null;
        return inMemoryCsrfToken;
      })
      .catch(() => null)
      .finally(() => {
        csrfFetchPromise = null;
      });
  }
  return csrfFetchPromise;
};

export const clearCsrfTokenCache = () => {
  inMemoryCsrfToken = null;
};

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const url = config.url || '';
  const skipCsrf =
    url.endsWith('/api/auth/login') ||
    url.endsWith('/api/auth/register') ||
    url.endsWith('/api/auth/logout');

  if (isMutating && !skipCsrf) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers['X-XSRF-TOKEN'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    // Retry once if CSRF token was stale or missing
    if (status === 403 && !originalRequest?._csrfRetried && !url.includes('/api/auth/')) {
      originalRequest._csrfRetried = true;
      clearCsrfTokenCache();
      const freshToken = await ensureCsrfToken();
      if (freshToken) {
        originalRequest.headers['X-XSRF-TOKEN'] = freshToken;
        return api(originalRequest);
      }
    }

    if (
      status === 401 &&
      !url.endsWith('/api/auth/me') &&
      !url.endsWith('/api/auth/login') &&
      !url.endsWith('/api/auth/register')
    ) {
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  }
);

export const extractApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (!data) {
    return error?.message || fallback;
  }
  if (data.fieldErrors && typeof data.fieldErrors === 'object') {
    const firstError = Object.values(data.fieldErrors)[0];
    if (firstError) return firstError;
  }
  return data.message || fallback;
};

export default api;
