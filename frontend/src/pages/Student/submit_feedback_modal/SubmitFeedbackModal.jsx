import './SubmitFeedbackModal.css'

// This component is a modal, not a page.
// It will be triggered from a button on the Home and Concerns pages.

const SubmitFeedbackModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="submit-feedback-modal-title">
      <div className="modal-container">
        <h2 id="submit-feedback-modal-title">Submit Feedback</h2>
        <button type="button" onClick={onClose} className="modal-close-btn" aria-label="Close modal">
          &times;
        </button>
      </div>
    </div>
  )
}

export default SubmitFeedbackModal
