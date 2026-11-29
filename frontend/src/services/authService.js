import api from './api'

/**
 * Authentication API Service
 * Handles user login, student registration, and session checks
 */
export const authService = {
  /**
   * Log in a user (Student or Admin/Faculty)
   * @param {Object} credentials - { email, password, role }
   * @returns {Promise<{ token: string, user: Object }>}
   */
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials)
      return response.data
    } catch (error) {
      // If backend is not available or endpoint error, propagate structured message
      throw error
    }
  },

  /**
   * Register a new student account
   * @param {Object} userData - { email, password, studentId, program, yearLevel }
   * @returns {Promise<{ message: string, user?: Object }>}
   */
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData)
      return response.data
    } catch (error) {
      throw error
    }
  },

  /**
   * Fetch current authenticated user profile
   */
  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me')
      return response.data
    } catch (error) {
      throw error
    }
  },
}

export default authService

