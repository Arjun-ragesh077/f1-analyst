import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { getDrivers, getTeams, getRaces } from '../api/client.js'
import { Loader, ErrorBanner } from '../components/Loader.jsx'
import StatCard from '../components/StatCard.jsx'
import { TrophyIcon, DriverIcon, TeamIcon, FlagIcon } from '../components/Icons.jsx'

export default function Dashboard() {
  const [drivers, setDrivers] = useState([])
  const [teams, setTeams] = useState([])
  const [races, setRaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = () => {
    setLoading(true)
    setError(null)
    Promise.all([getDrivers(), getTeams(), getRaces()])
      .then(([driversData, teamsData, racesData]) => {
        setDrivers(driversData)
        setTeams(teamsData)
        setRaces(racesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="page-container">
        <Loader label="Loading championship data..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-container">
        <ErrorBanner message={error} onRetry={loadData} />
      </div>
    )
  }

  const leader = drivers[0]
  const topTeam = teams[0]
  const totalWins = drivers.reduce((sum, d) => sum + d.wins, 0)

  const driverChartData = drivers.slice(0, 8).map((d) => ({
    name: d.name.split(' ').slice(-1)[0],
    points: d.points,
  }))

  const teamPieData = teams.slice(0, 6).map((t) => ({
    name: t.name,
    value: t.points,
    color: t.color,
  }))

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Championship Dashboard</h1>
          <p className="page-subtitle">Live overview of the 2025 Formula 1 season</p>
        </div>
      </div>

      <div className="grid grid-cols-4 mb-16">
        <StatCard
          label="Championship Leader"
          value={leader ? leader.name : '—'}
          trend={leader ? `${leader.points} pts` : ''}
          icon={TrophyIcon}
        />
        <StatCard
          label="Leading Constructor"
          value={topTeam ? topTeam.name : '—'}
          trend={topTeam ? `${topTeam.points} pts` : ''}
          icon={TeamIcon}
        />
        <StatCard label="Total Drivers" value={drivers.length} icon={DriverIcon} />
        <StatCard label="Races Tracked" value={races.length} trend={`${totalWins} wins so far`} icon={FlagIcon} />
      </div>

      <div className="grid grid-cols-2 mb-16">
        <div className="card">
          <h3 className="card-title">Driver Points (Top 8)</h3>
          <p className="card-subtitle">Current championship standings</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={driverChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26262f" />
              <XAxis dataKey="name" stroke="#9a9aa5" fontSize={12} />
              <YAxis stroke="#9a9aa5" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#17171f', border: '1px solid #26262f', borderRadius: 8 }}
                labelStyle={{ color: '#f4f4f6' }}
              />
              <Bar dataKey="points" fill="#e10600" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-title">Constructor Points Share</h3>
          <p className="card-subtitle">Top 6 teams by points</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={teamPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label={(entry) => entry.name}
                labelLine={false}
              >
                {teamPieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#17171f', border: '1px solid #26262f', borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Driver Standings</h3>
        <p className="card-subtitle">Full current season standings</p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Driver</th>
                <th>Team</th>
                <th>Points</th>
                <th>Wins</th>
                <th>Podiums</th>
                <th>Poles</th>
                <th>DNFs</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d, idx) => (
                <tr key={d.id}>
                  <td>{idx + 1}</td>
                  <td>{d.name}</td>
                  <td>{d.team}</td>
                  <td>{d.points}</td>
                  <td>{d.wins}</td>
                  <td>{d.podiums}</td>
                  <td>{d.poles}</td>
                  <td>{d.dnfs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
