# F1 Analyst

An AI-powered Formula 1 analytics web application. Browse live-style championship
standings, compare drivers and teams head-to-head, generate statistical race
predictions, and chat with an AI analyst — all powered by Claude.

![Stack](https://img.shields.io/badge/frontend-React%20%2B%20Vite-e10600)
![Stack](https://img.shields.io/badge/backend-FastAPI-009688)
![Stack](https://img.shields.io/badge/AI-Claude-8A2BE2)

## Features

- **Dashboard** — championship standings, points charts, constructor breakdown
- **Driver Comparison** — head-to-head radar chart + AI analysis
- **Team Comparison** — constructor stats + AI analysis
- **Race Prediction** — statistical win-probability model with AI race preview
- **AI Chat** — ask Claude anything about drivers, teams, strategy, and rules
- Responsive, dark, modern F1-inspired UI with a collapsible sidebar

## Tech Stack

| Layer     | Technology                                |
|-----------|--------------------------------------------|
| Frontend  | React 18, Vite, React Router, Axios, Recharts |
| Backend   | FastAPI (Python 3.13), SQLAlchemy, SQLite  |
| AI        | Anthropic Claude API                       |
| Deploy    | Vercel (frontend), Railway (backend)       |

## Project Structure

```
f1-analyst/
├── backend/
│   ├── main.py              # FastAPI app & routes
│   ├── database.py          # SQLAlchemy engine/session
│   ├── models.py            # ORM models
│   ├── seed_data.py         # Sample season data
│   ├── anthropic_client.py  # Claude API wrapper
│   ├── requirements.txt
│   ├── .env.example
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/favicon.svg
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.13+
- Node.js 20+
- An [Anthropic API key](https://console.anthropic.com/)

## Local Development

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # then add your ANTHROPIC_API_KEY
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`. Interactive docs at
`http://localhost:8000/docs`. The SQLite database (`f1_analyst.db`) is created
and seeded automatically on first run.

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env           # defaults already point to localhost:8000
npm run dev
```

The app will be available at `http://localhost:5173`.

### 3. (Optional) Run everything with Docker Compose

```bash
cp backend/.env.example .env   # add your ANTHROPIC_API_KEY, edit as needed
docker compose up --build
```

- Frontend: `http://localhost:4173`
- Backend: `http://localhost:8000`

## Environment Variables

### Backend (`backend/.env`)

| Variable            | Description                                   | Default                        |
|---------------------|------------------------------------------------|---------------------------------|
| `ANTHROPIC_API_KEY` | Your Claude API key (required)                | —                               |
| `CLAUDE_MODEL`      | Claude model to use                           | `claude-sonnet-4-6`             |
| `CLAUDE_MAX_TOKENS` | Max tokens per AI response                    | `1024`                          |
| `ALLOWED_ORIGINS`   | Comma-separated CORS origins                  | `http://localhost:5173`         |
| `DATABASE_URL`      | SQLAlchemy connection string                  | `sqlite:///./f1_analyst.db`     |
| `PORT`              | Server port                                   | `8000`                          |

### Frontend (`frontend/.env`)

| Variable       | Description               | Default                 |
|----------------|----------------------------|--------------------------|
| `VITE_API_URL` | Base URL of backend API    | `http://localhost:8000` |

## API Endpoints

| Method | Endpoint                | Description                          |
|--------|--------------------------|---------------------------------------|
| GET    | `/api/health`            | Health check                          |
| GET    | `/api/drivers`           | List all drivers                      |
| GET    | `/api/drivers/{id}`      | Get a single driver                   |
| POST   | `/api/drivers/compare`   | Compare two drivers (with AI summary) |
| GET    | `/api/teams`             | List all teams                        |
| GET    | `/api/teams/{id}`        | Get a single team                     |
| POST   | `/api/teams/compare`     | Compare two teams (with AI summary)   |
| GET    | `/api/races`             | List all races                        |
| POST   | `/api/predict`           | Generate race prediction + AI preview |
| POST   | `/api/chat`               | Send a message to the AI analyst      |

## Deployment

### Backend → Railway

1. Create a new Railway project and point it at the `backend/` directory
   (Railway will detect the `Dockerfile` automatically).
2. Set environment variables in the Railway dashboard: `ANTHROPIC_API_KEY`,
   `ALLOWED_ORIGINS` (your Vercel frontend URL), etc.
3. Railway injects `PORT` automatically — the Dockerfile already respects it.
4. Deploy. Note the generated public URL (e.g. `https://your-app.up.railway.app`).

### Frontend → Vercel

1. Import the `frontend/` directory as a new Vercel project.
2. Framework preset: **Vite**.
3. Set the environment variable `VITE_API_URL` to your Railway backend URL.
4. Deploy.

## Notes

- The bundled season data in `seed_data.py` is sample/illustrative data,
  seeded automatically into SQLite on first run. Swap in a real data source
  or API for production use.
- SQLite is used for simplicity. For multi-instance production deployments,
  point `DATABASE_URL` at a managed Postgres instance (e.g. Railway Postgres) —
  no application code changes are required since SQLAlchemy abstracts the
  connection.

## License

MIT — use freely for personal or commercial projects.
