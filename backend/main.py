"""
F1 Analyst - FastAPI Backend
Main application entrypoint.

Provides:
- REST endpoints for drivers, teams, races
- Race prediction endpoint (heuristic + AI-assisted)
- AI chat endpoint powered by Anthropic Claude
- SQLite persistence via SQLAlchemy
"""

from gemini_client import get_claude_response, GeminiAPIError
import seed_data
from models import Driver, Team, Race
from database import init_db, get_db, SessionLocal
import os
import logging
from contextlib import asynccontextmanager
from typing import List, Optional
from openf1 import race_summary

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()


# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("f1-analyst")

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", FRONTEND_ORIGIN).split(",")
    if origin.strip()
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting F1 Analyst backend...")
    init_db()
    db = SessionLocal()
    try:
        seed_data.seed_if_empty(db)
    finally:
        db.close()
    logger.info("Startup complete.")
    yield
    logger.info("Shutting down F1 Analyst backend...")


app = FastAPI(
    title="F1 Analyst API",
    description="AI-powered Formula 1 analytics backend.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------


class DriverSchema(BaseModel):
    id: int
    name: str
    team: str
    number: int
    nationality: str
    points: int
    wins: int
    podiums: int
    poles: int
    dnfs: int
    avg_finish: float

    class Config:
        from_attributes = True


class TeamSchema(BaseModel):
    id: int
    name: str
    full_name: str
    points: int
    wins: int
    podiums: int
    color: str
    reliability_score: float

    class Config:
        from_attributes = True


class RaceSchema(BaseModel):
    id: int
    name: str
    circuit: str
    country: str
    round: int
    date: str
    laps: int

    class Config:
        from_attributes = True


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    history: Optional[List[ChatMessage]] = Field(default_factory=list)


class ChatResponse(BaseModel):
    reply: str


class PredictionRequest(BaseModel):
    race_id: Optional[int] = None
    circuit: Optional[str] = None
    weather: Optional[str] = "dry"
    notes: Optional[str] = None


class PredictionDriverResult(BaseModel):
    position: int
    driver: str
    team: str
    win_probability: float


class PredictionResponse(BaseModel):
    circuit: str
    weather: str
    predictions: List[PredictionDriverResult]
    ai_summary: str


class CompareDriversRequest(BaseModel):
    driver_a: str
    driver_b: str


class CompareTeamsRequest(BaseModel):
    team_a: str
    team_b: str


# ---------------------------------------------------------------------------
# Health & root
# ---------------------------------------------------------------------------


@app.get("/api/latest-race")
async def latest_race():
    return await race_summary()


@app.get("/api/analyze-latest-race")
async def analyze_latest_race():
    data = await race_summary()
    session = data["session"][0] if data["session"] else {}
    names = {
        d.get("driver_number"): f'{d.get("full_name")} ({d.get("team_name")})'
        for d in data["drivers"]
    }

    results = [
        f'P{r.get("position")}: {names.get(r.get("driver_number"), r.get("driver_number"))}'
        for r in data["results"]
    ]
    pits = [
        f'{names.get(p.get("driver_number"), p.get("driver_number"))}: lap {p.get("lap_number")}, {p.get("pit_duration")}s'
        for p in data["pit_stops"]
    ]

    summary = (
        f'Race: {session.get("country_name")} ({session.get("location")}), '
        f'{session.get("date_start")}\n\n'
        f'Results:\n' + "\n".join(results[:22]) + "\n\n"
        f'Pit stops:\n' + "\n".join(pits[:40])
    )

    try:
        analysis = get_claude_response(
            system_prompt=(
                "You are an expert Formula 1 analyst. Using only the data "
                "provided, summarise the race in 3-5 short paragraphs."
            ),
            user_message=summary,
        )
    except GeminiAPIError as e:
        raise HTTPException(status_code=502, detail=str(e))

    return {"race": session.get("location"), "analysis": analysis}


@app.get("/")
def root():
    return {"status": "ok", "service": "f1-analyst-backend", "version": "1.0.0"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


# ---------------------------------------------------------------------------
# Drivers
# ---------------------------------------------------------------------------


@app.get("/api/drivers", response_model=List[DriverSchema])
def get_drivers(db=Depends(get_db)):
    return db.query(Driver).order_by(Driver.points.desc()).all()


@app.get("/api/drivers/{driver_id}", response_model=DriverSchema)
def get_driver(driver_id: int, db=Depends(get_db)):
    driver = db.query(Driver).filter(Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver


@app.post("/api/drivers/compare")
def compare_drivers(payload: CompareDriversRequest, db=Depends(get_db)):
    driver_a = db.query(Driver).filter(
        Driver.name.ilike(f"%{payload.driver_a}%")).first()
    driver_b = db.query(Driver).filter(
        Driver.name.ilike(f"%{payload.driver_b}%")).first()

    if not driver_a or not driver_b:
        raise HTTPException(
            status_code=404, detail="One or both drivers not found")

    try:
        ai_summary = get_claude_response(
            system_prompt=(
                "You are an expert Formula 1 analyst. Compare the two drivers using "
                "the stats provided. Be concise, insightful, and objective. "
                "Respond in 3-5 short paragraphs."
            ),
            user_message=(
                f"Driver A: {driver_a.name} ({driver_a.team}) - "
                f"Points: {driver_a.points}, Wins: {driver_a.wins}, "
                f"Podiums: {driver_a.podiums}, Poles: {driver_a.poles}, "
                f"DNFs: {driver_a.dnfs}, Avg Finish: {driver_a.avg_finish}\n\n"
                f"Driver B: {driver_b.name} ({driver_b.team}) - "
                f"Points: {driver_b.points}, Wins: {driver_b.wins}, "
                f"Podiums: {driver_b.podiums}, Poles: {driver_b.poles}, "
                f"DNFs: {driver_b.dnfs}, Avg Finish: {driver_b.avg_finish}\n\n"
                "Compare their 2025 season performance."
            ),
        )
    except GeminiAPIError as exc:
        logger.error("Claude API error during driver comparison: %s", exc)
        ai_summary = (
            "AI analysis is temporarily unavailable. Please compare the raw "
            "statistics below manually."
        )

    return {
        "driver_a": DriverSchema.model_validate(driver_a),
        "driver_b": DriverSchema.model_validate(driver_b),
        "ai_summary": ai_summary,
    }


# ---------------------------------------------------------------------------
# Teams
# ---------------------------------------------------------------------------


@app.get("/api/teams", response_model=List[TeamSchema])
def get_teams(db=Depends(get_db)):
    return db.query(Team).order_by(Team.points.desc()).all()


@app.get("/api/teams/{team_id}", response_model=TeamSchema)
def get_team(team_id: int, db=Depends(get_db)):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


@app.post("/api/teams/compare")
def compare_teams(payload: CompareTeamsRequest, db=Depends(get_db)):
    team_a = db.query(Team).filter(
        Team.name.ilike(f"%{payload.team_a}%")).first()
    team_b = db.query(Team).filter(
        Team.name.ilike(f"%{payload.team_b}%")).first()

    if not team_a or not team_b:
        raise HTTPException(
            status_code=404, detail="One or both teams not found")

    try:
        ai_summary = get_claude_response(
            system_prompt=(
                "You are an expert Formula 1 analyst. Compare the two constructor "
                "teams using the stats provided. Be concise and insightful. "
                "Respond in 3-5 short paragraphs."
            ),
            user_message=(
                f"Team A: {team_a.full_name} - Points: {team_a.points}, "
                f"Wins: {team_a.wins}, Podiums: {team_a.podiums}, "
                f"Reliability Score: {team_a.reliability_score}\n\n"
                f"Team B: {team_b.full_name} - Points: {team_b.points}, "
                f"Wins: {team_b.wins}, Podiums: {team_b.podiums}, "
                f"Reliability Score: {team_b.reliability_score}\n\n"
                "Compare their 2025 constructor season performance."
            ),
        )
    except GeminiAPIError as exc:
        logger.error("Claude API error during team comparison: %s", exc)
        ai_summary = (
            "AI analysis is temporarily unavailable. Please compare the raw "
            "statistics below manually."
        )

    return {
        "team_a": TeamSchema.model_validate(team_a),
        "team_b": TeamSchema.model_validate(team_b),
        "ai_summary": ai_summary,
    }


# ---------------------------------------------------------------------------
# Races
# ---------------------------------------------------------------------------


@app.get("/api/races", response_model=List[RaceSchema])
def get_races(db=Depends(get_db)):
    return db.query(Race).order_by(Race.round.asc()).all()


@app.get("/api/races/{race_id}", response_model=RaceSchema)
def get_race(race_id: int, db=Depends(get_db)):
    race = db.query(Race).filter(Race.id == race_id).first()
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    return race


# ---------------------------------------------------------------------------
# Race Prediction
# ---------------------------------------------------------------------------


@app.post("/api/predict", response_model=PredictionResponse)
def predict_race(payload: PredictionRequest, db=Depends(get_db)):
    circuit_name = payload.circuit or "Unknown Circuit"
    if payload.race_id:
        race = db.query(Race).filter(Race.id == payload.race_id).first()
        if race:
            circuit_name = race.circuit

    drivers = db.query(Driver).order_by(Driver.points.desc()).limit(10).all()
    if not drivers:
        raise HTTPException(status_code=404, detail="No driver data available")

    # Heuristic scoring: blend of points, wins, podiums, reliability (inverse of DNFs)
    scored = []
    for d in drivers:
        reliability_penalty = d.dnfs * 2.5
        score = (d.points * 1.0) + (d.wins * 8) + \
            (d.podiums * 3) - reliability_penalty
        scored.append((d, max(score, 1)))

    total_score = sum(s for _, s in scored)
    scored.sort(key=lambda x: x[1], reverse=True)

    predictions = [
        PredictionDriverResult(
            position=i + 1,
            driver=d.name,
            team=d.team,
            win_probability=round((s / total_score) * 100, 1),
        )
        for i, (d, s) in enumerate(scored)
    ]

    try:
        top5 = ", ".join(
            f"{p.driver} ({p.win_probability}%)" for p in predictions[:5])
        ai_summary = get_claude_response(
            system_prompt=(
                "You are an expert Formula 1 race strategist and analyst. Given a "
                "predicted grid based on statistical modeling, write a concise "
                "2-3 paragraph race preview explaining key factors that could "
                "influence the outcome (weather, tire strategy, circuit "
                "characteristics, reliability). Do not repeat the raw numbers, "
                "add analytical value instead."
            ),
            user_message=(
                f"Circuit: {circuit_name}\n"
                f"Weather: {payload.weather}\n"
                f"Statistical top 5 prediction: {top5}\n"
                f"Additional notes: {payload.notes or 'None'}\n\n"
                "Write a race preview and prediction analysis."
            ),
        )
    except GeminiAPIError as exc:
        logger.error("Claude API error during prediction: %s", exc)
        ai_summary = (
            "AI-generated preview is temporarily unavailable. The statistical "
            "prediction above is based on current season points, wins, podiums, "
            "and reliability."
        )

    return PredictionResponse(
        circuit=circuit_name,
        weather=payload.weather,
        predictions=predictions,
        ai_summary=ai_summary,
    )


# ---------------------------------------------------------------------------
# AI Chat
# ---------------------------------------------------------------------------


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, db=Depends(get_db)):
    drivers = db.query(Driver).order_by(Driver.points.desc()).limit(10).all()
    teams = db.query(Team).order_by(Team.points.desc()).limit(10).all()

    context_lines = ["Current championship standings (top 10 drivers):"]
    for i, d in enumerate(drivers, start=1):
        context_lines.append(
            f"{i}. {d.name} ({d.team}) - {d.points} pts, {d.wins} wins")

    context_lines.append("\nConstructor standings (top 10 teams):")
    for i, t in enumerate(teams, start=1):
        context_lines.append(
            f"{i}. {t.full_name} - {t.points} pts, {t.wins} wins")

    system_prompt = (
        "You are an expert Formula 1 analyst assistant embedded in a web app. "
        "Answer questions about drivers, teams, strategy, rules, and race "
        "history accurately and concisely. Use the season context provided "
        "when relevant, but you may also use your general F1 knowledge. "
        "If you are not certain about very recent results, say so.\n\n"
        + "\n".join(context_lines)
    )

    history_text = ""
    for msg in payload.history[-10:]:
        prefix = "User" if msg.role == "user" else "Assistant"
        history_text += f"{prefix}: {msg.content}\n"

    full_message = f"{history_text}User: {payload.message}"

    try:
        reply = get_claude_response(
            system_prompt=system_prompt,
            user_message=full_message,
        )
    except GeminiAPIError as exc:
        logger.error("Claude API error during chat: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="AI service is currently unavailable. Please try again shortly.",
        )

    return ChatResponse(reply=reply)
