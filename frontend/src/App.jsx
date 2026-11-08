import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import AdminPage from './pages/AdminPage'
import Login from './pages/Login'

export function App() {
  const { pathname } = useLocation()
  const isAdminPage = pathname.startsWith('/admin')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!isAdminPage && <Navbar />}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </main>
      <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.25rem 0',
          textAlign: 'center',
          fontSize: '0.875rem',
          color: 'var(--text-muted)',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <div className="container">
          &copy; {new Date().getFullYear()} CAFSys &bull; CCS Anonymous Feedback System
        </div>
      </footer>
    </div>
  )
}

export default App
