import { Navigate, Route, Routes } from 'react-router-dom'
import AdminNavBar from '../../components/admin_nav_bar/AdminNavBar'
import ConcernsPage from './concerns_page/ConcernsPage'
import DashboardPage from './dashboard_page/DashboardPage'
import ReportsPage from './reports_page/ReportsPage'
import TeacherEvaluationPage from './teacher_evaluation_page/TeacherEvaluationPage'
import NotificationsPage from '../notifications_page/NotificationsPage'

export const AdminPage = () => (
  <>
    <AdminNavBar />
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="concerns" element={<ConcernsPage />} />
      <Route path="concerns/:concernId" element={<ConcernsPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="teacher-evaluation" element={<TeacherEvaluationPage />} />
      <Route path="notifications" element={<NotificationsPage role="admin" />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  </>
)

export default AdminPage
