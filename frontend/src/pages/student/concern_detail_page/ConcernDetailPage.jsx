import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronDown, ChevronUp, Download } from 'lucide-react'
import concernService from '../../../services/concernService'
import { statusLabel } from '../../../utils/status'
import { getConcernPublicId } from '../../../utils/concernIds'
import LoadingSkeleton from '../../../components/LoadingSkeleton'
import AttachmentPreviewModal, {
  isImageAttachment,
  triggerBlobDownload,
} from '../../../components/attachment_preview_modal/AttachmentPreviewModal'
import { sampleConcerns } from '../student_concerns_page/concernsSampleData'
import '../student_concerns_page/StudentConcernsPage.css'
import './ConcernDetailPage.css'

const mapSampleConcernToDetail = (sample) => ({
  concern: {
    id: sample.id,
    public_id: sample.tag,
    title: sample.title,
    description: sample.description,
    status: sample.status,
    category: sample.category,
    total_votes: sample.voteCount,
    report_count: sample.reportCount ?? 0,
    current_user_vote:
      sample.userVoted === 'up'
        ? 'upvote'
        : sample.userVoted === 'down'
          ? 'downvote'
          : null,
    created_at: sample.timeSubmitted || sample.date,
    resolution_due: sample.resolutionDue || null,
  },
  attachments: sample.attachments || [],
  responses: (sample.updates || []).map((u) => ({
    id: u.id,
    title: u.title,
    response_text: u.message,
    author: u.author,
    created_at: u.timestamp,
  })),
  isSampleData: true,
})

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString([], {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
}

const ConcernDetailPage = () => {
  const { id: backendId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const [voting, setVoting] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [previewAttachment, setPreviewAttachment] = useState(null)

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        setLoading(true)
        setErrorMsg(null)
        const [result, voteResult] = await Promise.all([
          concernService.get(backendId),
          concernService.getVote(backendId).catch(() => null),
        ])
        if (active) {
          const voteSummary =
            voteResult?.vote || result?.vote_totals || result?.concern?.vote_totals
          const upvotes = voteSummary?.upvotes ?? result?.concern?.upvotes
          const downvotes = voteSummary?.downvotes ?? result?.concern?.downvotes
          const netVotes =
            upvotes !== undefined || downvotes !== undefined
              ? Number(upvotes ?? 0) - Number(downvotes ?? 0)
              : Number(result?.concern?.total_votes ?? 0)
          const totalVoters =
            voteSummary?.total ??
            (upvotes !== undefined || downvotes !== undefined
              ? Number(upvotes ?? 0) + Number(downvotes ?? 0)
              : netVotes)
          const currentUserVote =
            voteSummary?.current_user_vote ??
            result?.current_user_vote ??
            result?.concern?.current_user_vote ??
            null

          setData({
            ...result,
            concern: {
              ...result.concern,
              upvotes,
              downvotes,
              total_votes: netVotes,
              total_voters: totalVoters,
              current_user_vote: currentUserVote,
            },
          })
        }
      } catch (error) {
        const fallback =
          sampleConcerns.find((item) => String(item.id) === String(backendId)) ||
          sampleConcerns[0]

        if (active) {
          if (fallback && (!error.status || error.status === 404)) {
            setData(mapSampleConcernToDetail(fallback))
          } else {
            setErrorMsg(error.message || 'Unable to load this concern.')
          }
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()
    const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await concernService.downloadAttachment(
        concern.id || id,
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

  return () => {
      active = false
    }
  }, [backendId])

  const getTotalVoters = (item) => {
    if (item?.total_voters !== undefined && item?.total_voters !== null) {
      return Number(item.total_voters)
    }
    if (item?.upvotes !== undefined || item?.downvotes !== undefined) {
      return Number(item.upvotes ?? 0) + Number(item.downvotes ?? 0)
    }
    return item?.total_votes ?? 0
  }

  const handleVote = async (vote) => {
    if (!data?.concern) return

    const prevConcern = data.concern
    const current = prevConcern.current_user_vote
    const isRemoving = current === vote
    let nextVotes = Number(prevConcern.total_votes ?? 0)
    let nextUpvotes = Number(prevConcern.upvotes ?? 0)
    let nextDownvotes = Number(prevConcern.downvotes ?? 0)
    let nextVote = null

    if (isRemoving) {
      nextVotes += vote === 'upvote' ? -1 : 1
      if (vote === 'upvote') nextUpvotes = Math.max(0, nextUpvotes - 1)
      else nextDownvotes = Math.max(0, nextDownvotes - 1)
      nextVote = null
    } else if (current) {
      nextVotes += vote === 'upvote' ? 2 : -2
      if (vote === 'upvote') {
        nextUpvotes += 1
        nextDownvotes = Math.max(0, nextDownvotes - 1)
      } else {
        nextDownvotes += 1
        nextUpvotes = Math.max(0, nextUpvotes - 1)
      }
      nextVote = vote
    } else {
      nextVotes += vote === 'upvote' ? 1 : -1
      if (vote === 'upvote') nextUpvotes += 1
      else nextDownvotes += 1
      nextVote = vote
    }

    setData((currentData) => ({
      ...currentData,
      concern: {
        ...currentData.concern,
        total_votes: nextVotes,
        total_voters: nextUpvotes + nextDownvotes,
        ...(prevConcern.upvotes !== undefined ? { upvotes: nextUpvotes } : {}),
        ...(prevConcern.downvotes !== undefined ? { downvotes: nextDownvotes } : {}),
        current_user_vote: nextVote,
      },
    }))

    if (data.isSampleData) {
      return
    }

    try {
      setVoting(true)
      const result = isRemoving
        ? await concernService.removeVote(backendId)
        : await concernService.vote(backendId, vote)
      const serverVote = result?.vote || result
      if (serverVote && (serverVote.upvotes !== undefined || typeof serverVote.total_votes === 'number')) {
        const netVotes =
          serverVote.upvotes !== undefined || serverVote.downvotes !== undefined
            ? Number(serverVote.upvotes ?? 0) - Number(serverVote.downvotes ?? 0)
            : Number(serverVote.total_votes)
        const totalVoters =
          serverVote.total ??
          (serverVote.upvotes !== undefined || serverVote.downvotes !== undefined
            ? Number(serverVote.upvotes ?? 0) + Number(serverVote.downvotes ?? 0)
            : netVotes)

        setData((currentData) => ({
          ...currentData,
          concern: {
            ...currentData.concern,
            upvotes: serverVote.upvotes ?? currentData.concern.upvotes,
            downvotes: serverVote.downvotes ?? currentData.concern.downvotes,
            total_votes: netVotes,
            total_voters: totalVoters,
            current_user_vote:
              serverVote.current_user_vote !== undefined
                ? serverVote.current_user_vote
                : nextVote,
          },
        }))
      }
    } catch (error) {
      setData((currentData) => ({
        ...currentData,
        concern: prevConcern,
      }))
      setErrorMsg(error.message || 'Unable to update vote.')
    } finally {
      setVoting(false)
    }
  }

  if (loading) {
    const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await concernService.downloadAttachment(
        concern.id || id,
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

  return (
      <div className="concerns-page-wrapper">
        <div className="concerns-page-container">
          <section className="student-detail-skeleton" role="status" aria-label="Loading concern details">
            <div className="concern-detail-layout" aria-hidden="true">
              <main className="concern-detail-main">
                <LoadingSkeleton className="student-skeleton-breadcrumb" />
                <LoadingSkeleton className="student-skeleton-title" />
                <section className="concern-description-section">
                  <LoadingSkeleton className="student-skeleton-vote" />
                  <div className="student-skeleton-description">
                    <LoadingSkeleton />
                    <LoadingSkeleton />
                    <LoadingSkeleton className="student-skeleton-short-line" />
                  </div>
                </section>
                <section className="concern-updates">
                  <LoadingSkeleton className="student-skeleton-section-title" />
                  <div className="concern-stepper-list">
                    {Array.from({ length: 3 }, (_, index) => (
                      <div className="stepper-item student-skeleton-stepper" key={index}>
                        <div className="stepper-line" aria-hidden="true" />
                        <div className="stepper-circle" aria-hidden="true" />
                        <div className="stepper-card">
                          <LoadingSkeleton className="student-skeleton-update-title" />
                          <LoadingSkeleton className="student-skeleton-update-line" />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </main>
              <aside className="concern-sidebar-meta">
                <LoadingSkeleton className="student-skeleton-sidebar-title" />
                <div className="student-skeleton-sidebar-fields">
                  {Array.from({ length: 6 }, (_, index) => (
                    <div key={index}>
                      <LoadingSkeleton className="student-skeleton-sidebar-label" />
                      <LoadingSkeleton className="student-skeleton-sidebar-value" />
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </section>
        </div>
      </div>
    )
  }

  if (errorMsg && !data) {
    const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await concernService.downloadAttachment(
        concern.id || id,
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

  return (
      <div className="concerns-page-wrapper">
        <main className="concerns-page-container">
          <p role="alert">{errorMsg}</p>
        </main>
      </div>
    )
  }

  if (!data?.concern) {
    const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await concernService.downloadAttachment(
        concern.id || id,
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

  return (
      <div className="concerns-page-wrapper">
        <main className="concerns-page-container">
          <p>Concern not found.</p>
        </main>
      </div>
    )
  }

  const { concern, attachments = [], responses = [] } = data
  const vote = concern.current_user_vote

  const closePreview = () => {
    if (previewAttachment?.revokeOnClose && previewAttachment?.url) {
      URL.revokeObjectURL(previewAttachment.url)
    }
    setPreviewAttachment(null)
  }

  const handleDownloadAttachment = async (attachment) => {
    if (!attachment?.id) return
    try {
      setDownloadingId(attachment.id)
      setErrorMsg(null)
      const blob = await concernService.downloadAttachment(
        concern.id || id,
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

  const handleDownloadResponseAttachment = async (responseItem, attachment) => {
    if (!responseItem?.id || !attachment?.id) return
    const downloadKey = `response-${attachment.id}`
    try {
      setDownloadingId(downloadKey)
      setErrorMsg(null)
      const blob = await concernService.downloadResponseAttachment(
        concern.id || id,
        responseItem.id,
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

  return (
    <div className="concerns-page-wrapper">
      <section className="concerns-page-container" aria-labelledby="student-concern-title">
        <div className="concern-detail-layout">
          <main className="concern-detail-main">
            <div className="concern-detail-heading">
              <Link to="/student/concerns" className="concern-back-link">
                Concern Board
              </Link>
              <span>/</span>
              <span>Concern Details</span>
            </div>

            <h1 id="student-concern-title" className="concern-detail-title">
              {concern.title}
            </h1>

            {errorMsg && <p role="alert">{errorMsg}</p>}

            <section className="concern-description-section" aria-label="Concern description">
              <div className="vote-widget" aria-label="Vote on concern">
                <button
                  type="button"
                  disabled={voting}
                  onClick={() => handleVote('upvote')}
                  className={`vote-btn ${vote === 'upvote' ? 'active-up' : ''}`}
                  aria-label="Upvote concern"
                >
                  <ChevronUp size={16} />
                </button>
                <span className="vote-count">{concern.total_votes ?? 0}</span>
                <button
                  type="button"
                  disabled={voting}
                  onClick={() => handleVote('downvote')}
                  className={`vote-btn ${vote === 'downvote' ? 'active-down' : ''}`}
                  aria-label="Downvote concern"
                >
                  <ChevronDown size={16} />
                </button>
              </div>
              <p className="concern-summary-text">
                {concern.description || 'No description provided.'}
              </p>
            </section>

            <section className="concern-updates" aria-labelledby="concern-updates-heading">
              <h2 id="concern-updates-heading" className="concern-section-heading">
                Concern Updates
              </h2>

              <div className="concern-stepper-list">
                {responses.map((item, index) => (
                  <article key={item.id ?? index} className="stepper-item">
                    <div className="stepper-line" aria-hidden="true" />
                    <div className="stepper-circle" aria-hidden="true" />
                    <div className="stepper-card">
                      <h3 className="stepper-card-title">
                        {item.title ||
                          (item.previous_status &&
                          item.new_status &&
                          item.previous_status !== item.new_status
                            ? 'Status Updated'
                            : item.responder_name || 'Official Department Response Update')}
                      </h3>
                      <p className="stepper-card-meta">
                        {formatDate(item.created_at || item.updated_at)}
                      </p>
                      {(item.response_text || item.response || item.description) && (
                        <p className="stepper-card-msg">
                          {item.response_text || item.response || item.description}
                        </p>
                      )}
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

                <article className="stepper-item">
                  <div className="stepper-circle" aria-hidden="true" />
                  <div className="stepper-card">
                    <h3 className="stepper-card-title">Concern Submitted</h3>
                    <p className="stepper-card-meta">{formatDate(concern.created_at)}</p>
                    <p className="stepper-card-msg">Submitted to the department</p>
                  </div>
                </article>
              </div>
            </section>

            {attachments.length > 0 && (
              <section className="concern-attachments" aria-labelledby="concern-attachments-heading">
                <h2 id="concern-attachments-heading" className="concern-section-heading">
                  Attachments
                </h2>
                <ul className="concern-attachments-list">
                  {attachments.map((item, index) => (
                    <li key={item.id ?? index}>
                      <button
                        type="button"
                        className="concern-attachment-btn"
                        disabled={downloadingId === item.id}
                        onClick={() => handleDownloadAttachment(item)}
                      >
                        <Download size={14} aria-hidden="true" />
                        <span>{item.original_name || item.name || `Attachment ${index + 1}`}</span>
                        {typeof item.size_bytes === 'number' && (
                          <span className="concern-attachment-size">
                            ({Math.max(1, Math.round(item.size_bytes / 1024))} KB)
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </main>

          <aside className="concern-sidebar-meta" aria-label="Concern information">
            <h2 className="concern-sidebar-heading">Concern Details</h2>
            <dl className="concern-sidebar-list">
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Concern ID:</dt>
                <dd className="concern-meta-value">
                  {getConcernPublicId(concern) || '—'}
                </dd>
              </div>
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Status:</dt>
                <dd className="concern-meta-value">{statusLabel(concern.status)}</dd>
              </div>
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Category:</dt>
                <dd className="concern-meta-value">{concern.category || '—'}</dd>
              </div>
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Time Submitted:</dt>
                <dd className="concern-meta-value">{formatDate(concern.created_at)}</dd>
              </div>
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Votes:</dt>
                <dd className="concern-meta-value">{getTotalVoters(concern)}</dd>
              </div>
              <div className="concern-meta-item">
                <dt className="concern-meta-label">Similar Individual Reports:</dt>
                <dd className="concern-meta-value">
                  {concern.report_count ??
                    concern.reports_count ??
                    concern.reportCount ??
                    concern.similar_reports_count ??
                    (Array.isArray(concern.reports) ? concern.reports.length : 0)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
      <AttachmentPreviewModal preview={previewAttachment} onClose={closePreview} />
    </div>
  )
}

export default ConcernDetailPage
