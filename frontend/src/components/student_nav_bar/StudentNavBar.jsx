import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ENABLE_AUTH_GUARD } from '../../App'
import NotificationNavLink from '../NotificationNavLink'
import './StudentNavBar.css'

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
    <header className="student-navbar">
      <div className="student-navbar-inner container">
        {/* Brand */}
        <Link to="/student/home" className="student-navbar-brand">
          CAFSys
        </Link>

        {/* Nav Links */}
        <nav aria-label="Student navigation" className="student-navbar-links">
          {studentLinks.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                isActive ? 'student-nav-link active' : 'student-nav-link'
              }
            >
              {label}
            </NavLink>
          ))}
          <NotificationNavLink to="/student/notifications" />
        </nav>

        {/* Sign Out */}
        <button
          type="button"
          className="btn btn-outline student-navbar-signout"
          onClick={logout}
        >
          Sign Out
        </button>
      </div>
    </header>
  )
}

export default StudentNavBar
