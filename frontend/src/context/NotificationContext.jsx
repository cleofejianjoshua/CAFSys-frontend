import { createContext, useContext, useMemo, useState } from 'react'

const initialNotifications = [
  {
    id: 1,
    title: 'Concern status updated',
    preview: 'Your concern about classroom ventilation is now Under Review.',
    timestamp: '10 minutes ago',
    category: 'update',
    status: 'Under Review',
    unread: true,
  },
  {
    id: 2,
    title: 'New campus announcement',
    preview: 'The library will have extended hours during exam week.',
    timestamp: '2 hours ago',
    category: 'update',
    status: 'Announcement',
    unread: true,
  },
  {
    id: 3,
    title: 'Teacher evaluation reminder',
    preview: 'The evaluation period closes on Friday. Share your feedback before then.',
    timestamp: 'Yesterday',
    category: 'activity',
    status: 'Reminder',
    unread: false,
  },
  {
    id: 4,
    title: 'Concern resolved',
    preview: 'The concern you submitted about the study area has been resolved.',
    timestamp: '2 days ago',
    category: 'update',
    status: 'Resolved',
    unread: true,
  },
  {
    id: 5,
    title: 'Welcome to CAFSys',
    preview: 'You can find important announcements and activity here.',
    timestamp: '1 week ago',
    category: 'activity',
    status: 'Info',
    unread: false,
  },
]

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(initialNotifications)

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false }))
    )
  }

  const value = useMemo(
    () => ({
      notifications,
      unreadCount: notifications.filter((notification) => notification.unread).length,
      markAsRead,
      markAllAsRead,
    }),
    [notifications]
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
