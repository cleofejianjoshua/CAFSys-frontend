import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  ChevronUp,
  ChevronDown,
  MessageSquare,
  ShieldCheck,
  PlusCircle,
} from 'lucide-react'
import SubmitFeedbackModal from '../submit_feedback_modal/SubmitFeedbackModal'
import {
  sampleConcerns,
  concernCategories,
  concernStatuses,
  sortOptions,
} from './concernsSampleData'
import './StudentConcernsPage.css'
import concernService from '../../../services/concernService'

export const StudentConcernsPage = () => {
  const navigate = useNavigate()
  // State for controls
  const [concerns, setConcerns] = useState(sampleConcerns)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedSort, setSelectedSort] = useState('most-voted')
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const loadConcerns = async () => {
      try {
        setLoading(true)
        const response = await concernService.list({ limit: 100 })
        const mapped = (response.concerns || []).map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          status: item.status === 'Pending'
            ? 'Under Review'
            : item.status === 'Ongoing'
              ? 'In Progress'
              : item.status,
          voteCount: item.total_votes || 0,
          userVoted: null,
          reportCount: 0,
          date: item.created_at,
          officialResponse: null,
        }))
        setConcerns(mapped)
        setErrorMsg(null)
      } catch (error) {
        setConcerns([])
        setErrorMsg(error.message || 'Unable to load concerns.')
      } finally {
        setLoading(false)
      }
    }
    loadConcerns()
  }, [])

  // Add newly submitted feedback to the live list
  const handleFeedbackSubmitted = (newFeedback) => {
    const newConcern = {
      id: newFeedback.id,
      title: newFeedback.title,
      description: newFeedback.description,
      category: newFeedback.category,
      status: newFeedback.status === 'Ongoing'
        ? 'In Progress'
        : newFeedback.status === 'Pending' || !newFeedback.status
          ? 'Under Review'
          : newFeedback.status,
      voteCount: 0,
      userVoted: 'up',
      reportCount: 0,
      date: newFeedback.created_at || new Date().toISOString(),
      officialResponse: null,
    }
    setConcerns((prev) => [newConcern, ...prev])
  }

  // Handle interactive upvoting & downvoting
  const handleVote = (id, type) => {
    setConcerns((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item

        let newVoteCount = item.voteCount
        let newUserVoted = item.userVoted

        if (type === 'up') {
          if (item.userVoted === 'up') {
            // Undo upvote
            newVoteCount -= 1
            newUserVoted = null
          } else if (item.userVoted === 'down') {
            // Switch from down to up (+2)
            newVoteCount += 2
            newUserVoted = 'up'
          } else {
            // New upvote
            newVoteCount += 1
            newUserVoted = 'up'
          }
        } else if (type === 'down') {
          if (item.userVoted === 'down') {
            // Undo downvote
            newVoteCount += 1
            newUserVoted = null
          } else if (item.userVoted === 'up') {
            // Switch from up to down (-2)
            newVoteCount -= 2
            newUserVoted = 'down'
          } else {
            // New downvote
            newVoteCount -= 1
            newUserVoted = 'down'
          }
        }

        return {
          ...item,
          voteCount: newVoteCount,
          userVoted: newUserVoted,
        }
      })
    )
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
          selectedCategory === 'All' || item.category === selectedCategory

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
      case 'in progress':
        return 'in-progress'
      case 'under review':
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
              Browse, upvote, and track concerns submitted by fellow students.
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
              <span>Submit Feedback</span>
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
                key={concern.id}
                className="concern-card"
                onClick={() => navigate(`/student/concerns/${concern.id}`)}
                style={{ cursor: 'pointer' }}
              >
                {/* Header: Vertical Vote Widget + Title */}
                <div className="concern-card-header">
                  <div className="vote-widget" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`vote-btn ${
                        concern.userVoted === 'up' ? 'active-up' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleVote(concern.id, 'up')
                      }}
                      aria-label="Upvote concern"
                      title="Upvote"
                    >
                      <ChevronUp size={18} />
                    </button>
                    <span className="vote-count">{concern.voteCount}</span>
                    <button
                      type="button"
                      className={`vote-btn ${
                        concern.userVoted === 'down' ? 'active-down' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleVote(concern.id, 'down')
                      }}
                      aria-label="Downvote concern"
                      title="Downvote"
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>

                  <h2 className="concern-card-title">{concern.title}</h2>
                </div>

                {/* Description */}
                <p className="concern-card-description">{concern.description}</p>

                {/* Metadata Badges: Report Count, Status, Category */}
                <div className="concern-badges-row">
                  <span className="badge-report-count">
                    {concern.reportCount} students reported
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
