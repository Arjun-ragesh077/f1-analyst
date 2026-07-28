import React from 'react'

export default function StatCard({ label, value, trend, icon: Icon }) {
  return (
    <div className="card stat-card">
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        {Icon && <Icon width={16} height={16} style={{ color: 'var(--color-accent)' }} />}
      </div>
      <span className="stat-value">{value}</span>
      {trend && <span className="stat-trend">{trend}</span>}
    </div>
  )
}
