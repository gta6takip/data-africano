#!/usr/bin/env python3
"""
Data Africano — Otomatik Veri Hattı (ETL + 6 Saatlik CDN & Opsiyonel Supabase Senkronizasyonu)

Döngü: 06:00 · 12:00 · 18:00 · 00:00 TSİ (03:00 · 09:00 · 15:00 · 21:00 UTC)
Ücretsiz Plan Koruması:
- API-Football v3: Çalışma başı maks. 22 istek × 4 = 88 istek/gün (< 100/gün ücretsiz limit)
  - 8 büyük ligin gol + asist liderleri (16 istek) + 4 zaman dilimine bölünmüş lig rotasyonu (6 istek)
- Mükerrer kayıt önleme: Mevcut oyuncuları isim slug'ı üzerinden eşleştirip yerinde günceller.
- Akıllı çıktı: Oyuncu satırlarında gerçek değişiklik yoksa players.packed.json'ı gereksiz yere
  değiştirmez; böylece Cloudflare Pages ücretsiz 500 build/ay kotası boşa harcanmaz.
"""

import argparse
import csv
import datetime as dt
import io
import json
import os
import sqlite3
import urllib.error
import urllib.request
from pathlib import Path

from africa_countries import AFRICAN_COUNTRIES, classify_african_eligibility

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get("DATA_AFRICANO_DB", BASE_DIR / "data" / "data_africano.db"))
PUBLIC_DATA_DIR = Path(os.environ.get("DATA_AFRICANO_PUBLIC_DATA", BASE_DIR / "public" / "data"))
SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"

POS_GROUP_MAP = {
    "ST": "Forvet", "CF": "Forvet", "FW": "Forvet", "Attacker": "Forvet",
    "LW": "Kanat", "RW": "Kanat", "LM": "Kanat", "RM": "Kanat",
    "CAM": "Orta Saha", "CM": "Orta Saha", "DM": "Orta Saha", "MF": "Orta Saha", "Midfielder": "Orta Saha",
    "CB": "Defans", "RB": "Defans", "LB": "Defans", "DF": "Defans", "Defender": "Defans",
    "GK": "Kaleci", "Goalkeeper": "Kaleci",
}

LEAGUE_NORM = {
    "LaLiga": "La Liga",
    "LaLiga2": "La Liga 2",
    "1.Lig": "1. Lig",
    "İsviçre Süper Ligi": "Swiss Super League",
    "Superligaen": "Superliga",
}

# 4 günlük zaman dilimine bölünmüş rotasyon (06, 12, 18, 00 TSİ)
ROTATION_SLOTS = [
    [39, 203],       # Slot 0 (06:00 TSİ): Premier League, Süper Lig
    [140, 135],      # Slot 1 (12:00 TSİ): La Liga, Serie A
    [61, 78],        # Slot 2 (18:00 TSİ): Ligue 1, Bundesliga
    [88, 94, 144],   # Slot 3 (00:00 TSİ): Eredivisie, Liga Portugal, Jupiler Pro
]

TOP_LEAGUES_QUICK = [39, 140, 135, 78, 61, 203, 88, 94]


def normalize_league(name: str | None) -> str:
    raw = (name or "").strip()
    if not raw:
        return "Küresel Lig"
    return LEAGUE_NORM.get(raw, raw)


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    conn.commit()


def slugify(text: str) -> str:
    tr_map = str.maketrans("çğıöşüÇĞİÖŞÜéèêëàâîïôûùñáíóú", "cgiosuCGIOSUeeeeaaiiouunaiou")
    clean = "".join(ch if ch.isalnum() else "-" for ch in (text or "").translate(tr_map).lower())
    while "--" in clean:
        clean = clean.replace("--", "-")
    return clean.strip("-")


def build_slug_index(conn: sqlite3.Connection) -> dict[str, str]:
    """Mevcut oyuncuların isim-slug -> id haritasını çıkarır (mükerrer kaydı önler)."""
    idx: dict[str, str] = {}
    for row in conn.execute("SELECT id, name FROM players").fetchall():
        s = slugify(row[1])
        if s and s not in idx:
            idx[s] = row[0]
    return idx


