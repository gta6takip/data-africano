#!/usr/bin/env python3
"""Data Africano — FastAPI Backend Sunucusu (Arayüzle 1-1 Uyumlu)."""

import json
import os
import sqlite3
from pathlib import Path

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from africa_countries import AFRICAN_COUNTRIES

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get("DATA_AFRICANO_DB", BASE_DIR / "data" / "data_africano.db"))
PUBLIC_DIR = BASE_DIR / "public"
FRONTEND_FILE = PUBLIC_DIR / "index.html"

app = FastAPI(title="Data Africano Scouting API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
if (PUBLIC_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=PUBLIC_DIR / "assets"), name="assets")
if (PUBLIC_DIR / "data").exists():
    app.mount("/data", StaticFiles(directory=PUBLIC_DIR / "data"), name="data")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def row_to_player(r: sqlite3.Row) -> dict:
    return {
        "id": r["id"],
        "name": r["name"],
        "primaryNationality": r["primary_nationality"],
        "country": r["african_country"],
        "code": r["country_code"],
        "passportType": r["passport_type"],
        "secondPassports": json.loads(r["second_passports"] or "[]"),
        "club": r["club"],
        "league": r["league"],
        "pos": r["pos"],
        "posGroup": r["pos_group"],
        "age": r["age"],
        "matches": r["matches"],
        "goals": r["goals"],
        "assists": r["assists"],
        "minutes": r["minutes"],
        "shots": r["shots"],
        "sot": r["sot"],
        "passPct": r["pass_pct"],
        "chances": r["chances"],
        "dribbles": r["dribbles"],
        "rating": r["rating"],
        "marketValueM": r["market_value_m"],
        "heightCm": r["height_cm"],
        "foot": r["foot"],
        "source": r["source"],
        "note": r["note"],
        "updatedAt": r["updated_at"],
    }


@app.get("/")
def serve_frontend():
    if FRONTEND_FILE.exists():
        return FileResponse(FRONTEND_FILE)
    return {"service": "Data Africano API", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "ok", "african_countries_supported": len(AFRICAN_COUNTRIES)}


@app.get("/api/countries")
def list_countries():
    return {"count": len(AFRICAN_COUNTRIES), "countries": AFRICAN_COUNTRIES}


@app.get("/api/players")
def list_players(
    q: str = "",
    country: str = "",
    league: str = "",
    pos_group: str = "",
    u23: bool = False,
    include_dual_passport: bool = True,
    passport_only_dual: bool = False,
    min_goals: int = 0,
    min_assists: int = 0,
    max_age: int = 45,
    limit: int = Query(default=200, le=1000),
    offset: int = 0,
):
    clauses = ["age <= ?"]
    params: list = [max_age]

    if u23:
        clauses.append("age <= 23")
    if passport_only_dual:
        clauses.append("passport_type = 'dual_passport'")
    elif not include_dual_passport:
        clauses.append("passport_type = 'primary'")
    if country:
        clauses.append("african_country = ?")
        params.append(country)
    if league:
        clauses.append("league = ?")
        params.append(league)
    if pos_group:
        clauses.append("pos_group = ?")
        params.append(pos_group)
    if min_goals > 0:
        clauses.append("COALESCE(goals, 0) >= ?")
        params.append(min_goals)
    if min_assists > 0:
        clauses.append("COALESCE(assists, 0) >= ?")
        params.append(min_assists)
    if q.strip():
        like = f"%{q.strip()}%"
        clauses.append("(name LIKE ? OR club LIKE ? OR african_country LIKE ? OR league LIKE ? OR primary_nationality LIKE ?)")
        params.extend([like, like, like, like, like])

    where_sql = " AND ".join(clauses)
    conn = get_conn()
    total = conn.execute(f"SELECT COUNT(*) FROM players WHERE {where_sql}", params).fetchone()[0]
    rows = conn.execute(
        f"SELECT * FROM players WHERE {where_sql} ORDER BY COALESCE(goals, -1) DESC, COALESCE(market_value_m, -1) DESC LIMIT ? OFFSET ?",
        [*params, limit, offset],
    ).fetchall()
    conn.close()
    return {"total": total, "count": len(rows), "players": [row_to_player(r) for r in rows]}


@app.get("/api/sync/status")
def sync_status():
    conn = get_conn()
    runs = conn.execute("SELECT * FROM sync_runs ORDER BY run_id DESC LIMIT 10").fetchall()
    total_players = conn.execute("SELECT COUNT(*) FROM players").fetchone()[0]
    dual_count = conn.execute("SELECT COUNT(*) FROM players WHERE passport_type = 'dual_passport'").fetchone()[0]
    conn.close()
    return {
        "total_players": total_players,
        "dual_passport_players": dual_count,
        "recent_runs": [dict(r) for r in runs],
    }
