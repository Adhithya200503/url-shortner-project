import api from './api';

export const userService = {
  async getProfile() {
    const response = await api.get('/api/users/profile');
    return response.data;
  },

  async updateProfile(payload) {
    const response = await api.put('/api/users/profile', payload);
    return response.data;
  },
};
