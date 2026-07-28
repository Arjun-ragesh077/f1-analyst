import React from 'react'
import { MenuIcon } from './Icons.jsx'

export default function Topbar({ onMenuClick }) {
  return (
    <div className="topbar">
      <button className="icon-btn" onClick={onMenuClick} aria-label="Open menu">
        <MenuIcon width={18} height={18} />
      </button>
      <div className="sidebar-brand-text" style={{ fontSize: 16 }}>
        F1 <span style={{ color: 'var(--color-accent)' }}>Analyst</span>
      </div>
    </div>
  )
}
