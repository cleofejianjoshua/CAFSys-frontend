import api from './api'

/**
 * Feedback API Service
 * Handles authenticated student feedback submissions.
 */
export const feedbackService = {
  async submitFeedback(data) {
    const formData = new FormData()
    formData.append('category', data.category)
    formData.append('title', data.title)
    formData.append('description', data.description)
    if (data.file) {
      formData.append('attachments', data.file)
    }

    const response = await api.post('/feedback', formData)
    return response.data
  },
}

export default feedbackService
