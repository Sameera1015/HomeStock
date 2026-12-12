import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearCurrentUserProfile } from '../utils/userProfile.js'

const workspaceLinks = [
  { label: 'Dashboard', path: '/dashboard', icon: '⌂', end: true },
  { label: 'Stock', path: '/inventory', icon: '▦' },
  { label: 'Add Item', path: '/add-item', icon: '+' },
  { label: 'Household', path: '/household', icon: '♧' },
  { label: 'History', path: '/history', icon: '◷' },
]

function WorkspaceLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  function handleLogout() {
    clearCurrentUserProfile()
    setSidebarOpen(false)
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <button
        className="mobile-sidebar-toggle"
        type="button"
        aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={sidebarOpen}
        aria-controls="app-sidebar"
        onClick={() => setSidebarOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`app-sidebar${sidebarOpen ? ' app-sidebar-open' : ''}`}
        id="app-sidebar"
      >
        <Link className="sidebar-brand" to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <span className="sidebar-brand-mark" aria-hidden="true">H</span>
          <span>HomeStock</span>
        </Link>

        <p className="sidebar-section-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {workspaceLinks.map((item) => (
            <NavLink
              end={item.end}
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => isActive ? 'sidebar-nav-active' : undefined}
            >
              <span className="sidebar-nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-account">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => isActive ? 'sidebar-profile-link sidebar-profile-link-active' : 'sidebar-profile-link'}
          >
            <span className="sidebar-nav-icon" aria-hidden="true">⚙</span>
            <span>Profile &amp; Settings</span>
          </NavLink>
          <button className="sidebar-logout" type="button" onClick={handleLogout}>
            <span className="sidebar-nav-icon" aria-hidden="true">↪</span>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default WorkspaceLayout
