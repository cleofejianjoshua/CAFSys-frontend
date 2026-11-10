import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import AdminPage from './pages/Admin/AdminPage'
import LoginPage from './pages/LoginPage/LoginPage'
import RegisterPage from './pages/RegisterPage/RegisterPage'

export function App() {
  const { user, loading } = useAuth()
  const isAdmin = String(user?.role).toLowerCase() === 'admin'

  if (loading) {
    return null
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Routes>
        <Route
          path="/admin/*"
          element={isAdmin ? <AdminPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/"
          element={isAdmin ? <Navigate to="/admin/dashboard" replace /> : <LoginPage />}
        />
        <Route
          path="/login"
          element={isAdmin ? <Navigate to="/admin/dashboard" replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={isAdmin ? <Navigate to="/admin/dashboard" replace /> : <RegisterPage />}
        />
        <Route
          path="*"
          element={<Navigate to={isAdmin ? '/admin/dashboard' : '/'} replace />}
        />
      </Routes>
    </main>
  )
}

export default App
