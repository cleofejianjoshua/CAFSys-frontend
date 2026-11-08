import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import cafsysLogoImg from '../assets/cafsys-logo.png'

export const Navbar = () => {
  const { isAuthenticated, logout } = useAuth()

  return (
    <header
      style={{
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-card)',
        padding: '0.85rem 0',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            textDecoration: 'none',
            color: 'var(--primary-color)',
          }}
        >
          <img
            src={cafsysLogoImg}
            alt="CAFSys Logo"
            style={{
              width: '38px',
              height: '38px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', lineHeight: 1 }}>CAFSys</div>
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              CCS Anonymous Feedback
            </div>
          </div>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Link to="/" style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
            Home
          </Link>
          {isAuthenticated ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={logout}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.875rem' }}
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="btn btn-primary"
              style={{ padding: '0.45rem 1rem', fontSize: '0.875rem' }}
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar

