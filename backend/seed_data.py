"""
Seed data for F1 Analyst.

Populates the database with representative 2025-season-style sample data
so the app is fully functional out of the box. Replace with real data
sourced from an official F1 data provider as needed.
"""

from sqlalchemy.orm import Session
from models import Driver, Team, Race

TEAMS = [
    {"name": "Red Bull", "full_name": "Oracle Red Bull Racing", "points": 589, "wins": 9, "podiums": 18, "color": "#3671C6", "reliability_score": 8.7},
    {"name": "McLaren", "full_name": "McLaren F1 Team", "points": 608, "wins": 10, "podiums": 20, "color": "#FF8000", "reliability_score": 9.1},
    {"name": "Ferrari", "full_name": "Scuderia Ferrari", "points": 512, "wins": 5, "podiums": 15, "color": "#E8002D", "reliability_score": 8.3},
    {"name": "Mercedes", "full_name": "Mercedes-AMG Petronas F1 Team", "points": 468, "wins": 3, "podiums": 12, "color": "#27F4D2", "reliability_score": 8.9},
    {"name": "Aston Martin", "full_name": "Aston Martin Aramco F1 Team", "points": 201, "wins": 0, "podiums": 3, "color": "#229971", "reliability_score": 7.8},
    {"name": "Alpine", "full_name": "BWT Alpine F1 Team", "points": 112, "wins": 0, "podiums": 1, "color": "#0093CC", "reliability_score": 7.2},
    {"name": "Williams", "full_name": "Williams Racing", "points": 96, "wins": 0, "podiums": 0, "color": "#64C4FF", "reliability_score": 8.0},
    {"name": "RB", "full_name": "Visa Cash App RB F1 Team", "points": 78, "wins": 0, "podiums": 0, "color": "#6692FF", "reliability_score": 7.5},
    {"name": "Kick Sauber", "full_name": "Stake F1 Team Kick Sauber", "points": 42, "wins": 0, "podiums": 0, "color": "#52E252", "reliability_score": 6.9},
    {"name": "Haas", "full_name": "MoneyGram Haas F1 Team", "points": 51, "wins": 0, "podiums": 0, "color": "#B6BABD", "reliability_score": 7.4},
]

