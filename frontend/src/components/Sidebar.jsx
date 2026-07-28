import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  DashboardIcon,
  DriverIcon,
  TeamIcon,
  PredictIcon,
  ChatIcon,
  CloseIcon,
} from './Icons.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/drivers', label: 'Driver Comparison', icon: DriverIcon },
  { to: '/teams', label: 'Team Comparison', icon: TeamIcon },
  { to: '/predict', label: 'Race Prediction', icon: PredictIcon },
  { to: '/chat', label: 'AI Chat', icon: ChatIcon },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-stripe" />
        <div className="sidebar-brand-text">
          F1 <span>Analyst</span>
        </div>
        <button
          className="icon-btn"
          style={{ marginLeft: 'auto', display: open ? 'flex' : 'none' }}
          onClick={onClose}
          aria-label="Close menu"
        >
          <CloseIcon width={16} height={16} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Icon className="icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        Powered by Claude AI
        <br />
        &copy; {new Date().getFullYear()} F1 Analyst
      </div>
    </aside>
  )
}
