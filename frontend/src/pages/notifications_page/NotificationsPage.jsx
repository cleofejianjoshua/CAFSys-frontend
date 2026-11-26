import { useMemo, useState } from 'react'
import {
  Bell,
  Check,
  CheckCheck,
  ClipboardCheck,
  FileText,
  Info,
  Megaphone,
  RefreshCw,
  Users,
} from 'lucide-react'
import { useNotifications } from '../../context/NotificationContext'
import './NotificationsPage.css'

const tabs = ['All', 'Unread', 'Updates']

const statusIcons = {
  'Under Review': RefreshCw,
  Announcement: Megaphone,
  Reminder: Bell,
  Resolved: Check,
  Info,
  'New Concern': Bell,
  'Concern Activity': Users,
  Evaluation: ClipboardCheck,
  Report: FileText,
}

export const NotificationsPage = ({ role }) => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications(role)
  const [activeTab, setActiveTab] = useState('All')
  const description =
    role === 'admin'
      ? 'Stay on top of student concerns, reports, and evaluation activity.'
      : 'Stay up to date with your concerns and campus activity.'

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((notification) => {
        if (activeTab === 'Unread') return notification.unread
        if (activeTab === 'Updates') return notification.category === 'update'
        return true
      }),
    [activeTab, notifications]
  )

  return (
    <main className="notifications-page container" aria-labelledby="notifications-title">
      <header className="notifications-header">
        <div>
          <h1 id="notifications-title">Notifications</h1>
          <p>{description}</p>
        </div>
        <button
          type="button"
          className="notifications-mark-all"
          onClick={markAllAsRead}
          disabled={!notifications.some((notification) => notification.unread)}
        >
          <CheckCheck size={17} aria-hidden="true" />
          Mark all as read
        </button>
      </header>

      <div className="notifications-tabs" role="tablist" aria-label="Filter notifications">
        {tabs.map((tab) => (
          <button
            key={tab}
            id={`notifications-tab-${tab.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls="notifications-list"
            className={activeTab === tab ? 'notifications-tab active' : 'notifications-tab'}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <section
        id="notifications-list"
        className="notifications-list"
        role="tabpanel"
        aria-labelledby={`notifications-tab-${activeTab.toLowerCase()}`}
      >
        {filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={26} aria-hidden="true" />
            <h2>{activeTab === 'Unread' ? "You're all caught up" : 'No notifications yet'}</h2>
            <p>
              {activeTab === 'Unread'
                ? 'There are no unread notifications.'
                : 'New notifications will appear here.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const StatusIcon = statusIcons[notification.status] || Info
            return (
              <button
                key={notification.id}
                type="button"
                className={`notification-item${notification.unread ? ' unread' : ''}`}
                onClick={() => markAsRead(notification.id)}
                aria-label={`${notification.unread ? 'Unread: ' : ''}${notification.title}. ${
                  notification.preview
                } ${notification.timestamp}`}
              >
                <span className={`notification-status-icon status-${notification.status.toLowerCase().replaceAll(' ', '-')}`}>
                  <StatusIcon size={19} aria-hidden="true" />
                </span>
                <span className="notification-content">
                  <span className="notification-title">{notification.title}</span>
                  <span className="notification-preview">{notification.preview}</span>
                  <span className="notification-meta">
                    <span className="notification-status">{notification.status}</span>
                    <span aria-hidden="true">·</span>
                    <time>{notification.timestamp}</time>
                  </span>
                </span>
                {notification.unread && (
                  <span className="notification-unread-dot" aria-label="Unread" />
                )}
              </button>
            )
          })
        )}
      </section>
    </main>
  )
}

export default NotificationsPage
