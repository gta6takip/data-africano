# Data Africano — Afrika Futbolu Scouting & İstatistik Terminali (v2)

Dünya genelinde futbol oynayan **54 Afrika ülkesi (CAF / AU)** vatandaşı ve **Afrika pasaportlu (çifte vatandaş)** 6.927+ futbolcuyu takip eden, editoryal tasarımlı, **%100 ücretsiz (Cloudflare Pages + GitHub Actions)** çalışacak şekilde optimize edilmiş scouting platformu.

## Klasör Yapısı
- `public/`: Cloudflare Pages'e doğrudan yayınlanan statik web uygulaması (sıfır build adımı).
  - `public/index.html` — Hafif (31 KB) semantik arayüz iskeleti
  - `public/assets/app.css` — Anti-AI-Slop editoryal tasarım sistemi (Tailwind runtime yok)
  - `public/assets/app.js` — 0ms istemci-taraflı arama, filtre, 6.927 oyunculu VS kıyaslama, analitik ve X kart stüdyosu
  - `public/data/players.packed.json` — Sözlük-sıkıştırılmış tüm veri seti (~174 KB Brotli)
  - `public/data/meta.json` — Son 12 saatlik eşitleme zamanı ve özet metrikler
  - `public/_headers` — Cloudflare CDN önbellek (`s-maxage=43200`) ve güvenlik başlıkları
- `backend/`:
  - `backend/africa_countries.py` — 54 Afrika ülkesi taksonomisi ve çifte pasaport eşleştirme motoru
  - `backend/sync_pipeline.py` — API-Football v3, Transfermarkt CSV ve paketli CDN çıktısı (+ opsiyonel Supabase senkronizasyonu)
  - `backend/api_server.py` — İsteğe bağlı yerel FastAPI sunucusu
  - `backend/cron_sync.sh` — 12 saatlik otomatik eşitleme betiği
- `.github/workflows/sync_12h.yml` — Her 12 saatte bir (`0 */12 * * *`) çalışan GitHub Actions iş akışı
- `supabase/schema.sql` — İsteğe bağlı PostgreSQL + RLS şeması (kullanıcı takip listesi / canlı API için)
- `DEPLOY_GUIDE.md` — Adım adım ücretsiz GitHub + Cloudflare Pages + opsiyonel Supabase kurulum rehberi

## Yerel Önizleme
```bash
# Node ile (kurulum gerektirmez):
npx serve public

# Veya FastAPI ile:
pip install -r requirements.txt
uvicorn backend.api_server:app --host 0.0.0.0 --port 8000
```
Detaylı ücretsiz yayınlama adımları için `DEPLOY_GUIDE.md` dosyasına bakın.
