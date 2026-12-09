import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown, ChevronUp, Download, Search, ShieldCheck } from 'lucide-react'
import adminService from '../../../services/adminService'
import { useAuth } from '../../../hooks/useAuth'
import { statusLabel } from '../../../utils/status'
import { getConcernBackendId, getConcernPublicId } from '../../../utils/concernIds'
import LoadingSkeleton from '../../../components/LoadingSkeleton'
import AttachmentPreviewModal, {
  isImageAttachment,
  triggerBlobDownload,
} from '../../../components/attachment_preview_modal/AttachmentPreviewModal'
import './ConcernsPage.css'

const ConcernDetailSkeleton = () => (
  <div className="concern-detail-skeleton" role="status" aria-label="Loading concern details">
    <div className="concern-detail-layout" aria-hidden="true">
      <main className="concern-detail-main">
        <LoadingSkeleton className="concern-skeleton-breadcrumb" />
        <LoadingSkeleton className="concern-skeleton-title" />
        <div className="concern-description-section concern-skeleton-description">
          <LoadingSkeleton className="concern-skeleton-vote" />
          <div className="concern-skeleton-description-lines">
            <LoadingSkeleton />
            <LoadingSkeleton />
            <LoadingSkeleton className="concern-skeleton-short-line" />
          </div>
        </div>
        <section className="concern-updates">
          <LoadingSkeleton className="concern-skeleton-section-title" />
          <div className="concern-timeline">
            {Array.from({ length: 3 }, (_, index) => (
              <div className="timeline-item concern-skeleton-timeline" key={index}>
                <div className="timeline-marker" />
                <div className="timeline-card">
                  <LoadingSkeleton className="concern-skeleton-update-title" />
                  <LoadingSkeleton className="concern-skeleton-update-line" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <aside className="concern-detail-sidebar">
        <LoadingSkeleton className="concern-skeleton-sidebar-title" />
        <div className="concern-skeleton-sidebar-fields">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index}>
              <LoadingSkeleton className="concern-skeleton-sidebar-label" />
              <LoadingSkeleton className="concern-skeleton-sidebar-value" />
            </div>
          ))}
        </div>
      </aside>
    </div>
  </div>
)

const firstNonEmptyArray = (...candidates) =>
  candidates.find((item) => Array.isArray(item) && item.length > 0) || []

const normalizeConcernDetail = (data) => {
  const base = data?.concern || data
  if (!base) return null
  return {
    ...base,
    allowedStatuses: firstNonEmptyArray(base.allowedStatuses, data?.allowedStatuses),
    responses: firstNonEmptyArray(base.responses, data?.responses, data?.updates),
    attachments: firstNonEmptyArray(base.attachments, data?.attachments),
    vote_totals: base.vote_totals || data?.vote_totals,
  }
}

const getResponseTitle = (item) => {
  if (item?.title) return item.title
  if (item?.previous_status && item?.new_status && item.previous_status !== item.new_status) {
    return 'Status Updated'
  }
  return item?.responder_name || 'Official Department Response Update'
}

