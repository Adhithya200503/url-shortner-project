import api, { clearCsrfTokenCache, ensureCsrfToken } from './api';

export const authService = {
  async register(payload) {
    const response = await api.post('/api/auth/register', payload);
    clearCsrfTokenCache();
    await ensureCsrfToken();
    return response.data;
  },

  async login(payload) {
    const response = await api.post('/api/auth/login', payload);
    clearCsrfTokenCache();
    await ensureCsrfToken();
    return response.data;
  },

  async logout() {
    try {
      await api.post('/api/auth/logout');
    } finally {
      clearCsrfTokenCache();
    }
  },

  async getCurrentUser() {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};
