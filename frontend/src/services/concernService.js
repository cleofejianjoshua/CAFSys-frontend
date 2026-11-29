import api from './api'

export const concernService = {
  async list(params = {}) {
    const response = await api.get('/concerns', { params })
    return response.data
  },
}

export default concernService
