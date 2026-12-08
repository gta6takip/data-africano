/* ==========================================================================
   DATA AFRICANO v3 — Interactive African Scouting Engine
   Features inspired by Transfermarkt, Ofsayt, Flashscore, Squawka & Sofascore:
   - 3 Curated African Themes: original | alternative | dark
   - 3 Column Lenses (Genel / Hücum / Profil) + Ferah/Kompakt + Zebra toggles
   - Squawka-style 2-or-3 Player Comparison Matrix with Total / Per-Match mode
   - Sofascore-style Tactical Pitch SVG + Same-Position Percentile Bars
   - Clickable Relational Scouting (Country & Club jump filters)
   ========================================================================== */
(() => {
  'use strict';

  const NATION_COLORS = {
    'Fildişi Sahili': ['#D96B27', '#F4EFE6', '#147A42'],
    'Fas': ['#B91C1C', '#15803D', '#B91C1C'],
    'Nijerya': ['#15803D', '#F4EFE6', '#15803D'],
    'Senegal': ['#15803D', '#EAB308', '#DC2626'],
    'Mısır': ['#B91C1C', '#F4EFE6', '#171A17'],
    'Kamerun': ['#15803D', '#DC2626', '#EAB308'],
    'Gana': ['#DC2626', '#EAB308', '#15803D'],
    'Cezayir': ['#15803D', '#F4EFE6', '#DC2626'],
    'Mali': ['#15803D', '#EAB308', '#DC2626'],
    'Gine': ['#DC2626', '#EAB308', '#15803D'],
    'Kongo DC': ['#1D4ED8', '#EAB308', '#DC2626'],
    'Kongo Cumhuriyeti': ['#15803D', '#EAB308', '#DC2626'],
    'Gambiya': ['#DC2626', '#1D4ED8', '#15803D'],
    'Tunus': ['#E70013', '#FFFFFF', '#E70013'],
    'Güney Afrika': ['#007A4D', '#FFB612', '#DE3831'],
    'Angola': ['#CE1126', '#111111', '#FFCE00'],
    'Burkina Faso': ['#EF2B2D', '#009E49', '#FCD116'],
    'Gabon': ['#009E60', '#FCD116', '#3A75C4'],
    'Togo': ['#006A4E', '#FFCE00', '#D21034'],
    'Benin': ['#008751', '#FCD116', '#E8112D'],
    'Yeşil Burun Adaları': ['#003893', '#FFFFFF', '#CF2027'],
    'Eritre': ['#12AD2B', '#EA0437', '#4189DD'],
    'Sierra Leone': ['#1EB53A', '#FFFFFF', '#0072C6'],
    'Zambiya': ['#198A00', '#DE2010', '#EF7D00'],
    'Zimbabve': ['#006400', '#FFD200', '#D40000'],
    'Kenya': ['#111111', '#BB0000', '#006600'],
    'Uganda': ['#111111', '#FCDC04', '#D90000'],
    'Tanzanya': ['#1EB53A', '#111111', '#00A3DD'],
    'Sudan': ['#D21034', '#FFFFFF', '#007229'],
    'Libya': ['#E70013', '#111111', '#239E46'],
    'Mozambik': ['#007168', '#111111', '#FCE100'],
    'Ekvator Ginesi': ['#3E9A00', '#FFFFFF', '#E32118'],
    'Gine-Bissau': ['#CE1126', '#FCD116', '#009E49'],
    'Komorlar': ['#3D8E33', '#FFC61E', '#3A75C4'],
    'Madagaskar': ['#FFFFFF', '#FC3D32', '#007E3A'],
    'Moritanya': ['#00A95C', '#FFD700', '#D01C1F'],
    'Orta Afrika Cumhuriyeti': ['#003082', '#FFFFFF', '#289728']
  };

  const LEAGUE_FLAG_RULES = [
    { keys: ['premier league', 'championship', 'league one', 'league two', 'england', 'national league'], cols: ['#CF142B', '#FFFFFF', '#00247D'], dir: 'row' },
    { keys: ['la liga', 'laliga', 'segunda', 'spain', 'primera federación'], cols: ['#AA151B', '#F1BF00', '#AA151B'], dir: 'col' },
    { keys: ['ligue 1', 'ligue 2', 'national', 'france', 'championnat'], cols: ['#002395', '#FFFFFF', '#ED2939'], dir: 'row' },
    { keys: ['bundesliga', 'regionalliga', '3. liga', 'germany', 'oberliga'], cols: ['#111111', '#DD0000', '#FFCE00'], dir: 'col' },
    { keys: ['serie a', 'serie b', 'serie c', 'serie d', 'italy', 'primavera'], cols: ['#009246', '#FFFFFF', '#CE2B37'], dir: 'row' },
    { keys: ['süper lig', '1. lig', '1.lig', 'tff', 'turkey', 'türkiye'], cols: ['#E30A17', '#FFFFFF', '#E30A17'], dir: 'row' },
    { keys: ['eredivisie', 'keuken', 'netherlands'], cols: ['#AE1C28', '#FFFFFF', '#21468B'], dir: 'col' },
    { keys: ['liga portugal', 'portugal', 'segunda liga', 'liga 3', 'liga revelação'], cols: ['#006600', '#FF0000', '#FF0000'], dir: 'row' },
    { keys: ['jupiler', 'challenger pro', 'belgium'], cols: ['#111111', '#FAE042', '#ED2939'], dir: 'row' },
    { keys: ['swiss', 'challenge league', 'switzerland'], cols: ['#D52B1E', '#FFFFFF', '#D52B1E'], dir: 'row' },
    { keys: ['saudi', 'roshn'], cols: ['#006C35', '#FFFFFF', '#006C35'], dir: 'row' },
    { keys: ['mls', 'usl', 'united states', 'major league'], cols: ['#3C3B6E', '#FFFFFF', '#B22234'], dir: 'col' },
    { keys: ['scottish', 'scotland'], cols: ['#005EB8', '#FFFFFF', '#005EB8'], dir: 'row' },
    { keys: ['austria', 'admiral'], cols: ['#ED2939', '#FFFFFF', '#ED2939'], dir: 'col' },
    { keys: ['denmark', 'superliga'], cols: ['#C60C30', '#FFFFFF', '#C60C30'], dir: 'row' },
    { keys: ['sweden', 'allsvenskan', 'superettan'], cols: ['#006AA7', '#FECC00', '#006AA7'], dir: 'row' },
    { keys: ['norway', 'eliteserien', 'obos'], cols: ['#BA0C2F', '#FFFFFF', '#00205B'], dir: 'row' },
    { keys: ['greece', 'super league 1'], cols: ['#0D5EAF', '#FFFFFF', '#0D5EAF'], dir: 'col' },
    { keys: ['poland', 'ekstraklasa'], cols: ['#FFFFFF', '#FFFFFF', '#DC143C'], dir: 'col' },
    { keys: ['chinese'], cols: ['#DE2910', '#FFDE00', '#DE2910'], dir: 'row' },
    { keys: ['morocco', 'botola'], cols: ['#C1272D', '#006233', '#C1272D'], dir: 'row' },
    { keys: ['egypt', 'egyptian'], cols: ['#CE1126', '#FFFFFF', '#111111'], dir: 'col' },
    { keys: ['south africa', 'betway', 'dstv', 'psl'], cols: ['#007A4D', '#FFB612', '#DE3831'], dir: 'col' }
  ];

  const LEAGUE_NORM = {
    'LaLiga': 'La Liga',
    'LaLiga2': 'La Liga 2',
    '1.Lig': '1. Lig',
    'İsviçre Süper Ligi': 'Swiss Super League',
    'Superligaen': 'Superliga'
  };

  // Tactical pitch coordinates (viewBox 0 0 120 160, attacking upward)
  const PITCH_COORDS = {
    'ST': [60, 26], 'CF': [60, 32], 'FW': [60, 28],
    'LW': [24, 38], 'RW': [96, 38], 'LM': [22, 74], 'RM': [98, 74],
    'CAM': [60, 56], 'CM': [60, 82], 'DM': [60, 104], 'MF': [60, 82],
    'LB': [22, 120], 'RB': [98, 120], 'CB': [60, 124], 'DF': [60, 124],
    'GK': [60, 146]
  };

  const QUICK_NATIONS = ['Nijerya', 'Fas', 'Senegal', 'Fildişi Sahili', 'Cezayir', 'Kamerun', 'Gana', 'Kongo DC'];

  const state = {
    players: [],
    byId: new Map(),
    generatedAt: null,
    activeTab: 'database',
    theme: 'original',      // 'original' | 'alternative' | 'dark'
    colMode: 'overview',    // 'overview' | 'attack' | 'profile'
    compact: false,         // Ferah (false) vs Kompakt (true)
    zebra: true,
    search: '',
    country: '',
    league: '',
    posGroup: '',
    u23Only: false,
    passportFilter: 'all',
    minGoals: 0,
    minAssists: 0,
    maxAge: 42,
    sortBy: 'goals_desc',
    page: 1,
    pageSize: 50,
    shortlist: new Set(),
    compareA: 'tm-349066',
    compareB: 'tm-406040',
    compareC: 'tm-388165',
    showThirdPlayer: false,
    compareMode: 'total',   // 'total' | 'per_match'
    modalPlayerId: null
  };

  let compareChartInstance = null;
  let nationChartInstance = null;
  let leagueChartInstance = null;
  let searchDebounce = null;

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = (v, suf = '') => (v === null || v === undefined || Number.isNaN(v) ? '—' : `${v}${suf}`);
  const numOr = (v, fb = -1) => (typeof v === 'number' && !Number.isNaN(v) ? v : fb);

  function calcGA(p) {
    if (typeof p.goals !== 'number' && typeof p.assists !== 'number') return null;
    return (p.goals || 0) + (p.assists || 0);
  }

  function calcEff(p) {
    const ga = calcGA(p);
    if (ga === null || !p.matches || p.matches < 3) return null;
    return ga / p.matches;
  }

  function showToast(msg) {
    const box = $('toastBox');
    box.textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(box._t);
    box._t = setTimeout(() => box.classList.add('hidden'), 2600);
  }

  function formatDateTr(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /* ========================================================================
     3-THEME ENGINE: Orijinal · Alternatif · Koyu
     ======================================================================== */
  function applyTheme(themeName, persist = true) {
    const valid = ['original', 'alternative', 'dark'].includes(themeName) ? themeName : 'original';
    state.theme = valid;
    document.documentElement.setAttribute('data-theme', valid);
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setTheme === valid);
    });
    if (persist) {
      try { localStorage.setItem('da_theme_v3', valid); } catch (_) {}
    }
    if (state.activeTab === 'compare') renderCompare();
    if (state.activeTab === 'analytics') renderAnalytics();
  }

  /* ========================================================================
     DATA UNPACKING & INITIALIZATION
     ======================================================================== */
  function unpackPayload(data) {
    if (data && data.v === 2 && Array.isArray(data.rows) && data.dicts) {
      const { countries, leagues, posGroups, sources } = data.dicts;
      const list = data.rows.map(r => {
        const country = countries[r[3]] || 'Bilinmiyor';
        const isDual = r[5] === 1;
        const league = LEAGUE_NORM[leagues[r[7]]] || leagues[r[7]] || 'Küresel Lig';
        const primaryNationality = r[2] || country;
        const p = {
          id: r[0], name: r[1], primaryNationality, country, code: r[4] || '',
          passportType: isDual ? 'dual_passport' : 'primary',
          secondPassports: isDual ? [country] : [],
          club: r[6] || 'Bilinmiyor', league,
          pos: r[8] || 'CM', posGroup: posGroups[r[9]] || 'Orta Saha',
          age: r[10], marketValueM: r[11], heightCm: r[12], foot: r[13],
          matches: r[14], goals: r[15], assists: r[16], minutes: r[17],
          shots: r[18], sot: r[19], passPct: r[20], chances: r[21], dribbles: r[22], rating: r[23],
          source: sources[r[24]] || 'Transfermarkt',
          note: r[25] || (isDual ? `Birincil uyruk: ${primaryNationality} · Afrika pasaportu: ${country}` : `${country} scouting veritabanı kaydı.`)
        };
        p._hay = `${p.name} ${p.club} ${p.country} ${p.league} ${p.pos} ${p.primaryNationality}`.toLocaleLowerCase('tr');
        return p;
      });
      return { list, generatedAt: data.generatedAt || null };
    }

    const rawList = Array.isArray(data) ? data : (Array.isArray(data?.players) ? data.players : []);
    const list = rawList.map((it, idx) => {
      const country = it.country || it.african_country || 'Bilinmiyor';
      const league = LEAGUE_NORM[it.league] || it.league || 'Küresel Lig';
      const passportType = it.passportType || it.passport_type || 'primary';
      const primaryNationality = it.primaryNationality || it.primary_nationality || country;
      const p = {
        id: it.id || `p-${idx}`, name: it.name || 'İsimsiz', primaryNationality, country,
        code: it.code || it.country_code || country.slice(0, 3).toUpperCase(),
        passportType, secondPassports: it.secondPassports || it.second_passports || [],
        club: it.club || 'Bilinmiyor', league, pos: it.pos || 'CM',
        posGroup: it.posGroup || it.pos_group || 'Orta Saha',
        age: Number(it.age) || 22,
        marketValueM: it.marketValueM ?? it.market_value_m ?? null,
        heightCm: it.heightCm ?? it.height_cm ?? null, foot: it.foot ?? null,
        matches: it.matches ?? null, goals: it.goals ?? null, assists: it.assists ?? null,
        minutes: it.minutes ?? null, shots: it.shots ?? null, sot: it.sot ?? null,
        passPct: it.passPct ?? it.pass_pct ?? null, chances: it.chances ?? null,
        dribbles: it.dribbles ?? null, rating: it.rating ?? null,
        source: it.source || 'Data Africano', note: it.note || ''
      };
      p._hay = `${p.name} ${p.club} ${p.country} ${p.league} ${p.pos} ${p.primaryNationality}`.toLocaleLowerCase('tr');
      return p;
    });
    return { list, generatedAt: data?.generated_at || data?.generatedAt || new Date().toISOString() };
  }

  function setPlayers(list, generatedAt, sourceLabel) {
    state.players = list;
    state.byId = new Map(list.map(p => [p.id, p]));
    state.generatedAt = generatedAt || new Date().toISOString();

    if (!state.byId.has(state.compareA) && list[0]) state.compareA = list[0].id;
    if (!state.byId.has(state.compareB) && list[1]) state.compareB = list[1].id;
    if (!state.byId.has(state.compareC) && list[2]) state.compareC = list[2].id;

    const u23Total = list.filter(p => p.age <= 23).length;
    const dualTotal = list.filter(p => p.passportType === 'dual_passport').length;

    $('navTotalBadge').textContent = list.length >= 1000 ? `${(list.length / 1000).toFixed(1)}K` : String(list.length);
    $('sidebarU23Count').textContent = u23Total.toLocaleString('tr-TR');
    $('headerSyncTime').textContent = '6s · Güncel';
    $('quickSyncBtn').title = `Son eşitleme: ${formatDateTr(state.generatedAt)} (06:00 · 12:00 · 18:00 · 00:00 TSİ)`;
    $('syncPanelTimestamp').textContent = formatDateTr(state.generatedAt);
    $('syncCountsLabel').textContent = `${list.length.toLocaleString('tr-TR')} / ${dualTotal.toLocaleString('tr-TR')}`;
    if (sourceLabel) $('backendStatusBadge').textContent = sourceLabel;

    populateFilterDropdowns();
    renderQuickNations();
    syncCompareInputs();
    renderDatabase();
    if (state.activeTab === 'compare') renderCompare();
    if (state.activeTab === 'analytics') renderAnalytics();
    if (state.activeTab === 'shortlist') renderShortlist();
  }

  async function loadInitialFeed(bustCache = false) {
    const loading = $('loadingBanner');
    loading.classList.remove('hidden');
    try {
      const url = bustCache ? `data/players.packed.json?t=${Date.now()}` : 'data/players.packed.json';
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const { list, generatedAt } = unpackPayload(data);
      loading.classList.add('hidden');
      setPlayers(list, generatedAt, 'CDN PACKED (6S)');
      if (bustCache) showToast(`Veri akışı yenilendi · ${list.length.toLocaleString('tr-TR')} oyuncu aktif.`);
    } catch (err) {
      loading.innerHTML = `Veri paketi yüklenemedi (${esc(err.message)}).`;
    }
  }

  /* ========================================================================
     UI HELPERS (Flags, Sofascore-style Score Pill, Tactical Pitch SVG)
     ======================================================================== */
  function nationFlagHtml(country) {
    const cols = NATION_COLORS[country] || ['#146C43', '#D99B26', '#BA4527'];
    return `<span class="flag-bar" aria-hidden="true"><span style="background:${cols[0]}"></span><span style="background:${cols[1]}"></span><span style="background:${cols[2]}"></span></span>`;
  }

  function leagueFlagHtml(league) {
    const low = String(league || '').toLowerCase();
    if (['premier league', 'championship', 'league one', 'league two', 'england', 'national league'].some(k => low.includes(k))) {
      return `<svg class="flag-svg" style="width:14px;height:10px;" viewBox="0 0 16 11" aria-hidden="true"><rect width="16" height="11" fill="#FFFFFF"/><rect x="6.6" width="2.8" height="11" fill="#CF142B"/><rect y="4.1" width="16" height="2.8" fill="#CF142B"/></svg>`;
    }
    if (['süper lig', '1. lig', '1.lig', 'tff', 'turkey', 'türkiye'].some(k => low.includes(k))) {
      return `<svg class="flag-svg" style="width:14px;height:10px;" viewBox="0 0 16 11" aria-hidden="true"><rect width="16" height="11" fill="#E30A17"/><circle cx="6.2" cy="5.5" r="2.7" fill="#FFFFFF"/><circle cx="7.0" cy="5.5" r="2.1" fill="#E30A17"/><polygon points="10.2,4.1 10.6,5.2 11.7,5.2 10.8,5.9 11.1,7.0 10.2,6.3 9.3,7.0 9.6,5.9 8.7,5.2 9.8,5.2" fill="#FFFFFF"/></svg>`;
    }
    for (const rule of LEAGUE_FLAG_RULES) {
      if (rule.keys.some(k => low.includes(k))) {
        return `<span class="flag-bar ${rule.dir === 'col' ? 'col' : ''}" aria-hidden="true"><span style="background:${rule.cols[0]}"></span><span style="background:${rule.cols[1]}"></span><span style="background:${rule.cols[2]}"></span></span>`;
      }
    }
    return '';
  }

  // Sofascore-inspired intuitive pill: shows Rating if present, else G+A per match efficiency
  function scoutScorePillHtml(p) {
    if (typeof p.rating === 'number' && !Number.isNaN(p.rating)) {
      const cls = p.rating >= 7.35 ? 'score-elite' : (p.rating >= 7.0 ? 'score-good' : 'score-base');
      return `<span class="score-pill ${cls}" title="Maç Reytingi">${p.rating.toFixed(2)}</span>`;
    }
    const eff = calcEff(p);
    if (eff !== null && eff > 0) {
      const cls = eff >= 0.65 ? 'score-elite' : (eff >= 0.35 ? 'score-good' : 'score-base');
      return `<span class="score-pill ${cls}" title="Maç Başı Gol + Asist Verimi">${eff.toFixed(2)}</span>`;
    }
    return `<span class="stat-muted">—</span>`;
  }

  function buildPitchSvg(pos) {
    const [cx, cy] = PITCH_COORDS[pos] || [60, 80];
    return `
      <svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="6" y="6" width="108" height="148" rx="4" stroke="var(--pitch-line)" stroke-width="1.4"/>
        <line x1="6" y1="80" x2="114" y2="80" stroke="var(--pitch-line)" stroke-width="1.2"/>
        <circle cx="60" cy="80" r="16" stroke="var(--pitch-line)" stroke-width="1.2"/>
        <circle cx="60" cy="80" r="1.8" fill="var(--pitch-line)"/>
        <rect x="28" y="6" width="64" height="24" stroke="var(--pitch-line)" stroke-width="1.2"/>
        <rect x="42" y="6" width="36" height="10" stroke="var(--pitch-line)" stroke-width="1"/>
        <rect x="28" y="130" width="64" height="24" stroke="var(--pitch-line)" stroke-width="1.2"/>
        <rect x="42" y="144" width="36" height="10" stroke="var(--pitch-line)" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="rgba(240, 180, 59, 0.28)"/>
        <circle cx="${cx}" cy="${cy}" r="7.5" fill="#F0B43B" stroke="#121915" stroke-width="1.8"/>
      </svg>
    `;
  }

  function renderQuickNations() {
    $('quickNationsRow').innerHTML = QUICK_NATIONS.map(n => `
      <button type="button" class="mini-chip ${state.country === n ? 'active' : ''}" data-quick-country="${esc(n)}">
        ${nationFlagHtml(n)}<span>${esc(n)}</span>
      </button>
    `).join('');
  }

  function populateFilterDropdowns() {
    const cCounts = new Map();
    const lCounts = new Map();
    for (const p of state.players) {
      cCounts.set(p.country, (cCounts.get(p.country) || 0) + 1);
      lCounts.set(p.league, (lCounts.get(p.league) || 0) + 1);
    }

    const countries = [...cCounts.keys()].sort((a, b) => a.localeCompare(b, 'tr'));
    const leagues = [...lCounts.keys()].sort((a, b) => (lCounts.get(b) - lCounts.get(a)) || a.localeCompare(b, 'tr'));

    const cSel = $('countryFilter');
    cSel.innerHTML = `<option value="">Tüm Ülkeler (${countries.length})</option>` +
      countries.map(c => `<option value="${esc(c)}">${esc(c)} (${cCounts.get(c)})</option>`).join('');
    cSel.value = state.country;

    const lSel = $('leagueFilter');
    lSel.innerHTML = `<option value="">Tüm Ligler (${leagues.length})</option>` +
      leagues.map(l => `<option value="${esc(l)}">${esc(l)} (${lCounts.get(l)})</option>`).join('');
    lSel.value = state.league;
  }

  /* ========================================================================
     FILTERING, SPOTLIGHTS & DYNAMIC 3-LENS TABLE
     ======================================================================== */
  function getFilteredPlayers() {
    const q = state.search.trim().toLocaleLowerCase('tr');
    const out = [];
    for (const p of state.players) {
      if (state.u23Only && p.age > 23) continue;
      if (state.passportFilter === 'primary' && p.passportType !== 'primary') continue;
      if (state.passportFilter === 'dual_passport' && p.passportType !== 'dual_passport') continue;
      if (state.country && p.country !== state.country) continue;
      if (state.league && p.league !== state.league) continue;
      if (state.posGroup && p.posGroup !== state.posGroup) continue;
      if (state.minGoals > 0 && numOr(p.goals, 0) < state.minGoals) continue;
      if (state.minAssists > 0 && numOr(p.assists, 0) < state.minAssists) continue;
      if (p.age > state.maxAge) continue;
      if (q && !p._hay.includes(q)) continue;
      out.push(p);
    }

    out.sort((a, b) => {
      switch (state.sortBy) {
        case 'goals_desc': return numOr(b.goals) - numOr(a.goals) || numOr(b.marketValueM) - numOr(a.marketValueM);
        case 'ga_desc': return numOr(calcGA(b)) - numOr(calcGA(a)) || numOr(b.marketValueM) - numOr(a.marketValueM);
        case 'eff_desc': return numOr(calcEff(b)) - numOr(calcEff(a)) || numOr(b.goals) - numOr(a.goals);
        case 'assists_desc': return numOr(b.assists) - numOr(a.assists) || numOr(b.goals) - numOr(a.goals);
        case 'value_desc': return numOr(b.marketValueM) - numOr(a.marketValueM) || numOr(b.goals) - numOr(a.goals);
        case 'rating_desc': return numOr(b.rating) - numOr(a.rating) || numOr(b.goals) - numOr(a.goals);
        case 'age_asc': return a.age - b.age || numOr(b.marketValueM) - numOr(a.marketValueM);
        case 'minutes_desc': return numOr(b.matches) - numOr(a.matches) || numOr(b.minutes) - numOr(a.minutes);
        default: return 0;
      }
    });
    return out;
  }

  function renderSpotlights(pool) {
    const src = pool.length ? pool : state.players;
    if (!src.length) return;

    const topScorer = [...src].sort((a, b) => numOr(b.goals) - numOr(a.goals))[0];
    const topU23 = [...src].filter(p => p.age <= 23).sort((a, b) => numOr(b.marketValueM) - numOr(a.marketValueM) || numOr(b.goals) - numOr(a.goals))[0] || topScorer;
    const topDual = [...src].filter(p => p.passportType === 'dual_passport').sort((a, b) => numOr(calcGA(b)) - numOr(calcGA(a)))[0] || topScorer;

    const cards = [
      { tag: 'EN GOLCÜ', ico: 'i-flame', p: topScorer, metric: `${fmt(topScorer.goals)} Gol`, color: 'var(--accent)' },
      { tag: 'EN DEĞERLİ U23', ico: 'i-bolt', p: topU23, metric: topU23.marketValueM ? `€${topU23.marketValueM}M` : `${topU23.age} yaş`, color: 'var(--gold)' },
      { tag: 'ÇİFTE PASAPORT', ico: 'i-passport', p: topDual, metric: `${fmt(calcGA(topDual))} G+A`, color: 'var(--clay)' }
    ];

    $('spotlightStrip').innerHTML = cards.map(c => `
      <button type="button" class="panel spot-card" data-open-player="${esc(c.p.id)}">
        <span class="spot-eyebrow"><svg class="ico ico-xs" style="color:${c.color};"><use href="#${c.ico}"/></svg><span>${c.tag}</span></span>
        <span class="spot-name">${esc(c.p.name)}</span>
        <span class="spot-meta">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.p.club)}</span>
          <span class="spot-stat" style="color:${c.color};">${c.metric}</span>
        </span>
      </button>
    `).join('');
  }

  function renderActiveChips() {
    const chips = [];
    if (state.search.trim()) chips.push({ key: 'search', label: `Arama: "${state.search.trim()}"` });
    if (state.u23Only) chips.push({ key: 'u23', label: 'U23 (≤ 23 Yaş)' });
    if (state.passportFilter === 'primary') chips.push({ key: 'passport', label: 'Afrika Milli' });
    if (state.passportFilter === 'dual_passport') chips.push({ key: 'passport', label: 'Çifte Pasaport' });
    if (state.country) chips.push({ key: 'country', label: `Ülke: ${state.country}` });
    if (state.league) chips.push({ key: 'league', label: `Lig: ${state.league}` });
    if (state.posGroup) chips.push({ key: 'pos', label: `Mevki: ${state.posGroup}` });
    if (state.minGoals > 0) chips.push({ key: 'minGoals', label: `Gol ≥ ${state.minGoals}` });
    if (state.minAssists > 0) chips.push({ key: 'minAssists', label: `Asist ≥ ${state.minAssists}` });
    if (state.maxAge < 42) chips.push({ key: 'maxAge', label: `Yaş ≤ ${state.maxAge}` });

    const row = $('activeChipsRow');
    if (!chips.length) { row.classList.add('hidden'); row.innerHTML = ''; return; }
    row.classList.remove('hidden');
    row.innerHTML = chips.map(c => `
      <span class="filter-chip">
        <span>${esc(c.label)}</span>
        <button type="button" data-clear-chip="${c.key}" aria-label="Filtreyi kaldır">×</button>
      </span>
    `).join('');
  }

  function renderTableHeader() {
    const thSort = (col, label, align = 'col-right') =>
      `<th class="${align} sortable ${state.sortBy === col ? 'sort-active' : ''}" data-sort-col="${col}">${label}</th>`;

    if (state.colMode === 'attack') {
      $('desktopTableHead').innerHTML = `<tr>
        <th>Oyuncu</th>
        <th class="col-center">Mevki</th>
        ${thSort('minutes_desc', 'Maç')}
        <th class="col-right">Dakika</th>
        ${thSort('goals_desc', 'Gol')}
        ${thSort('assists_desc', 'Asist')}
        ${thSort('ga_desc', 'G+A')}
        ${thSort('eff_desc', 'G+A / Maç')}
        <th class="col-right">Şut / İsb.</th>
        <th class="col-right">Pas %</th>
        <th class="col-right">İşlem</th>
      </tr>`;
    } else if (state.colMode === 'profile') {
      $('desktopTableHead').innerHTML = `<tr>
        <th>Oyuncu</th>
        <th>Birincil Uyruk</th>
        <th>Afrika Bağı</th>
        <th>Kulüp &amp; Lig</th>
        <th class="col-center">Mevki</th>
        <th class="col-center">Boy</th>
        <th class="col-center">Ayak</th>
        ${thSort('age_asc', 'Yaş', 'col-center')}
        ${thSort('value_desc', 'Değer')}
        <th class="col-right">İşlem</th>
      </tr>`;
    } else {
      $('desktopTableHead').innerHTML = `<tr>
        <th>Oyuncu</th>
        <th>Ülke</th>
        <th>Kulüp &amp; Lig</th>
        <th class="col-center">Mevki</th>
        ${thSort('age_asc', 'Yaş', 'col-center')}
        ${thSort('minutes_desc', 'Maç')}
        ${thSort('goals_desc', 'Gol')}
        ${thSort('assists_desc', 'Asist')}
        ${thSort('value_desc', 'Değer')}
        ${thSort('eff_desc', 'Verim')}
        <th class="col-right">İşlem</th>
      </tr>`;
    }
  }

  function rankBadgeHtml(rank, small = false) {
    const tier = rank === 1 ? 'rank-1' : (rank === 2 ? 'rank-2' : (rank === 3 ? 'rank-3' : ''));
    return `<span class="rank-badge ${tier} ${small ? 'rank-sm' : ''}">${rank}</span>`;
  }

  function playerCellHtml(p, rank) {
    const isU23 = p.age <= 23;
    const isDual = p.passportType === 'dual_passport';
    return `
      <div class="player-cell">
        ${rankBadgeHtml(rank)}
        <div style="min-width:0;">
          <div class="player-name-row">
            <span class="player-name">${esc(p.name)}</span>
            ${isU23 ? '<span class="tag tag-u23">U23</span>' : ''}
            ${isDual ? `<span class="tag tag-dual" title="Birincil: ${esc(p.primaryNationality)} → Afrika: ${esc(p.country)}">ÇP</span>` : ''}
          </div>
          ${isDual ? `<div class="player-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.primaryNationality)} → ${esc(p.country)}</div>` : ''}
        </div>
      </div>
    `;
  }

  function actionCellHtml(p) {
    const isStarred = state.shortlist.has(p.id);
    return `
      <div class="row-actions">
        <button type="button" class="star-btn ${isStarred ? 'starred' : ''}" data-action="star" data-id="${esc(p.id)}" title="Takip listesi" aria-label="Takip">
          <svg class="ico ico-sm" style="fill:${isStarred ? 'currentColor' : 'none'};"><use href="#i-bookmark"/></svg>
        </button>
        <button type="button" class="btn btn-ghost btn-xs" data-action="compare" data-id="${esc(p.id)}" title="Matris kıyaslama">
          <svg class="ico ico-xs"><use href="#i-vs"/></svg><span>VS</span>
        </button>
        <button type="button" class="btn btn-primary btn-xs" data-action="open" data-id="${esc(p.id)}">
          <span>Dosya</span><svg class="ico ico-xs"><use href="#i-open"/></svg>
        </button>
      </div>
    `;
  }

  function renderDatabase() {
    const filtered = getFilteredPlayers();
    let totalGoals = 0, u23Count = 0;
    const nations = new Set(), leagues = new Set();

    for (const p of filtered) {
      if (typeof p.goals === 'number') totalGoals += p.goals;
      if (p.age <= 23) u23Count++;
      nations.add(p.country);
      leagues.add(p.league);
    }

    $('kpiTotalPlayers').textContent = filtered.length.toLocaleString('tr-TR');
    $('kpiU23Count').textContent = u23Count.toLocaleString('tr-TR');
    $('kpiTotalGoals').textContent = totalGoals.toLocaleString('tr-TR');
    $('kpiCoverage').textContent = `${nations.size} / ${leagues.size}`;
    $('filterResultCount').textContent = `${filtered.length.toLocaleString('tr-TR')} oyuncu`;

    renderSpotlights(filtered);
    renderActiveChips();
    renderQuickNations();

    const tablePanel = $('desktopTablePanel');
    const tbody = $('desktopTableBody');
    const mobileBox = $('mobileCardsContainer');
    const emptyBox = $('emptyStateBox');
    const pagBar = $('paginationBar');

    if (!filtered.length) {
      tablePanel.classList.add('hidden');
      mobileBox.innerHTML = '';
      emptyBox.classList.remove('hidden');
      pagBar.classList.add('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    tablePanel.classList.remove('hidden');
    pagBar.classList.remove('hidden');

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.pageSize);

    $('pageInfoText').textContent = `${startIdx + 1}–${Math.min(startIdx + pageRows.length, filtered.length)} / ${filtered.length.toLocaleString('tr-TR')} · Sayfa ${state.page} / ${totalPages}`;
    $('prevPageBtn').disabled = state.page <= 1;
    $('nextPageBtn').disabled = state.page >= totalPages;

    const tbl = $('scoutTableEl');
    tbl.classList.toggle('compact', state.compact);
    tbl.classList.toggle('zebra', state.zebra);
    renderTableHeader();

    tbody.innerHTML = pageRows.map((p, idx) => {
      const rank = startIdx + idx + 1;
      if (state.colMode === 'attack') {
        const ga = calcGA(p);
        const eff = calcEff(p);
        const shotTxt = (p.shots !== null) ? `${p.shots} / ${p.sot ?? '—'}` : '—';
        return `<tr data-open-player="${esc(p.id)}">
          <td>${playerCellHtml(p, rank)}</td>
          <td class="col-center"><span class="tag tag-pos">${esc(p.pos)}</span></td>
          <td class="col-right num">${fmt(p.matches)}</td>
          <td class="col-right num">${fmt(p.minutes)}</td>
          <td class="col-right ${p.goals > 0 ? 'stat-goals' : 'num stat-muted'}">${fmt(p.goals)}</td>
          <td class="col-right num">${fmt(p.assists)}</td>
          <td class="col-right num" style="font-weight:700;">${fmt(ga)}</td>
          <td class="col-right">${eff !== null ? `<span class="score-pill ${eff >= 0.65 ? 'score-elite' : (eff >= 0.35 ? 'score-good' : 'score-base')}">${eff.toFixed(2)}</span>` : '<span class="stat-muted">—</span>'}</td>
          <td class="col-right num">${shotTxt}</td>
          <td class="col-right num">${p.passPct ? `%${p.passPct}` : '—'}</td>
          <td class="col-right" style="white-space:nowrap;">${actionCellHtml(p)}</td>
        </tr>`;
      }

      if (state.colMode === 'profile') {
        return `<tr data-open-player="${esc(p.id)}">
          <td>${playerCellHtml(p, rank)}</td>
          <td>${esc(p.primaryNationality)}</td>
          <td style="white-space:nowrap;">
            <button type="button" class="country-link" data-filter-country="${esc(p.country)}" title="Ülkeye filtrele">
              ${nationFlagHtml(p.country)}<span>${esc(p.country)}</span>
            </button>
          </td>
          <td class="club-cell">
            <div class="club-name" title="${esc(p.club)}">${esc(p.club)}</div>
            <div class="league-line">${leagueFlagHtml(p.league)}<span>${esc(p.league)}</span></div>
          </td>
          <td class="col-center"><span class="tag tag-pos">${esc(p.pos)}</span></td>
          <td class="col-center num">${p.heightCm ? `${p.heightCm} cm` : '—'}</td>
          <td class="col-center">${esc(p.foot || '—')}</td>
          <td class="col-center num">${p.age}</td>
          <td class="col-right ${p.marketValueM ? 'stat-mv' : 'num stat-muted'}">${p.marketValueM ? '€' + p.marketValueM + 'M' : '—'}</td>
          <td class="col-right" style="white-space:nowrap;">${actionCellHtml(p)}</td>
        </tr>`;
      }

      return `<tr data-open-player="${esc(p.id)}">
        <td>${playerCellHtml(p, rank)}</td>
        <td style="white-space:nowrap;">
          <button type="button" class="country-link" data-filter-country="${esc(p.country)}" title="Bu ülkeyi filtrele">
            ${nationFlagHtml(p.country)}<span>${esc(p.country)}</span>
          </button>
        </td>
        <td class="club-cell">
          <div class="club-name" title="${esc(p.club)}">${esc(p.club)}</div>
          <div class="league-line">${leagueFlagHtml(p.league)}<span>${esc(p.league)}</span></div>
        </td>
        <td class="col-center"><span class="tag tag-pos">${esc(p.pos)}</span></td>
        <td class="col-center num">${p.age}</td>
        <td class="col-right num">${fmt(p.matches)}</td>
        <td class="col-right ${p.goals > 0 ? 'stat-goals' : 'num stat-muted'}">${fmt(p.goals)}</td>
        <td class="col-right num">${fmt(p.assists)}</td>
        <td class="col-right ${p.marketValueM ? 'stat-mv' : 'num stat-muted'}">${p.marketValueM ? '€' + p.marketValueM + 'M' : '—'}</td>
        <td class="col-right">${scoutScorePillHtml(p)}</td>
        <td class="col-right" style="white-space:nowrap;">${actionCellHtml(p)}</td>
      </tr>`;
    }).join('');

    mobileBox.innerHTML = pageRows.map((p, idx) => {
      const rank = startIdx + idx + 1;
      const isStarred = state.shortlist.has(p.id);
      return `
        <article class="panel player-card" data-open-player="${esc(p.id)}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                ${rankBadgeHtml(rank, true)}
                <span class="tag tag-pos">${esc(p.pos)}</span>
                ${p.age <= 23 ? '<span class="tag tag-u23">U23</span>' : ''}
                ${p.passportType === 'dual_passport' ? '<span class="tag tag-dual">ÇP</span>' : ''}
                <span style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:var(--ink-2);">${nationFlagHtml(p.country)} ${esc(p.country)}</span>
              </div>
              <div class="font-display" style="font-weight:700;font-size:15.5px;">${esc(p.name)}</div>
              <div style="font-size:12px;color:var(--ink-3);margin-top:2px;">${esc(p.club)} · ${esc(p.league)} · ${p.age} yaş</div>
            </div>
            <button type="button" class="star-btn ${isStarred ? 'starred' : ''}" data-action="star" data-id="${esc(p.id)}" aria-label="Takip">
              <svg class="ico ico-sm" style="fill:${isStarred ? 'currentColor' : 'none'};"><use href="#i-bookmark"/></svg>
            </button>
          </div>
          <div class="player-card-stats">
            <div><small>Gol</small><strong style="color:var(--accent);">${fmt(p.goals)}</strong></div>
            <div><small>Asist</small><strong>${fmt(p.assists)}</strong></div>
            <div><small>Maç</small><strong>${fmt(p.matches)}</strong></div>
            <div><small>Değer</small><strong style="color:var(--clay);">${p.marketValueM ? '€' + p.marketValueM + 'M' : '—'}</strong></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" style="flex:1;" data-action="compare" data-id="${esc(p.id)}">Matris VS</button>
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-action="open" data-id="${esc(p.id)}">Dosya &amp; X Kartı</button>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ========================================================================
     SQUAWKA-STYLE 2 OR 3 PLAYER COMPARISON MATRIX
     ======================================================================== */
  function syncCompareInputs() {
    const pA = state.byId.get(state.compareA) || state.players[0];
    const pB = state.byId.get(state.compareB) || state.players[1];
    const pC = state.byId.get(state.compareC) || state.players[2];
    if (pA) $('compareSearchA').value = `${pA.name} (${pA.club})`;
    if (pB) $('compareSearchB').value = `${pB.name} (${pB.club})`;
    if (pC) $('compareSearchC').value = `${pC.name} (${pC.club})`;
    $('compareWrapC').classList.toggle('hidden', !state.showThirdPlayer);
    $('toggleThirdPlayerBtn').innerHTML = state.showThirdPlayer
      ? '<svg class="ico ico-xs"><use href="#i-close"/></svg><span>3. Oyuncuyu Kaldır</span>'
      : '<svg class="ico ico-xs"><use href="#i-plus"/></svg><span>3. Oyuncu Ekle</span>';
  }

  function setupCompareCombobox(inputId, dropId, slot) {
    const input = $(inputId);
    const drop = $(dropId);
    function showMatches() {
      const q = input.value.trim().toLocaleLowerCase('tr');
      const matches = [];
      for (const p of state.players) {
        if (!q || p._hay.includes(q)) {
          matches.push(p);
          if (matches.length >= 16) break;
        }
      }
      drop.innerHTML = matches.length
        ? matches.map(p => `
            <button type="button" class="combo-item" data-pick-slot="${slot}" data-pick-id="${esc(p.id)}">
              <div><div style="font-weight:600;">${esc(p.name)}</div><div style="font-size:11px;color:var(--ink-3);">${esc(p.club)} · ${esc(p.country)}</div></div>
              <span class="num" style="font-size:11px;color:var(--accent);">${p.goals ?? '—'}G</span>
            </button>`).join('')
        : `<div style="padding:10px;font-size:12px;color:var(--ink-3);">Oyuncu bulunamadı.</div>`;
      drop.classList.remove('hidden');
    }
    input.addEventListener('focus', () => { input.select(); showMatches(); });
    input.addEventListener('input', showMatches);
    drop.addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-id]');
      if (!btn) return;
      if (slot === 'A') state.compareA = btn.dataset.pickId;
      else if (slot === 'B') state.compareB = btn.dataset.pickId;
      else state.compareC = btn.dataset.pickId;
      drop.classList.add('hidden');
      syncCompareInputs();
      renderCompare();
    });
  }

  function renderCompare() {
    const list = [
      state.byId.get(state.compareA) || state.players[0],
      state.byId.get(state.compareB) || state.players[1]
    ];
    if (state.showThirdPlayer) {
      const pC = state.byId.get(state.compareC) || state.players[2];
      if (pC) list.push(pC);
    }
    if (list.length < 2 || !list[0] || !list[1]) return;

    const perM = state.compareMode === 'per_match';
    const perMatchVal = (v, m) => (typeof v === 'number' && typeof m === 'number' && m > 0) ? Number((v / m).toFixed(2)) : null;

    const rows = [
      { label: perM ? 'Maç Başı Gol' : 'Gol', vals: list.map(p => perM ? perMatchVal(p.goals, p.matches) : p.goals), higherBetter: true, fixed: perM ? 2 : 0 },
      { label: perM ? 'Maç Başı Asist' : 'Asist', vals: list.map(p => perM ? perMatchVal(p.assists, p.matches) : p.assists), higherBetter: true, fixed: perM ? 2 : 0 },
      { label: perM ? 'Maç Başı G+A' : 'Toplam G+A', vals: list.map(p => perM ? perMatchVal(calcGA(p), p.matches) : calcGA(p)), higherBetter: true, fixed: perM ? 2 : 0 },
      { label: 'Maç', vals: list.map(p => p.matches), higherBetter: true },
      { label: 'Piyasa Değeri (€M)', vals: list.map(p => p.marketValueM), higherBetter: true, prefix: '€', suffix: 'M' },
      { label: 'Yaş (Genç Avantaj)', vals: list.map(p => p.age), higherBetter: false },
      { label: 'Boy (cm)', vals: list.map(p => p.heightCm), higherBetter: true, suffix: ' cm' },
      { label: 'Ayak', vals: list.map(p => p.foot), textOnly: true },
      { label: 'Pasaport Tipi', vals: list.map(p => p.passportType === 'dual_passport' ? `${p.primaryNationality} → ${p.country}` : `${p.country} (Milli)`), textOnly: true }
    ];

    const accentPalette = [getCssVar('--accent') || '#146C43', getCssVar('--clay') || '#BA4527', getCssVar('--gold') || '#C4841D'];

    $('compareMatrixContainer').innerHTML = `
      <table class="matrix-table">
        <thead>
          <tr>
            <th class="matrix-metric-col">Metrik (${perM ? 'Maç Başı' : 'Toplam'})</th>
            ${list.map((p, i) => `
              <th style="border-top: 3px solid ${accentPalette[i]};">
                <div style="display:flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-2);margin-bottom:3px;">${nationFlagHtml(p.country)} ${esc(p.country)} · <span class="num">${esc(p.pos)}</span></div>
                <div class="font-display" style="font-size:15px;font-weight:700;">${esc(p.name)}</div>
                <div style="font-size:11px;font-weight:500;color:var(--ink-3);margin-top:1px;">${esc(p.club)} · ${esc(p.league)}</div>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            let best = null;
            if (!r.textOnly) {
              const nums = r.vals.filter(v => typeof v === 'number' && !Number.isNaN(v));
              if (nums.length >= 2) {
                best = r.higherBetter ? Math.max(...nums) : Math.min(...nums);
                // Don't highlight if all values are identical
                if (nums.every(n => n === best)) best = null;
              }
            }
            return `<tr>
              <td class="matrix-metric-col">${esc(r.label)}</td>
              ${r.vals.map(v => {
                if (r.textOnly) return `<td style="text-align:center;font-size:12px;">${esc(v || '—')}</td>`;
                const isWin = best !== null && v === best;
                const numFmt = r.fixed ? v.toFixed(r.fixed) : v;
                const display = (typeof v === 'number' && !Number.isNaN(v)) ? `${r.prefix || ''}${numFmt}${r.suffix || ''}` : '—';
                return `<td class="matrix-val ${isWin ? 'matrix-win' : ''}">${display}</td>`;
              }).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    `;

    if (typeof Chart === 'undefined') return;
    if (compareChartInstance) compareChartInstance.destroy();
    const tc = getCssVar('--ink-2');
    const gc = state.theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(20,24,21,0.09)';
    const norm = (v, max) => (typeof v === 'number' ? Math.min(100, Math.round((v / max) * 100)) : 0);

    compareChartInstance = new Chart($('compareChartCanvas'), {
      type: 'radar',
      data: {
        labels: ['Gol', 'Asist', 'Maç', 'G+A Verim', 'Piyasa €M', 'Gençlik'],
        datasets: list.map((p, i) => ({
          label: p.name,
          data: [
            norm(p.goals, 25),
            norm(p.assists, 12),
            norm(p.matches, 40),
            norm(calcEff(p) || 0, 1.0),
            norm(p.marketValueM, 120),
            Math.max(10, Math.round(((40 - p.age) / 23) * 100))
          ],
          borderColor: accentPalette[i],
          backgroundColor: accentPalette[i] + '26',
          borderWidth: 2
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0, max: 100,
            ticks: { display: false },
            grid: { color: gc },
            angleLines: { color: gc },
            pointLabels: { color: tc, font: { family: 'Onest', size: 11 } }
          }
        },
        plugins: { legend: { labels: { color: tc, font: { family: 'Onest', size: 11 } } } }
      }
    });
  }

  /* ========================================================================
     CONTINENT ANALYTICS
     ======================================================================== */
  function renderAnalytics() {
    const total = state.players.length || 1;
    const dualCount = state.players.filter(p => p.passportType === 'dual_passport').length;
    const avgAge = (state.players.reduce((acc, p) => acc + (p.age || 0), 0) / total).toFixed(1);
    const totalMv = state.players.reduce((acc, p) => acc + (typeof p.marketValueM === 'number' ? p.marketValueM : 0), 0);

    const nmap = {}, lmap = {};
    for (const p of state.players) {
      if (!nmap[p.country]) nmap[p.country] = { g: 0, a: 0 };
      nmap[p.country].g += typeof p.goals === 'number' ? p.goals : 0;
      nmap[p.country].a += typeof p.assists === 'number' ? p.assists : 0;
      if (p.league && p.league !== 'Küresel Lig') lmap[p.league] = (lmap[p.league] || 0) + 1;
    }

    const topN = Object.entries(nmap).sort((a, b) => (b[1].g + b[1].a) - (a[1].g + a[1].a)).slice(0, 10);
    const topL = Object.entries(lmap).sort((a, b) => b[1] - a[1]).slice(0, 10);

    $('analyticsKpiRow').innerHTML = `
      <div class="panel stat-card">
        <div class="kpi-label">Çifte Pasaport Oranı</div>
        <div class="kpi-val clay">%${Math.round((dualCount / total) * 100)}</div>
        <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">${dualCount.toLocaleString('tr-TR')} çifte pasaportlu</div>
      </div>
      <div class="panel stat-card">
        <div class="kpi-label">Havuz Yaş Ortalaması</div>
        <div class="kpi-val">${avgAge}</div>
        <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">${state.players.length.toLocaleString('tr-TR')} oyuncu ortalaması</div>
      </div>
      <div class="panel stat-card">
        <div class="kpi-label">Toplam Piyasa Değeri</div>
        <div class="kpi-val accent">€${Math.round(totalMv).toLocaleString('tr-TR')}M</div>
        <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">Değerlenen oyuncular toplamı</div>
      </div>
      <div class="panel stat-card">
        <div class="kpi-label">En Skorer Ülke</div>
        <div class="kpi-val gold" style="font-size:17px;">${esc(topN[0]?.[0] || '—')}</div>
        <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">${topN[0] ? `${topN[0][1].g} gol · ${topN[0][1].a} asist` : ''}</div>
      </div>
    `;

    if (typeof Chart !== 'undefined') {
      const tc = getCssVar('--ink-2');
      const gc = state.theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(20,24,21,0.08)';
      const colAccent = getCssVar('--accent');
      const colGold = getCssVar('--gold');
      const colClay = getCssVar('--clay');

      if (nationChartInstance) nationChartInstance.destroy();
      nationChartInstance = new Chart($('nationGoalsChart'), {
        type: 'bar',
        data: {
          labels: topN.map(([k]) => k),
          datasets: [
            { label: 'Gol', data: topN.map(([, v]) => v.g), backgroundColor: colAccent, borderRadius: 4 },
            { label: 'Asist', data: topN.map(([, v]) => v.a), backgroundColor: colGold, borderRadius: 4 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: {
            x: { stacked: true, ticks: { color: tc, font: { size: 11 } }, grid: { display: false } },
            y: { stacked: true, ticks: { color: tc, font: { family: 'IBM Plex Mono', size: 11 } }, grid: { color: gc } }
          },
          plugins: { legend: { labels: { color: tc } } }
        }
      });

      if (leagueChartInstance) leagueChartInstance.destroy();
      leagueChartInstance = new Chart($('leagueDistChart'), {
        type: 'bar',
        data: {
          labels: topL.map(([k]) => k),
          datasets: [{ label: 'Afrikalı Oyuncu', data: topL.map(([, v]) => v), backgroundColor: colClay, borderRadius: 4 }]
        },
        options: {
          indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          scales: {
            x: { ticks: { color: tc, font: { family: 'IBM Plex Mono', size: 11 } }, grid: { color: gc } },
            y: { ticks: { color: tc, font: { size: 11 } }, grid: { display: false } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    const u23 = state.players
      .filter(p => p.age <= 23)
      .sort((a, b) => numOr(b.marketValueM) - numOr(a.marketValueM) || numOr(b.goals) - numOr(a.goals))
      .slice(0, 12);

    $('u23SpotlightGrid').innerHTML = u23.map(p => `
      <button type="button" class="u23-card" data-open-player="${esc(p.id)}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag tag-pos">${esc(p.pos)}</span>
          <span class="num" style="font-size:11.5px;font-weight:700;color:var(--gold);">${p.age} yaş</span>
        </div>
        <div class="font-display" style="font-weight:700;font-size:14px;">${esc(p.name)}</div>
        <div style="font-size:11.5px;color:var(--ink-3);">${esc(p.club)} · ${esc(p.country)}</div>
        <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px solid var(--border);font-size:11.5px;" class="num">
          <span>G: <strong>${fmt(p.goals)}</strong> · A: <strong>${fmt(p.assists)}</strong></span>
          <span style="color:var(--clay);font-weight:600;">${p.marketValueM ? '€' + p.marketValueM + 'M' : esc(p.league)}</span>
        </div>
      </button>
    `).join('');
  }

  /* ========================================================================
     SHORTLIST
     ======================================================================== */
  function updateShortlistBadges() {
    const c = state.shortlist.size;
    $('shortlistCountBadge').textContent = c;
    $('mobileShortlistBadge').textContent = c;
    try { localStorage.setItem('da_shortlist_v1', JSON.stringify([...state.shortlist])); } catch (_) {}
  }

  function renderShortlist() {
    updateShortlistBadges();
    const list = state.players.filter(p => state.shortlist.has(p.id));
    const grid = $('shortlistGrid'), empty = $('shortlistEmpty');
    if (!list.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    grid.innerHTML = list.map(p => `
      <div class="panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--ink-2);margin-bottom:4px;">${nationFlagHtml(p.country)} ${esc(p.country)} · <span class="tag tag-pos">${esc(p.pos)}</span></div>
            <div class="font-display" style="font-weight:700;font-size:16px;">${esc(p.name)}</div>
            <div style="font-size:12px;color:var(--ink-3);margin-top:2px;">${esc(p.club)} · ${esc(p.league)}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="star" data-id="${esc(p.id)}">Çıkar</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border);font-size:12px;">
          <span class="num">Gol: <strong>${fmt(p.goals)}</strong> · Asist: <strong>${fmt(p.assists)}</strong></span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm" data-action="compare" data-id="${esc(p.id)}">VS</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="open" data-id="${esc(p.id)}">Dosya</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  /* ========================================================================
     PLAYER DOSSIER (PITCH SVG + POSITION PERCENTILES + X SHARE CARD)
     ======================================================================== */
  function computePercentile(peers, value, getter, lowerIsBetter = false) {
    if (value === null || value === undefined || Number.isNaN(value)) return null;
    let valid = 0, below = 0;
    for (const x of peers) {
      const v = getter(x);
      if (v === null || v === undefined || Number.isNaN(v)) continue;
      valid++;
      if (lowerIsBetter ? v >= value : v <= value) below++;
    }
    if (!valid) return null;
    return Math.max(1, Math.min(99, Math.round((below / valid) * 100)));
  }

  function openPlayerModal(id) {
    const p = state.byId.get(id);
    if (!p) return;
    state.modalPlayerId = id;

    $('modalPosBadge').textContent = p.pos;
    $('modalU23Badge').classList.toggle('hidden', p.age > 23);
    $('modalDualBadge').classList.toggle('hidden', p.passportType !== 'dual_passport');
    $('modalSourceBadge').textContent = '';
    $('modalPlayerName').textContent = p.name;
    $('modalPlayerMeta').textContent = `${p.club} · ${p.league} · ${p.country} (${p.code}) · ${p.age} Yaş`;

    const starred = state.shortlist.has(p.id);
    $('modalStarBtn').classList.toggle('starred', starred);
    $('modalStarIcon').style.fill = starred ? 'currentColor' : 'none';

    const eff = calcEff(p);
    const primary = [
      { k: 'Maç', v: fmt(p.matches) },
      { k: 'Gol', v: fmt(p.goals), c: 'var(--accent)' },
      { k: 'Asist', v: fmt(p.assists) },
      { k: 'G+A / Maç', v: eff !== null ? eff.toFixed(2) : '—' },
      { k: 'Reyting', v: p.rating ? p.rating.toFixed(2) : '—' },
      { k: 'Değer', v: p.marketValueM ? `€${p.marketValueM}M` : '—', c: 'var(--clay)' }
    ];
    $('modalPrimaryStats').innerHTML = primary.map(i => `
      <div>
        <div class="kpi-label">${i.k}</div>
        <div class="num" style="font-size:16px;font-weight:700;margin-top:3px;color:${i.c || 'var(--ink)'};">${i.v}</div>
      </div>
    `).join('');

    // Tactical Pitch SVG
    $('modalPitchSvg').innerHTML = buildPitchSvg(p.pos);
    $('modalPitchLabel').textContent = `${p.pos} · ${p.posGroup}`;

    // Same-position percentile bars
    const peers = state.players.filter(x => x.posGroup === p.posGroup);
    $('modalPctTitle').textContent = `${p.posGroup} Havuzu İçi Yüzdelik (${peers.length.toLocaleString('tr-TR')} oyuncu)`;
    const pcts = [
      { label: 'Gol Katkısı', val: computePercentile(peers, p.goals, x => x.goals), cls: '' },
      { label: 'Asist Katkısı', val: computePercentile(peers, p.assists, x => x.assists), cls: '' },
      { label: 'Piyasa Değeri', val: computePercentile(peers, p.marketValueM, x => x.marketValueM), cls: 'clay' },
      { label: 'Gençlik Potansiyeli', val: computePercentile(peers, p.age, x => x.age, true), cls: 'gold' }
    ];
    $('modalPercentiles').innerHTML = pcts.map(item => `
      <div class="pct-row">
        <div class="pct-head">
          <span style="color:var(--ink-2);">${item.label}</span>
          <strong class="num">${item.val !== null ? `%${item.val}` : 'Veri yok'}</strong>
        </div>
        <div class="pct-track">
          <div class="pct-fill ${item.cls}" style="width:${item.val ?? 0}%"></div>
        </div>
      </div>
    `).join('');

    const details = [
      { k: 'Birincil Uyruk', v: p.primaryNationality || p.country },
      { k: 'Afrika Bağı', v: p.passportType === 'dual_passport' ? `${p.country} (Çifte)` : `${p.country} (Milli)` },
      { k: 'Toplam Dakika', v: fmt(p.minutes) },
      { k: 'Şut / İsabet', v: p.shots !== null ? `${p.shots} / ${p.sot ?? '—'}` : '—' },
      { k: 'Pas %', v: p.passPct ? `%${p.passPct}` : '—' },
      { k: 'Çalım', v: fmt(p.dribbles) },
      { k: 'Boy', v: p.heightCm ? `${p.heightCm} cm` : '—' },
      { k: 'Ayak', v: p.foot || '—' }
    ];
    $('modalDetailGrid').innerHTML = details.map(d => `
      <div>
        <div style="font-size:11px;color:var(--ink-3);">${d.k}</div>
        <div class="num" style="font-size:13px;font-weight:600;margin-top:2px;">${esc(d.v)}</div>
      </div>
    `).join('');
    $('modalScoutNote').textContent = p.note || '2026/27 Data Africano scouting kaydı.';

    renderXScoutingCard(p);
    $('playerModal').classList.remove('hidden');
  }

  const INFO_PAGES = {
    about: {
      eyebrow: 'PROJE HAKKINDA',
      title: 'Data Africano Nedir?',
      html: `
        <p><strong>Data Africano</strong>, tamamen <strong>kâr amacı gütmeyen</strong>, futbol analizine, scouting kültürüne ve Afrika futboluna ilgi duyan herkes için oluşturulmuş <strong>%100 ücretsiz</strong> açık bir scouting ve istatistik veritabanıdır.</p>
        <p>Platform; Afrika Birliği / CAF kapsamındaki <strong>54 Afrika ülkesi</strong> vatandaşı futbolcuların yanı sıra, Avrupa ve dünya liglerinde forma giyen <strong>Afrika çifte pasaportlu / kökenli</strong> oyuncuları tek bir ferah ve hızlı arayüzde buluşturur.</p>
        <ul>
          <li><strong>Sıfır Reklam, Sıfır Ücret:</strong> Abonelik, ödeme duvarı veya reklam bulunmaz.</li>
          <li><strong>Hızlı &amp; Tasarruflu:</strong> Tüm arama, filtreleme, çoklu kıyaslama ve grafik analizleri tarayıcınızda anlık çalışır; veriler her 6 saatte bir (06:00 · 12:00 · 18:00 · 00:00 TSİ) otomatik kontrol edilip yenilenir.</li>
          <li><strong>Topluluk Odaklı:</strong> Analistler, scoutlar, içerik üreticileri ve futbol meraklıları için paylaşılabilir X (Twitter) scouting kartları ve CSV dışa aktarma desteği sunar.</li>
        </ul>
      `
    },
    sources: {
      eyebrow: 'ŞEFFAFLIK & VERİ KAYNAKLARI',
      title: 'Verilerin Toplandığı Kaynaklar',
      html: `
        <p>Data Africano’da listelenen oyuncu profilleri, piyasa değerleri, pasaport bilgileri ve sezon istatistikleri kamuya açık futbol veri havuzlarından ve spor istatistik sağlayıcılarından bilgilendirme/analiz amacıyla derlenmektedir:</p>
        <ul>
          <li><strong>Transfermarkt Açık Veri Havuzu:</strong> Oyuncu profilleri, birincil/ikinci uyruk bilgileri, fiziksel özellikler, kulüp ve piyasa değerleri.</li>
          <li><strong>API-Football v3 (api-sports.io):</strong> Küresel ligler için 6 saatlik otomatik sezon istatistiği senkronizasyonu.</li>
          <li><strong>Google Sports, StatMuse &amp; All Football:</strong> Öne çıkan güncel 2026/27 sezon skor, şut, pas ve performans verileri.</li>
        </ul>
        <p><em>Tüm ticari marka, kulüp ismi ve veri kaynaklarının hakları ilgili sahiplerine aittir. Data Africano ticari bir veri satıcısı değildir; veriler yalnızca amatör scouting, eğitim ve futbol araştırması amacıyla sunulur. Hata veya güncelleme bildirimleri için geliştirici X hesabından ulaşabilirsiniz.</em></p>
      `
    },
    kvkk: {
      eyebrow: '6698 SAYILI KVKK & GİZLİLİK',
      title: 'KVKK Aydınlatma ve Gizlilik Politikası',
      html: `
        <p><strong>Data Africano</strong>, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ilkelerine saygılı, <strong>gizlilik öncelikli (privacy-first)</strong> bir platform olarak tasarlanmıştır.</p>
        <ul>
          <li><strong>Kişisel Veri Toplamıyoruz:</strong> Sitemizde üyelik, giriş formu, e-posta kaydı, ad-soyad veya ödeme bilgisi talep edilmez.</li>
          <li><strong>Sunucuya Aktarım Yok:</strong> Oluşturduğunuz takip listesi, tema seçiminiz ve manuel eklediğiniz scout notları yalnızca kendi cihazınızın tarayıcısında saklanır; hiçbir sunucuya gönderilmez.</li>
          <li><strong>Üçüncü Taraf Reklam / Takipçi Yok:</strong> Kullanıcı profili çıkaran reklam ağları veya çapraz site izleme (tracking) betikleri kullanılmaz.</li>
          <li><strong>Kamuya Açık Sporcu Verileri:</strong> Listelenen futbolcu bilgileri yalnızca profesyonel spor kamuoyuna açık istatistik ve müsabaka kayıtlarından ibarettir.</li>
        </ul>
      `
    },
    cookies: {
      eyebrow: 'ÇEREZ & YEREL DEPOLAMA',
      title: 'Çerez (Cookie) Politikası',
      html: `
        <p><strong>Data Africano</strong>, ziyaretçilerini izlemek için reklam, pazarlama veya üçüncü taraf analitik çerezleri (cookie) <strong>kullanmaz</strong>.</p>
        <p>Yalnızca site deneyiminizi hatırlamak amacıyla tarayıcınızın yerleşik yerel depolama alanı (<code>localStorage</code>) kullanılır:</p>
        <ul>
          <li><code>da_theme_v3</code> — Seçtiğiniz tema (Orijinal / Alternatif / Koyu).</li>
          <li><code>da_shortlist_v1</code> — Takip listenize yıldızladığınız oyuncular.</li>
          <li><code>da_compact_v3</code> &amp; <code>da_zebra_v3</code> — Ferah/Kompakt tablo görünümü ve zebra satır tercihiniz.</li>
        </ul>
        <p>Bu veriler yalnızca kendi tarayıcınızda durur; tarayıcı geçmişini/site verilerini temizleyerek istediğiniz anda tamamen silebilirsiniz.</p>
      `
    }
  };

  function openInfoModal(key) {
    const page = INFO_PAGES[key] || INFO_PAGES.about;
    $('infoModalEyebrow').textContent = page.eyebrow;
    $('infoModalTitle').textContent = page.title;
    $('infoModalBody').innerHTML = page.html;
    document.querySelectorAll('[data-info-tab]').forEach(b => b.classList.toggle('active', b.dataset.infoTab === key));
    $('infoModal').classList.remove('hidden');
  }

  function closeInfoModal() {
    $('infoModal').classList.add('hidden');
  }

  function closePlayerModal() {
    $('playerModal').classList.add('hidden');
    state.modalPlayerId = null;
  }

  function renderXScoutingCard(p) {
    const canvas = $('xCardCanvas');
    const ctx = canvas.getContext('2d');
    const W = 1200, H = 675;

    ctx.fillStyle = '#0D120F';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(243, 240, 233, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 64; x < W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }

    const band = ['#146C43', '#D99B26', '#BA4527', '#F3F0E9', '#146C43', '#D99B26'];
    for (let x = 0; x < W; x += 60) {
      ctx.fillStyle = band[(x / 60) % band.length];
      ctx.fillRect(x, 0, 60, 8);
      ctx.fillRect(x, H - 8, 60, 8);
    }

    const nCols = NATION_COLORS[p.country] || ['#146C43', '#D99B26', '#BA4527'];
    ctx.fillStyle = nCols[0]; ctx.fillRect(64, 128, 8, 56);
    ctx.fillStyle = nCols[1]; ctx.fillRect(64, 184, 8, 56);
    ctx.fillStyle = nCols[2]; ctx.fillRect(64, 240, 8, 56);

    ctx.fillStyle = '#F0B43B';
    ctx.font = '800 21px "Bricolage Grotesque", sans-serif';
    ctx.fillText('DATA AFRICANO', 64, 68);
    ctx.fillStyle = '#859187';
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText('SCOUTING DOSSIER · 2026/27', 252, 67);

    let bx = 92;
    ctx.fillStyle = '#146C43'; ctx.fillRect(bx, 128, 76, 32);
    ctx.fillStyle = '#F3F0E9'; ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.fillText(p.pos, bx + 20, 150);
    bx += 88;

    if (p.age <= 23) {
      ctx.fillStyle = '#F0B43B'; ctx.fillRect(bx, 128, 124, 32);
      ctx.fillStyle = '#0D120F'; ctx.fillText('U23 RADAR', bx + 14, 150);
      bx += 136;
    }
    if (p.passportType === 'dual_passport') {
      ctx.fillStyle = '#BA4426'; ctx.fillRect(bx, 128, 178, 32);
      ctx.fillStyle = '#F3F0E9'; ctx.fillText('ÇİFTE PASAPORT', bx + 14, 150);
    }

    ctx.fillStyle = '#F3F0E9';
    ctx.font = '800 60px "Bricolage Grotesque", sans-serif';
    ctx.fillText(p.name, 92, 224);

    ctx.fillStyle = '#EF7857';
    ctx.font = '600 24px "Onest", sans-serif';
    ctx.fillText(`${p.club}  ·  ${p.league}`, 92, 266);

    ctx.fillStyle = '#AEBCB2';
    ctx.font = '500 19px "Onest", sans-serif';
    const natLine = p.passportType === 'dual_passport'
      ? `${p.primaryNationality} → ${p.country} (${p.code})  |  ${p.age} Yaş`
      : `${p.country} (${p.code})  |  ${p.age} Yaş`;
    ctx.fillText(`${natLine}${p.foot ? '  |  ' + p.foot + ' Ayak' : ''}`, 92, 302);

    const cells = [
      { label: 'GOL', val: fmt(p.goals), color: '#2EBE6E' },
      { label: 'ASİST', val: fmt(p.assists), color: '#F3F0E9' },
      { label: 'MAÇ', val: fmt(p.matches), color: '#F3F0E9' },
      { label: 'DEĞER / REYTİNG', val: p.marketValueM ? `€${p.marketValueM}M` : (p.rating ? p.rating.toFixed(2) : '—'), color: '#F0B43B' }
    ];

    cells.forEach((c, i) => {
      const cx = 64 + i * 272, cy = 368;
      ctx.fillStyle = '#151E19'; ctx.fillRect(cx, cy, 256, 146);
      ctx.strokeStyle = '#25342B'; ctx.lineWidth = 1.5; ctx.strokeRect(cx, cy, 256, 146);
      ctx.fillStyle = '#859187'; ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.fillText(c.label, cx + 22, cy + 38);
      ctx.fillStyle = c.color; ctx.font = '700 45px "IBM Plex Mono", monospace';
      ctx.fillText(String(c.val), cx + 22, cy + 108);
    });

    ctx.fillStyle = '#76857A';
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText('dataafricano.org   ·   Afrika Futbolu Scouting Terminali', 64, 594);
  }

  /* ========================================================================
     UTILITIES, NAVIGATION & EVENTS
     ======================================================================== */
  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportToCsv(rows, filename) {
    const hdr = ['Ad', 'BirincilUyruk', 'AfrikaUlkesi', 'PasaportTipi', 'Kulup', 'Lig', 'Mevki', 'Yas', 'Mac', 'Gol', 'Asist', 'Dakika', 'Reyting', 'PiyasaDegeri_M_EUR', 'Kaynak'];
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [hdr.join(',')].concat(rows.map(p => [
      q(p.name), q(p.primaryNationality), q(p.country), q(p.passportType),
      q(p.club), q(p.league), p.pos, p.age,
      p.matches ?? '', p.goals ?? '', p.assists ?? '', p.minutes ?? '',
      p.rating ?? '', p.marketValueM ?? '', q(p.source)
    ].join(',')));
    downloadTextFile(filename, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8;');
    showToast(`${rows.length.toLocaleString('tr-TR')} oyuncu CSV indirildi.`);
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    ['database', 'compare', 'analytics', 'shortlist', 'sync'].forEach(t => {
      $(`view-${t}`).classList.toggle('hidden', t !== tabName);
    });
    document.querySelectorAll('.nav-tab, .mob-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    if (tabName === 'database') renderDatabase();
    if (tabName === 'compare') renderCompare();
    if (tabName === 'analytics') renderAnalytics();
    if (tabName === 'shortlist') renderShortlist();
  }

  function syncFilterControlsUi() {
    $('searchInput').value = state.search;
    $('countryFilter').value = state.country;
    $('leagueFilter').value = state.league;
    $('sortSelect').value = state.sortBy;
    $('u23ToggleBtn').setAttribute('aria-pressed', String(state.u23Only));
    $('minGoalsRange').value = state.minGoals; $('minGoalsVal').textContent = state.minGoals;
    $('minAssistsRange').value = state.minAssists; $('minAssistsVal').textContent = state.minAssists;
    $('maxAgeRange').value = state.maxAge; $('maxAgeVal').textContent = state.maxAge;

    document.querySelectorAll('[data-passport]').forEach(b => b.classList.toggle('active', b.dataset.passport === state.passportFilter));
    document.querySelectorAll('#posChipGrid [data-pos]').forEach(b => b.classList.toggle('active', b.dataset.pos === state.posGroup));
  }

  function resetAllFilters() {
    state.search = ''; state.country = ''; state.league = ''; state.posGroup = '';
    state.u23Only = false; state.passportFilter = 'all';
    state.minGoals = 0; state.minAssists = 0; state.maxAge = 42;
    state.sortBy = 'goals_desc'; state.page = 1;
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === 'all'));
    syncFilterControlsUi();
    renderDatabase();
  }

  function toggleStar(id) {
    if (state.shortlist.has(id)) { state.shortlist.delete(id); showToast('Takip listesinden çıkarıldı.'); }
    else { state.shortlist.add(id); showToast('Takip listesine eklendi.'); }
    updateShortlistBadges();
    if (state.activeTab === 'database') renderDatabase();
    if (state.activeTab === 'shortlist') renderShortlist();
    if (state.modalPlayerId === id) {
      const s = state.shortlist.has(id);
      $('modalStarBtn').classList.toggle('starred', s);
      $('modalStarIcon').style.fill = s ? 'currentColor' : 'none';
    }
  }

  function initPreferences() {
    try {
      const savedList = JSON.parse(localStorage.getItem('da_shortlist_v1') || '[]');
      if (Array.isArray(savedList)) savedList.forEach(id => state.shortlist.add(id));
      const savedTheme = localStorage.getItem('da_theme_v3') || 'original';
      applyTheme(savedTheme, false);
      state.compact = localStorage.getItem('da_compact_v3') === '1';
      state.zebra = localStorage.getItem('da_zebra_v3') !== '0';
    } catch (_) {
      applyTheme('original', false);
    }
    $('densityToggleLabel').textContent = state.compact ? 'Kompakt' : 'Ferah';
    $('densityToggleBtn').classList.toggle('active', state.compact);
    $('zebraToggleBtn').classList.toggle('active', state.zebra);
    updateShortlistBadges();
  }

  function bindEvents() {
    $('brandHomeBtn').addEventListener('click', () => switchTab('database'));
    document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    // 3-Theme Switcher
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.setTheme, true);
        const labels = { original: 'Orijinal (Savanna & Saha)', alternative: 'Alternatif (Atlas & Sahra)', dark: 'Koyu (Gece Stadyumu)' };
        showToast(`Tema: ${labels[btn.dataset.setTheme]}`);
      });
    });

    $('mobileFilterToggleBtn').addEventListener('click', () => $('leftSidebar').classList.toggle('mobile-open'));

    $('searchInput').addEventListener('input', e => {
      clearTimeout(searchDebounce);
      const val = e.target.value;
      searchDebounce = setTimeout(() => {
        state.search = val; state.page = 1;
        if (state.activeTab !== 'database') switchTab('database');
        else renderDatabase();
      }, 60);
    });

    $('countryFilter').addEventListener('change', e => { state.country = e.target.value; state.page = 1; renderDatabase(); });
    $('leagueFilter').addEventListener('change', e => { state.league = e.target.value; state.page = 1; renderDatabase(); });
    $('sortSelect').addEventListener('change', e => { state.sortBy = e.target.value; state.page = 1; renderDatabase(); });
    $('pageSizeSelect').addEventListener('change', e => { state.pageSize = Number(e.target.value); state.page = 1; renderDatabase(); });

    $('u23ToggleBtn').addEventListener('click', () => { state.u23Only = !state.u23Only; state.page = 1; syncFilterControlsUi(); renderDatabase(); });

    document.querySelectorAll('[data-passport]').forEach(btn => {
      btn.addEventListener('click', () => { state.passportFilter = btn.dataset.passport; state.page = 1; syncFilterControlsUi(); renderDatabase(); });
    });

    document.querySelectorAll('#posChipGrid [data-pos]').forEach(btn => {
      btn.addEventListener('click', () => { state.posGroup = btn.dataset.pos; state.page = 1; syncFilterControlsUi(); renderDatabase(); });
    });

    $('quickNationsRow').addEventListener('click', e => {
      const btn = e.target.closest('[data-quick-country]');
      if (!btn) return;
      const c = btn.dataset.quickCountry;
      state.country = state.country === c ? '' : c;
      state.page = 1;
      syncFilterControlsUi();
      renderDatabase();
    });

    $('minGoalsRange').addEventListener('input', e => { state.minGoals = Number(e.target.value); state.page = 1; $('minGoalsVal').textContent = state.minGoals; renderDatabase(); });
    $('minAssistsRange').addEventListener('input', e => { state.minAssists = Number(e.target.value); state.page = 1; $('minAssistsVal').textContent = state.minAssists; renderDatabase(); });
    $('maxAgeRange').addEventListener('input', e => { state.maxAge = Number(e.target.value); state.page = 1; $('maxAgeVal').textContent = state.maxAge; renderDatabase(); });

    // Column lens switcher (Genel / Hücum / Profil)
    document.querySelectorAll('[data-col-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.colMode = btn.dataset.colMode;
        document.querySelectorAll('[data-col-mode]').forEach(b => b.classList.toggle('active', b === btn));
        renderDatabase();
      });
    });

    // Density & Zebra toggles (Ofsayt / Flashscore inspired)
    $('densityToggleBtn').addEventListener('click', () => {
      state.compact = !state.compact;
      try { localStorage.setItem('da_compact_v3', state.compact ? '1' : '0'); } catch (_) {}
      $('densityToggleLabel').textContent = state.compact ? 'Kompakt' : 'Ferah';
      $('densityToggleBtn').classList.toggle('active', state.compact);
      $('scoutTableEl').classList.toggle('compact', state.compact);
    });

    $('zebraToggleBtn').addEventListener('click', () => {
      state.zebra = !state.zebra;
      try { localStorage.setItem('da_zebra_v3', state.zebra ? '1' : '0'); } catch (_) {}
      $('zebraToggleBtn').classList.toggle('active', state.zebra);
      $('scoutTableEl').classList.toggle('zebra', state.zebra);
    });

    // Preset bar
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-preset]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const v = btn.dataset.preset;
        state.page = 1; state.league = ''; state.u23Only = false; state.passportFilter = 'all';
        if (v === 'u23') state.u23Only = true;
        else if (v === 'dual') state.passportFilter = 'dual_passport';
        else if (v.startsWith('league:')) state.league = v.slice(7);
        syncFilterControlsUi();
        renderDatabase();
      });
    });

    $('activeChipsRow').addEventListener('click', e => {
      const btn = e.target.closest('[data-clear-chip]');
      if (!btn) return;
      const k = btn.dataset.clearChip;
      if (k === 'search') state.search = '';
      else if (k === 'u23') state.u23Only = false;
      else if (k === 'passport') state.passportFilter = 'all';
      else if (k === 'country') state.country = '';
      else if (k === 'league') state.league = '';
      else if (k === 'pos') state.posGroup = '';
      else if (k === 'minGoals') state.minGoals = 0;
      else if (k === 'minAssists') state.minAssists = 0;
      else if (k === 'maxAge') state.maxAge = 42;
      state.page = 1;
      syncFilterControlsUi();
      renderDatabase();
    });

    $('desktopTableHead').addEventListener('click', e => {
      const th = e.target.closest('[data-sort-col]');
      if (!th) return;
      state.sortBy = th.dataset.sortCol;
      state.page = 1;
      $('sortSelect').value = state.sortBy;
      renderDatabase();
    });

    $('resetFiltersBtn').addEventListener('click', resetAllFilters);
    $('emptyResetBtn').addEventListener('click', resetAllFilters);
    $('exportCsvBtn').addEventListener('click', () => exportToCsv(getFilteredPlayers(), 'data-africano-scouting.csv'));
    $('prevPageBtn').addEventListener('click', () => { if (state.page > 1) { state.page--; renderDatabase(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
    $('nextPageBtn').addEventListener('click', () => { state.page++; renderDatabase(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // Delegated clicks (country quick filter, actions, row open)
    document.addEventListener('click', e => {
      if (!e.target.closest('.combo-wrap')) {
        $('compareDropA').classList.add('hidden');
        $('compareDropB').classList.add('hidden');
        $('compareDropC').classList.add('hidden');
      }

      const fc = e.target.closest('[data-filter-country]');
      if (fc) {
        e.stopPropagation();
        state.country = fc.dataset.filterCountry;
        state.page = 1;
        syncFilterControlsUi();
        renderDatabase();
        showToast(`${state.country} filtrelendi.`);
        return;
      }

      const ab = e.target.closest('[data-action]');
      if (ab) {
        e.stopPropagation();
        const { action, id } = ab.dataset;
        if (action === 'star') toggleStar(id);
        else if (action === 'open') openPlayerModal(id);
        else if (action === 'compare') {
          state.compareB = state.compareA === id ? state.compareB : id;
          syncCompareInputs();
          switchTab('compare');
          showToast('Oyuncu kıyaslama matrisine alındı.');
        }
        return;
      }

      const row = e.target.closest('[data-open-player]');
      if (row) openPlayerModal(row.dataset.openPlayer);
    });

    // Compare Matrix controls
    setupCompareCombobox('compareSearchA', 'compareDropA', 'A');
    setupCompareCombobox('compareSearchB', 'compareDropB', 'B');
    setupCompareCombobox('compareSearchC', 'compareDropC', 'C');

    $('swapCompareBtn').addEventListener('click', () => {
      [state.compareA, state.compareB] = [state.compareB, state.compareA];
      syncCompareInputs();
      renderCompare();
    });

    $('toggleThirdPlayerBtn').addEventListener('click', () => {
      state.showThirdPlayer = !state.showThirdPlayer;
      syncCompareInputs();
      renderCompare();
    });

    document.querySelectorAll('[data-cmp-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.compareMode = btn.dataset.cmpMode;
        document.querySelectorAll('[data-cmp-mode]').forEach(b => b.classList.toggle('active', b === btn));
        renderCompare();
      });
    });

    document.querySelectorAll('[data-matchup]').forEach(btn => {
      btn.addEventListener('click', () => {
        const parts = btn.dataset.matchup.split('|');
        if (parts[0] && state.byId.has(parts[0])) state.compareA = parts[0];
        if (parts[1] && state.byId.has(parts[1])) state.compareB = parts[1];
        if (parts[2] && state.byId.has(parts[2])) { state.compareC = parts[2]; state.showThirdPlayer = true; }
        else state.showThirdPlayer = false;
        syncCompareInputs();
        renderCompare();
      });
    });

    $('jumpToU23DbBtn').addEventListener('click', () => { state.u23Only = true; state.page = 1; syncFilterControlsUi(); switchTab('database'); });
    $('exportShortlistBtn').addEventListener('click', () => {
      const l = state.players.filter(p => state.shortlist.has(p.id));
      if (!l.length) return showToast('Takip listeniz boş.');
      exportToCsv(l, 'data-africano-takip-listem.csv');
    });
    $('clearShortlistBtn').addEventListener('click', () => { state.shortlist.clear(); renderShortlist(); showToast('Takip listesi temizlendi.'); });

    // Sync controls
    $('quickSyncBtn').addEventListener('click', () => loadInitialFeed(true));
    $('manualSyncNowBtn').addEventListener('click', () => loadInitialFeed(true));

    $('fetchBackendApiBtn').addEventListener('click', async () => {
      const rawUrl = $('backendApiUrlInput').value.trim();
      if (!rawUrl || (!rawUrl.startsWith('https://') && !rawUrl.startsWith('/') && !rawUrl.startsWith('data/'))) {
        return showToast('Geçerli bir https:// veya göreli veri adresi girin.');
      }
      $('backendStatusBadge').textContent = 'BAĞLANIYOR...';
      try {
        const res = await fetch(rawUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const { list, generatedAt } = unpackPayload(data);
        if (!list.length) throw new Error('Boş yanıt');
        setPlayers(list, generatedAt, `CANLI API (${list.length})`);
        showToast(`${list.length.toLocaleString('tr-TR')} oyuncu dış kaynaktan yüklendi.`);
      } catch (_) {
        $('backendStatusBadge').textContent = 'CDN PACKED (6S)';
        showToast('Uç noktaya erişilemedi; CDN paketi aktif.');
      }
    });

    $('downloadJsonBtn').addEventListener('click', () => {
      downloadTextFile('data-africano-sample.json', JSON.stringify(state.players.slice(0, 100), null, 2), 'application/json');
      showToast('100 oyunculu örnek JSON indirildi.');
    });

    $('importFileInput').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const { list } = unpackPayload(JSON.parse(String(ev.target.result || '[]')));
          if (!list.length) throw new Error('Boş');
          setPlayers([...list, ...state.players], new Date().toISOString(), 'ÖZEL + CDN');
          showToast(`${list.length} oyuncu içe aktarıldı.`);
        } catch (_) { showToast('Geçerli bir JSON dosyası seçin.'); }
      };
      r.readAsText(f); e.target.value = '';
    });

    $('addPlayerForm').addEventListener('submit', e => {
      e.preventDefault();
      const pos = $('newPlayerPos').value;
      const pgMap = { ST: 'Forvet', LW: 'Kanat', RW: 'Kanat', CAM: 'Orta Saha', CM: 'Orta Saha', DM: 'Orta Saha', CB: 'Defans', RB: 'Defans', LB: 'Defans', GK: 'Kaleci' };
      const name = $('newPlayerName').value.trim(), country = $('newPlayerCountry').value.trim();
      const club = $('newPlayerClub').value.trim(), league = $('newPlayerLeague').value.trim();
      const newP = {
        id: `custom-${Date.now()}`, name, primaryNationality: country, country, code: country.slice(0, 3).toUpperCase(),
        passportType: 'primary', secondPassports: [], club, league, pos, posGroup: pgMap[pos] || 'Orta Saha',
        age: Number($('newPlayerAge').value), matches: null,
        goals: Number($('newPlayerGoals').value || 0), assists: Number($('newPlayerAssists').value || 0),
        minutes: null, shots: null, sot: null, passPct: null, chances: null, dribbles: null,
        rating: null, marketValueM: null, heightCm: null, foot: null,
        source: 'Scout Girişi', note: 'Kullanıcı oturumunda eklendi.'
      };
      newP._hay = `${newP.name} ${newP.club} ${newP.country} ${newP.league} ${newP.pos}`.toLocaleLowerCase('tr');
      setPlayers([newP, ...state.players], state.generatedAt);
      e.target.reset();
      switchTab('database');
      showToast(`${name} oturuma eklendi.`);
    });

    // Modal controls & Relational Scouting jumps
    $('closeModalBtn').addEventListener('click', closePlayerModal);
    $('playerModal').addEventListener('click', e => { if (e.target.id === 'playerModal') closePlayerModal(); });
    $('modalStarBtn').addEventListener('click', () => { if (state.modalPlayerId) toggleStar(state.modalPlayerId); });
    $('modalCompareBtn').addEventListener('click', () => {
      if (!state.modalPlayerId) return;
      state.compareB = state.compareA === state.modalPlayerId ? state.compareB : state.modalPlayerId;
      closePlayerModal(); syncCompareInputs(); switchTab('compare');
    });
    $('modalFilterClubBtn').addEventListener('click', () => {
      const p = state.byId.get(state.modalPlayerId); if (!p) return;
      closePlayerModal();
      resetAllFilters();
      state.search = p.club;
      syncFilterControlsUi();
      switchTab('database');
      showToast(`${p.club} kadrosundaki Afrikalılar gösteriliyor.`);
    });
    $('modalFilterCountryBtn').addEventListener('click', () => {
      const p = state.byId.get(state.modalPlayerId); if (!p) return;
      closePlayerModal();
      resetAllFilters();
      state.country = p.country;
      syncFilterControlsUi();
      switchTab('database');
      showToast(`${p.country} oyuncu havuzu gösteriliyor.`);
    });

    $('downloadXCardBtn').addEventListener('click', () => {
      const p = state.byId.get(state.modalPlayerId); if (!p) return;
      const a = document.createElement('a');
      a.download = `data-africano-${p.id}.png`;
      a.href = $('xCardCanvas').toDataURL('image/png');
      a.click();
      showToast(`${p.name} X kartı indirildi.`);
    });

    $('copyXPostBtn').addEventListener('click', () => {
      const p = state.byId.get(state.modalPlayerId); if (!p) return;
      const post = `${p.name} (${p.country}, ${p.age}) — ${p.club} | ${p.league}\n2026/27: ${fmt(p.goals)} Gol · ${fmt(p.assists)} Asist${p.marketValueM ? ` · €${p.marketValueM}M` : ''}\n${p.age <= 23 ? '#U23 ' : ''}#DataAfricano #AfricanFootball`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(post).then(() => showToast('X gönderi metni kopyalandı.')).catch(() => showToast('Kopyalanamadı.'));
      }
    });

    // Info / Legal modal controls
    document.querySelectorAll('[data-info-modal]').forEach(btn => {
      btn.addEventListener('click', () => openInfoModal(btn.dataset.infoModal));
    });
    document.querySelectorAll('[data-info-tab]').forEach(btn => {
      btn.addEventListener('click', () => openInfoModal(btn.dataset.infoTab));
    });
    $('closeInfoModalBtn').addEventListener('click', closeInfoModal);
    $('closeInfoModalFootBtn').addEventListener('click', closeInfoModal);
    $('infoModal').addEventListener('click', e => { if (e.target.id === 'infoModal') closeInfoModal(); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closePlayerModal();
        closeInfoModal();
        $('compareDropA').classList.add('hidden');
        $('compareDropB').classList.add('hidden');
        $('compareDropC').classList.add('hidden');
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        $('searchInput').focus();
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    initPreferences();
    bindEvents();
    loadInitialFeed(false);
  });
})();
