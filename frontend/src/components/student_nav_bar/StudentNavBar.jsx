import { Link, NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { ENABLE_AUTH_GUARD } from '../../App'
import NotificationNavLink from '../notifications_nav_link/NotificationNavLink'
import NavbarAccount from '../navbar_account/NavbarAccount'
import cafsysLogoImg from '../../assets/cafsys-navbar-logo.png'
import '../PortalNavbar.css'

export const studentLinks = [
  { label: 'Home', path: '/student/home' },
  { label: 'Concerns', path: '/student/concerns' },
  { label: 'Teacher Evaluation', path: '/student/teacher-evaluation' },
]

export const StudentNavBar = () => {
  const { user, logout } = useAuth()

  if (ENABLE_AUTH_GUARD && String(user?.role).toLowerCase() !== 'student') {
    return null
  }

  return (
    <header className="portal-navbar">
      <div className="portal-navbar-inner container">
        <Link to="/student/home" className="portal-navbar-brand">
          <img src={cafsysLogoImg} alt="" />
          <span className="portal-navbar-brand-text">
            <span className="portal-navbar-brand-name">CAFSys</span>
            <span className="portal-navbar-brand-subtitle">College of Computer Studies</span>
          </span>
        </Link>

        <nav aria-label="Student navigation" className="portal-navbar-links">
          {studentLinks.map(({ label, path }) => (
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
          <NotificationNavLink to="/student/notifications" role="student" />
          <NavbarAccount user={user} role="Student" />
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

export default StudentNavBar
