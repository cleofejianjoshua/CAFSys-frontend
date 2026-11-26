import { createContext, useContext, useMemo, useState } from 'react'

const initialNotifications = {
  student: [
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
  ],
  admin: [
    {
      id: 1,
      title: 'New student concern submitted',
      preview: 'A new concern about classroom facilities is waiting for review.',
      timestamp: '8 minutes ago',
      category: 'update',
      status: 'New Concern',
      unread: true,
    },
    {
      id: 2,
      title: 'Concern activity increased',
      preview: 'The concern about campus Wi-Fi has received 10 additional reports.',
      timestamp: '1 hour ago',
      category: 'activity',
      status: 'Concern Activity',
      unread: true,
    },
    {
      id: 3,
      title: 'Teacher evaluation period ending',
      preview: 'The current evaluation period closes on Friday.',
      timestamp: 'Yesterday',
      category: 'update',
      status: 'Evaluation',
      unread: false,
    },
    {
      id: 4,
      title: 'Concern report is ready',
      preview: 'The latest student concern summary is available in Reports.',
      timestamp: '2 days ago',
      category: 'update',
      status: 'Report',
      unread: true,
    },
    {
      id: 5,
      title: 'Welcome to CAFSys',
      preview: 'Review student concerns and keep track of campus feedback here.',
      timestamp: '1 week ago',
      category: 'activity',
      status: 'Info',
      unread: false,
    },
  ],
}

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notificationsByRole, setNotificationsByRole] = useState(initialNotifications)
  const value = useMemo(
    () => ({ notificationsByRole, setNotificationsByRole }),
    [notificationsByRole]
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = (role) => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }

  const { notificationsByRole, setNotificationsByRole } = context
  const notifications = notificationsByRole[role]
  if (!notifications) {
    throw new Error(`Unknown notification role: ${role}`)
  }

  const markAsRead = (id) => {
    setNotificationsByRole((current) => ({
      ...current,
      [role]: current[role].map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification
      ),
    }))
  }

  const markAllAsRead = () => {
    setNotificationsByRole((current) => ({
      ...current,
      [role]: current[role].map((notification) => ({ ...notification, unread: false })),
    }))
  }

  return {
    notifications,
    unreadCount: notifications.filter((notification) => notification.unread).length,
    markAsRead,
    markAllAsRead,
  }
}
