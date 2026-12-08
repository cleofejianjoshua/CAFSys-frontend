import api from './api'

export const concernService = {
  async list(params = {}) {
    const response = await api.get('/concerns', { params })
    return response.data
  },

  async get(id) {
    const response = await api.get(`/concerns/${id}`)
    return response.data
  },

  async vote(id, vote) {
    const response = await api.put(`/concerns/${id}/vote`, { vote })
    return response.data
  },

  async getVote(id) {
    const response = await api.get(`/concerns/${id}/vote`)
    return response.data
  },

  async removeVote(id) {
    const response = await api.delete(`/concerns/${id}/vote`)
    return response.data
  },

  async downloadAttachment(concernId, attachmentId) {
    const response = await api.get(
      `/concerns/${concernId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    )
    return response.data
  },

  async downloadResponseAttachment(concernId, responseId, attachmentId) {
    const response = await api.get(
      `/concerns/${concernId}/responses/${responseId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    )
    return response.data
  },
}

export default concernService
