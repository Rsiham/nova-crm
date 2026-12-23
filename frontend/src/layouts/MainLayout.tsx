import { useSettings } from '../context/SettingsContext'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import './MainLayout.css'

export default function MainLayout() {
  const { settings } = useSettings()

  return (
    <div className="main-layout">
      <Sidebar />

      <div className="main-content">
        <header className="topbar">
          <span>{settings?.workspaceName || "NovaCRM Workspace"}</span>
          <div className="topbar-avatar">SR</div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
