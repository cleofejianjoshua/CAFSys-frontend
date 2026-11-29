import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import notificationService from '../services/notificationService'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notificationsByRole, setNotificationsByRole] = useState({ student: [], admin: [] })

  useEffect(() => {
    if (!localStorage.getItem('token')) return
    notificationService.list({ limit: 100 }).then((response) => {
      const notifications = (response.notifications || []).map((item) => ({
        id: item.id,
        title: item.message,
        preview: item.message,
        timestamp: item.created_at,
        category: item.type === 'system' ? 'activity' : 'update',
        status: item.type === 'status_update' ? 'Under Review' : 'Info',
        unread: !item.is_read,
      }))
      setNotificationsByRole((current) => ({ ...current, student: notifications }))
    }).catch(() => {
      setNotificationsByRole((current) => ({ ...current, student: [] }))
    })
  }, [])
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
    notificationService.markRead({ ids: [id] }).catch(() => {})
    setNotificationsByRole((current) => ({
      ...current,
      [role]: current[role].map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification
      ),
    }))
  }

  const markAllAsRead = () => {
    notificationService.markRead({ all: true }).catch(() => {})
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
