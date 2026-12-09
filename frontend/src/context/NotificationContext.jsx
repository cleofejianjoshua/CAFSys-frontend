import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import notificationService from '../services/notificationService'
import { useAuth } from '../hooks/useAuth'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const { user, token } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const role = String(user?.role).toLowerCase()
    if (!token || !['student', 'admin'].includes(role)) {
      setNotifications([])
      setUnreadCount(0)
      setErrorMsg(null)
      setLoading(false)
      return undefined
    }

    setNotifications([])
    setUnreadCount(0)
    setErrorMsg(null)
    let active = true
    const loadNotifications = async (showLoading = false) => {
      if (showLoading) setLoading(true)
      try {
        const response = await notificationService.list()
        if (!active) return
        setNotifications((response.notifications || []).map((item) => ({
          id: item.id, concern_id: item.concern_id, message: item.message, type: item.type,
          is_read: item.is_read, created_at: item.created_at,
        })))
        setUnreadCount(response.unreadCount || 0)
        setErrorMsg(null)
      } catch (error) {
        if (active) setErrorMsg(error.message || 'Unable to load notifications.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadNotifications(true)
    const refreshInterval = window.setInterval(() => loadNotifications(), 30000)
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') loadNotifications()
    }
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      active = false
      window.clearInterval(refreshInterval)
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [token, user?.id, user?.role])

  const markAsRead = async (id) => {
    const notificationId = String(id)
    if (!/^\d+$/.test(notificationId) || Number(notificationId) <= 0) return
    try {
      const response = await notificationService.markRead({ ids: [notificationId] })
      setNotifications((items) => items.map((item) => String(item.id) === notificationId ? { ...item, is_read: true } : item))
      setUnreadCount(response.unreadCount || 0)
    } catch (error) { setErrorMsg(error.message || 'Unable to mark notification as read.') }
  }

  const markAllAsRead = async () => {
    try {
      const response = await notificationService.markRead({ all: true })
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })))
      setUnreadCount(response.unreadCount || 0)
    } catch (error) { setErrorMsg(error.message || 'Unable to mark notifications as read.') }
  }

  const value = useMemo(() => ({ notifications, unreadCount, loading, errorMsg, markAsRead, markAllAsRead }), [notifications, unreadCount, loading, errorMsg])
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = (role) => {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider')
  if (!['student', 'admin'].includes(String(role).toLowerCase())) return { notifications: [], unreadCount: 0, loading: false, errorMsg: null, markAsRead: () => {}, markAllAsRead: () => {} }
  return context
}
