import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import AdminPage from './pages/admin/AdminPage'
import StudentPage from './pages/student/StudentPage'
import LoginPage from './pages/login_page/LoginPage'
import RegisterPage from './pages/register_page/RegisterPage'

// Vite sets PROD to false for `npm run dev` and true for production builds.
// This keeps local development freely accessible while enforcing auth in production.
export const ENABLE_AUTH_GUARD = import.meta.env.PROD

export function App() {
  const { user, loading } = useAuth()
  const isAdmin = String(user?.role).toLowerCase() === 'admin'
  const isStudent = String(user?.role).toLowerCase() === 'student'

  if (loading) {
    return null
  }

  // Development Mode: All pages accessible directly without login
  if (!ENABLE_AUTH_GUARD) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="/student/*" element={<StudentPage />} />
          {/* Keep the old/direct reports URL working. */}
          <Route path="/reports" element={<Navigate to="/admin/reports" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    )
  }

  // Protected Mode: Auth guard strictly enforced
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Routes>
        <Route
          path="/admin/*"
          element={isAdmin ? <AdminPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/student/*"
          element={isStudent ? <StudentPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/reports"
          element={isAdmin ? <Navigate to="/admin/reports" replace /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/"
          element={
            isAdmin
              ? <Navigate to="/admin/dashboard" replace />
              : isStudent
                ? <Navigate to="/student/home" replace />
                : <LoginPage />
          }
        />
        <Route
          path="/login"
          element={
            isAdmin
              ? <Navigate to="/admin/dashboard" replace />
              : isStudent
                ? <Navigate to="/student/home" replace />
                : <LoginPage />
          }
        />
        <Route
          path="/register"
          element={
            isAdmin || isStudent
              ? <Navigate to="/" replace />
              : <RegisterPage />
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={isAdmin ? '/admin/dashboard' : isStudent ? '/student/home' : '/'}
              replace
            />
          }
        />
      </Routes>
    </main>
  )
}

export default App