DRIVERS = [
    {"name": "Max Verstappen", "team": "Red Bull", "number": 1, "nationality": "Dutch", "points": 356, "wins": 7, "podiums": 12, "poles": 6, "dnfs": 1, "avg_finish": 2.4},
    {"name": "Lando Norris", "team": "McLaren", "number": 4, "nationality": "British", "points": 331, "wins": 5, "podiums": 13, "poles": 5, "dnfs": 0, "avg_finish": 2.6},
    {"name": "Oscar Piastri", "team": "McLaren", "number": 81, "nationality": "Australian", "points": 277, "wins": 5, "podiums": 9, "poles": 2, "dnfs": 1, "avg_finish": 3.5},
    {"name": "Charles Leclerc", "team": "Ferrari", "number": 16, "nationality": "Monegasque", "points": 265, "wins": 2, "podiums": 8, "poles": 3, "dnfs": 1, "avg_finish": 3.9},
    {"name": "Carlos Sainz", "team": "Ferrari", "number": 55, "nationality": "Spanish", "points": 247, "wins": 3, "podiums": 7, "poles": 1, "dnfs": 2, "avg_finish": 4.2},
    {"name": "George Russell", "team": "Mercedes", "number": 63, "nationality": "British", "points": 245, "wins": 2, "podiums": 7, "poles": 2, "dnfs": 1, "avg_finish": 4.5},
    {"name": "Lewis Hamilton", "team": "Mercedes", "number": 44, "nationality": "British", "points": 223, "wins": 1, "podiums": 5, "poles": 1, "dnfs": 2, "avg_finish": 5.1},
    {"name": "Sergio Perez", "team": "Red Bull", "number": 11, "nationality": "Mexican", "points": 152, "wins": 0, "podiums": 2, "poles": 0, "dnfs": 3, "avg_finish": 7.8},
    {"name": "Fernando Alonso", "team": "Aston Martin", "number": 14, "nationality": "Spanish", "points": 118, "wins": 0, "podiums": 2, "poles": 0, "dnfs": 2, "avg_finish": 8.1},
    {"name": "Lance Stroll", "team": "Aston Martin", "number": 18, "nationality": "Canadian", "points": 83, "wins": 0, "podiums": 1, "poles": 0, "dnfs": 3, "avg_finish": 10.2},
    {"name": "Pierre Gasly", "team": "Alpine", "number": 10, "nationality": "French", "points": 64, "wins": 0, "podiums": 1, "poles": 0, "dnfs": 2, "avg_finish": 10.9},
    {"name": "Esteban Ocon", "team": "Alpine", "number": 31, "nationality": "French", "points": 48, "wins": 0, "podiums": 0, "poles": 0, "dnfs": 4, "avg_finish": 12.3},
    {"name": "Alexander Albon", "team": "Williams", "number": 23, "nationality": "Thai", "points": 61, "wins": 0, "podiums": 0, "poles": 0, "dnfs": 2, "avg_finish": 11.5},
    {"name": "Yuki Tsunoda", "team": "RB", "number": 22, "nationality": "Japanese", "points": 45, "wins": 0, "podiums": 0, "poles": 0, "dnfs": 3, "avg_finish": 12.7},
    {"name": "Nico Hulkenberg", "team": "Haas", "number": 27, "nationality": "German", "points": 33, "wins": 0, "podiums": 0, "poles": 0, "dnfs": 3, "avg_finish": 13.4},
]

RACES = [
    {"name": "Bahrain Grand Prix", "circuit": "Bahrain International Circuit", "country": "Bahrain", "round": 1, "date": "2025-03-02", "laps": 57},
    {"name": "Saudi Arabian Grand Prix", "circuit": "Jeddah Corniche Circuit", "country": "Saudi Arabia", "round": 2, "date": "2025-03-09", "laps": 50},
    {"name": "Australian Grand Prix", "circuit": "Albert Park Circuit", "country": "Australia", "round": 3, "date": "2025-03-23", "laps": 58},
    {"name": "Japanese Grand Prix", "circuit": "Suzuka International Racing Course", "country": "Japan", "round": 4, "date": "2025-04-06", "laps": 53},
    {"name": "Chinese Grand Prix", "circuit": "Shanghai International Circuit", "country": "China", "round": 5, "date": "2025-04-20", "laps": 56},
    {"name": "Miami Grand Prix", "circuit": "Miami International Autodrome", "country": "USA", "round": 6, "date": "2025-05-04", "laps": 57},
    {"name": "Emilia Romagna Grand Prix", "circuit": "Autodromo Enzo e Dino Ferrari", "country": "Italy", "round": 7, "date": "2025-05-18", "laps": 63},
    {"name": "Monaco Grand Prix", "circuit": "Circuit de Monaco", "country": "Monaco", "round": 8, "date": "2025-05-25", "laps": 78},
    {"name": "Canadian Grand Prix", "circuit": "Circuit Gilles Villeneuve", "country": "Canada", "round": 9, "date": "2025-06-08", "laps": 70},
    {"name": "British Grand Prix", "circuit": "Silverstone Circuit", "country": "United Kingdom", "round": 10, "date": "2025-07-06", "laps": 52},
]


def seed_if_empty(db: Session):
    """Populate the database with sample data only if it's currently empty."""
    if db.query(Team).count() == 0:
        for t in TEAMS:
            db.add(Team(**t))

    if db.query(Driver).count() == 0:
        for d in DRIVERS:
            db.add(Driver(**d))

    if db.query(Race).count() == 0:
        for r in RACES:
            db.add(Race(**r))

    db.commit()
