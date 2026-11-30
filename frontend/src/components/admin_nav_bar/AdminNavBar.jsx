import { Link, NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { ENABLE_AUTH_GUARD } from '../../App'
import NotificationNavLink from '../notifications_nav_link/NotificationNavLink'
import NavbarAccount from '../navbar_account/NavbarAccount'
import cafsysLogoImg from '../../assets/cafsys-navbar-logo.png'
import '../PortalNavbar.css'

export const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Reports', path: '/admin/reports' },
  { label: 'Concerns', path: '/admin/concerns' },
  { label: 'Teacher Evaluation', path: '/admin/teacher-evaluation' },
]

export const AdminNavBar = () => {
  const { user, logout } = useAuth()

  if (ENABLE_AUTH_GUARD && String(user?.role).toLowerCase() !== 'admin') {
    return null
  }

  return (
    <header className="portal-navbar">
      <div className="portal-navbar-inner container">
        <Link to="/admin/dashboard" className="portal-navbar-brand">
          <img src={cafsysLogoImg} alt="" />
          <span className="portal-navbar-brand-text">
            <span className="portal-navbar-brand-name">CAFSys</span>
            <span className="portal-navbar-brand-subtitle">College of Computer Studies</span>
          </span>
        </Link>
        <nav aria-label="Admin navigation" className="portal-navbar-links">
          {adminLinks.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                isActive ? 'portal-nav-link active' : 'portal-nav-link'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="portal-navbar-actions">
          <NotificationNavLink to="/admin/notifications" role="admin" />
          <NavbarAccount user={user} role="Admin" />
          <button
            type="button"
            className="btn btn-outline portal-navbar-signout"
            onClick={logout}
          >
            <LogOut size={14} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}

export default AdminNavBar
