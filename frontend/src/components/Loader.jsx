import React from 'react'

export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-12" style={{ padding: '24px 0', color: 'var(--color-text-muted)' }}>
      <span className="loading-spinner" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="error-banner flex items-center justify-between gap-12">
      <span>{message}</span>
      {onRetry && (
        <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: 12 }} onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export function Skeleton({ height = 16, width = '100%' }) {
  return <div className="skeleton" style={{ height, width }} />
}
