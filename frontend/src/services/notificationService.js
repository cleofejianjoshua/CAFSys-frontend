import api from './api'

export const notificationService = {
  async list(params = {}) {
    const response = await api.get('/notifications', { params })
    return response.data
  },

  async markRead(payload) {
    const response = await api.patch('/notifications/mark-read', payload)
    return response.data
  },
}

export default notificationService
