import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './DashboardPage.css'
import adminService from '../../../services/adminService'
import { statusLabel } from '../../../utils/status'
import { getConcernBackendId, getConcernPublicId } from '../../../utils/concernIds'
import LoadingSkeleton from '../../../components/LoadingSkeleton'

const formatDashboardDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const DashboardPage = () => {
  const [activeFilter, setActiveFilter] = useState('All')
  const [stats, setStats] = useState([])
  const [concerns, setConcerns] = useState([])
  const [errorMsg, setErrorMsg] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        const data = await adminService.getDashboard({ limit: 10 })
        if (!active) return
        setStats([
          { label: 'Total', count: data.stats.total, latest: 'View all concerns' },
          { label: 'Pending', count: data.stats.pending, latest: 'Waiting for review' },
          { label: 'Ongoing', count: data.stats.ongoing, latest: 'Currently in progress' },
          { label: 'Resolved', count: data.stats.resolved, latest: 'Completed concerns' },
          { label: 'Overdue', count: data.stats.overdue, latest: 'Overdue concerns' },
        ])
        setConcerns((data.recentConcerns || []).map((concern) => ({
          id: getConcernBackendId(concern),
          publicId: getConcernPublicId(concern),
          status: concern.status,
          title: concern.title,
          category: concern.category,
          totalVotes: concern.total_votes,
          reports: concern.report_count,
          up: concern.upvotes,
          down: concern.downvotes,
          created: concern.created_at,
        })))
      } catch (error) {
        if (active) setErrorMsg(error.message || 'Unable to load dashboard.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()
    return () => { active = false }
  }, [])

  const visible = concerns.filter(
    (c) => activeFilter === 'All' || c.status === activeFilter
  )

  return (
    <section className="dashboard-page" aria-labelledby="admin-dashboard-title">
      <h1 id="admin-dashboard-title">Department Analytics Dashboard</h1>
      <p className="dashboard-page-subtitle">Overview of student concerns and department activity.</p>
      {errorMsg && <p role="alert">{errorMsg}</p>}

      <div className="dashboard-stats-row" role={loading ? 'status' : undefined} aria-label={loading ? 'Loading dashboard statistics' : undefined}>
        {loading ? Array.from({ length: 5 }, (_, index) => (
          <div className="dashboard-stat-card dashboard-skeleton-card" key={index} aria-hidden="true">
            <LoadingSkeleton className="dashboard-skeleton-label" />
            <LoadingSkeleton className="dashboard-skeleton-count" />
            <LoadingSkeleton className="dashboard-skeleton-note" />
          </div>
        )) : stats.map((s) => (
          <div className="dashboard-stat-card" key={s.label}>
            <div className="dashboard-stat-top">
              <span>{s.label.toUpperCase()}</span>
              <Link to="/admin/concerns">View</Link>
            </div>
            <p className="dashboard-stat-count">{s.count}</p>
            {s.noLink ? (
              <span className="dashboard-stat-note">{s.latest}</span>
            ) : (
              <Link to="/admin/concerns">{s.latest}</Link>
            )}
          </div>
        ))}
      </div>

      <div className="dashboard-recent-header">
        <h2>Recent Concerns</h2>
        <div className="dashboard-filters">
          {['All', 'Pending', 'Ongoing', 'Resolved', 'Overdue'].map((f) => (
            <button
              key={f}
              type="button"
              className={f === activeFilter ? 'dashboard-pill active' : 'dashboard-pill'}
              aria-pressed={f === activeFilter}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-table-box" aria-busy={loading}>
        <table>
          <thead>
            <tr>
              <th>CONCERN ID</th>
              <th>STATUS</th>
              <th className="dashboard-left">TITLE</th>
              <th>CATEGORY</th>
              <th># OF REPORTS</th>
              <th>UPVOTE - DOWNVOTE</th>
              <th>DATE CREATED</th>
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: 6 }, (_, row) => (
              <tr key={`skeleton-${row}`} aria-hidden="true">
                {Array.from({ length: 7 }, (_, column) => (
                  <td key={column}><LoadingSkeleton className={`dashboard-skeleton-cell dashboard-skeleton-cell-${column}`} /></td>
                ))}
              </tr>
            )) : visible.map((c) => (
              <tr key={c.id}>
                <td>{c.publicId || '—'}</td>
                <td>{statusLabel(c.status)}</td>
                <td className="dashboard-left">
                  <Link to={`/admin/concerns/${c.id}`}>{c.title}</Link>
                </td>
                <td>{c.category}</td>
                <td>{c.reports}</td>
                <td>{c.totalVotes ?? '—'} ({c.up ?? '—'} - {c.down ?? '—'})</td>
                <td>{formatDashboardDate(c.created)}</td>
              </tr>
            ))}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan="7" className="dashboard-empty">
                  No concerns in this category yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="dashboard-view-more">
        <Link to="/admin/concerns">View More...</Link>
      </div>
    </section>
  )
}

export default DashboardPage
