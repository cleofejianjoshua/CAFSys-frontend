import { Navigate, Route, Routes } from 'react-router-dom'
import StudentNavBar from '../../components/student_nav_bar/StudentNavBar'
import HomePage from './home_page/HomePage'
import StudentConcernsPage from './student_concerns_page/StudentConcernsPage'
import SubmitFeedbackPage from './submit_feedback_page/SubmitFeedbackPage'
import StudentTeacherEvaluationPage from './student_teacher_evaluation_page/StudentTeacherEvaluationPage'

export const StudentPage = () => (
  <>
    <StudentNavBar />
    <Routes>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={<HomePage />} />
      <Route path="concerns" element={<StudentConcernsPage />} />
      <Route path="submit-feedback" element={<SubmitFeedbackPage />} />
      <Route path="teacher-evaluation" element={<StudentTeacherEvaluationPage />} />
      <Route path="*" element={<Navigate to="home" replace />} />
    </Routes>
  </>
)

export default StudentPage
