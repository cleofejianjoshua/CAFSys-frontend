import { Navigate, Route, Routes } from 'react-router-dom'
import AdminNavBar from '../components/AdminNavBar/AdminNavBar'
import ConcernsPage from './Admin/ConcernsPage/ConcernsPage'
import DashboardPage from './Admin/DashboardPage/DashboardPage'
import ReportsPage from './Admin/ReportsPage/ReportsPage'
import TeacherEvaluationPage from './Admin/TeacherEvaluationPage/TeacherEvaluationPage'

export const AdminPage = () => (
  <>
    <AdminNavBar />
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="concerns" element={<ConcernsPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="teacher-evaluation" element={<TeacherEvaluationPage />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  </>
)

export default AdminPage
