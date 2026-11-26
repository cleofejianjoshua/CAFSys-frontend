import { CircleUserRound } from 'lucide-react'
import './NavbarAccount.css'

export const NavbarAccount = ({ user, role }) => {
  const avatarUrl = user?.profilePicture || user?.avatarUrl
  const email = user?.email || 'Email unavailable'

  return (
    <div className="portal-navbar-account">
      <span className="portal-navbar-avatar" aria-hidden="true">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" />
        ) : (
          <CircleUserRound size={23} strokeWidth={1.7} />
        )}
      </span>
      <span className="portal-navbar-account-details">
        <span className="portal-navbar-account-role">{role}</span>
        <span className="portal-navbar-account-email" title={email}>
          {email}
        </span>
      </span>
    </div>
  )
}

export default NavbarAccount
