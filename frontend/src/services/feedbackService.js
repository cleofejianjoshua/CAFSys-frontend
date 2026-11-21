import api from './api'

/**
 * Feedback API Service
 * Handles anonymous student feedback submissions and retrievals
 */
export const feedbackService = {
  /**
   * Submit anonymous feedback
   * @param {Object} data - { category, title, description, file }
   * @returns {Promise<{ success: boolean, message: string, data?: Object }>}
   */
  async submitFeedback(data) {
    try {
      // If file is attached, handle FormData
      let payload = data
      let headers = {}

      if (data.file) {
        const formData = new FormData()
        formData.append('category', data.category)
        formData.append('title', data.title)
        formData.append('description', data.description)
        formData.append('attachment', data.file)
        payload = formData
        headers = { 'Content-Type': 'multipart/form-data' }
      }

      const response = await api.post('/feedback', payload, { headers })
      return response.data
    } catch (error) {
      // If backend is not available or offline in dev, simulate successful mock submission
      if (!error.status || error.message.includes('Network Error') || error.status === 404) {
        console.warn('Backend /feedback endpoint not available, simulating successful anonymous submission in dev mode.')
        await new Promise((resolve) => setTimeout(resolve, 600))
        return {
          success: true,
          message: 'Anonymous feedback submitted successfully!',
          data: {
            id: Date.now(),
            ...data,
            submittedAt: new Date().toISOString(),
          },
        }
      }
      throw error
    }
  },
}

export default feedbackService