const ConcernsPage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { concernId } = useParams()
  const [concerns, setConcerns] = useState([])
  const [concernsLoaded, setConcernsLoaded] = useState(false)
  const [selected, setSelected] = useState(null)
  const [detailLoading, setDetailLoading] = useState(true)
  const [responseText, setResponseText] = useState('')
  const [responseFiles, setResponseFiles] = useState([])
  const responseFilesRef = useRef(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const [saving, setSaving] = useState(false)
  const [savingStatus, setSavingStatus] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [previewAttachment, setPreviewAttachment] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('All')
  const [successMsg, setSuccessMsg] = useState('')

  const loadConcerns = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      const [data, dashboardData] = await Promise.all([
        adminService.listConcerns(),
        adminService.getDashboard().catch(() => ({ recentConcerns: [] })),
      ])
      const dashboardCounts = new Map()
      for (const recent of dashboardData?.recentConcerns || []) {
        const count = recent?.report_count
        if (count == null) continue
        const backendId = getConcernBackendId(recent)
        const publicId = getConcernPublicId(recent)
        if (backendId != null) dashboardCounts.set(`id:${String(backendId)}`, count)
        if (publicId != null) dashboardCounts.set(`pub:${String(publicId)}`, count)
        if (recent?.title) dashboardCounts.set(`title:${recent.title.trim().toLowerCase()}`, count)
      }
      const enriched = (data.concerns || []).map((item) => {
        if (item.report_count != null && Number(item.report_count) !== 0) return item
        const backendId = getConcernBackendId(item)
        const publicId = getConcernPublicId(item)
        const fallbackCount =
          (backendId != null ? dashboardCounts.get(`id:${String(backendId)}`) : undefined) ??
          (publicId != null ? dashboardCounts.get(`pub:${String(publicId)}`) : undefined) ??
          (item?.title ? dashboardCounts.get(`title:${item.title.trim().toLowerCase()}`) : undefined)
        return fallbackCount != null ? { ...item, report_count: fallbackCount } : item
      })
      setConcerns(enriched)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load concerns.')
    } finally {
      setLoading(false)
      setConcernsLoaded(true)
    }
  }

  useEffect(() => {
    loadConcerns()
    const handleConcernsUpdated = () => loadConcerns()
    window.addEventListener('admin-concerns-updated', handleConcernsUpdated)
    return () => window.removeEventListener('admin-concerns-updated', handleConcernsUpdated)
  }, [])

  useEffect(() => {
    if (!successMsg) return undefined
    const timeout = window.setTimeout(() => setSuccessMsg(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [successMsg])

  useEffect(() => {
    if (!concernId) {
      setSelected(null)
      setDetailLoading(false)
      return
    }
    if (!concernsLoaded) return

    setSelected(null)
    setDetailLoading(true)
    const requestedId = String(concernId).trim().toLowerCase()
    const matchedConcern = concerns.find((item) => [
      getConcernBackendId(item),
      getConcernPublicId(item),
    ].some((value) => String(value ?? '').trim().toLowerCase() === requestedId))

    openConcern(getConcernBackendId(matchedConcern) ?? concernId)
  }, [concernId, concernsLoaded])

  const openConcern = async (id) => {
    try {
      setDetailLoading(true)
      setErrorMsg(null)
      const data = await adminService.getConcern(id)
      const detail = normalizeConcernDetail(data)
      if (detail && (detail.report_count == null || Number(detail.report_count) === 0)) {
        const matched = concerns.find(
          (item) => String(getConcernBackendId(item)) === String(getConcernBackendId(detail) ?? id)
        )
        if (matched?.report_count != null) {
          detail.report_count = matched.report_count
        }
      }
      setSelected(detail)
      setStatus(detail.status || '')
      setResponseText('')
      setResponseFiles([])
      if (responseFilesRef.current) responseFilesRef.current.value = ''
      if (!concernId) navigate(`/admin/concerns/${getConcernBackendId(detail) ?? id}`, { replace: false })
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load concern details.')
    } finally {
      setDetailLoading(false)
    }
  }

  const submitResponse = async (event) => {
    event.preventDefault()
    if (!selected || !responseText.trim()) return
    try {
      setSaving(true)
      setErrorMsg(null)
      const payload = { response: responseText.trim() }
      const backendId = getConcernBackendId(selected)
      const result = await adminService.respondToConcern(backendId, payload, responseFiles)
      const newResponse = result?.response || {
        title: 'Official Department Response Update',
        response_text: payload.response,
        created_at: new Date().toISOString(),
      }
      setSelected((current) => current && ({
        ...current,
        responses: [newResponse, ...(Array.isArray(current.responses) ? current.responses : [])],
      }))
      setResponseText('')
      setResponseFiles([])
      if (responseFilesRef.current) responseFilesRef.current.value = ''
      setSuccessMsg('Response sent successfully.')
      let refreshError = null
      try {
        const data = await adminService.getConcern(backendId)
        const refreshed = normalizeConcernDetail(data)
        setSelected((current) => {
          if (!refreshed) return current
          const responses = refreshed.responses.length
            ? refreshed.responses
            : current?.responses || []
          return { ...refreshed, responses }
        })
      } catch (error) {
        refreshError = error
      }
      await loadConcerns()
      if (refreshError) {
        setErrorMsg(`Response was sent, but updates could not be refreshed: ${refreshError.message || 'Unable to reload concern details.'}`)
      }
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save response.')
    } finally {
      setSaving(false)
    }
  }

  const saveStatus = async () => {
    if (!selected || !status || status === selected.status) return
    const confirmed = window.confirm(
      `Save status as "${statusLabel(status)}"? This will update the concern on the backend.`
    )
    if (!confirmed) return

    try {
      setSavingStatus(true)
      setErrorMsg(null)
      const previousStatus = selected.status
      const backendId = getConcernBackendId(selected)
      const result = await adminService.updateConcernStatus(backendId, status)
      const statusUpdate = result?.response || {
        title: 'Status Updated',
        response_text: `Status changed from ${previousStatus ? statusLabel(previousStatus) : 'Unspecified'} to ${statusLabel(status)}.`,
        previous_status: previousStatus,
        new_status: status,
        created_at: new Date().toISOString(),
      }
      setSelected((current) => current && ({
        ...current,
        ...(result?.concern || {}),
        status: result?.concern?.status || status,
        responses: [statusUpdate, ...(Array.isArray(current.responses) ? current.responses : [])],
      }))
      setSuccessMsg(`Status updated to ${statusLabel(status)}.`)
      try {
        const refreshedData = await adminService.getConcern(backendId)
        const refreshed = normalizeConcernDetail(refreshedData)
        setSelected((current) => {
          if (!refreshed) return current
          const responses = refreshed.responses.length
            ? refreshed.responses
            : current?.responses || []
          return { ...refreshed, responses }
        })
      } catch {
        // Keep optimistic update if detail refresh fails
      }
      await loadConcerns()
    } catch (error) {
      setErrorMsg(error.message || 'Unable to update concern status.')
    } finally {
      setSavingStatus(false)
    }
  }

  const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!selected || !attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await adminService.downloadAttachment(
        getConcernBackendId(selected),
        attachment.id
      )
      const filename =
        attachment.original_name || attachment.name || `attachment-${attachment.id}`
      if (isImageAttachment(attachment)) {
        const url = URL.createObjectURL(blob)
        setPreviewAttachment({ name: filename, url, revokeOnClose: true })
      } else {
        triggerBlobDownload(blob, filename)
      }
    } catch (error) {
      setErrorMsg(error.message || 'Unable to download attachment.')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleDownloadResponseAttachment = async (item, attachment) => {
    if (!selected || !item?.id || !attachment?.id) return
    const downloadKey = `response-${attachment.id}`
    try {
      setDownloadingId(downloadKey)
      setErrorMsg(null)
      const blob = await adminService.downloadResponseAttachment(
        getConcernBackendId(selected),
        item.id,
        attachment.id,
      )
      const filename = attachment.original_name || `attachment-${attachment.id}`
      if (isImageAttachment(attachment)) {
        const url = URL.createObjectURL(blob)
        setPreviewAttachment({ name: filename, url, revokeOnClose: true })
      } else {
        triggerBlobDownload(blob, filename)
      }
    } catch (error) {
      setErrorMsg(error.message || 'Unable to download response attachment.')
    } finally {
      setDownloadingId(null)
    }
  }

  const categories = useMemo(() => {
    const values = [...new Set(concerns.map((item) => item.category).filter(Boolean))]
    return ['All', ...values]
  }, [concerns])

  const visibleConcerns = useMemo(() => concerns.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category
    const needle = searchTerm.trim().toLowerCase()
    const matchesSearch = !needle || `${item.title || ''} ${item.description || ''} ${item.category || ''}`.toLowerCase().includes(needle)
    return matchesCategory && matchesSearch
  }), [concerns, category, searchTerm])

  const formatDate = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  }

  const sortedResponses = [...(Array.isArray(selected?.responses) ? selected.responses : [])].sort((a, b) => {
    const aDate = new Date(a.created_at || a.updated_at || 0).getTime()
    const bDate = new Date(b.created_at || b.updated_at || 0).getTime()
    return (Number.isNaN(bDate) ? 0 : bDate) - (Number.isNaN(aDate) ? 0 : aDate)
  })

  if (concernId) {
    return (
      <section
        className="admin-concerns-page concern-detail-page"
        aria-labelledby={selected ? 'selected-concern-title' : undefined}
        aria-label={selected ? undefined : 'Concern details'}
      >
        {successMsg && <div className="concerns-toast" role="status" aria-live="polite">{successMsg}</div>}
        {errorMsg && <p className="concerns-error" role="alert">{errorMsg}</p>}
        {detailLoading ? (
          <ConcernDetailSkeleton />
        ) : !selected ? (
          <div className="concerns-detail-loading">Concern not found.</div>
        ) : (
          <div className="concern-detail-layout">
            <main className="concern-detail-main">
              <div className="concern-detail-heading">
                <button type="button" className="concern-back-link" onClick={() => navigate('/admin/concerns')}>Concern Board</button>
                <span>/</span>
                <span>Concern Details</span>
              </div>
              <h1 id="selected-concern-title">{selected.title}</h1>

              <section className="concern-description-section" aria-label="Concern description">
                <div className="concern-vote-stack" aria-label="Concern votes">
                  <ChevronUp size={16} />
                  <strong>{selected.vote_totals ? Number(selected.vote_totals.upvotes ?? 0) - Number(selected.vote_totals.downvotes ?? 0) : (selected.total_votes ?? selected.upvotes ?? 0)}</strong>
                  <ChevronDown size={16} />
                </div>
                <p>{selected.description || 'No description provided.'}</p>
              </section>

              <section className="official-response-section" aria-labelledby="official-response-title">
                <div className="official-response-status-controls">
                  <label htmlFor="admin-status">Status</label>
                  <select id="admin-status" value={status} onChange={(event) => setStatus(event.target.value)}>
                    {[...new Set([selected.status, 'Pending', 'Ongoing', 'Resolved', 'Overdue'].filter(Boolean))].map((option) => (
                      <option key={option} value={option}>{statusLabel(option)}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={saveStatus}
                    disabled={savingStatus || !status || status === selected.status}
                  >
                    {savingStatus ? 'Saving Status...' : 'Save Status'}
                  </button>
                </div>
                <p className="official-response-status-help">
                  Select a status, then choose Save Status and confirm to update the backend.
                </p>
                <div className="official-response-heading">
                  <h2 id="official-response-title">Official Department Response</h2>
                </div>
                <form className="official-response-form" onSubmit={submitResponse}>
                  <textarea
                    id="admin-response"
                    value={responseText}
                    onChange={(event) => setResponseText(event.target.value)}
                    placeholder="Write your response here..."
                    required
                  />
                  <label className="official-response-attachments" htmlFor="admin-response-attachments">
                    Attach files (up to 5, 5 MB each)
                    <input
                      ref={responseFilesRef}
                      id="admin-response-attachments"
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
                      multiple
                      onChange={(event) => setResponseFiles(Array.from(event.target.files || []))}
                    />
                    {responseFiles.length > 0 && (
                      <span>{responseFiles.map((file) => file.name).join(', ')}</span>
                    )}
                  </label>
                  <button type="submit" disabled={saving || !responseText.trim()}>
                    {saving ? 'Sending...' : 'Send Response'}
                  </button>
                </form>
              </section>

              <section className="concern-updates" aria-labelledby="concern-updates-title">
                <h2 id="concern-updates-title">Concern Updates</h2>
                <div className="concern-timeline">
                  {sortedResponses.map((item, index) => (
                    <article className="timeline-item" key={item.id ?? index}>
                      <div className="timeline-marker" />
                      <div className="timeline-card">
                        <h3>{getResponseTitle(item)}</h3>
                        <time>{formatDate(item.created_at || item.updated_at)}</time>
                        <p>{item.response_text || item.response || item.description}</p>
                        {Array.isArray(item.attachments) && item.attachments.length > 0 && (
                          <ul className="concern-attachments-list" aria-label="Response attachments">
                            {item.attachments.map((attachment) => (
                              <li key={attachment.id}>
                                <button
                                  type="button"
                                  className="concern-attachment-btn"
                                  disabled={downloadingId === `response-${attachment.id}`}
                                  onClick={() => handleDownloadResponseAttachment(item, attachment)}
                                >
                                  <Download size={14} aria-hidden="true" />
                                  <span>{attachment.original_name}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </article>
                  ))}
                  <article className="timeline-item">
                    <div className="timeline-marker" />
                    <div className="timeline-card">
                      <h3>Concern Submitted</h3>
                      <time>{formatDate(selected.created_at)}</time>
                      <p>{selected.submitted_by ? `Submitted by ${selected.submitted_by}` : 'Submitted to the department'}</p>
                    </div>
                  </article>
                </div>
              </section>

              {Array.isArray(selected.attachments) && selected.attachments.length > 0 && (
                <section className="concern-attachments">
                  <h2>Attachments</h2>
                  <ul className="concern-attachments-list">{selected.attachments.map((attachment, index) => (
                    <li key={attachment.id ?? index}>
                      <button
                        type="button"
                        className="concern-attachment-btn"
                        disabled={downloadingId === attachment.id}
                        onClick={() => handleDownloadAttachment(attachment)}
                      >
                        <Download size={14} aria-hidden="true" />
                        <span>{attachment.original_name || attachment.name || `Attachment ${index + 1}`}</span>
                        {typeof attachment.size_bytes === 'number' && (
                          <span className="concern-attachment-size">
                            ({Math.max(1, Math.round(attachment.size_bytes / 1024))} KB)
                          </span>
                        )}
                      </button>
                    </li>
                  ))}</ul>
                </section>
              )}
            </main>

            <aside className="concern-detail-sidebar" aria-label="Concern information">
              <h2>Concern Details</h2>
              <dl>
                <div><dt>Concern ID:</dt><dd>{getConcernPublicId(selected) || '—'}</dd></div>
                <div><dt>Status:</dt><dd>{statusLabel(selected.status)}</dd></div>
                <div><dt>Category:</dt><dd>{selected.category || '—'}</dd></div>
                <div><dt>Time Submitted:</dt><dd>{formatDate(selected.created_at)}</dd></div>
                <div><dt>Votes:</dt><dd>{selected.vote_totals?.total ?? (selected.upvotes !== undefined || selected.downvotes !== undefined ? Number(selected.upvotes ?? 0) + Number(selected.downvotes ?? 0) : (selected.total_votes ?? 0))}</dd></div>
                <div><dt>Similar Individual Reports:</dt><dd>{selected.report_count ?? selected.reports_count ?? selected.reportCount ?? selected.similar_reports_count ?? (Array.isArray(selected.reports) ? selected.reports.length : 0)}</dd></div>
              </dl>
            </aside>
          </div>
        )}
        <AttachmentPreviewModal preview={previewAttachment} onClose={closePreview} />
      </section>
    )
  }

  return (
    <section className="admin-concerns-page concern-board-page" aria-labelledby="admin-concerns-title">
      <header className="concern-board-header">
        <div>
          <h1 id="admin-concerns-title">Admin Concern Board</h1>
          <p className="concern-board-subtitle">Overview of student concerns and department activity.</p>
        </div>
        <label className="concern-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search concerns..." />
        </label>
      </header>
      {errorMsg && <p className="concerns-error" role="alert">{errorMsg}</p>}
      <div className="concern-filter-row" aria-label="Concern filters">
        {categories.map((item) => (
          <button key={item} type="button" className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="concern-card-grid concern-card-grid-skeleton" role="status" aria-label="Loading concerns">
          {Array.from({ length: 6 }, (_, index) => (
            <article className="admin-concern-card concern-skeleton-card" key={index} aria-hidden="true">
              <div className="admin-concern-card-header">
                <LoadingSkeleton className="concern-skeleton-card-vote" />
                <LoadingSkeleton className="concern-skeleton-card-title" />
              </div>
              <div className="concern-skeleton-card-description">
                <LoadingSkeleton />
                <LoadingSkeleton />
                <LoadingSkeleton className="concern-skeleton-short-line" />
              </div>
              <div className="concern-skeleton-card-meta">
                <LoadingSkeleton />
                <LoadingSkeleton />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="concern-card-grid">
          {visibleConcerns.map((item) => (
            <article className="admin-concern-card" key={getConcernBackendId(item)} onClick={() => navigate(`/admin/concerns/${getConcernBackendId(item)}`)}>
              <div className="admin-concern-card-header">
                <div className="admin-concern-vote">
                  <ChevronUp size={16} />
                  <strong>{item.total_votes ?? item.upvotes ?? 0}</strong>
                  <ChevronDown size={16} />
                </div>
                <h2>{item.title}</h2>
              </div>
              <p className="admin-concern-description">{item.description}</p>
              <div className="admin-concern-meta">
                <span className="concern-report-count">{item.report_count ?? item.reports_count ?? item.reportCount ?? item.similar_reports_count ?? (Array.isArray(item.reports) ? item.reports.length : 0)} students reported</span>
                <span className={`concern-status concern-status-${String(item.status || '').toLowerCase()}`}>{statusLabel(item.status)}</span>
                {item.category && <span className="concern-category">{item.category}</span>}
              </div>
              {item.official_response && (
                <div className="admin-concern-response">
                  <div className="admin-concern-response-tag">
                    <ShieldCheck size={14} />
                    <span>Official Department Response</span>
                  </div>
                  <p>{item.official_response}</p>
                </div>
              )}
            </article>
          ))}
          {!visibleConcerns.length && (
            <p className="concerns-empty">No concerns returned by the backend.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default ConcernsPage
