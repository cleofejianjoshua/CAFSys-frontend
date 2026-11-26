import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ENABLE_AUTH_GUARD } from '../../App'
import NotificationNavLink from '../NotificationNavLink'

export const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Concerns', path: '/admin/concerns' },
  { label: 'Reports', path: '/admin/reports' },
  { label: 'Teacher Evaluation', path: '/admin/teacher-evaluation' },
]

export const AdminNavBar = () => {
  const { user, logout } = useAuth()

  if (ENABLE_AUTH_GUARD && String(user?.role).toLowerCase() !== 'admin') {
    return null
  }

  return (
    <header
      style={{
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-card)',
        padding: '0.85rem 0',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <Link
          to="/admin/dashboard"
          style={{
            textDecoration: 'none',
            color: 'var(--primary-color)',
            fontWeight: 700,
            fontSize: '1.2rem',
          }}
        >
          CAFSys Admin
        </Link>
        <nav
          aria-label="Admin navigation"
          style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}
        >
          {adminLinks.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              style={({ isActive }) => ({
                color: isActive ? 'var(--primary-color)' : 'var(--text-main)',
                fontSize: '0.95rem',
                fontWeight: isActive ? 700 : 400,
                textDecoration: 'none',
              })}
            >
              {label}
            </NavLink>
          ))}
          <NotificationNavLink to="/admin/notifications" />
          <button
            type="button"
            className="btn btn-outline"
            onClick={logout}
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.875rem' }}
          >
            Sign Out
          </button>
        </nav>
      </div>
    </header>
  )
}

export default AdminNavBar
