import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import BrandLogo from '../../components/brand_logo/BrandLogo'
import { useAuth } from '../../hooks/useAuth'
import authService from '../../services/authService'
import './RegisterPage.css'

export const RegisterPage = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  // Form State
  const [formData, setFormData] = useState({
    studentId: '',
    email: '',
    program: '',
    yearLevel: '',
    password: '',
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [alert, setAlert] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Redirect to home if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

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

  // Client-side field validation
  const validateForm = () => {
    const errors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formData.studentId.trim()) errors.studentId = 'Student ID is required.'

    if (!formData.email.trim()) {
      errors.email = 'Institution / CCS email is required.'
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = 'Please enter a valid institution email address.'
    }

    if (!formData.program.trim()) errors.program = 'Academic program is required.'
    if (!formData.yearLevel) errors.yearLevel = 'Year level is required.'

    if (!formData.password) {
      errors.password = 'Password is required.'
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Submission handler
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setAlert(null)

    try {
      await authService.register({
        studentId: formData.studentId.trim(),
        email: formData.email.trim(),
        program: formData.program.trim(),
        yearLevel: Number(formData.yearLevel),
        password: formData.password,
      })

      setAlert({
        type: 'success',
        message: 'Registration successful! Redirecting to sign in...',
      })

      // Redirect to login with prefilled email
      setTimeout(() => {
        navigate('/login', {
          state: {
            registeredEmail: formData.email.trim(),
            message: 'Account registered successfully. Please sign in to continue.',
          },
          replace: true,
        })
      }, 900)
    } catch (err) {
      const errorMsg =
        err.message ||
        err.response?.data?.message ||
        'Registration failed. Please review your details and try again.'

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
      <div className="auth-card-register">
        {/* Brand Header */}
        <header className="auth-header">
          <BrandLogo size={54} />
        </header>

        {/* Title Section */}
        <div className="auth-title-section">
          <h1 className="auth-main-title">Register an Account</h1>
          <p className="auth-subtitle">
            Register with your ADNU CCS student email to share feedback confidentially.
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {/* Institution Email */}
          <div className="form-group">
            <label htmlFor="register-studentId" className="form-label">Student ID</label>
            <input id="register-studentId" name="studentId" type="text" value={formData.studentId} onChange={handleChange} className={`auth-input ${fieldErrors.studentId ? 'has-error' : ''}`} disabled={isSubmitting} />
            {fieldErrors.studentId && <span className="field-error-message"><AlertCircle size={13} />{fieldErrors.studentId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="register-email" className="form-label">
              Institution Email
            </label>
            <div className="input-wrapper">
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="name@adnu.edu.ph"
                value={formData.email}
                onChange={handleChange}
                className={`auth-input ${fieldErrors.email ? 'has-error' : ''}`}
                autoComplete="email"
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              />
            </div>
            {fieldErrors.email && (
              <span id="register-email-error" className="field-error-message">
                <AlertCircle size={13} />
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="form-row-2col">
            <div className="form-group"><label htmlFor="register-program" className="form-label">Academic Program</label><select id="register-program" name="program" value={formData.program} onChange={handleChange} className={`auth-select ${fieldErrors.program ? 'has-error' : ''}`} disabled={isSubmitting}><option value="">Select program</option><option value="BSCS">BSCS</option><option value="BSIT">BSIT</option><option value="BSIS">BSIS</option></select>{fieldErrors.program && <span className="field-error-message"><AlertCircle size={13} />{fieldErrors.program}</span>}</div>
            <div className="form-group"><label htmlFor="register-yearLevel" className="form-label">Year Level</label><select id="register-yearLevel" name="yearLevel" value={formData.yearLevel} onChange={handleChange} className={`auth-select ${fieldErrors.yearLevel ? 'has-error' : ''}`} disabled={isSubmitting}><option value="">Select year</option><option value="1">1st Year</option><option value="2">2nd Year</option><option value="3">3rd Year</option><option value="4">4th Year</option></select>{fieldErrors.yearLevel && <span className="field-error-message"><AlertCircle size={13} />{fieldErrors.yearLevel}</span>}</div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="register-password" className="form-label">
              Password
            </label>
            <div className="input-wrapper">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                className={`auth-input ${fieldErrors.password ? 'has-error' : ''}`}
                autoComplete="new-password"
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? 'register-password-error' : undefined
                }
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
              <span id="register-password-error" className="field-error-message">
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
                <span>Registering...</span>
              </>
            ) : (
              'Register'
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <footer className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-footer-link">
            Sign In here
          </Link>
        </footer>

        {/* Confidentiality Notice */}
        <div className="confidentiality-notice">
          Feedback is confidential and submitted by your authenticated student account.
        </div>
      </div>
    </div>
  )
}

export default RegisterPage

