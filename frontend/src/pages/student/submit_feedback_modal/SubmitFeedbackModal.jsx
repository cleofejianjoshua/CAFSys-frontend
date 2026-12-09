import { useState, useRef, useEffect } from 'react'
import {
  X,
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react'
import cafsysLogoImg from '../../../assets/cafsys-logo.png'
import feedbackService from '../../../services/feedbackService'
import './SubmitFeedbackModal.css'

const CATEGORIES = [
  'Facilities',
  'Academic',
  'Campus',
  'Faculty',
  'Student Services',
  'Others',
]

const MAX_WORDS = 300
const MIN_WORDS = 5
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_FILE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
]

export const SubmitFeedbackModal = ({ isOpen, onClose, onFeedbackSubmitted }) => {
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    description: '',
  })
  const [attachedFile, setAttachedFile] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [alert, setAlert] = useState(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const fileInputRef = useRef(null)

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  if (!isOpen) return null

  // Calculate real-time word count
  const wordCount = formData.description.trim() === ''
    ? 0
    : formData.description.trim().split(/\s+/).length

  // Reset form and close
  const handleClose = () => {
    setFormData({ category: '', title: '', description: '' })
    setAttachedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setFieldErrors({})
    setAlert(null)
    setIsSuccess(false)
    setIsSubmitting(false)
    onClose()
  }

  // Handle text/select changes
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

  // File size formatter helper
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  // Handle file selection and validation
  const processFile = (file) => {
    if (!file) return

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        file: 'Unsupported file type. Please upload a PNG, JPG, or PDF file.',
      }))
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        file: 'File size exceeds 5MB limit. Please attach a smaller file.',
      }))
      return
    }

    setAttachedFile(file)
    setFieldErrors((prev) => ({ ...prev, file: null }))
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const file = e.dataTransfer.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const handleRemoveFile = (e) => {
    e.stopPropagation()
    setAttachedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setFieldErrors((prev) => ({ ...prev, file: null }))
  }

  // Validate form inputs
  const validateForm = () => {
    const errors = {}

    if (!formData.category.trim()) {
      errors.category = 'Please select a category.'
    }

    if (!formData.title.trim()) {
      errors.title = 'Subject / Title is required.'
    } else if (formData.title.trim().length < 5) {
      errors.title = 'Subject / Title must be at least 5 characters long.'
    }

    if (!formData.description.trim()) {
      errors.description = 'Detailed explanation is required.'
    } else if (formData.description.trim().length < 20) {
      errors.description = 'Explanation must be at least 20 characters.'
    } else if (wordCount > MAX_WORDS) {
      errors.description = `Explanation cannot exceed ${MAX_WORDS} words (currently ${wordCount}).`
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
      const response = await feedbackService.submitFeedback({
        category: formData.category,
        title: formData.title.trim(),
        description: formData.description.trim(),
        file: attachedFile,
      })

      setIsSuccess(true)
      if (onFeedbackSubmitted) {
        onFeedbackSubmitted(response.report)
      }
    } catch (err) {
      const errorMsg =
        err.message ||
        err.response?.data?.message ||
        'Unable to submit feedback. Please check your network and try again.'

      setAlert({
        type: 'error',
        message: errorMsg,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="feedback-modal-overlay"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="feedback-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="feedback-modal-close"
          onClick={handleClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <header className="feedback-modal-header">
          <img
            src={cafsysLogoImg}
            alt="CAFSys Logo"
            className="feedback-modal-logo"
          />
          <h2 id="feedback-modal-title" className="feedback-modal-title">
            Submit Report
          </h2>
        </header>

        {/* Success View */}
        {isSuccess ? (
          <div className="feedback-success-card">
            <CheckCircle2 size={54} className="feedback-success-icon" />
            <h3 className="feedback-success-title">Report Submitted!</h3>
            <p className="feedback-success-desc">
              Thank you! Your feedback has been sent to the CCS Department.
              It is confidential and linked to your authenticated student account.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClose}
              style={{ marginTop: '0.75rem' }}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {/* Global Error Banner */}
            {alert && (
              <div
                className={`feedback-alert ${
                  alert.type === 'error'
                    ? 'feedback-alert-error'
                    : 'feedback-alert-success'
                }`}
                role="alert"
              >
                <AlertCircle size={18} className="feedback-alert-icon" />
                <span>{alert.message}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="feedback-form" noValidate>
              {/* Category */}
              <div className="feedback-form-group">
                <label htmlFor="feedback-category" className="feedback-label">
                  Category
                </label>
                <select
                  id="feedback-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`feedback-select ${
                    fieldErrors.category ? 'has-error' : ''
                  }`}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.category)}
                  aria-describedby={
                    fieldErrors.category ? 'feedback-category-error' : undefined
                  }
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <span
                    id="feedback-category-error"
                    className="feedback-field-error"
                  >
                    <AlertCircle size={13} />
                    {fieldErrors.category}
                  </span>
                )}
              </div>

              {/* Subject / Title */}
              <div className="feedback-form-group">
                <label htmlFor="feedback-title" className="feedback-label">
                  Subject / Title
                </label>
                <input
                  id="feedback-title"
                  name="title"
                  type="text"
                  placeholder="Enter a clear, concise title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`feedback-input ${
                    fieldErrors.title ? 'has-error' : ''
                  }`}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.title)}
                  aria-describedby={
                    fieldErrors.title ? 'feedback-title-error' : undefined
                  }
                />
                {fieldErrors.title && (
                  <span
                    id="feedback-title-error"
                    className="feedback-field-error"
                  >
                    <AlertCircle size={13} />
                    {fieldErrors.title}
                  </span>
                )}
              </div>

              {/* Detailed Explanation */}
              <div className="feedback-form-group">
                <label
                  htmlFor="feedback-description"
                  className="feedback-label"
                >
                  Detailed Explanation
                </label>
                <textarea
                  id="feedback-description"
                  name="description"
                  placeholder="Describe your concern or feedback in detail..."
                  value={formData.description}
                  onChange={handleChange}
                  className={`feedback-textarea ${
                    fieldErrors.description ? 'has-error' : ''
                  }`}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby="feedback-description-counter"
                />

                {/* Helper Row: Error & Word Count */}
                <div
                  id="feedback-description-counter"
                  className="feedback-helper-row"
                >
                  {fieldErrors.description ? (
                    <span className="feedback-field-error">
                      <AlertCircle size={13} />
                      {fieldErrors.description}
                    </span>
                  ) : (
                    <span />
                  )}

                  <span
                    className={`feedback-word-count ${
                      wordCount > MAX_WORDS
                        ? 'word-count-limit'
                        : wordCount >= MIN_WORDS
                        ? 'word-count-valid'
                        : ''
                    }`}
                  >
                    {wordCount} / {MAX_WORDS} words
                  </span>
                </div>
              </div>

              {/* File Attachment Dropzone */}
              <div className="feedback-form-group">
                <label className="feedback-label">
                  Attachment <span style={{ color: '#64748b', fontWeight: 400 }}>(Optional)</span>
                </label>

                <div
                  className={`feedback-dropzone ${
                    isDragging ? 'is-dragging' : ''
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      fileInputRef.current?.click()
                    }
                  }}
                  aria-label="File upload dropzone"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="dropzone-file-input"
                    style={{ display: 'none' }}
                    accept=".png,.jpg,.jpeg,.pdf"
                    onChange={handleFileInputChange}
                    tabIndex={-1}
                  />

                  <UploadCloud size={28} className="dropzone-icon" />
                  <p className="dropzone-text">
                    Drag &amp; drop file here, or <span>browse</span>
                  </p>
                  <p className="dropzone-hint">
                    Supported: PNG, JPG, PDF (Max 5MB)
                  </p>
                </div>

                {/* Attached File Preview Card */}
                {attachedFile && (
                  <div className="feedback-attached-file">
                    <div className="attached-file-info">
                      <FileText size={18} className="attached-file-icon" />
                      <span className="attached-file-name" title={attachedFile.name}>
                        {attachedFile.name}
                      </span>
                      <span className="attached-file-size">
                        ({formatFileSize(attachedFile.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      className="attached-file-remove"
                      onClick={handleRemoveFile}
                      aria-label="Remove attached file"
                      title="Remove file"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}

                {fieldErrors.file && (
                  <span className="feedback-field-error" style={{ marginTop: '0.3rem' }}>
                    <AlertCircle size={13} />
                    {fieldErrors.file}
                  </span>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default SubmitFeedbackModal
