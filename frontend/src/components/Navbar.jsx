import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Avatar } from './ui.jsx'

const navLinkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium ${
    isActive
      ? 'bg-primary text-white'
      : 'text-app-text hover:bg-gray-100'
  }`

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-app-text">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white">H</span>
          Handshakes
        </Link>

        <nav className="flex items-center gap-1">
          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/search" className={navLinkClass}>
                Search
              </NavLink>
              <NavLink to="/requests" className={navLinkClass}>
                Requests
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
              <NavLink to="/profile" className="ml-2 flex items-center gap-2">
                <Avatar name={user?.name} size="h-8 w-8" />
                <span className="hidden text-sm font-medium sm:inline">
                  {user?.name?.split(' ')[0]}
                </span>
              </NavLink>
              <button onClick={handleLogout} className="btn-ghost ml-2">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Log in
              </NavLink>
              <Link to="/signup" className="btn-primary ml-2">
                Join Beta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
