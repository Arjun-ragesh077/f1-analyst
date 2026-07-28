"""
SQLAlchemy ORM models for F1 Analyst.
"""

from sqlalchemy import Column, Integer, String, Float
from database import Base


class Driver(Base):
    __tablename__ = "drivers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    team = Column(String, nullable=False)
    number = Column(Integer, nullable=False)
    nationality = Column(String, nullable=False)
    points = Column(Integer, default=0)
    wins = Column(Integer, default=0)
    podiums = Column(Integer, default=0)
    poles = Column(Integer, default=0)
    dnfs = Column(Integer, default=0)
    avg_finish = Column(Float, default=0.0)


class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    full_name = Column(String, nullable=False)
    points = Column(Integer, default=0)
    wins = Column(Integer, default=0)
    podiums = Column(Integer, default=0)
    color = Column(String, default="#e10600")
    reliability_score = Column(Float, default=0.0)


class Race(Base):
    __tablename__ = "races"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    circuit = Column(String, nullable=False)
    country = Column(String, nullable=False)
    round = Column(Integer, nullable=False)
    date = Column(String, nullable=False)
    laps = Column(Integer, default=0)
