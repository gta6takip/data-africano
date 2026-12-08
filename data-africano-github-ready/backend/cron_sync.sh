#!/usr/bin/env bash
# Data Africano — 6 Saatlik Otomatik Güncelleme Betiği (06:00 · 12:00 · 18:00 · 00:00 TSİ)
# Crontab örneği (UTC: 03, 09, 15, 21):
# 0 3,9,15,21 * * * /path/to/data_africano_platform/backend/cron_sync.sh >> /var/log/data_africano_sync.log 2>&1
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

if [ -f "$ROOT_DIR/.env" ]; then
  set -a; source "$ROOT_DIR/.env"; set +a
fi

if [ -n "${API_FOOTBALL_KEY:-}" ]; then
  python3 "$SCRIPT_DIR/sync_pipeline.py" --mode api-football --season "${SEASON_YEAR:-2026}" --max-requests "${API_FOOTBALL_MAX_REQ:-22}"
elif [ -n "${OPEN_FEED_URL:-}" ]; then
  python3 "$SCRIPT_DIR/sync_pipeline.py" --mode open-url --input "$OPEN_FEED_URL"
elif [ -n "${TRANSFERMARKT_CSV:-}" ] && [ -f "$TRANSFERMARKT_CSV" ]; then
  python3 "$SCRIPT_DIR/sync_pipeline.py" --mode transfermarkt-csv --input "$TRANSFERMARKT_CSV"
else
  python3 "$SCRIPT_DIR/sync_pipeline.py" --mode packed
fi
