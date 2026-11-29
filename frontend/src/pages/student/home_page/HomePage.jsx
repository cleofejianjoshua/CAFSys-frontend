import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react'
import SubmitFeedbackModal from '../submit_feedback_modal/SubmitFeedbackModal'
import './HomePage.css'

const FEATURE_TILES = [
  {
    id: 'concerns',
    title: 'Track Concerns & Replies',
    description:
      'Monitor the status of your submitted concerns, from Under Review to Resolved, and read official responses from the College of Computer Studies.',
    linkLabel: 'View Concerns',
    to: '/student/concerns',
    Icon: MessageSquareText,
  },
  {
    id: 'evaluation',
    title: 'Teacher Evaluation',
    description:
      'Share constructive ratings and feedback for your CCS instructors each term to help improve teaching quality across the college.',
    linkLabel: 'Evaluate Teachers',
    to: '/student/teacher-evaluation',
    Icon: GraduationCap,
  },
  {
    id: 'confidential',
    title: 'Confidential & Secure',
    description:
      'Your voice matters. Submit academic, facility, or faculty feedback in a safe, student-first space and get notified on every update.',
    linkLabel: 'View Notifications',
    to: '/student/notifications',
    Icon: ShieldCheck,
  },
]

const HomePage = () => {
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false)

  return (
    <div className="home-page-wrapper">
      <section className="home-page-container" aria-labelledby="student-home-title">
        <div className="home-hero-card">
          <div className="home-hero-content">
            <h1 id="student-home-title" className="home-hero-title">
              Your Voice in the College of Computer Studies
            </h1>
            <p className="home-hero-description">
              Have a concern about facilities, academics, or student services?
              Submit feedback directly to the CCS administration and track every
              update in one place.
            </p>
            <button
              type="button"
              className="btn btn-primary home-hero-cta"
              onClick={() => setIsFeedbackModalOpen(true)}
            >
              Submit Feedback
            </button>
          </div>
        </div>

        <div className="home-tiles-grid">
          {FEATURE_TILES.map(({ id, title, description, linkLabel, to, Icon }) => (
            <article key={id} className="home-feature-tile">
              <div className="home-tile-icon" aria-hidden="true">
                <Icon size={22} />
              </div>
              <h2 className="home-tile-title">{title}</h2>
              <p className="home-tile-description">{description}</p>
              <Link to={to} className="home-tile-link">
                <span>{linkLabel}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <SubmitFeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />
    </div>
  )
}

export default HomePage
