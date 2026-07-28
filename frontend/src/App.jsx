import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DriverComparison from './pages/DriverComparison.jsx'
import TeamComparison from './pages/TeamComparison.jsx'
import RacePrediction from './pages/RacePrediction.jsx'
import AIChat from './pages/AIChat.jsx'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/drivers" element={<DriverComparison />} />
          <Route path="/teams" element={<TeamComparison />} />
          <Route path="/predict" element={<RacePrediction />} />
          <Route path="/chat" element={<AIChat />} />
          <Route
            path="*"
            element={
              <div className="page-container">
                <div className="card text-center">
                  <h2 className="page-title">404</h2>
                  <p className="text-muted">Page not found.</p>
                </div>
              </div>
            }
          />
        </Routes>
      </div>
    </div>
  )
}
