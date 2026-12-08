-- Data Africano — Supabase (PostgreSQL) Şeması & Salt-Okunur RLS Politikaları
-- İsteğe bağlıdır: Ana site Cloudflare Pages üzerinde sıfır maliyetle statik JSON ile çalışır.
-- Topluluk notları, kullanıcı takip listeleri veya canlı SQL sorguları eklemek istediğinizde bu şemayı Supabase SQL Editor'de çalıştırabilirsiniz.

CREATE TABLE IF NOT EXISTS public.players (
    id TEXT PRIMARY KEY,
    external_id TEXT,
    name TEXT NOT NULL,
    primary_nationality TEXT NOT NULL,
    african_country TEXT NOT NULL,
    country_code TEXT NOT NULL,
    passport_type TEXT NOT NULL CHECK (passport_type IN ('primary', 'dual_passport')),
    second_passports JSONB DEFAULT '[]'::jsonb,
    club TEXT NOT NULL,
    league TEXT NOT NULL,
    pos TEXT NOT NULL,
    pos_group TEXT NOT NULL,
    age INTEGER NOT NULL,
    height_cm INTEGER,
    foot TEXT,
    market_value_m DOUBLE PRECISION,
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
    rating DOUBLE PRECISION,
    source TEXT NOT NULL,
    note TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_players_country ON public.players(african_country);
CREATE INDEX IF NOT EXISTS idx_players_passport ON public.players(passport_type);
CREATE INDEX IF NOT EXISTS idx_players_league ON public.players(league);
CREATE INDEX IF NOT EXISTS idx_players_age ON public.players(age);
CREATE INDEX IF NOT EXISTS idx_players_goals ON public.players(goals DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_players_mv ON public.players(market_value_m DESC NULLS LAST);

-- Herkese açık salt-okunur erişim (Row Level Security)
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for players" ON public.players;
CREATE POLICY "Public read access for players"
  ON public.players
  FOR SELECT
  USING (true);

-- İsteğe bağlı Faz-2: Kullanıcı bulut takip listesi (Supabase Auth ile)
CREATE TABLE IF NOT EXISTS public.user_shortlists (
    user_id UUID NOT NULL,
    player_id TEXT NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
    scout_note TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, player_id)
);

ALTER TABLE public.user_shortlists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own shortlist" ON public.user_shortlists;
CREATE POLICY "Users manage own shortlist"
  ON public.user_shortlists
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
