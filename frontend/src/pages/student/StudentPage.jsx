import { Navigate, Route, Routes } from 'react-router-dom'
import StudentNavBar from '../../components/student_nav_bar/StudentNavBar'
import HomePage from './home_page/HomePage'
import StudentConcernsPage from './student_concerns_page/StudentConcernsPage'
import ConcernDetailPage from './concern_detail_page/ConcernDetailPage'
import StudentTeacherEvaluationPage from './student_teacher_evaluation_page/StudentTeacherEvaluationPage'
import NotificationsPage from '../notifications_page/NotificationsPage'

export const StudentPage = () => (
  <>
    <StudentNavBar />
    <Routes>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={<HomePage />} />
      <Route path="concerns" element={<StudentConcernsPage />} />
      <Route path="concerns/:id" element={<ConcernDetailPage />} />
      <Route path="teacher-evaluation" element={<StudentTeacherEvaluationPage />} />
      <Route path="notifications" element={<NotificationsPage role="student" />} />
      <Route path="*" element={<Navigate to="home" replace />} />
    </Routes>
  </>
)

export default StudentPage
