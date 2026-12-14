import api from './api'

const cleanReportParams = (params) => Object.fromEntries(
  Object.entries(params).filter(([, value]) => value !== '' && value != null)
)

export const adminService = {
  async getDashboard(params = {}) {
    const response = await api.get('/admin/dashboard', { params })
    return response.data
  },

  async listConcerns(params = {}) {
    const response = await api.get('/admin/concerns', { params })
    return response.data
  },

  async getConcern(id) {
    const response = await api.get(`/admin/concerns/${id}`)
    return response.data
  },

  async respondToConcern(id, payload, files = []) {
    const formData = new FormData()
    formData.append('response', payload.response)
    files.forEach((file) => formData.append('attachments', file))
    const response = await api.post(`/admin/concerns/${id}/response`, formData)
    return response.data
  },

  async updateConcernStatus(id, status, responseText) {
    const payload = { status }
    if (responseText && responseText.trim()) {
      payload.response = responseText.trim()
    }
    const response = await api.patch(`/admin/concerns/${id}/status`, payload)
    return response.data
  },

  async listReports(params = {}) {
    const response = await api.get('/admin/reports', { params: cleanReportParams(params) })
    return response.data
  },

  async getReport(id) {
    const response = await api.get(`/admin/reports/${id}`)
    return response.data
  },

  async deleteReport(id) {
    const response = await api.delete(`/admin/reports/${encodeURIComponent(id)}`)
    return response.data
  },

  async createConcern(payload) {
    const response = await api.post('/admin/concerns', payload)
    return response.data
  },

  async exportReportsCsv(params = {}) {
    const exportFilters = Object.fromEntries(
      Object.entries(params).filter(([key]) => key !== 'page' && key !== 'limit')
    )
    const response = await api.get('/admin/reports/export-csv', {
      params: cleanReportParams(exportFilters),
      responseType: 'blob',
    })
    return response.data
  },

  async createTeacher(payload) {
    const response = await api.post('/admin/teachers', payload)
    return response.data
  },

  async listEvaluations(params = {}) {
    const response = await api.get('/admin/teachers/evaluations', { params })
    return response.data
  },

  async downloadAttachment(concernId, attachmentId) {
    const response = await api.get(
      `/admin/concerns/${concernId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    )
    return response.data
  },

  async downloadResponseAttachment(concernId, responseId, attachmentId) {
    const response = await api.get(
      `/admin/concerns/${concernId}/responses/${responseId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    )
    return response.data
  },

  async downloadReportAttachment(reportId, attachmentId) {
    const response = await api.get(
      `/admin/reports/${reportId}/attachments/${attachmentId}`,
      { responseType: 'blob' }
    )
    return response.data
  },
}

export default adminService
