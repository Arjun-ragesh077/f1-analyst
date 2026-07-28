import axios from 'axios'

// Base URL of the FastAPI backend.
// Set VITE_API_URL in a .env file for local/prod overrides.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://f1-analyst.onrender.com'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'An unexpected network error occurred.'
    return Promise.reject(new Error(message))
  }
)

// ---------------------------------------------------------------------------
// Drivers
// ---------------------------------------------------------------------------

export const getDrivers = () => apiClient.get('/api/drivers').then((res) => res.data)

export const getDriver = (id) =>
  apiClient.get(`/api/drivers/${id}`).then((res) => res.data)

export const compareDrivers = (driverA, driverB) =>
  apiClient
    .post('/api/drivers/compare', { driver_a: driverA, driver_b: driverB })
    .then((res) => res.data)

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

export const getTeams = () => apiClient.get('/api/teams').then((res) => res.data)

export const getTeam = (id) => apiClient.get(`/api/teams/${id}`).then((res) => res.data)

export const compareTeams = (teamA, teamB) =>
  apiClient
    .post('/api/teams/compare', { team_a: teamA, team_b: teamB })
    .then((res) => res.data)

// ---------------------------------------------------------------------------
// Races
// ---------------------------------------------------------------------------

export const getRaces = () => apiClient.get('/api/races').then((res) => res.data)

// ---------------------------------------------------------------------------
// Prediction
// ---------------------------------------------------------------------------

export const predictRace = (payload) =>
  apiClient.post('/api/predict', payload).then((res) => res.data)

// ---------------------------------------------------------------------------
// AI Chat
// ---------------------------------------------------------------------------

export const sendChatMessage = (message, history) =>
  apiClient.post('/api/chat', { message, history }).then((res) => res.data)

export default apiClient