def upsert_player(conn: sqlite3.Connection, rec: dict, slug_index: dict[str, str] | None = None) -> None:
    now = dt.datetime.now(dt.timezone.utc).isoformat()
    league = normalize_league(rec.get("league"))
    name_slug = slugify(rec["name"])

    player_id = rec.get("id")
    if slug_index is not None and name_slug in slug_index:
        # Mevcut oyuncu varsa aynı ID üzerinde güncelle (çift kayıt oluşturma!)
        player_id = slug_index[name_slug]
    elif not player_id:
        player_id = name_slug or f"p-{abs(hash(rec['name']))}"

    if slug_index is not None and name_slug:
        slug_index[name_slug] = player_id

    conn.execute(
        """
        INSERT INTO players (
            id, external_id, name, primary_nationality, african_country, country_code,
            passport_type, second_passports, club, league, pos, pos_group, age,
            height_cm, foot, market_value_m, season, matches, goals, assists,
            minutes, shots, sot, pass_pct, chances, dribbles, rating, source, note, updated_at
        ) VALUES (
            :id, :external_id, :name, :primary_nationality, :african_country, :country_code,
            :passport_type, :second_passports, :club, :league, :pos, :pos_group, :age,
            :height_cm, :foot, :market_value_m, :season, :matches, :goals, :assists,
            :minutes, :shots, :sot, :pass_pct, :chances, :dribbles, :rating, :source, :note, :updated_at
        )
        ON CONFLICT(id) DO UPDATE SET
            club=CASE WHEN excluded.club != 'Bilinmiyor' THEN excluded.club ELSE players.club END,
            league=CASE WHEN excluded.league != 'Küresel Lig' THEN excluded.league ELSE players.league END,
            age=COALESCE(excluded.age, players.age),
            market_value_m=COALESCE(excluded.market_value_m, players.market_value_m),
            matches=COALESCE(excluded.matches, players.matches),
            goals=COALESCE(excluded.goals, players.goals),
            assists=COALESCE(excluded.assists, players.assists),
            minutes=COALESCE(excluded.minutes, players.minutes),
            shots=COALESCE(excluded.shots, players.shots),
            sot=COALESCE(excluded.sot, players.sot),
            pass_pct=COALESCE(excluded.pass_pct, players.pass_pct),
            chances=COALESCE(excluded.chances, players.chances),
            dribbles=COALESCE(excluded.dribbles, players.dribbles),
            rating=COALESCE(excluded.rating, players.rating),
            source=excluded.source,
            updated_at=excluded.updated_at
        """,
        {
            "id": player_id,
            "external_id": rec.get("external_id"),
            "name": rec["name"],
            "primary_nationality": rec.get("primary_nationality") or rec["african_country"],
            "african_country": rec["african_country"],
            "country_code": rec["country_code"],
            "passport_type": rec.get("passport_type", "primary"),
            "second_passports": json.dumps(rec.get("second_passports", []), ensure_ascii=False),
            "club": rec.get("club") or "Bilinmiyor",
            "league": league,
            "pos": rec.get("pos") or "CM",
            "pos_group": rec.get("pos_group") or POS_GROUP_MAP.get(rec.get("pos", "CM"), "Orta Saha"),
            "age": int(rec.get("age") or 22),
            "height_cm": rec.get("height_cm"),
            "foot": rec.get("foot"),
            "market_value_m": rec.get("market_value_m"),
            "season": rec.get("season", "2026/27"),
            "matches": rec.get("matches"),
            "goals": rec.get("goals"),
            "assists": rec.get("assists"),
            "minutes": rec.get("minutes"),
            "shots": rec.get("shots"),
            "sot": rec.get("sot"),
            "pass_pct": rec.get("pass_pct"),
            "chances": rec.get("chances"),
            "dribbles": rec.get("dribbles"),
            "rating": rec.get("rating"),
            "source": rec.get("source", "Data Africano ETL"),
            "note": rec.get("note", ""),
            "updated_at": now,
        },
    )


