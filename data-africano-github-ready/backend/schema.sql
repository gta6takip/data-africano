-- Data Africano — SQLite / PostgreSQL Uyumlu Scouting Veritabanı Şeması
CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    external_id TEXT,
    name TEXT NOT NULL,
    primary_nationality TEXT NOT NULL,
    african_country TEXT NOT NULL,
    country_code TEXT NOT NULL,
    passport_type TEXT NOT NULL CHECK (passport_type IN ('primary', 'dual_passport')),
    second_passports TEXT DEFAULT '[]',
    club TEXT NOT NULL,
    league TEXT NOT NULL,
    pos TEXT NOT NULL,
    pos_group TEXT NOT NULL,
    age INTEGER NOT NULL,
    height_cm INTEGER,
    foot TEXT,
    market_value_m REAL,
    season TEXT NOT NULL DEFAULT '2026/27',
    matches INTEGER,
    goals INTEGER,
    assists INTEGER,
    minutes INTEGER,
    shots INTEGER,
    sot INTEGER,
    pass_pct INTEGER,
    chances INTEGER,
    dribbles INTEGER,
    rating REAL,
    source TEXT NOT NULL,
    note TEXT,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_players_country ON players(african_country);
CREATE INDEX IF NOT EXISTS idx_players_passport ON players(passport_type);
CREATE INDEX IF NOT EXISTS idx_players_league ON players(league);
CREATE INDEX IF NOT EXISTS idx_players_age ON players(age);
CREATE INDEX IF NOT EXISTS idx_players_goals ON players(goals DESC);

CREATE TABLE IF NOT EXISTS sync_runs (
    run_id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    source_name TEXT NOT NULL,
    status TEXT NOT NULL,
    records_ingested INTEGER DEFAULT 0,
    records_matched_africa INTEGER DEFAULT 0,
    dual_passport_matched INTEGER DEFAULT 0,
    message TEXT
);
