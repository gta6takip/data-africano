# Data Africano — %100 Ücretsiz Yayınlama Rehberi (GitHub + Cloudflare Pages · 6 Saatte 1 Sync)

Bu mimari **aylık $0 maliyetle**, **sınırsız ziyaretçi trafiğiyle** ve **6 saatte 1 (06:00 · 12:00 · 18:00 · 00:00 TSİ)** otomatik güncellenerek tamamen ücretsiz planlarda kalacak şekilde tasarlandı.

## 6 Saatte 1 Güncelleme Free Planda Güvenli mi? (Gerçek Kota Hesabı)
| Servis | Ücretsiz Plan Limiti | 6 Saatte 1 Kullanım (4/gün) | Kullanım Oranı |
| :--- | :--- | :--- | :--- |
| **Cloudflare Pages Trafik** | **Sınırsız** bant genişliği & istek | 174 KB Brotli statik paket | **%0 risk (Sınırsız)** |
| **Cloudflare Pages Build** | 500 deploy / ay | Maks. 120 deploy / ay *(veri değişmezse 0!)* | **≤ %24** |
| **GitHub Actions** | Public: **Sınırsız** / Private: 2.000 dk/ay | ~48 dk / ay | **%0 (Public) / %2.4 (Private)** |
| **API-Football v3** | 100 istek / gün | 22 istek × 4 = **88 istek / gün** | **%88 (12 istek güvenlik payı)** |

> **Önemli Not:** Otomasyonun gerçek oyuncu istatistiklerini kendiliğinden güncelleyebilmesi için GitHub Secrets'a ücretsiz bir **`API_FOOTBALL_KEY`** (veya açık veri sağlayan **`OPEN_FEED_URL`**) eklemeniz gerekir. Anahtar eklenmezse otomasyon güvenle çalışır ancak mevcut 6.927 oyunculu veri paketini korur ve boş yere Cloudflare build kotası tüketmez.

---

## Adım 1: GitHub Deposu Oluşturma
1. GitHub'da yeni bir depo oluşturun (ör. `data-africano`). **Public** açarsanız GitHub Actions dakikaları tamamen sınırsızdır.
2. `data-africano-github-ready.zip` içindeki tüm dosyaları depoya yükleyin.
3. **Settings → Actions → General → Workflow permissions** bölümünden **Read and write permissions** seçeneğini işaretleyin (botun güncellenen JSON'ı depoya yazabilmesi için).

## Adım 2: Cloudflare Pages Bağlantısı
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. `data-africano` deponuzu seçin.
3. Build ayarları:
   - **Framework preset:** `None`
   - **Build command:** *(boş bırakın)*
   - **Build output directory:** `public`
4. **Save and Deploy** butonuna tıklayın (~15 saniyede yayında!).

## Adım 3: 6 Saatte 1 Canlı Veri Anahtarını Bağlama
1. GitHub deponuzda **Settings → Secrets and variables → Actions → New repository secret** yolunu izleyin.
2. Aşağıdakilerden birini ekleyin:
   - `API_FOOTBALL_KEY`: [api-football.com](https://www.api-football.com/) ücretsiz anahtarınız (her 6 saatte 8 büyük ligin gol+asist liderleri + zaman dilimine göre lig kadro rotasyonu, günde maks. 88 istek).
   - *Veya* `OPEN_FEED_URL`: Güncel açık JSON / Transfermarkt CSV URL'si.
3. `.github/workflows/sync_6h.yml` her gün **06:00, 12:00, 18:00 ve 00:00 Türkiye Saati** ile otomatik çalışır; yalnızca gerçek veri değişikliği olduğunda commit atar ve Cloudflare Pages'i otomatik günceller.
