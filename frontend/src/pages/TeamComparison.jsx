import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { getTeams, compareTeams } from '../api/client.js'
import { Loader, ErrorBanner, Skeleton } from '../components/Loader.jsx'

export default function TeamComparison() {
  const [teams, setTeams] = useState([])
  const [loadingTeams, setLoadingTeams] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [teamAName, setTeamAName] = useState('')
  const [teamBName, setTeamBName] = useState('')

  const [result, setResult] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [compareError, setCompareError] = useState(null)

  useEffect(() => {
    setLoadingTeams(true)
    getTeams()
      .then((data) => {
        setTeams(data)
        if (data.length >= 2) {
          setTeamAName(data[0].name)
          setTeamBName(data[1].name)
        }
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoadingTeams(false))
  }, [])

  const handleCompare = () => {
    if (!teamAName || !teamBName) return
    if (teamAName === teamBName) {
      setCompareError('Please select two different teams.')
      return
    }
    setComparing(true)
    setCompareError(null)
    setResult(null)
    compareTeams(teamAName, teamBName)
      .then((data) => setResult(data))
      .catch((err) => setCompareError(err.message))
      .finally(() => setComparing(false))
  }

  const barData = result
    ? [
        { metric: 'Points', [result.team_a.name]: result.team_a.points, [result.team_b.name]: result.team_b.points },
        { metric: 'Wins', [result.team_a.name]: result.team_a.wins, [result.team_b.name]: result.team_b.wins },
        { metric: 'Podiums', [result.team_a.name]: result.team_a.podiums, [result.team_b.name]: result.team_b.podiums },
        {
          metric: 'Reliability',
          [result.team_a.name]: result.team_a.reliability_score,
          [result.team_b.name]: result.team_b.reliability_score,
        },
      ]
    : []

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Comparison</h1>
          <p className="page-subtitle">Compare constructor performance with AI-generated insight</p>
        </div>
      </div>

      {loadingTeams ? (
        <Loader label="Loading teams..." />
      ) : loadError ? (
        <ErrorBanner message={loadError} />
      ) : (
        <>
          <div className="card mb-16">
            <div className="grid grid-cols-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Team A</label>
                <select className="form-select" value={teamAName} onChange={(e) => setTeamAName(e.target.value)}>
                  {teams.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Team B</label>
                <select className="form-select" value={teamBName} onChange={(e) => setTeamBName(e.target.value)}>
                  {teams.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button className="btn btn-primary w-full" onClick={handleCompare} disabled={comparing}>
                  {comparing ? 'Analyzing...' : 'Compare Teams'}
                </button>
              </div>
            </div>
          </div>

          {compareError && <ErrorBanner message={compareError} />}

          {comparing && (
            <div className="card mb-16">
              <Skeleton height={20} width="40%" />
              <div className="mt-16" />
              <Skeleton height={200} />
            </div>
          )}

          {result && !comparing && (
            <>
              <div className="grid grid-cols-2 mb-16">
                <div className="card">
                  <h3 className="card-title">Performance Comparison</h3>
                  <p className="card-subtitle">Season totals side by side</p>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#26262f" />
                      <XAxis dataKey="metric" stroke="#9a9aa5" fontSize={12} />
                      <YAxis stroke="#9a9aa5" fontSize={12} />
                      <Tooltip
                        contentStyle={{ background: '#17171f', border: '1px solid #26262f', borderRadius: 8 }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey={result.team_a.name} fill={result.team_a.color} radius={[4, 4, 0, 0]} />
                      <Bar dataKey={result.team_b.name} fill={result.team_b.color} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3 className="card-title">Raw Stats</h3>
                  <p className="card-subtitle">2025 season totals</p>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Metric</th>
                          <th>{result.team_a.name}</th>
                          <th>{result.team_b.name}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>Full Name</td><td>{result.team_a.full_name}</td><td>{result.team_b.full_name}</td></tr>
                        <tr><td>Points</td><td>{result.team_a.points}</td><td>{result.team_b.points}</td></tr>
                        <tr><td>Wins</td><td>{result.team_a.wins}</td><td>{result.team_b.wins}</td></tr>
                        <tr><td>Podiums</td><td>{result.team_a.podiums}</td><td>{result.team_b.podiums}</td></tr>
                        <tr><td>Reliability</td><td>{result.team_a.reliability_score}</td><td>{result.team_b.reliability_score}</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center gap-8 mb-16">
                  <span className="badge">AI Analysis</span>
                  <h3 className="card-title" style={{ margin: 0 }}>
                    Claude's Take
                  </h3>
                </div>
                <p style={{ lineHeight: 1.7, whiteSpace: 'pre-wrap', color: 'var(--color-text)' }}>
                  {result.ai_summary}
                </p>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
