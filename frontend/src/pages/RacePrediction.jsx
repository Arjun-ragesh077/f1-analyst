import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { getRaces, predictRace } from '../api/client.js'
import { Loader, ErrorBanner, Skeleton } from '../components/Loader.jsx'

const WEATHER_OPTIONS = ['dry', 'wet', 'mixed', 'intermittent rain']

export default function RacePrediction() {
  const [races, setRaces] = useState([])
  const [loadingRaces, setLoadingRaces] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [raceId, setRaceId] = useState('')
  const [weather, setWeather] = useState('dry')
  const [notes, setNotes] = useState('')

  const [result, setResult] = useState(null)
  const [predicting, setPredicting] = useState(false)
  const [predictError, setPredictError] = useState(null)

  useEffect(() => {
    setLoadingRaces(true)
    getRaces()
      .then((data) => {
        setRaces(data)
        if (data.length > 0) setRaceId(String(data[0].id))
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoadingRaces(false))
  }, [])

  const handlePredict = () => {
    setPredicting(true)
    setPredictError(null)
    setResult(null)

    const selectedRace = races.find((r) => String(r.id) === String(raceId))

    predictRace({
      race_id: raceId ? Number(raceId) : null,
      circuit: selectedRace ? selectedRace.circuit : undefined,
      weather,
      notes: notes || null,
    })
      .then((data) => setResult(data))
      .catch((err) => setPredictError(err.message))
      .finally(() => setPredicting(false))
  }

  const chartData = result
    ? result.predictions.slice(0, 10).map((p) => ({
        name: p.driver.split(' ').slice(-1)[0],
        probability: p.win_probability,
      }))
    : []

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Race Prediction</h1>
          <p className="page-subtitle">
            Statistical modeling combined with AI-generated race preview
          </p>
        </div>
      </div>

      {loadingRaces ? (
        <Loader label="Loading race calendar..." />
      ) : loadError ? (
        <ErrorBanner message={loadError} />
      ) : (
        <>
          <div className="card mb-16">
            <div className="grid grid-cols-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Race / Circuit</label>
                <select className="form-select" value={raceId} onChange={(e) => setRaceId(e.target.value)}>
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      Round {r.round} — {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Weather Conditions</label>
                <select className="form-select" value={weather} onChange={(e) => setWeather(e.target.value)}>
                  {WEATHER_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w.charAt(0).toUpperCase() + w.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button className="btn btn-primary w-full" onClick={handlePredict} disabled={predicting}>
                  {predicting ? 'Predicting...' : 'Generate Prediction'}
                </button>
              </div>
            </div>

            <div className="form-group mt-16" style={{ marginBottom: 0 }}>
              <label className="form-label">Additional Notes (optional)</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="e.g. recent upgrades, driver form, track-specific history..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {predictError && <ErrorBanner message={predictError} />}

          {predicting && (
            <div className="card">
              <Skeleton height={20} width="40%" />
              <div className="mt-16" />
              <Skeleton height={220} />
            </div>
          )}

          {result && !predicting && (
            <>
              <div className="grid grid-cols-2 mb-16">
                <div className="card">
                  <h3 className="card-title">Predicted Win Probability</h3>
                  <p className="card-subtitle">
                    {result.circuit} &middot; {result.weather} conditions
                  </p>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#26262f" />
                      <XAxis type="number" stroke="#9a9aa5" fontSize={12} unit="%" />
                      <YAxis type="category" dataKey="name" stroke="#9a9aa5" fontSize={12} width={80} />
                      <Tooltip
                        contentStyle={{ background: '#17171f', border: '1px solid #26262f', borderRadius: 8 }}
                        formatter={(value) => [`${value}%`, 'Win Probability']}
                      />
                      <Bar dataKey="probability" fill="#e10600" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3 className="card-title">Predicted Grid</h3>
                  <p className="card-subtitle">Based on season form and reliability</p>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Pos</th>
                          <th>Driver</th>
                          <th>Team</th>
                          <th>Win %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.predictions.map((p) => (
                          <tr key={p.position}>
                            <td>{p.position}</td>
                            <td>{p.driver}</td>
                            <td>{p.team}</td>
                            <td>{p.win_probability}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center gap-8 mb-16">
                  <span className="badge">AI Race Preview</span>
                  <h3 className="card-title" style={{ margin: 0 }}>
                    Claude's Analysis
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
