import React, { useEffect, useState } from 'react'
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'
import { getDrivers, compareDrivers } from '../api/client.js'
import { Loader, ErrorBanner, Skeleton } from '../components/Loader.jsx'

function normalize(value, max) {
  if (!max) return 0
  return Math.round((value / max) * 100)
}

export default function DriverComparison() {
  const [drivers, setDrivers] = useState([])
  const [loadingDrivers, setLoadingDrivers] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [driverAName, setDriverAName] = useState('')
  const [driverBName, setDriverBName] = useState('')

  const [result, setResult] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [compareError, setCompareError] = useState(null)

  useEffect(() => {
    setLoadingDrivers(true)
    getDrivers()
      .then((data) => {
        setDrivers(data)
        if (data.length >= 2) {
          setDriverAName(data[0].name)
          setDriverBName(data[1].name)
        }
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoadingDrivers(false))
  }, [])

  const handleCompare = () => {
    if (!driverAName || !driverBName) return
    if (driverAName === driverBName) {
      setCompareError('Please select two different drivers.')
      return
    }
    setComparing(true)
    setCompareError(null)
    setResult(null)
    compareDrivers(driverAName, driverBName)
      .then((data) => setResult(data))
      .catch((err) => setCompareError(err.message))
      .finally(() => setComparing(false))
  }

  const maxPoints = Math.max(...drivers.map((d) => d.points), 1)
  const maxWins = Math.max(...drivers.map((d) => d.wins), 1)
  const maxPodiums = Math.max(...drivers.map((d) => d.podiums), 1)
  const maxPoles = Math.max(...drivers.map((d) => d.poles), 1)

  const radarData =
    result &&
    [
      {
        metric: 'Points',
        [result.driver_a.name]: normalize(result.driver_a.points, maxPoints),
        [result.driver_b.name]: normalize(result.driver_b.points, maxPoints),
      },
      {
        metric: 'Wins',
        [result.driver_a.name]: normalize(result.driver_a.wins, maxWins),
        [result.driver_b.name]: normalize(result.driver_b.wins, maxWins),
      },
      {
        metric: 'Podiums',
        [result.driver_a.name]: normalize(result.driver_a.podiums, maxPodiums),
        [result.driver_b.name]: normalize(result.driver_b.podiums, maxPodiums),
      },
      {
        metric: 'Poles',
        [result.driver_a.name]: normalize(result.driver_a.poles, maxPoles),
        [result.driver_b.name]: normalize(result.driver_b.poles, maxPoles),
      },
      {
        metric: 'Reliability',
        [result.driver_a.name]: Math.max(0, 100 - result.driver_a.dnfs * 15),
        [result.driver_b.name]: Math.max(0, 100 - result.driver_b.dnfs * 15),
      },
    ]

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Driver Comparison</h1>
          <p className="page-subtitle">Compare head-to-head stats with AI-generated insight</p>
        </div>
      </div>

      {loadingDrivers ? (
        <Loader label="Loading drivers..." />
      ) : loadError ? (
        <ErrorBanner message={loadError} />
      ) : (
        <>
          <div className="card mb-16">
            <div className="grid grid-cols-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Driver A</label>
                <select
                  className="form-select"
                  value={driverAName}
                  onChange={(e) => setDriverAName(e.target.value)}
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.team})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Driver B</label>
                <select
                  className="form-select"
                  value={driverBName}
                  onChange={(e) => setDriverBName(e.target.value)}
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.team})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button className="btn btn-primary w-full" onClick={handleCompare} disabled={comparing}>
                  {comparing ? 'Analyzing...' : 'Compare Drivers'}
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
                  <h3 className="card-title">Head-to-Head Radar</h3>
                  <p className="card-subtitle">Normalized performance across key metrics</p>
                  <ResponsiveContainer width="100%" height={320}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#26262f" />
                      <PolarAngleAxis dataKey="metric" stroke="#9a9aa5" fontSize={12} />
                      <PolarRadiusAxis stroke="#26262f" tick={false} />
                      <Radar
                        name={result.driver_a.name}
                        dataKey={result.driver_a.name}
                        stroke="#e10600"
                        fill="#e10600"
                        fillOpacity={0.35}
                      />
                      <Radar
                        name={result.driver_b.name}
                        dataKey={result.driver_b.name}
                        stroke="#27f4d2"
                        fill="#27f4d2"
                        fillOpacity={0.25}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ background: '#17171f', border: '1px solid #26262f', borderRadius: 8 }}
                      />
                    </RadarChart>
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
                          <th>{result.driver_a.name}</th>
                          <th>{result.driver_b.name}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>Team</td><td>{result.driver_a.team}</td><td>{result.driver_b.team}</td></tr>
                        <tr><td>Points</td><td>{result.driver_a.points}</td><td>{result.driver_b.points}</td></tr>
                        <tr><td>Wins</td><td>{result.driver_a.wins}</td><td>{result.driver_b.wins}</td></tr>
                        <tr><td>Podiums</td><td>{result.driver_a.podiums}</td><td>{result.driver_b.podiums}</td></tr>
                        <tr><td>Poles</td><td>{result.driver_a.poles}</td><td>{result.driver_b.poles}</td></tr>
                        <tr><td>DNFs</td><td>{result.driver_a.dnfs}</td><td>{result.driver_b.dnfs}</td></tr>
                        <tr><td>Avg Finish</td><td>{result.driver_a.avg_finish}</td><td>{result.driver_b.avg_finish}</td></tr>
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
