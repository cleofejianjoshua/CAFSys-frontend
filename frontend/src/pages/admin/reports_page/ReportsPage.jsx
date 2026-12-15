import { Fragment, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, ChevronRight, Download, Trash2, X } from 'lucide-react'
import cafsysLogoImg from '../../../assets/cafsys-logo.png'
import adminService from '../../../services/adminService'
import { statusLabel } from '../../../utils/status'
import LoadingSkeleton from '../../../components/LoadingSkeleton'
import AttachmentPreviewModal, {
  isImageAttachment,
  triggerBlobDownload,
} from '../../../components/attachment_preview_modal/AttachmentPreviewModal'
import './ReportsPage.css'

const EMPTY_FORM = { category: '', title: '', description: '' }

const normalizeColumnName = (column) => column
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .replace(/[_-]+/g, ' ')
  .trim()

const formatColumnTitle = (column) => {
  if (normalizeColumnName(column).toLowerCase() === 'matching concern ids') {
    return 'Concern Included In'
  }

  return normalizeColumnName(column)
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/\bId\b/g, 'ID')
}

const getLinkedConcern = (report, concernsByKey = {}) => {
  const candidates = [
    report?.concern_id,
    report?.concernId,
    report?.concern?.id,
    report?.concern?.public_id,
    report?.public_id,
  ].filter((val) => val != null && String(val).trim() !== '')

  for (const candidate of candidates) {
    const match = concernsByKey[String(candidate).trim().toLowerCase()]
    if (match) return match
  }

  const matchingConcernIds = report?.matching_concern_ids ?? report?.matchingConcernIds
  const idList = Array.isArray(matchingConcernIds)
    ? matchingConcernIds
    : typeof matchingConcernIds === 'string'
      ? matchingConcernIds.split(',').map((item) => item.trim()).filter(Boolean)
      : []

  for (const cid of idList) {
    const match = concernsByKey[String(cid).toLowerCase()]
    if (match) return match
  }

  if (report?.title) {
    const titleMatch = concernsByKey[`title:${String(report.title).trim().toLowerCase()}`]
    if (titleMatch) return titleMatch
  }

  return report?.concern && typeof report.concern === 'object' ? report.concern : null
}

const formatReportValue = (column, value, report, concernsByKey = {}) => {
  const normalized = normalizeColumnName(column).toLowerCase()

  if (normalized === 'status') {
    const linked = getLinkedConcern(report, concernsByKey)
    const rawStatus = linked?.status ?? value
    return rawStatus ? statusLabel(rawStatus) : ''
  }

  if (value == null) return ''

  if (Array.isArray(value)) return value.join(', ')

  if (normalized === 'created at') {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    }
  }

  return String(value)
}

const isRedundantReportColumn = (column) => (
  [
    'description',
    'submission description',
    'id',
    'total votes',
    'upvotes',
    'downvotes',
    'vote breakdown',
    'attachments',
    'attachment',
  ].includes(
    normalizeColumnName(column).toLowerCase()
  )
)

const isHiddenDetailColumn = (column) => (
  [
    'id',
    'submission description',
    'total votes',
    'upvotes',
    'downvotes',
    'vote breakdown',
    'attachments',
    'attachment',
  ].includes(
    normalizeColumnName(column).toLowerCase()
  )
)

const isDescriptionColumn = (column) =>
  normalizeColumnName(column).toLowerCase() === 'description'

const formatModalValue = (value) => {
  if (value == null || value === '') return '—'
  if (typeof value === 'string') {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime()) && /\d{4}-\d{2}-\d{2}/.test(value)) {
      return date.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    }
  }
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const getReportIdValues = (value) => {
  const values = Array.isArray(value) ? value : typeof value === 'string'
    ? value.split(/[,\n;]+/)
    : [value]

  return values
    .map((item) => String(item ?? '').trim())
    .filter(Boolean)
}

