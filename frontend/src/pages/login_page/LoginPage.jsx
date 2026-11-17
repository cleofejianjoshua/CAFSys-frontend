import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import BrandLogo from '../../components/brand_logo/BrandLogo'
import { useAuth } from '../../hooks/useAuth'
import authService from '../../services/authService'
import './LoginPage.css'

export const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, logout, user, isAuthenticated } = useAuth()

  // State management
  const [role, setRole] = useState('student') // 'student' | 'faculty'
  const [formData, setFormData] = useState({
    email: location.state?.registeredEmail || '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [alert, setAlert] = useState(
    location.state?.message
      ? { type: 'success', message: location.state.message }
      : null
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)


  // Clear per-field error on change
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }))
    }
    if (alert) {
      setAlert(null)
    }
  }

  // Client-side validation logic
  const validateForm = () => {
    const errors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formData.email.trim()) {
      errors.email = 'Institution email is required.'
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = 'Please enter a valid institution email address.'
    }

    if (!formData.password) {
      errors.password = 'Password is required.'
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setAlert(null)

    try {
      const response = await authService.login({
        email: formData.email.trim(),
        password: formData.password,
        role,
      })

      // Update AuthContext state
      const token = response.token || response.accessToken || 'demo-jwt-token'
      const user = response.user || {
        email: formData.email.trim(),
        role: role === 'student' ? 'Student' : 'Faculty',
      }

      login(token, user)

      setAlert({
        type: 'success',
        message: 'Sign in successful! You are now signed in.',
      })
    } catch (err) {
      const errorMsg =
        err.message ||
        (err.response?.data?.message) ||
        'Unable to sign in. Please verify your credentials and try again.'

      setAlert({
        type: 'error',
        message: errorMsg,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        {/* Brand Header */}
        <header className="auth-header">
          <BrandLogo size={54} />
        </header>

        {/* Segmented Control: Student Login vs Admin / Faculty */}
        <div className="role-toggle-container" role="tablist" aria-label="Login Role Selection">
          <button
            type="button"
            role="tab"
            aria-selected={role === 'student'}
            className={`role-toggle-btn ${role === 'student' ? 'active' : ''}`}
            onClick={() => {
              setRole('student')
              setAlert(null)
            }}
          >
            Student Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'faculty'}
            className={`role-toggle-btn ${role === 'faculty' ? 'active' : ''}`}
            onClick={() => {
              setRole('faculty')
              setAlert(null)
            }}
          >
            Admin / Faculty
          </button>
        </div>

        {/* Title Section */}
        <div className="auth-title-section">
          <h1 className="auth-main-title">
            {role === 'student' ? 'Student Sign In' : 'Faculty Sign In'}
          </h1>
          <p className="auth-subtitle">
            {role === 'student'
              ? 'Sign in with your ADNU email to submit anonymous feedback.'
              : 'Sign in with your ADNU faculty email to review feedback.'}
          </p>
        </div>

        {/* Alert Feedback Banner */}
        {alert && (
          <div
            className={`auth-alert ${
              alert.type === 'error' ? 'auth-alert-error' : 'auth-alert-success'
            }`}
            role="alert"
          >
            {alert.type === 'error' ? (
              <AlertCircle size={18} className="auth-alert-icon" />
            ) : (
              <CheckCircle2 size={18} className="auth-alert-icon" />
            )}
            <span>{alert.message}</span>
          </div>
        )}

        {/* Form Inputs or Authenticated Session State */}
        {isAuthenticated ? (
          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <div
              className="auth-alert auth-alert-success"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '1.25rem',
                textAlign: 'center',
              }}
            >
              <CheckCircle2 size={26} />
              <div>
                <strong style={{ fontSize: '1rem', display: 'block' }}>Signed In Successfully</strong>
                <span style={{ fontSize: '0.85rem', color: '#166534', marginTop: '0.2rem', display: 'block' }}>
                  {user?.email || 'Logged in user'} ({user?.role || (role === 'student' ? 'Student' : 'Faculty')})
                </span>
              </div>
            </div>

            <button
              type="button"
              className="auth-submit-btn"
              onClick={logout}
              style={{ marginTop: '1.25rem', backgroundColor: '#dc2626' }}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {/* Institution Email */}
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Institution Email
                </label>
                <div className="input-wrapper">
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="name@adnu.edu.ph"
                    value={formData.email}
                    onChange={handleChange}
                    className={`auth-input ${fieldErrors.email ? 'has-error' : ''}`}
                    autoComplete="email"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  />
                </div>
                {fieldErrors.email && (
                  <span id="login-email-error" className="field-error-message">
                    <AlertCircle size={13} />
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`auth-input ${fieldErrors.password ? 'has-error' : ''}`}
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span id="login-password-error" className="field-error-message">
                    <AlertCircle size={13} />
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              {/* Submit Action */}
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="auth-spinner" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Footer Link to Register */}
            <footer className="auth-footer">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="auth-footer-link">
                Register as a CCS Student
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

export default LoginPage

