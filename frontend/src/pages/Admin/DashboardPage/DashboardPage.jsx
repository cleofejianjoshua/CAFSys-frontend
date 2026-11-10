import { useState } from 'react'
import { Link } from 'react-router-dom'
import './DashboardPage.css'
import { dashboardFilters, dashboardStats, sampleConcerns } from './dashboardSampleData'

const DashboardPage = () => {
  const [activeFilter, setActiveFilter] = useState('All')

  const visible = sampleConcerns.filter(
    (c) => activeFilter === 'All' || c.status === activeFilter
  )

  return (
    <section className="dashboard-page" aria-labelledby="admin-dashboard-title">
      <h1 id="admin-dashboard-title">Department Analytics Dashboard</h1>

      <div className="dashboard-stats-row">
        {dashboardStats.map((s) => (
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
          {dashboardFilters.map((f) => (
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

      <div className="dashboard-table-box">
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
              <th>LAST UPDATED</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.status.toUpperCase()}</td>
                <td className="dashboard-left">
                  <Link to="/admin/concerns">{c.title}</Link>
                </td>
                <td>{c.category}</td>
                <td>{c.reports}</td>
                <td>{c.up} - {c.down}</td>
                <td>{c.created}</td>
                <td>{c.updated}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan="8" className="dashboard-empty">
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
