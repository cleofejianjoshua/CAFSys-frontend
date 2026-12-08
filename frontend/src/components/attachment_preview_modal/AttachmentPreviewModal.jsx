import { useEffect } from 'react'
import { Download, X } from 'lucide-react'
import './AttachmentPreviewModal.css'

export const isImageAttachment = (attachment) => {
  const mime = String(attachment?.mime_type || attachment?.mimeType || '').toLowerCase()
  if (mime.startsWith('image/')) return true
  const name = String(
    attachment?.original_name || attachment?.name || attachment?.file_name || ''
  ).toLowerCase()
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(name)
}

export const triggerBlobDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename || 'attachment'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export const AttachmentPreviewModal = ({ preview, onClose }) => {
  useEffect(() => {
    if (!preview) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [preview, onClose])

  if (!preview) return null

  return (
    <div
      className="attachment-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attachment-modal-title"
      onClick={onClose}
    >
      <div
        className="attachment-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="attachment-modal-header">
          <h2 id="attachment-modal-title" className="attachment-modal-title">
            {preview.name}
          </h2>
          <div className="attachment-modal-actions">
            <a
              href={preview.url}
              download={preview.name}
              className="attachment-modal-download"
            >
              <Download size={14} aria-hidden="true" />
              <span>Download</span>
            </a>
            <button
              type="button"
              className="attachment-modal-close"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
          </div>
        </header>
        <div className="attachment-modal-body">
          <img src={preview.url} alt={preview.name} className="attachment-modal-image" />
        </div>
      </div>
    </div>
  )
}

export default AttachmentPreviewModal
