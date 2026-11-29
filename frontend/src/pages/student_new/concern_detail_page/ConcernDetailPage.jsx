import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ChevronUp, ChevronDown, ArrowLeft } from 'lucide-react'
import { sampleConcerns } from '../student_concerns_page/concernsSampleData'
import '../student_concerns_page/StudentConcernsPage.css'
import './ConcernDetailPage.css'

export const ConcernDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  // Find the selected concern or fallback to the first sample concern
  const initialConcern =
    sampleConcerns.find((c) => String(c.id) === String(id)) || sampleConcerns[0]

  const [concern, setConcern] = useState(initialConcern)

  // Interactive upvoting & downvoting
  const handleVote = (type) => {
    setConcern((prev) => {
      let newVoteCount = prev.voteCount
      let newUserVoted = prev.userVoted

      if (type === 'up') {
        if (prev.userVoted === 'up') {
          newVoteCount -= 1
          newUserVoted = null
        } else if (prev.userVoted === 'down') {
          newVoteCount += 2
          newUserVoted = 'up'
        } else {
          newVoteCount += 1
          newUserVoted = 'up'
        }
      } else if (type === 'down') {
        if (prev.userVoted === 'down') {
          newVoteCount += 1
          newUserVoted = null
        } else if (prev.userVoted === 'up') {
          newVoteCount -= 2
          newUserVoted = 'down'
        } else {
          newVoteCount -= 1
          newUserVoted = 'down'
        }
      }

      return {
        ...prev,
        voteCount: newVoteCount,
        userVoted: newUserVoted,
      }
    })
  }

  // Updates / stepper timeline
  const updates = concern.updates || [
    {
      id: 1,
      title: 'Official Department Response Update',
      timestamp: '09-15-26 09:27:42 AM',
      author: 'Admin',
      message:
        concern.officialResponse ||
        'Good day! We are currently coordinating with the CCS Department Office for further concern. We will provide updates as soon as possible. Thank you for your patience.',
    },
    {
      id: 2,
      title: 'Concern Submitted',
      timestamp: concern.timeSubmitted || '09-11-26 08:00:00 AM',
      author: 'Admin',
      message: '',
    },
  ]

  return (
    <div className="concerns-page-wrapper">
      <div className="concerns-page-container">
        <div className="concern-detail-layout">
          {/* Left Column: Concern Header, Summary, Stepper */}
          <div className="concern-detail-main">
            {/* Back Button */}
            <Link to="/student/concerns" className="concern-back-btn">
              <ArrowLeft size={16} />
              <span>Back to Concerns</span>
            </Link>

            {/* Top Title & Section Label */}
            <h1 className="concern-detail-title">{concern.title}</h1>
            <p className="concern-detail-label">Concern Details</p>

            {/* Concern Summary Card with Vote Widget */}
            <div className="concern-summary-box">
              <div className="vote-widget">
                <button
                  type="button"
                  className={`vote-btn ${
                    concern.userVoted === 'up' ? 'active-up' : ''
                  }`}
                  onClick={() => handleVote('up')}
                  aria-label="Upvote concern"
                  title="Upvote"
                >
                  <ChevronUp size={20} />
                </button>
                <span className="vote-count">{concern.voteCount}</span>
                <button
                  type="button"
                  className={`vote-btn ${
                    concern.userVoted === 'down' ? 'active-down' : ''
                  }`}
                  onClick={() => handleVote('down')}
                  aria-label="Downvote concern"
                  title="Downvote"
                >
                  <ChevronDown size={20} />
                </button>
              </div>

              <p className="concern-summary-text">{concern.description}</p>
            </div>

            {/* Divider */}
            <hr className="concern-divider" />

            {/* Concern Updates Section */}
            <section aria-labelledby="concern-updates-heading">
              <h2 id="concern-updates-heading" className="concern-section-heading">
                Concern Updates
              </h2>

              {/* Status Progress Stepper */}
              <div className="concern-stepper-list">
                {updates.map((update, index) => (
                  <div key={update.id} className="stepper-item">
                    {/* Vertical connecting line (for all except last) */}
                    {index < updates.length - 1 && <div className="stepper-line" />}

                    {/* Circular Step Node */}
                    <div className="stepper-circle" aria-hidden="true" />

                    {/* Step Content Card */}
                    <div className="stepper-card">
                      <h3 className="stepper-card-title">{update.title}</h3>
                      <p className="stepper-card-meta">
                        {update.timestamp} &bull; {update.author}
                      </p>
                      {update.message && (
                        <p className="stepper-card-msg">{update.message}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Concern Details Sidebar */}
          <aside className="concern-sidebar" aria-labelledby="sidebar-details-heading">
            <h2 id="sidebar-details-heading" className="concern-section-heading">
              Concern Details
            </h2>

            <div className="concern-sidebar-meta">
              <div className="concern-meta-item">
                <span className="concern-meta-label">Concern Tag:</span>
                <span className="concern-meta-value">{concern.tag || 'C-000013'}</span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Status:</span>
                <span className="concern-meta-value">{concern.status}</span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Category:</span>
                <span className="concern-meta-value">{concern.category}</span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Time Submitted:</span>
                <span className="concern-meta-value">
                  {concern.timeSubmitted || '09/11/2026 08:00:00 AM'}
                </span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Resolution Due:</span>
                <span className="concern-meta-value">
                  {concern.resolutionDue || '09/21/2026 11:59:59 PM'}
                </span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Votes:</span>
                <span className="concern-meta-value">{concern.voteCount}</span>
              </div>

              <div className="concern-meta-item">
                <span className="concern-meta-label">Similar Individual Reports:</span>
                <span className="concern-meta-value">
                  <a href="#reports" className="concern-meta-link">
                    {concern.reportCount}
                  </a>
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default ConcernDetailPage
