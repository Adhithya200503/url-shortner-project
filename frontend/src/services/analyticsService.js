import api from './api';

export const analyticsService = {
  async getOverview(days = 30) {
    const response = await api.get('/api/analytics/overview', { params: { days } });
    return response.data;
  },

  async getLinkAnalytics(shortCode, days = 30) {
    const response = await api.get(`/api/analytics/${encodeURIComponent(shortCode)}`, { params: { days } });
    return response.data;
  },

  async getLinkDailyClicks(shortCode, days = 30) {
    const response = await api.get(`/api/analytics/${encodeURIComponent(shortCode)}/daily`, { params: { days } });
    return response.data;
  },
};
