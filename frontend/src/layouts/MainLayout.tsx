import { useSettings } from '../context/SettingsContext'
import { useAuth } from '../context/AuthContext'
import { getInitials, getFullName } from '../utils/userUtils'
import { Outlet } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import Sidebar from '../components/Sidebar'
import './MainLayout.css'

export default function MainLayout() {
  const { settings } = useSettings()
  const { user, logout } = useAuth()

  return (
    <div className="main-layout">
      <Sidebar />

      <div className="main-content">
        <header className="topbar">

          <span>
            {settings?.workspaceName || 'NovaCRM Workspace'}
          </span>

          <div className="topbar-user-actions">

            <div
              className="topbar-avatar"
              title={getFullName(user)}
            >
              {getInitials(user)}
            </div>

            <button
              className="topbar-logout"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>

          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