def hydrate_from_packed(conn: sqlite3.Connection, packed_path: Path) -> int:
    """Statik CDN paketindeki mevcut oyuncuları yerel geçici SQLite DB'ye yükler."""
    if not packed_path.exists():
        return 0
    payload = json.loads(packed_path.read_text(encoding="utf-8"))
    if payload.get("v") != 2 or not isinstance(payload.get("rows"), list):
        return 0
    dicts = payload.get("dicts", {})
    countries = dicts.get("countries", [])
    leagues = dicts.get("leagues", [])
    pos_groups = dicts.get("posGroups", [])
    sources = dicts.get("sources", [])
    count = 0
    for r in payload["rows"]:
        country = countries[r[3]] if r[3] < len(countries) else "Bilinmiyor"
        is_dual = r[5] == 1
        upsert_player(conn, {
            "id": r[0],
            "name": r[1],
            "primary_nationality": r[2] or country,
            "african_country": country,
            "country_code": r[4],
            "passport_type": "dual_passport" if is_dual else "primary",
            "second_passports": [country] if is_dual else [],
            "club": r[6],
            "league": leagues[r[7]] if r[7] < len(leagues) else "Küresel Lig",
            "pos": r[8],
            "pos_group": pos_groups[r[9]] if r[9] < len(pos_groups) else "Orta Saha",
            "age": r[10],
            "market_value_m": r[11],
            "height_cm": r[12],
            "foot": r[13],
            "matches": r[14],
            "goals": r[15],
            "assists": r[16],
            "minutes": r[17],
            "shots": r[18],
            "sot": r[19],
            "pass_pct": r[20],
            "chances": r[21],
            "dribbles": r[22],
            "rating": r[23],
            "source": sources[r[24]] if r[24] < len(sources) else "Transfermarkt",
            "note": r[25] or "",
        })
        count += 1
    conn.commit()
    return count


def ingest_transfermarkt_csv_stream(conn: sqlite3.Connection, reader: csv.DictReader, slug_index: dict[str, str]) -> tuple[int, int, int]:
    total, matched, dual = 0, 0, 0
    for row in reader:
        total += 1
        primary = row.get("country_of_citizenship") or row.get("nationality")
        secondary = [
            x.strip()
            for x in (row.get("second_citizenship") or row.get("country_of_birth") or "").split(",")
            if x.strip()
        ]
        elig = classify_african_eligibility(primary, secondary)
        if not elig["eligible"]:
            continue
        matched += 1
        if elig["passport_type"] == "dual_passport":
            dual += 1
        mv_raw = row.get("market_value_in_eur")
        mv_m = round(float(mv_raw) / 1_000_000, 2) if mv_raw and mv_raw.replace(".", "", 1).isdigit() else None
        upsert_player(conn, {
            "external_id": row.get("player_id"),
            "name": row.get("name") or f"{row.get('first_name', '')} {row.get('last_name', '')}".strip(),
            "primary_nationality": primary or elig["african_country"],
            "african_country": elig["african_country"],
            "country_code": elig["code"],
            "passport_type": elig["passport_type"],
            "second_passports": elig["second_passports"],
            "club": row.get("current_club_name") or "Bilinmiyor",
            "league": row.get("current_club_domestic_competition_id") or "Küresel Lig",
            "pos": row.get("sub_position") or row.get("position") or "CM",
            "age": int(row.get("age") or 22),
            "height_cm": int(row["height_in_cm"]) if row.get("height_in_cm", "").isdigit() else None,
            "foot": row.get("foot") or None,
            "market_value_m": mv_m,
            "goals": int(row["goals"]) if row.get("goals", "").isdigit() else None,
            "assists": int(row["assists"]) if row.get("assists", "").isdigit() else None,
            "matches": int(row["matches"]) if row.get("matches", "").isdigit() else None,
            "source": "Transfermarkt CSV Pipeline",
        }, slug_index)
    conn.commit()
    return total, matched, dual


def ingest_transfermarkt_csv(conn: sqlite3.Connection, csv_path: Path, slug_index: dict[str, str]) -> tuple[int, int, int]:
    with csv_path.open("r", encoding="utf-8-sig") as f:
        return ingest_transfermarkt_csv_stream(conn, csv.DictReader(f), slug_index)


