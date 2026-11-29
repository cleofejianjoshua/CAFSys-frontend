import api from './api'

export const evaluationService = {
  async getTeachers(params = {}) {
    const response = await api.get('/evaluations/teachers', { params })
    return response.data
  },

  async getCriteria() {
    const response = await api.get('/evaluations/criteria')
    return response.data
  },

  async submit(payload) {
    const response = await api.post('/evaluations/submit', payload)
    return response.data
  },
}

export default evaluationService
