import api from './api';

export const urlService = {
  async createShortLink(payload) {
    const response = await api.post('/api/urls/shorten', payload);
    return response.data;
  },

  async checkAlias(alias, excludeId = null) {
    const params = { alias };
    if (excludeId != null) params.excludeId = excludeId;
    const response = await api.get('/api/urls/check-alias', { params });
    return response.data;
  },

  async getLinks({ search = '', status = 'ALL', page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
    const response = await api.get('/api/urls', {
      params: { search, status, page, size, sortBy, sortDir },
    });
    return response.data;
  },

  async getLinkById(id) {
    const response = await api.get(`/api/urls/${id}`);
    return response.data;
  },

  async updateLink(id, payload) {
    const response = await api.put(`/api/urls/${id}`, payload);
    return response.data;
  },

  async updateStatus(id, isActive) {
    const response = await api.patch(`/api/urls/${id}/status`, { isActive });
    return response.data;
  },

  async deleteLink(id) {
    await api.delete(`/api/urls/${id}`);
  },
};