def ingest_remote_open_feed(conn: sqlite3.Connection, url: str, slug_index: dict[str, str]) -> tuple[int, int, int]:
    """Herhangi bir açık JSON veya CSV URL'sinden otomatik oyuncu güncellemesi çeker."""
    req = urllib.request.Request(url, headers={"User-Agent": "DataAfricano-ETL/3.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        raw_text = resp.read().decode("utf-8-sig")
    if url.lower().endswith(".csv") or raw_text.lstrip().startswith("player_id,"):
        return ingest_transfermarkt_csv_stream(conn, csv.DictReader(io.StringIO(raw_text)), slug_index)

    data = json.loads(raw_text)
    items = data.get("players", []) if isinstance(data, dict) else data
    total, matched, dual = 0, 0, 0
    for item in items:
        total += 1
        elig = classify_african_eligibility(
            item.get("primaryNationality") or item.get("country"),
            item.get("secondPassports") or [item.get("country")],
        )
        if not elig["eligible"]:
            continue
        matched += 1
        if elig["passport_type"] == "dual_passport":
            dual += 1
        upsert_player(conn, {
            **item,
            "primary_nationality": item.get("primaryNationality") or item.get("country"),
            "african_country": elig["african_country"],
            "country_code": elig["code"],
            "passport_type": item.get("passportType") or elig["passport_type"],
            "second_passports": item.get("secondPassports") or elig["second_passports"],
            "pos_group": item.get("posGroup"),
            "height_cm": item.get("heightCm"),
            "market_value_m": item.get("marketValueM"),
            "pass_pct": item.get("passPct"),
        }, slug_index)
    conn.commit()
    return total, matched, dual


def _ingest_api_football_items(conn: sqlite3.Connection, items: list[dict], slug_index: dict[str, str]) -> tuple[int, int, int]:
    total, matched, dual = 0, 0, 0
    for entry in items:
        total += 1
        p = entry.get("player", {})
        stats = (entry.get("statistics") or [{}])[0]
        elig = classify_african_eligibility(p.get("nationality"), [p.get("birth", {}).get("country")])
        if not elig["eligible"]:
            continue
        matched += 1
        if elig["passport_type"] == "dual_passport":
            dual += 1
        games = stats.get("games", {})
        goals_obj = stats.get("goals", {})
        shots_obj = stats.get("shots", {})
        passes_obj = stats.get("passes", {})
        dribbles_obj = stats.get("dribbles", {})
        upsert_player(conn, {
            "external_id": str(p.get("id")),
            "name": p.get("name"),
            "primary_nationality": p.get("nationality") or elig["african_country"],
            "african_country": elig["african_country"],
            "country_code": elig["code"],
            "passport_type": elig["passport_type"],
            "second_passports": elig["second_passports"],
            "club": stats.get("team", {}).get("name", "Bilinmiyor"),
            "league": stats.get("league", {}).get("name", "Küresel Lig"),
            "pos": games.get("position") or "CM",
            "age": p.get("age") or 22,
            "matches": games.get("appearences"),
            "minutes": games.get("minutes"),
            "rating": round(float(games["rating"]), 2) if games.get("rating") else None,
            "goals": goals_obj.get("total"),
            "assists": goals_obj.get("assists"),
            "shots": shots_obj.get("total"),
            "sot": shots_obj.get("on"),
            "pass_pct": int(passes_obj["accuracy"]) if str(passes_obj.get("accuracy", "")).isdigit() else None,
            "chances": passes_obj.get("key"),
            "dribbles": dribbles_obj.get("success"),
            "source": "API-Football v3",
        }, slug_index)
    return total, matched, dual


def ingest_api_football(
    conn: sqlite3.Connection,
    season: int,
    slug_index: dict[str, str],
    max_requests: int = 22,
) -> tuple[int, int, int]:
    """
    6 saatlik ücretsiz döngüye özel API-Football v3 senkronizasyonu:
    - Çalışma başı maks. 22 istek × 4 çalışma/gün = 88 istek/gün (< 100 ücretsiz limit)
    - Adım 1 (16 istek): 8 büyük ligde topscorers + topassists (tüm liderler her 6 saatte taze!)
    - Adım 2 (kalan ~6 istek): O anki 6 saatlik zaman dilimine ait liglerin derin kadro sayfaları.
    """
    api_key = os.environ.get("API_FOOTBALL_KEY", "").strip()
    if not api_key:
        raise RuntimeError("API_FOOTBALL_KEY ortam değişkeni tanımlı değil.")

    total, matched, dual, req_count = 0, 0, 0, 0

    def fetch_json(url: str) -> dict:
        nonlocal req_count
        req = urllib.request.Request(url, headers={"x-apisports-key": api_key, "User-Agent": "DataAfricano-ETL/3.0"})
        with urllib.request.urlopen(req, timeout=25) as resp:
            req_count += 1
            return json.loads(resp.read().decode("utf-8"))

    # 1) 8 büyük ligde gol + asist liderleri (16 istek)
    for lid in TOP_LEAGUES_QUICK:
        for endpoint in ("topscorers", "topassists"):
            if req_count >= max_requests:
                break
            payload = fetch_json(f"https://v3.football.api-sports.io/players/{endpoint}?league={lid}&season={season}")
            t, m, d = _ingest_api_football_items(conn, payload.get("response", []), slug_index)
            total += t; matched += m; dual += d

    # 2) Kalan kota ile zaman dilimine göre lig kadro sayfaları (rotasyonlu)
    slot = (dt.datetime.now(dt.timezone.utc).hour // 6) % len(ROTATION_SLOTS)
    for lid in ROTATION_SLOTS[slot]:
        page = 1
        while req_count < max_requests and page <= 3:
            payload = fetch_json(f"https://v3.football.api-sports.io/players?league={lid}&season={season}&page={page}")
            t, m, d = _ingest_api_football_items(conn, payload.get("response", []), slug_index)
            total += t; matched += m; dual += d
            if page >= payload.get("paging", {}).get("total", 1):
                break
            page += 1

    conn.commit()
    print(f"[Data Africano ETL] API-Football istek kullanımı: {req_count}/{max_requests} (slot={slot})")
    return total, matched, dual


def export_packed_cdn_feed(conn: sqlite3.Connection, out_dir: Path) -> tuple[int, bool, list[dict]]:
    """
    Cloudflare Pages CDN için sözlük-sıkıştırmalı (~174 KB Brotli) statik veri paketi üretir.
    Oyuncu verisi birebir aynıysa players.packed.json dosyasını gereksiz yere değiştirmez (build tasarrufu!).
    """
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        "SELECT * FROM players ORDER BY COALESCE(goals, -1) DESC, COALESCE(market_value_m, -1) DESC, name ASC"
    ).fetchall()

    country_dict, league_dict, pos_group_dict, source_dict = [], [], [], []
    country_idx, league_idx, pos_group_idx, source_idx = {}, {}, {}, {}

    def intern(arr: list[str], idx: dict[str, int], val: str) -> int:
        v = val or ""
        if v not in idx:
            idx[v] = len(arr)
            arr.append(v)
        return idx[v]

    packed_rows = []
    full_players = []
    countries_set, leagues_set = set(), set()
    dual_count, u23_count, total_goals, with_stats = 0, 0, 0, 0

    for r in rows:
        country = r["african_country"] or "Bilinmiyor"
        league = normalize_league(r["league"])
        is_dual = 1 if r["passport_type"] == "dual_passport" else 0
        if is_dual:
            dual_count += 1
        if (r["age"] or 99) <= 23:
            u23_count += 1
        if r["goals"] is not None:
            total_goals += int(r["goals"])
            with_stats += 1
        countries_set.add(country)
        leagues_set.add(league)

        note = r["note"] or ""
        compact_note = "" if note.startswith("Transfermarkt açık veri havuzu kaydı.") else note

        packed_rows.append([
            r["id"], r["name"], r["primary_nationality"],
            intern(country_dict, country_idx, country), r["country_code"], is_dual,
            r["club"], intern(league_dict, league_idx, league),
            r["pos"], intern(pos_group_dict, pos_group_idx, r["pos_group"] or "Orta Saha"),
            r["age"], r["market_value_m"], r["height_cm"], r["foot"],
            r["matches"], r["goals"], r["assists"], r["minutes"],
            r["shots"], r["sot"], r["pass_pct"], r["chances"], r["dribbles"], r["rating"],
            intern(source_dict, source_idx, r["source"] or "Data Africano"),
            compact_note,
        ])

        full_players.append({
            "id": r["id"], "external_id": r["external_id"], "name": r["name"],
            "primary_nationality": r["primary_nationality"], "african_country": country,
            "country_code": r["country_code"], "passport_type": r["passport_type"],
            "second_passports": json.loads(r["second_passports"] or "[]"),
            "club": r["club"], "league": league, "pos": r["pos"], "pos_group": r["pos_group"],
            "age": r["age"], "height_cm": r["height_cm"], "foot": r["foot"],
            "market_value_m": r["market_value_m"], "season": r["season"],
            "matches": r["matches"], "goals": r["goals"], "assists": r["assists"],
            "minutes": r["minutes"], "shots": r["shots"], "sot": r["sot"],
            "pass_pct": r["pass_pct"], "chances": r["chances"], "dribbles": r["dribbles"],
            "rating": r["rating"], "source": r["source"], "note": note, "updated_at": r["updated_at"],
        })

    out_dir.mkdir(parents=True, exist_ok=True)
    packed_path = out_dir / "players.packed.json"
    new_dicts = {"countries": country_dict, "leagues": league_dict, "posGroups": pos_group_dict, "sources": source_dict}

    # Gerçek veri değişikliği kontrolü (Cloudflare Pages 500 build/ay kotasını korur!)
    data_changed = True
    if packed_path.exists():
        try:
            prev = json.loads(packed_path.read_text(encoding="utf-8"))
            if prev.get("rows") == packed_rows and prev.get("dicts") == new_dicts:
                data_changed = False
        except Exception:
            data_changed = True

    if data_changed:
        generated_at = dt.datetime.now(dt.timezone.utc).isoformat()
        packed_payload = {
            "v": 2,
            "generatedAt": generated_at,
            "syncIntervalHours": 6,
            "dicts": new_dicts,
            "rows": packed_rows,
        }
        packed_path.write_text(json.dumps(packed_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

        meta_payload = {
            "generatedAt": generated_at,
            "syncIntervalHours": 6,
            "scheduleTRT": ["06:00", "12:00", "18:00", "00:00"],
            "totalAfricanCountriesSupported": len(AFRICAN_COUNTRIES),
            "countriesCovered": len(countries_set),
            "leaguesCovered": len(leagues_set),
            "totalPlayers": len(packed_rows),
            "dualPassportPlayers": dual_count,
            "u23Players": u23_count,
            "totalGoals": total_goals,
            "playersWithStats": with_stats,
        }
        (out_dir / "meta.json").write_text(json.dumps(meta_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    return len(packed_rows), data_changed, full_players


def sync_to_supabase(players: list[dict], batch_size: int = 500) -> int:
    sb_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    sb_key = os.environ.get("SUPABASE_SERVICE_KEY", "").strip()
    if not sb_url or not sb_key:
        return 0
    endpoint = f"{sb_url}/rest/v1/players?on_conflict=id"
    headers = {
        "apikey": sb_key, "Authorization": f"Bearer {sb_key}",
        "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates,return=minimal",
    }
    synced = 0
    for i in range(0, len(players), batch_size):
        chunk = players[i : i + batch_size]
        req = urllib.request.Request(endpoint, data=json.dumps(chunk, ensure_ascii=False).encode("utf-8"), headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=30):
            synced += len(chunk)
    print(f"[Data Africano ETL] Supabase senkronizasyonu tamamlandı: {synced} oyuncu.")
    return synced


def main() -> None:
    parser = argparse.ArgumentParser(description="Data Africano Otomatik Veri Hattı")
    parser.add_argument("--mode", choices=["packed", "json", "transfermarkt-csv", "open-url", "api-football"], default="packed")
    parser.add_argument("--input", type=str, help="JSON, CSV dosya yolu veya OPEN_FEED_URL")
    parser.add_argument("--season", type=int, default=int(os.environ.get("SEASON_YEAR", "2026")))
    parser.add_argument("--max-requests", type=int, default=int(os.environ.get("API_FOOTBALL_MAX_REQ", "22")))
    parser.add_argument("--skip-supabase", action="store_true")
    args = parser.parse_args()

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    init_db(conn)

    if conn.execute("SELECT COUNT(*) FROM players").fetchone()[0] == 0:
        hydrated = hydrate_from_packed(conn, PUBLIC_DATA_DIR / "players.packed.json")
        if hydrated:
            print(f"[Data Africano ETL] Mevcut CDN paketinden {hydrated} oyuncu yüklendi.")

    slug_index = build_slug_index(conn)
    started = dt.datetime.now(dt.timezone.utc).isoformat()
    total, matched, dual = 0, 0, 0

    if args.mode == "packed":
        total = conn.execute("SELECT COUNT(*) FROM players").fetchone()[0]
        matched = total
        dual = conn.execute("SELECT COUNT(*) FROM players WHERE passport_type = 'dual_passport'").fetchone()[0]
    elif args.mode == "json":
        src = Path(args.input) if args.input else (BASE_DIR / "data" / "seed_players.json")
        raw = json.loads(src.read_text(encoding="utf-8"))
        items = raw.get("players", []) if isinstance(raw, dict) else raw
        for item in items:
            total += 1
            elig = classify_african_eligibility(
                item.get("primaryNationality") or item.get("country"),
                item.get("secondPassports") or [item.get("country")],
            )
            if not elig["eligible"]:
                continue
            matched += 1
            if elig["passport_type"] == "dual_passport":
                dual += 1
            upsert_player(conn, {
                **item,
                "primary_nationality": item.get("primaryNationality") or item.get("country"),
                "african_country": elig["african_country"],
                "country_code": elig["code"],
                "passport_type": item.get("passportType") or elig["passport_type"],
                "second_passports": item.get("secondPassports") or elig["second_passports"],
                "pos_group": item.get("posGroup"),
                "height_cm": item.get("heightCm"),
                "market_value_m": item.get("marketValueM"),
                "pass_pct": item.get("passPct"),
            }, slug_index)
        conn.commit()
    elif args.mode == "transfermarkt-csv":
        if not args.input:
            raise SystemExit("--input ile Transfermarkt players.csv yolunu belirtin.")
        total, matched, dual = ingest_transfermarkt_csv(conn, Path(args.input), slug_index)
    elif args.mode == "open-url":
        url = args.input or os.environ.get("OPEN_FEED_URL", "").strip()
        if not url:
            raise SystemExit("OPEN_FEED_URL veya --input belirtin.")
        total, matched, dual = ingest_remote_open_feed(conn, url, slug_index)
    elif args.mode == "api-football":
        total, matched, dual = ingest_api_football(conn, args.season, slug_index, max_requests=args.max_requests)

    exported, changed, full_players = export_packed_cdn_feed(conn, PUBLIC_DATA_DIR)
    if changed and not args.skip_supabase:
        sync_to_supabase(full_players)

    finished = dt.datetime.now(dt.timezone.utc).isoformat()
    conn.execute(
        """INSERT INTO sync_runs (started_at, finished_at, source_name, status, records_ingested, records_matched_africa, dual_passport_matched, message)
           VALUES (?, ?, ?, 'SUCCESS', ?, ?, ?, ?)""",
        (started, finished, args.mode, total, matched, dual, f"feed={exported} changed={changed}"),
    )
    conn.commit()
    conn.close()
    print(f"[Data Africano ETL] mode={args.mode} | taranan={total} | afrika_eslesen={matched} | cifte_pasaport={dual} | feed={exported} | degisiklik={changed}")


if __name__ == "__main__":
    main()
