import { useAuth } from '../context/AuthContext'
import { getInitials, getFullName, getRoleLabel } from '../utils/userUtils'
import {
  LayoutDashboard,
  Users,
  Building2,
  Kanban,
  ListChecks,
  ChartNoAxesCombined,
  Settings,
  Layers,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const menuItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Contacts', path: '/contacts', icon: Users },
  { label: 'Companies', path: '/companies', icon: Building2 },
  { label: 'Pipeline', path: '/pipeline', icon: Kanban },
  { label: 'Tasks', path: '/tasks', icon: ListChecks },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar() {
  const { user } = useAuth()
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Layers size={28} />
        <span>NovaCRM</span>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {menuItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-profile">
        <div className="avatar">{getInitials(user)}</div>
        <div>
          <strong>{getFullName(user)}</strong>
          <small>{getRoleLabel(user)}</small>
        </div>
      </div>
    </aside>
  )
}
