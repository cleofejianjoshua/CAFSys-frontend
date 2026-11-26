import { Bell } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'
import './NotificationNavLink.css'

export const NotificationNavLink = ({ to, role }) => {
  const { unreadCount } = useNotifications(role)

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        isActive ? 'notification-nav-link active' : 'notification-nav-link'
      }
      aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
      title="Notifications"
    >
      <Bell size={20} aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="notification-nav-badge" aria-hidden="true">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </NavLink>
  )
}

export default NotificationNavLink
