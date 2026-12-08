import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronUp,
  Search,
  MessageSquare,
  ShieldCheck,
  PlusCircle,
} from 'lucide-react'
import SubmitFeedbackModal from '../submit_feedback_modal/SubmitFeedbackModal'
import {
  concernCategories,
  concernStatuses,
  sortOptions,
} from './concernsSampleData'
import './StudentConcernsPage.css'
import concernService from '../../../services/concernService'
import { statusLabel } from '../../../utils/status'
import { getConcernBackendId, getConcernPublicId } from '../../../utils/concernIds'

export const StudentConcernsPage = () => {
  const navigate = useNavigate()
  // State for controls
  const [concerns, setConcerns] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedSort, setSelectedSort] = useState('most-voted')
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  const loadConcerns = async () => {
    try {
      setLoading(true)
      const response = await concernService.list({ limit: 100 })
      const mapped = (response.concerns || []).map((item) => {
        const netVotes =
          item.upvotes !== undefined || item.downvotes !== undefined
            ? Number(item.upvotes ?? 0) - Number(item.downvotes ?? 0)
            : Number(item.total_votes ?? 0)

        return {
          backendId: getConcernBackendId(item),
          publicId: getConcernPublicId(item),
          title: item.title,
          description: item.description,
          category: item.category,
          status: statusLabel(item.status),
          voteCount: netVotes,
          currentUserVote: item.current_user_vote ?? null,
          reportCount:
            item.report_count ??
            item.reports_count ??
            item.reportCount ??
            item.similar_reports_count ??
            (Array.isArray(item.reports) ? item.reports.length : 0),
          date: item.created_at,
          officialResponse: item.official_response,
        }
      })
      setConcerns(mapped)
      setErrorMsg(null)
    } catch (error) {
      setConcerns([])
      setErrorMsg(error.message || 'Unable to load concerns.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadConcerns() }, [])

  // A submitted report is not a public concern until an administrator promotes it.
  const handleFeedbackSubmitted = () => loadConcerns()

  const handleVote = async (e, concern, vote) => {
    e.stopPropagation()

    const current = concern.currentUserVote
    const isRemoving = current === vote
    let nextVotes = Number(concern.voteCount ?? 0)
    let nextVote = null

    if (isRemoving) {
      nextVotes += vote === 'upvote' ? -1 : 1
      nextVote = null
    } else if (current) {
      nextVotes += vote === 'upvote' ? 2 : -2
      nextVote = vote
    } else {
      nextVotes += vote === 'upvote' ? 1 : -1
      nextVote = vote
    }

    setConcerns((prev) =>
      prev.map((item) =>
        item.backendId === concern.backendId
          ? { ...item, voteCount: nextVotes, currentUserVote: nextVote }
          : item
      )
    )

    try {
      const result = isRemoving
        ? await concernService.removeVote(concern.backendId)
        : await concernService.vote(concern.backendId, vote)
      const serverVote = result?.vote || result
      if (serverVote && (serverVote.upvotes !== undefined || typeof serverVote.total_votes === 'number')) {
        const netVotes =
          serverVote.upvotes !== undefined || serverVote.downvotes !== undefined
            ? Number(serverVote.upvotes ?? 0) - Number(serverVote.downvotes ?? 0)
            : Number(serverVote.total_votes)
        setConcerns((prev) =>
          prev.map((item) =>
            item.backendId === concern.backendId
              ? {
                  ...item,
                  voteCount: netVotes,
                  currentUserVote:
                    serverVote.current_user_vote !== undefined
                      ? serverVote.current_user_vote
                      : nextVote,
                }
              : item
          )
        )
      }
    } catch (error) {
      setConcerns((prev) =>
        prev.map((item) =>
          item.backendId === concern.backendId
            ? { ...item, voteCount: concern.voteCount, currentUserVote: current }
            : item
        )
      )
      setErrorMsg(error.message || 'Unable to update vote.')
    }
  }

  // Filter & Sort Logic
  const filteredConcerns = useMemo(() => {
    return concerns
      .filter((item) => {
        // Search filter (matches title or description)
        const matchesSearch =
          searchTerm.trim() === '' ||
          item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())

        // Category filter
        const matchesCategory =
          selectedCategory === 'All' ||
          String(item.category || '').toLowerCase() === selectedCategory.toLowerCase()

        // Status filter
        const matchesStatus =
          selectedStatus === 'All' || item.status === selectedStatus

        return matchesSearch && matchesCategory && matchesStatus
      })
      .sort((a, b) => {
        if (selectedSort === 'most-voted') return b.voteCount - a.voteCount
        if (selectedSort === 'least-voted') return a.voteCount - b.voteCount
        if (selectedSort === 'most-reported') return b.reportCount - a.reportCount
        if (selectedSort === 'newest') return new Date(b.date) - new Date(a.date)
        if (selectedSort === 'oldest') return new Date(a.date) - new Date(b.date)
        return 0
      })
  }, [concerns, searchTerm, selectedCategory, selectedStatus, selectedSort])

  // Helper for status badge styling class
  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'ongoing':
        return 'in-progress'
      case 'pending':
        return 'under-review'
      case 'resolved':
        return 'resolved'
      default:
        return 'pending'
    }
  }

  return (
    <div className="concerns-page-wrapper">
      <div className="concerns-page-container">
        {/* Top Header: Title & Action Bar */}
        <header className="concerns-top-header">
          <div className="concerns-title-area">
            <h1 className="concerns-main-title">Student Concern Board</h1>
            <p className="concerns-subtitle">
              Browse and track concerns submitted by fellow students.
            </p>
          </div>

          <div className="concerns-header-actions">
            {/* Search Input */}
            <div className="concerns-search-wrapper">
              <Search size={18} className="concerns-search-icon" />
              <input
                type="text"
                className="concerns-search-input"
                placeholder="Search concerns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search concerns"
              />
            </div>

            {/* Submit Feedback Action */}
            <button
              type="button"
              className="concerns-submit-btn"
              onClick={() => setIsFeedbackModalOpen(true)}
            >
              <PlusCircle size={17} />
              <span>Submit Report</span>
            </button>
          </div>
        </header>

        {/* Controls Row: Category Pills + Status & Sort Dropdowns */}
        <section className="concerns-controls-row" aria-label="Filters and Sorting">
          {/* Category Pill Buttons */}
          <div className="concerns-category-pills" role="tablist" aria-label="Category filter">
            {concernCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={`category-pill ${selectedCategory === category ? 'active' : ''
                  }`}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Status & Sort Dropdowns */}
          <div className="concerns-dropdown-controls">
            {/* Status Dropdown */}
            <div className="filter-select-group">
              <label htmlFor="status-select" className="filter-select-label">
                Status:
              </label>
              <select
                id="status-select"
                className="concerns-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {concernStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="filter-select-group">
              <label htmlFor="sort-select" className="filter-select-label">
                Sort:
              </label>
              <select
                id="sort-select"
                className="concerns-select"
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Concerns Grid */}
        <main className="concerns-grid">
          {filteredConcerns.length === 0 ? (
            <div className="concerns-empty-state">
              <h3>No concerns found</h3>
              <p>Try adjusting your search terms or filters to find what you are looking for.</p>
              <button
                type="button"
                className="category-pill active"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('All')
                  setSelectedStatus('All')
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredConcerns.map((concern) => (
              <article
                key={concern.backendId}
                className="concern-card"
                onClick={() => navigate(`/student/concerns/${concern.backendId}`)}
                style={{ cursor: 'pointer' }}
              >
                {/* Header: Vertical Vote Widget + Title */}
                <div className="concern-card-header">
                  <div className="vote-widget" aria-label="Vote on concern">
                    <button
                      type="button"
                      className={`vote-btn ${concern.currentUserVote === 'upvote' ? 'active-up' : ''}`}
                      onClick={(e) => handleVote(e, concern, 'upvote')}
                      aria-label="Upvote concern"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <span
                      className={`vote-count ${
                        concern.currentUserVote === 'upvote'
                          ? 'active-up'
                          : concern.currentUserVote === 'downvote'
                            ? 'active-down'
                            : ''
                      }`}
                    >
                      {concern.voteCount ?? 0}
                    </span>
                    <button
                      type="button"
                      className={`vote-btn ${concern.currentUserVote === 'downvote' ? 'active-down' : ''}`}
                      onClick={(e) => handleVote(e, concern, 'downvote')}
                      aria-label="Downvote concern"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>

                  <h2 className="concern-card-title">{concern.title}</h2>
                </div>

                {/* Description */}
                <p className="concern-card-description">{concern.description}</p>

                {/* Metadata Badges: Report Count, Status, Category */}
                <div className="concern-badges-row">
                  {concern.publicId && (
                    <span className="badge-concern-id">ID: {concern.publicId}</span>
                  )}
                  <span className="badge-report-count">
                    {concern.reportCount ?? 0} students reported
                  </span>

                  <span
                    className={`badge-status ${getStatusClass(concern.status)}`}
                  >
                    {concern.status}
                  </span>

                  <span className="badge-category">{concern.category}</span>
                </div>

                {/* Official Response Box (when available) */}
                {concern.officialResponse && (
                  <div className="official-response-box">
                    <div className="official-response-tag">
                      <ShieldCheck size={14} />
                      <span>Official Department Response</span>
                    </div>
                    <p className="official-response-text">
                      {concern.officialResponse}
                    </p>
                  </div>
                )}
              </article>
            ))
          )}
        </main>
      </div>

      {/* Modal for Feedback Submission */}
      <SubmitFeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onFeedbackSubmitted={handleFeedbackSubmitted}
      />
    </div>
  )
}

export default StudentConcernsPage
