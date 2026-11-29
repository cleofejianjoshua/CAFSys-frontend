import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import notificationService from '../services/notificationService'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
    if (!localStorage.getItem('token') || String(storedUser?.role).toLowerCase() !== 'student') { setLoading(false); return }
    notificationService.list()
      .then((response) => setNotifications((response.notifications || []).map((item) => ({
        id: item.id, concern_id: item.concern_id, message: item.message, type: item.type,
        is_read: item.is_read, created_at: item.created_at,
      }))))
      .catch((error) => setErrorMsg(error.message || 'Unable to load notifications.'))
      .finally(() => setLoading(false))
  }, [])

  const markAsRead = async (id) => {
    if (!Number.isInteger(id) || id <= 0) return
    try {
      await notificationService.markRead({ ids: [id] })
      setNotifications((items) => items.map((item) => item.id === id ? { ...item, is_read: true } : item))
    } catch (error) { setErrorMsg(error.message || 'Unable to mark notification as read.') }
  }

  const markAllAsRead = async () => {
    try {
      await notificationService.markRead({ all: true })
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })))
    } catch (error) { setErrorMsg(error.message || 'Unable to mark notifications as read.') }
  }

  const value = useMemo(() => ({ notifications, loading, errorMsg, markAsRead, markAllAsRead }), [notifications, loading, errorMsg])
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = (role) => {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider')
  if (role !== 'student') return { notifications: [], loading: false, errorMsg: 'Admin notifications are not available until a backend contract is documented.', markAsRead: () => {}, markAllAsRead: () => {} }
  return context
}