const getIdColumnKind = (column) => {
  const normalized = normalizeColumnName(column).toLowerCase()
  if (/matching.*report.*id|report.*id/.test(normalized)) return 'report'
  if (/matching.*concern.*id|concern.*id/.test(normalized)) return 'concern'
  return null
}

const getReportAttachments = (report) => {
  if (Array.isArray(report?.attachments)) return report.attachments
  if (report?.attachment && typeof report.attachment === 'object') return [report.attachment]
  return []
}

const ReportsPage = () => {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({ search: '', category: '', status: '', sortBy: '', sortOrder: '', page: 1, limit: 10 })
  const [data, setData] = useState({ reports: [] })
  const [selectedReportIds, setSelectedReportIds] = useState([])
  const [expandedReportId, setExpandedReportId] = useState(null)
  const [concerns, setConcerns] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [showConcernForm, setShowConcernForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [deletingReportId, setDeletingReportId] = useState(null)
  const [downloadingAttachmentKey, setDownloadingAttachmentKey] = useState(null)
  const [previewAttachment, setPreviewAttachment] = useState(null)
  const [idDetailModal, setIdDetailModal] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)

  const loadReports = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      const [reportsData, concernsData] = await Promise.all([
        adminService.listReports(filters),
        adminService.listConcerns().catch(() => ({ concerns: [] })),
      ])
      setData(reportsData)
      setConcerns(concernsData.concerns || [])
    } catch (error) {
      setErrorMsg(error.message || 'Unable to load reports.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadReports() }, [filters])

  useEffect(() => {
    const reportId = searchParams.get('reportId')
    if (reportId && data.reports.some((report) => String(report.id) === reportId)) {
      setExpandedReportId(reportId)
    }
  }, [data.reports, searchParams])

  useEffect(() => {
    const handleConcernsUpdated = () => loadReports()
    window.addEventListener('admin-concerns-updated', handleConcernsUpdated)
    return () => window.removeEventListener('admin-concerns-updated', handleConcernsUpdated)
  }, [filters])

  useEffect(() => {
    if (!showConcernForm) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !creating) setShowConcernForm(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showConcernForm, creating])

  useEffect(() => {
    if (!idDetailModal) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIdDetailModal(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [idDetailModal])

  const update = (name) => (event) => setFilters((current) => ({ ...current, [name]: event.target.value, page: 1 }))

  const closeConcernForm = () => {
    if (!creating) setShowConcernForm(false)
  }

  const exportCsv = async () => {
    try {
      const blob = await adminService.exportReportsCsv(filters)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'reports.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) { setErrorMsg(error.message || 'Unable to export reports.') }
  }

  const toggleReport = (id) => {
    setSelectedReportIds((current) => current.includes(id)
      ? current.filter((selectedId) => selectedId !== id)
      : [...current, id])
  }

  const deleteReport = async (report) => {
    if (report.id == null || String(report.id).trim() === '' || deletingReportId != null) return

    const reportTitle = report.title || report.public_id || report.id
    const confirmed = window.confirm(
      `Delete report "${reportTitle}"? This action cannot be undone.`
    )
    if (!confirmed) return

    try {
      setDeletingReportId(String(report.id))
      setErrorMsg(null)
      await adminService.deleteReport(report.id)
      setData((current) => ({
        ...current,
        reports: (current.reports || []).filter(
          (item) => String(item.id) !== String(report.id)
        ),
      }))
      setSelectedReportIds((current) =>
        current.filter((selectedId) => String(selectedId) !== String(report.id))
      )
      if (String(expandedReportId) === String(report.id)) {
        setExpandedReportId(null)
      }

      if ((data.reports || []).length === 1 && filters.page > 1) {
        setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))
      } else {
        await loadReports()
      }
    } catch (error) {
      setErrorMsg(error.message || 'Unable to delete report.')
    } finally {
      setDeletingReportId(null)
    }
  }

  const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (report, attachment, key) => {
    if (!attachment) return
    const filename =
      attachment.original_name ||
      attachment.name ||
      attachment.file_name ||
      `attachment-${attachment.id || 'file'}`
    const directUrl = attachment.url || attachment.file_url || attachment.download_url
    if (directUrl) {
      if (isImageAttachment(attachment)) {
        setPreviewAttachment({ name: filename, url: directUrl, revokeOnClose: false })
      } else {
        window.open(directUrl, '_blank', 'noopener,noreferrer')
      }
      return
    }
    if (!attachment.id) return

    try {
      setDownloadingAttachmentKey(key)
      setErrorMsg(null)
      const blob = report?.concern_id
        ? await adminService.downloadAttachment(report.concern_id, attachment.id)
        : await adminService.downloadReportAttachment(report.id, attachment.id)
      if (isImageAttachment(attachment)) {
        const url = URL.createObjectURL(blob)
        setPreviewAttachment({ name: filename, url, revokeOnClose: true })
      } else {
        triggerBlobDownload(blob, filename)
      }
    } catch (error) {
      setErrorMsg(error.message || 'Unable to download attachment.')
    } finally {
      setDownloadingAttachmentKey(null)
    }
  }

  const createConcern = async (event) => {
    event.preventDefault()
    if (selectedReportIds.length === 0) return

    const payload = { reportIds: selectedReportIds }
    Object.entries(form).forEach(([key, value]) => {
      if (value.trim()) payload[key] = value.trim()
    })

    try {
      setCreating(true)
      setErrorMsg(null)
      await adminService.createConcern(payload)
      // Promotion removes these reports from the unpromoted report list.
      const [refreshedReports, refreshedConcerns] = await Promise.all([
        adminService.listReports(filters),
        adminService.listConcerns(),
      ])
      setData(refreshedReports)
      setConcerns(refreshedConcerns.concerns || [])
      window.dispatchEvent(new Event('admin-concerns-updated'))
      setSelectedReportIds([])
      setForm(EMPTY_FORM)
      setShowConcernForm(false)
    } catch (error) {
      setErrorMsg(error.message || 'Unable to create concern.')
    } finally {
      setCreating(false)
    }
  }

  const reports = data.reports || []
  const concernsByKey = concerns.reduce((acc, concern) => {
    const keys = [
      concern?.id,
      concern?.concern_id,
      concern?.public_id,
      concern?.reference_code,
    ]
    for (const key of keys) {
      if (key != null && String(key).trim() !== '') {
        acc[String(key).trim().toLowerCase()] = concern
      }
    }
    if (concern?.title) {
      acc[`title:${String(concern.title).trim().toLowerCase()}`] = concern
    }
    return acc
  }, {})

  const openIdDetail = async (kind, id, report) => {
    const normalizedId = String(id).trim().replace(/\s+\(\d+(?:\.\d+)?%\)$/, '')

    if (kind === 'concern') {
      const linkedConcern =
        concernsByKey[normalizedId.toLowerCase()] ??
        getLinkedConcern(report, concernsByKey)

      setIdDetailModal({
        kind: 'Concern',
        id: normalizedId,
        title: linkedConcern?.title || report?.title || 'Concern Details',
        loading: true,
        details: [],
      })

      try {
        const data = await adminService.getConcern(
          linkedConcern?.id ?? linkedConcern?.concern_id ?? normalizedId
        )
        const detail = data?.concern || data
        const reportCount =
          detail?.report_count ??
          detail?.reports_count ??
          detail?.reportCount ??
          detail?.similar_reports_count ??
          (Array.isArray(detail?.reports) ? detail.reports.length : 0)
        const voteCount =
          detail?.vote_totals?.total ??
          (detail?.upvotes !== undefined || detail?.downvotes !== undefined
            ? Number(detail?.upvotes ?? 0) + Number(detail?.downvotes ?? 0)
            : detail?.total_votes)

        setIdDetailModal({
          kind: 'Concern',
          id: normalizedId,
          title: detail?.title || linkedConcern?.title || report?.title || 'Concern Details',
          loading: false,
          details: [
            ['Concern ID', detail?.public_id || detail?.reference_code || detail?.concern_id || detail?.id || normalizedId],
            ['Status', detail?.status ? statusLabel(detail.status) : '—'],
            ['Category', detail?.category],
            ['Time Submitted', formatModalValue(detail?.created_at)],
            ['Description', detail?.description || report?.description],
            ['Votes', voteCount],
            ['Similar Individual Reports', reportCount],
          ],
        })
      } catch (error) {
        setIdDetailModal({
          kind: 'Concern',
          id: normalizedId,
          title: linkedConcern?.title || report?.title || 'Concern Details',
          loading: false,
          details: [
            ['Concern ID', normalizedId],
            ['Description', linkedConcern?.description || report?.description],
            ['Status', linkedConcern?.status ? statusLabel(linkedConcern.status) : '—'],
            ['Category', linkedConcern?.category],
          ],
          error: error.message || 'Unable to load concern details.',
        })
      }
      return
    }

    const linkedReport = reports.find((item) => [
      item?.id,
      item?.report_id,
      item?.public_id,
      item?.reference_code,
    ].some((value) => String(value ?? '').trim().toLowerCase() === normalizedId.toLowerCase()))
      || ([report?.id, report?.public_id, report?.report_id, report?.reference_code]
        .some((value) => String(value ?? '').trim().toLowerCase() === normalizedId.toLowerCase())
        ? report
        : null)

    const setReportDetails = (reportRecord, error) => {
      setIdDetailModal({
        kind: 'Report',
        id: normalizedId,
        title: reportRecord?.title || 'Report Details',
        loading: false,
        attachments: getReportAttachments(reportRecord),
        attachmentRecord: reportRecord,
        details: Object.entries(reportRecord || {})
          .filter(([column]) => !isHiddenDetailColumn(column))
          .map(([column, value]) => [formatColumnTitle(column), formatReportValue(column, value, reportRecord, concernsByKey)]),
        error,
      })
    }

    if (linkedReport) {
      setReportDetails(linkedReport)
      return
    }

    setIdDetailModal({ kind: 'Report', id: normalizedId, title: 'Report Details', loading: true, details: [], attachments: [] })
    try {
      const data = await adminService.getReport(normalizedId)
      setReportDetails(data?.report || data)
    } catch (error) {
      setReportDetails(null, error.message || 'Unable to load report details.')
    }
  }

  const columns = reports.length ? Object.keys(reports[0]) : []
  const visibleColumns = columns.filter((column) => !isRedundantReportColumn(column))
  const detailColumns = columns.filter((column) => !isHiddenDetailColumn(column))
  const publicIdColumn = detailColumns.find((column) => normalizeColumnName(column).toLowerCase() === 'public id')
  const categoryColumn = detailColumns.find((column) => normalizeColumnName(column).toLowerCase() === 'category')
  const titleColumn = detailColumns.find((column) => normalizeColumnName(column).toLowerCase() === 'title')
  const createdAtColumn = detailColumns.find((column) => normalizeColumnName(column).toLowerCase() === 'created at')
  const descriptionColumn = detailColumns.find(isDescriptionColumn)
  const topRowDetailColumns = [publicIdColumn, categoryColumn, titleColumn, createdAtColumn].filter(Boolean)
  const remainingDetailColumns = detailColumns.filter((column) =>
    ![publicIdColumn, categoryColumn, titleColumn, createdAtColumn, descriptionColumn].includes(column))
  const sortOptions = [...new Set([...visibleColumns, filters.sortBy]
    .filter((column) => column && !isRedundantReportColumn(column)))]

  return <section className="reports-page" aria-labelledby="admin-reports-title" aria-busy={loading}>
    <header className="reports-page-header">
      <div><h1 id="admin-reports-title">Reports</h1><p className="reports-page-subtitle">Select reports to promote them into a public concern.</p></div>
      <div className="reports-page-controls">
        <button type="button" className="reports-action-button reports-action-secondary" onClick={exportCsv} disabled={loading}>Export CSV</button>
        <button type="button" className="reports-action-button reports-action-primary" onClick={() => setShowConcernForm(true)} disabled={selectedReportIds.length === 0}>Create Concern</button>
      </div>
    </header>
    {errorMsg && !showConcernForm && <p role="alert">{errorMsg}</p>}

    {showConcernForm && (
      <div
        className="reports-concern-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reports-concern-title"
        aria-describedby="reports-concern-help"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeConcernForm()
        }}
      >
        <form className="reports-concern-form" onSubmit={createConcern}>
          <header className="reports-concern-modal-header">
            <div>
              <h2 id="reports-concern-title">Create a concern</h2>
              <p id="reports-concern-help">
                Create a concern from {selectedReportIds.length} selected report{selectedReportIds.length === 1 ? '' : 's'}.
                A title is required. Leave category blank to use details from the first report; description is optional.
              </p>
            </div>
            <button
              type="button"
              className="reports-concern-close"
              onClick={closeConcernForm}
              disabled={creating}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>
          </header>
          {errorMsg && <p className="reports-concern-error" role="alert">{errorMsg}</p>}
          <label htmlFor="reports-concern-category">Category
            <select id="reports-concern-category" autoFocus value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option value="">Select category</option>
              <option value="Facilities">Facilities</option>
              <option value="Academic">Academic</option>
              <option value="Campus">Campus</option>
              <option value="Faculty">Faculty</option>
              <option value="Student Services">Student Services</option>
              <option value="Others">Others</option>
            </select>
          </label>
          <label htmlFor="reports-concern-title-input">Title
            <input id="reports-concern-title-input" required placeholder="e.g., Classroom air conditioning concerns" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </label>
          <label htmlFor="reports-concern-description">Description (optional)
            <textarea id="reports-concern-description" placeholder="e.g., The air conditioning in Room 204 is not working." value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <div className="reports-concern-modal-actions">
            <button type="button" className="reports-concern-secondary" onClick={closeConcernForm} disabled={creating}>Cancel</button>
            <button type="submit" className="reports-concern-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Concern'}
            </button>
          </div>
        </form>
      </div>
    )}

    <div className="reports-filters">
      <label htmlFor="reports-search">Search reports
        <input id="reports-search" type="search" placeholder="e.g., Classroom air conditioning concerns" value={filters.search} onChange={update('search')} />
      </label>
      <label htmlFor="reports-category">Category
        <select id="reports-category" value={filters.category} onChange={update('category')}>
          <option value="">All categories</option>
          <option value="Facilities">Facilities</option>
          <option value="Academic">Academic</option>
          <option value="Campus">Campus</option>
          <option value="Faculty">Faculty</option>
          <option value="Student Services">Student Services</option>
          <option value="Others">Others</option>
        </select>
      </label>
      <label htmlFor="reports-status">Status
        <select id="reports-status" value={filters.status} onChange={update('status')}>
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Resolved">Resolved</option>
          <option value="Overdue">Overdue</option>
        </select>
      </label>
      <label htmlFor="reports-sort-by">Sort by
        <select id="reports-sort-by" value={filters.sortBy} onChange={update('sortBy')}>
          <option value="">Choose a field</option>
          {sortOptions.map((column) => <option key={column} value={column}>{formatColumnTitle(column)}</option>)}
        </select>
      </label>
      <label htmlFor="reports-sort-order">Sort order
        <select id="reports-sort-order" value={filters.sortOrder} onChange={update('sortOrder')}>
          <option value="">Choose an order</option>
          <option value="asc">Ascending (A to Z)</option>
          <option value="desc">Descending (Z to A)</option>
        </select>
      </label>
    </div>
    {loading ? (
      <div className="reports-table-scroll reports-loading-skeleton" role="status" aria-label="Loading reports">
        <table className="reports-table" aria-hidden="true">
          <thead>
            <tr>{Array.from({ length: 7 }, (_, index) => <th key={index}><LoadingSkeleton className="reports-skeleton-header" /></th>)}</tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, row) => (
              <tr key={row}>
                {Array.from({ length: 7 }, (_, column) => (
                  <td key={column}><LoadingSkeleton className={`reports-skeleton-cell reports-skeleton-cell-${column}`} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="reports-table-scroll">
        <table className="reports-table">
          <thead>
            <tr>
              <th scope="col">Select</th>
              {visibleColumns.map((column) => (
                <th key={column} scope="col">{formatColumnTitle(column)}</th>
              ))}
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report, index) => {
              const id = report.id ?? index
              const isExpanded = expandedReportId === id
              const toggleExpanded = () => setExpandedReportId(isExpanded ? null : id)

              return (
                <Fragment key={id}>
                  <tr
                    className={`reports-table-row${isExpanded ? ' is-expanded' : ''}`}
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={(event) => {
                      if (event.target.closest('input, button, a, select, textarea')) return
                      toggleExpanded()
                    }}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        toggleExpanded()
                      }
                    }}
                  >
                    <td className="reports-select-cell">
                      <input
                        type="checkbox"
                        aria-label={`Select report ${index + 1}`}
                        checked={selectedReportIds.includes(id)}
                        onChange={() => toggleReport(id)}
                      />
                      {isExpanded ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                    </td>
                    {visibleColumns.map((column) => (
                      <td key={column} title={formatReportValue(column, report[column], report, concernsByKey)}>
                        {getIdColumnKind(column) ? (
                          <span className="reports-id-links">
                            {getReportIdValues(report[column]).map((id) => (
                              <button
                                key={id}
                                type="button"
                                className="reports-id-link"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openIdDetail(getIdColumnKind(column), id, report)
                                }}
                              >
                                {id}
                              </button>
                            ))}
                          </span>
                        ) : (
                          formatReportValue(column, report[column], report, concernsByKey)
                        )}
                      </td>
                    ))}
                    <td>
                      <button
                        type="button"
                        className="reports-delete-button"
                        aria-label={`Delete report ${report.public_id || report.id || index + 1}`}
                        title={report.id == null || String(report.id).trim() === '' ? 'This report cannot be deleted because it has no ID.' : 'Delete report'}
                        disabled={report.id == null || String(report.id).trim() === '' || deletingReportId != null}
                        onClick={() => deleteReport(report)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        {deletingReportId === String(report.id) ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="reports-expanded-row">
                      <td colSpan={visibleColumns.length + 2}>
                        <dl className="reports-expanded-details">
                          {topRowDetailColumns.map((column) => (
                            <div key={column}>
                              <dt>{formatColumnTitle(column)}</dt>
                              <dd>{formatReportValue(column, report[column], report, concernsByKey) || '—'}</dd>
                            </div>
                          ))}
                          {descriptionColumn && (
                            <div key={descriptionColumn} className="reports-detail-description">
                              <dt>{formatColumnTitle(descriptionColumn)}</dt>
                              <dd>{formatReportValue(descriptionColumn, report[descriptionColumn], report, concernsByKey) || '—'}</dd>
                            </div>
                          )}
                          <div className="reports-detail-attachments">
                            <dt>Attachments</dt>
                            <dd>
                              {getReportAttachments(report).length > 0 ? (
                                <ul className="reports-attachments-list">
                                  {getReportAttachments(report).map((attachment, attIndex) => {
                                    const attKey = `${id}-${attachment.id ?? attIndex}`
                                    const label =
                                      attachment.original_name ||
                                      attachment.name ||
                                      attachment.file_name ||
                                      `Attachment ${attIndex + 1}`
                                    const canDownload = Boolean(
                                      attachment.url ||
                                        attachment.file_url ||
                                        attachment.download_url ||
                                        attachment.id
                                    )
                                    return (
                                      <li key={attKey}>
                                        {canDownload ? (
                                          <button
                                            type="button"
                                            className="reports-attachment-btn"
                                            disabled={downloadingAttachmentKey === attKey}
                                            onClick={() => handleDownloadAttachment(report, attachment, attKey)}
                                          >
                                            <Download size={13} aria-hidden="true" />
                                            <span>{label}</span>
                                            {typeof attachment.size_bytes === 'number' && (
                                              <span className="reports-attachment-size">
                                                ({Math.max(1, Math.round(attachment.size_bytes / 1024))} KB)
                                              </span>
                                            )}
                                          </button>
                                        ) : (
                                          <span>{label}</span>
                                        )}
                                      </li>
                                    )
                                  })}
                                </ul>
                              ) : (
                                'No attachments'
                              )}
                            </dd>
                          </div>
                          {remainingDetailColumns.map((column) => (
                            <div key={column}>
                              <dt>{formatColumnTitle(column)}</dt>
                              <dd>{formatReportValue(column, report[column], report, concernsByKey) || '—'}</dd>
                            </div>
                          ))}
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {reports.length === 0 && (
              <tr>
                <td colSpan={Math.max(visibleColumns.length + 2, 2)}>
                  No reports returned by the backend.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    )}
    <nav className="reports-pagination" aria-label="Reports pagination">
      <button type="button" onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} disabled={filters.page <= 1}>Previous</button>
      <span>Page {filters.page}</span>
      <button type="button" onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))} disabled={(data.reports || []).length < filters.limit}>Next</button>
    </nav>
    <span className="sr-only">{concerns.length} concerns currently loaded after the last promotion.</span>
    {idDetailModal && (
      <div
        className="feedback-modal-overlay reports-id-modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reports-id-modal-title"
        onClick={() => setIdDetailModal(null)}
      >
        <div
          className="feedback-modal-card reports-id-modal-card"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="feedback-modal-close"
            onClick={() => setIdDetailModal(null)}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
          <header className="feedback-modal-header">
            <img src={cafsysLogoImg} alt="CAFSys Logo" className="feedback-modal-logo" />
            <h2 id="reports-id-modal-title" className="feedback-modal-title">
              {idDetailModal.kind} {idDetailModal.id}
            </h2>
          </header>
          <div className="reports-id-modal-content">
            <h3>{idDetailModal.title}</h3>
            {idDetailModal.loading ? (
              <p>Loading details...</p>
            ) : (
              <dl className="reports-id-modal-details">
                {idDetailModal.details.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{formatModalValue(value)}</dd>
                  </div>
                ))}
                {idDetailModal.kind === 'Report' && (
                  <div className="reports-id-modal-attachments">
                    <dt>Attachments</dt>
                    <dd>
                      {idDetailModal.attachments?.length ? (
                        <ul className="reports-attachments-list">
                          {idDetailModal.attachments.map((attachment, index) => {
                            const key = `modal-${idDetailModal.kind}-${idDetailModal.id}-${attachment.id ?? index}`
                            const filename = attachment.original_name || attachment.name || attachment.file_name || `Attachment ${index + 1}`
                            const canDownload = Boolean(
                              attachment.url || attachment.file_url || attachment.download_url || attachment.id
                            )
                            return (
                              <li key={key}>
                                {canDownload ? (
                                  <button
                                    type="button"
                                    className="reports-attachment-btn"
                                    disabled={downloadingAttachmentKey === key}
                                    onClick={() => handleDownloadAttachment(idDetailModal.attachmentRecord, attachment, key)}
                                  >
                                    <Download size={13} aria-hidden="true" />
                                    <span className="reports-attachment-name">{filename}</span>
                                    {typeof attachment.size_bytes === 'number' && (
                                      <span className="reports-attachment-size">
                                        ({Math.max(1, Math.round(attachment.size_bytes / 1024))} KB)
                                      </span>
                                    )}
                                  </button>
                                ) : (
                                  <span>{filename}</span>
                                )}
                              </li>
                            )
                          })}
                        </ul>
                      ) : (
                        <span>No attachments</span>
                      )}
                    </dd>
                  </div>
                )}
                {idDetailModal.error && <p role="alert">{idDetailModal.error}</p>}
              </dl>
            )}
          </div>
        </div>
      </div>
    )}
    <AttachmentPreviewModal preview={previewAttachment} onClose={closePreview} />
  </section>
}

export default ReportsPage
