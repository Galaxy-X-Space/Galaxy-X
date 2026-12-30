 let allLaunches = [];
let selectedAgency = 'All';
let searchQuery = '';
let latestISS = { latitude: '--', longitude: '--', altitude: '--', velocity: '--' };
let issTrail = [];
let activeModalItem = null;
let detailModalA11y = null;

// Shared UI hardening helpers (from gx-ui-utils.js with safe fallbacks)
const GX = window.GalaxyX || {};
const gxEsc = typeof GX.escapeHtml === 'function'
  ? GX.escapeHtml
  : (v) => String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
const gxSafeHttps = typeof GX.safeHttpsUrl === 'function'
  ? GX.safeHttpsUrl
  : (raw) => {
      try {
        const u = new URL(String(raw || '').trim());
        return u.protocol === 'https:' ? u.toString() : '';
      } catch {
        return '';
      }
    };

function gxSafeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\')) return s;
  return gxSafeHttps(s);
}

const GX_BADGE_STATUSES = new Set(['live', 'cached', 'stale', 'simulated', 'unavailable']);
function gxSetSourceBadge(id, status, source) {
  const el = document.getElementById(id);
  if (!el) return;
  const st = GX_BADGE_STATUSES.has(status) ? status : 'unavailable';
  const label = source ? String(source) : 'unknown';
  el.className = `badge gx-badge gx-badge-${st}`;
  el.textContent = st.toUpperCase();
  el.title = `Source: ${label}`;
}

// Live UTC Mission Clock
function updateUtcClock() {
  const now = new Date();
  const h = String(now.getUTCHours()).padStart(2, '0');
  const m = String(now.getUTCMinutes()).padStart(2, '0');
  const s = String(now.getUTCSeconds()).padStart(2, '0');
  const el = document.getElementById('utcClock');
  if (el) el.textContent = `${h}:${m}:${s} UTC`;
}
setInterval(updateUtcClock, 1000);
updateUtcClock();

// ============================================================================
// ADVANCED SYSTEM 1: LIVE 2D ISS ORBITAL GROUND-TRACK & DAY/NIGHT MAP
// ============================================================================
const WORLD_POLYS = [
  // North America
  [[-168,66],[-156,71],[-135,69],[-115,69],[-95,70],[-80,63],[-64,60],[-55,51],[-66,44],[-76,35],[-81,25],[-88,21],[-97,26],[-97,19],[-84,9],[-78,9],[-88,14],[-105,20],[-117,32],[-125,49],[-140,60],[-160,56]],
  // Greenland
  [[-44,60],[-52,66],[-58,76],[-42,83],[-20,81],[-18,70],[-32,65]],
  // South America
  [[-78,9],[-70,12],[-60,8],[-50,0],[-35,-6],[-38,-14],[-42,-23],[-54,-35],[-65,-44],[-68,-55],[-74,-52],[-72,-36],[-71,-18],[-81,-5],[-79,3]],
  // Europe
  [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[5,61],[15,69],[28,71],[38,67],[30,60],[22,60],[16,54],[14,45],[18,40],[12,42],[5,43],[-5,36]],
  // UK & Ireland
  [[-6,50],[-5,58],[0,58],[2,52],[-2,50]],
  // Africa
  [[-17,15],[-12,28],[-6,36],[10,37],[12,33],[25,32],[33,31],[43,12],[51,11],[41,-2],[40,-15],[34,-26],[28,-33],[18,-35],[12,-16],[9,4],[-8,5],[-16,11]],
  // Madagascar
  [[49,-12],[50,-16],[47,-25],[44,-24],[45,-16]],
  // Asia
  [[28,41],[38,42],[44,39],[52,40],[56,26],[60,22],[52,16],[44,13],[36,28],[35,36],[48,30],[62,25],[68,23],[77,8],[82,16],[89,22],[98,16],[103,1],[109,12],[108,21],[121,25],[122,38],[129,35],[131,42],[141,46],[142,54],[160,60],[178,66],[160,70],[128,73],[102,77],[74,73],[60,69],[42,67],[32,60],[28,41]],
  // Japan
  [[130,31],[136,34],[141,38],[145,44],[141,43],[139,37],[132,34]],
  // Indonesia / Maritime SE Asia
  [[96,5],[105,-6],[115,-8],[120,-8],[115,-3],[106,-1],[100,2]],
  [[109,2],[118,5],[119,-3],[112,-3]],
  // Australia
  [[114,-22],[122,-17],[131,-12],[136,-12],[142,-11],[146,-19],[153,-27],[150,-37],[141,-38],[132,-32],[122,-34],[115,-34],[113,-26]],
  // New Zealand
  [[167,-46],[172,-41],[178,-37],[174,-35],[170,-42]]
];

let issMapCanvas = null;
let issMapStatusEl = null;

function ensureIssMap() {
  if (issMapCanvas) return issMapCanvas;
  const issGrid = document.querySelector('.iss-grid');
  if (!issGrid || !issGrid.parentElement) return null;

  const wrap = document.createElement('div');
  wrap.className = 'gx-iss-map-wrap';
  wrap.innerHTML = `
    <div class="gx-iss-map-head">
      <span>🛰️ LIVE ORBITAL GROUND TRACK &amp; SOLAR TERMINATOR</span>
      <span id="gxIssRegion" class="gx-iss-region">Acquiring lock…</span>
    </div>
    <canvas id="gxIssMapCanvas" width="640" height="310" aria-label="Live ISS orbital ground track map"></canvas>
  `;
  issGrid.insertAdjacentElement('afterend', wrap);
  issMapCanvas = wrap.querySelector('#gxIssMapCanvas');
  issMapStatusEl = wrap.querySelector('#gxIssRegion');
  return issMapCanvas;
}

function getSubsolarPoint(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = (date.getTime() - start) / 86400000;
  const declRad = -23.44 * (Math.PI / 180) * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let subLon = (12 - utcHours) * 15;
  if (subLon > 180) subLon -= 360;
  if (subLon < -180) subLon += 360;
  return { latRad: declRad, lonRad: subLon * (Math.PI / 180), latDeg: declRad * 180 / Math.PI, lonDeg: subLon };
}

function drawIssMap(lat, lon) {
  const canvas = ensureIssMap();
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const projX = (lo) => ((lo + 180) / 360) * w;
  const projY = (la) => ((90 - la) / 180) * h;

  // Deep orbital ocean backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#040b18');
  bg.addColorStop(0.5, '#07142b');
  bg.addColorStop(1, '#040b18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Graticule grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.lineWidth = 1;
  for (let lo = -150; lo <= 150; lo += 30) {
    const x = projX(lo);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let la = -60; la <= 60; la += 30) {
    const y = projY(la);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  // Equator highlight
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.beginPath(); ctx.moveTo(0, projY(0)); ctx.lineTo(w, projY(0)); ctx.stroke();

  // Draw continents
  ctx.fillStyle = 'rgba(30, 64, 108, 0.58)';
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
  ctx.lineWidth = 1;
  WORLD_POLYS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lo, la], i) => {
      const x = projX(lo), y = projY(la);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Real-time Solar Terminator (Night Shadow Curve)
  const sun = getSubsolarPoint();
  ctx.save();
  ctx.beginPath();
  const northDark = sun.latRad < 0;
  ctx.moveTo(0, northDark ? 0 : h);
  for (let x = 0; x <= w; x += 4) {
    const loDeg = (x / w) * 360 - 180;
    const loRad = loDeg * (Math.PI / 180);
    const termLatRad = Math.atan(-Math.cos(loRad - sun.lonRad) / Math.tan(sun.latRad || 0.001));
    const termLatDeg = (termLatRad * 180) / Math.PI;
    ctx.lineTo(x, projY(termLatDeg));
  }
  ctx.lineTo(w, northDark ? 0 : h);
  ctx.closePath();
  ctx.fillStyle = 'rgba(2, 6, 18, 0.52)';
  ctx.fill();
  ctx.restore();

  // Sub-solar Sun marker
  const sx = projX(sun.lonDeg), sy = projY(sun.latDeg);
  const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, 12);
  sg.addColorStop(0, 'rgba(255, 244, 180, 0.95)');
  sg.addColorStop(0.5, 'rgba(251, 191, 36, 0.35)');
  sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

  // Approximate 51.6° inclined sinusoidal ISS orbital ground track (±90 min)
  const inc = 51.6;
  const clamped = Math.max(-inc, Math.min(inc, lat));
  let ascending = true;
  if (issTrail.length >= 2) {
    ascending = issTrail[issTrail.length - 1].lat >= issTrail[issTrail.length - 2].lat;
  }
  let phase = Math.asin(clamped / inc);
  if (!ascending) phase = Math.PI - phase;

  const drawOrbitArc = (startMin, endMin, strokeStyle, dash) => {
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1.8;
    ctx.setLineDash(dash);
    ctx.beginPath();
    let prevX = null;
    for (let m = startMin; m <= endMin; m += 1.5) {
      const omega = (m / 92.68) * Math.PI * 2;
      const pLat = inc * Math.sin(phase + omega);
      // ISS moves ~3.88 deg/min east minus Earth rotation ~0.25 deg/min
      let pLon = lon + m * 3.63;
      pLon = ((((pLon + 180) % 360) + 360) % 360) - 180;
      const px = projX(pLon), py = projY(pLat);
      if (prevX === null || Math.abs(px - prevX) > w * 0.45) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
      prevX = px;
    }
    ctx.stroke();
    ctx.restore();
  };

  drawOrbitArc(-45, 0, 'rgba(56, 189, 248, 0.42)', [3, 3]);
  drawOrbitArc(0, 92, 'rgba(52, 211, 153, 0.78)', []);

  // ISS Visibility Footprint (~2,200 km horizon radius ≈ 20° ground arc)
  const ix = projX(lon), iy = projY(lat);
  const footR = (20 / 180) * h;
  const fg = ctx.createRadialGradient(ix, iy, 2, ix, iy, footR);
  fg.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
  fg.addColorStop(0.8, 'rgba(56, 189, 248, 0.10)');
  fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(ix, iy, footR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(ix, iy, footR, 0, Math.PI * 2); ctx.stroke();

  // Pulsing Live ISS Marker
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.arc(ix, iy, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ix, iy, 2, 0, Math.PI * 2); ctx.fill();

  // Coordinate Pill on Map
  const hemiLat = lat >= 0 ? 'N' : 'S';
  const hemiLon = lon >= 0 ? 'E' : 'W';
  const isDay = (Math.sin(lat * Math.PI / 180) * Math.sin(sun.latRad) +
    Math.cos(lat * Math.PI / 180) * Math.cos(sun.latRad) * Math.cos((lon - sun.lonDeg) * Math.PI / 180)) > 0;
  if (issMapStatusEl) {
    issMapStatusEl.textContent = `${Math.abs(lat).toFixed(1)}°${hemiLat}, ${Math.abs(lon).toFixed(1)}°${hemiLon} • ${isDay ? '☀️ Daylight' : '🌙 Orbital Night'}`;
  }
}

// 1. Load NASA APOD
async function loadAPOD() {
  const dateEl = document.getElementById('apodDate');
  const titleEl = document.getElementById('apodTitle');
  const descEl = document.getElementById('apodDesc');
  const mediaEl = document.getElementById('apodMedia');
  try {
    const res = await fetch('/api/apod');
    const data = await res.json().catch(() => null);
    const status = (res.ok && data && data.status) ? data.status : 'unavailable';
    gxSetSourceBadge('apodSource', status, data?.source || 'science.nasa.gov');

    if (!data || status === 'unavailable') {
      if (dateEl) dateEl.textContent = '';
      if (titleEl) titleEl.textContent = 'Space photo unavailable right now.';
      if (descEl) descEl.textContent = data?.error || 'Live NASA APOD data could not be loaded. Please try again shortly.';
      if (mediaEl) {
        mediaEl.textContent = '';
        const p = document.createElement('p');
        p.textContent = 'Media unavailable right now.';
        mediaEl.appendChild(p);
      }
      return;
    }

    if (dateEl) dateEl.textContent = data.date ? `${data.date} \u2022 NASA` : 'NASA';
    if (titleEl) titleEl.textContent = data.title || 'Space Photo';
    if (descEl) descEl.textContent = data.explanation || '';

    if (mediaEl) {
      mediaEl.textContent = '';
      const mediaUrl = gxSafeUrl(data.url);
      if (!mediaUrl) {
        const p = document.createElement('p');
        p.textContent = 'Media unavailable right now.';
        mediaEl.appendChild(p);
      } else if (data.media_type === 'video') {
        const iframe = document.createElement('iframe');
        iframe.src = mediaUrl;
        iframe.title = data.title || 'NASA Space Video';
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.allowFullscreen = true;
        iframe.style.border = '0';
        mediaEl.appendChild(iframe);
      } else {
        const img = document.createElement('img');
        img.src = mediaUrl;
        img.alt = data.title || 'Space Photo';
        img.loading = 'lazy';
        mediaEl.appendChild(img);
      }
    }
  } catch (err) {
    gxSetSourceBadge('apodSource', 'unavailable', 'science.nasa.gov');
    if (dateEl) dateEl.textContent = '';
    if (titleEl) titleEl.textContent = 'Unable to load space photo.';
    if (descEl) descEl.textContent = '';
    if (mediaEl) mediaEl.textContent = '';
  }
}

// 2. Load Live ISS Position (updates every 5 seconds + renders 2D Ground Track Map)
async function loadISS() {
  const latEl = document.getElementById('issLat');
  const lonEl = document.getElementById('issLon');
  const altEl = document.getElementById('issAlt');
  const velEl = document.getElementById('issVel');
  try {
    const res = await fetch('/api/iss');
    const data = await res.json().catch(() => null);
    const status = (res.ok && data && data.status) ? data.status : 'unavailable';
    gxSetSourceBadge('issSource', status, data?.source || 'wheretheiss.at');

    if (!data || status === 'unavailable' || data.latitude == null || data.longitude == null) {
      latestISS = { latitude: '--', longitude: '--', altitude: '--', velocity: '--' };
      if (latEl) latEl.textContent = '--';
      if (lonEl) lonEl.textContent = '--';
      if (altEl) altEl.textContent = '--';
      if (velEl) velEl.textContent = '--';
      drawIssMap(NaN, NaN);
      return;
    }

    latestISS = data;
    const latNum = Number(data.latitude);
    const lonNum = Number(data.longitude);
    const velNum = Number(data.velocity);
    if (latEl) latEl.textContent = `${data.latitude}\u00b0`;
    if (lonEl) lonEl.textContent = `${data.longitude}\u00b0`;
    if (altEl) altEl.textContent = data.altitude ?? '--';
    if (velEl) velEl.textContent = Number.isFinite(velNum) ? velNum.toLocaleString() : '--';

    if (Number.isFinite(latNum) && Number.isFinite(lonNum)) {
      issTrail.push({ lat: latNum, lon: lonNum });
      if (issTrail.length > 40) issTrail.shift();
      drawIssMap(latNum, lonNum);
    }
  } catch (err) {
    console.error('ISS fetch error:', err);
    gxSetSourceBadge('issSource', 'unavailable', 'wheretheiss.at');
    drawIssMap(NaN, NaN);
  }
}

// 3. Load Global Rocket Launches + Next Launch Mission Hero
function getLaunchCountdown(targetIso, statusAbbrev = '') {
  if (typeof GX.formatCountdownStatus === 'function') {
    return GX.formatCountdownStatus(targetIso, statusAbbrev).label;
  }
  if (!targetIso) return 'Schedule unconfirmed';
  const targetMs = Date.parse(targetIso);
  if (!Number.isFinite(targetMs)) return 'Schedule unconfirmed';
  const diff = targetMs - Date.now();
  if (diff <= 0) return 'Window passed — awaiting confirmation';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return `T- ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function renderNextLaunchHero() {
  const grid = document.getElementById('launchGrid');
  if (!grid || !grid.parentElement) return;

  let hero = document.getElementById('gxNextLaunchHero');
  const now = Date.now();
  const next = allLaunches.find((l) => {
    const t = Date.parse(l?.t0 || l?.win_open || '');
    return Number.isFinite(t) && t > now;
  }) || allLaunches[0];

  if (!next) {
    if (hero) hero.remove();
    return;
  }

  if (!hero) {
    hero = document.createElement('div');
    hero.id = 'gxNextLaunchHero';
    hero.className = 'gx-next-launch';
    grid.parentElement.insertBefore(hero, grid);
  }

  const agency = next.provider?.name || 'Global Agency';
  const name = next.name || 'Upcoming Mission';
  const vehicle = next.vehicle?.name || 'Orbital Vehicle';
  const loc = next.pad?.location?.name || 'Launch Complex';
  const country = next.pad?.location?.country ? `, ${next.pad.location.country}` : '';
  const t0 = next.t0 || next.win_open || '';
  const statusAbbrev = next.status?.abbrev || '';

  hero.innerHTML = `
    <div class="gx-nl-left">
      <span class="gx-nl-kicker">🚀 NEXT GLOBAL LAUNCH • ${gxEsc(agency)}</span>
      <div class="gx-nl-title">${gxEsc(name)}</div>
      <div class="gx-nl-meta">${gxEsc(vehicle)} • 📍 ${gxEsc(loc + country)}</div>
    </div>
    <div class="gx-nl-right">
      <span class="gx-nl-cdlabel">LIVE T-MINUS</span>
      <div class="countdown gx-nl-countdown" data-t0="${gxEsc(t0)}" data-status="${gxEsc(statusAbbrev)}">${gxEsc(getLaunchCountdown(t0, statusAbbrev))}</div>
    </div>
  `;
}

async function loadLaunches() {
  const totalEl = document.getElementById('totalLaunches');
  const agenciesEl = document.getElementById('totalAgencies');
  const grid = document.getElementById('launchGrid');
  try {
    const res = await fetch('/api/launches');
    const data = await res.json().catch(() => null);
    const status = (res.ok && data && data.status) ? data.status : 'unavailable';
    gxSetSourceBadge('launchSource', status, data?.source || 'launch-api');

    if (!data || status === 'unavailable') {
      allLaunches = [];
      if (totalEl) totalEl.textContent = '0';
      if (agenciesEl) agenciesEl.textContent = '0';
      if (grid) {
        grid.textContent = '';
        const p = document.createElement('p');
        p.textContent = 'Unable to load launches right now.';
        grid.appendChild(p);
      }
      return;
    }

    allLaunches = Array.isArray(data.result) ? data.result : [];
    if (totalEl) totalEl.textContent = String(allLaunches.length);
    if (agenciesEl) {
      const uniqueAgencies = new Set(allLaunches.map((l) => l?.provider?.name).filter(Boolean));
      agenciesEl.textContent = String(uniqueAgencies.size);
    }
    renderNextLaunchHero();
    renderLaunches();
  } catch (err) {
    gxSetSourceBadge('launchSource', 'unavailable', 'launch-api');
    if (grid) {
      grid.textContent = '';
      const p = document.createElement('p');
      p.textContent = 'Unable to load launches right now.';
      grid.appendChild(p);
    }
  }
}

function renderLaunches() {
  const grid = document.getElementById('launchGrid');
  if (!grid) return;
  const q = searchQuery.toLowerCase();

  const filtered = allLaunches.filter((l) => {
    if (!l) return false;
    const provider = String(l.provider?.name || '').toLowerCase();
    const matchesAgency = selectedAgency === 'All' || provider.includes(selectedAgency.toLowerCase());
    const haystack = `${l.name || ''} ${provider} ${l.vehicle?.name || ''} ${l.pad?.location?.name || ''} ${l.pad?.location?.country || ''}`.toLowerCase();
    const matchesSearch = !q || haystack.includes(q);
    return matchesAgency && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p style="color:#94a3b8;">No upcoming launches match your current filter or search.</p>';
    return;
  }

  grid.innerHTML = filtered.map((launch) => {
    const agency = launch.provider?.name || 'Global Agency';
    const name = launch.name || 'Unnamed Mission';
    const vehicle = launch.vehicle?.name || 'Orbital Vehicle';
    const location = launch.pad?.location?.name || 'Launch Site TBD';
    const country = launch.pad?.location?.country || '';
    const t0 = launch.t0 || launch.win_open || '';
    const statusAbbrev = launch.status?.abbrev || '';
    const locText = country ? `${location}, ${country}` : location;
    const cdText = getLaunchCountdown(t0, statusAbbrev);
    return `
      <div class="launch-card">
        <span class="launch-agency">${gxEsc(agency)}</span>
        <div class="launch-name">${gxEsc(name)}</div>
        <div class="launch-meta">\u{1F680} ${gxEsc(vehicle)}</div>
        <div class="launch-meta">\u{1F4CD} ${gxEsc(locText)}</div>
        <div class="countdown" data-t0="${gxEsc(t0)}" data-status="${gxEsc(statusAbbrev)}">${gxEsc(cdText)}</div>
      </div>
    `;
  }).join('');
}

setInterval(() => {
  document.querySelectorAll('.countdown').forEach((el) => {
    el.textContent = getLaunchCountdown(el.getAttribute('data-t0'), el.getAttribute('data-status') || '');
  });
}, 1000);

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedAgency = btn.getAttribute('data-agency');
    renderLaunches();
  });
});

const searchInput = document.getElementById('missionSearch');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderLaunches();
  });
}

// ============================================================================
// ADVANCED SYSTEM 2: MISSION IMAGE GALLERY + LIVE NASA ARCHIVE SEARCH
// ============================================================================
const spaceGalleryData = [
  {
    title: "Carina Nebula Cosmic Cliffs",
    mission: "JWST",
    status: "ACTIVE",
    distance: "7,600 Light-Years",
    desc: "Infrared view captured by NASA's James Webb Space Telescope showing the edge of a gigantic gaseous cavity inside NGC 3324—exposing newborn stars hidden behind cosmic dust.",
    facts: [
      "Telescope: James Webb Space Telescope (NIRCam)",
      "Location: Constellation Carina",
      "Release Date: July 12, 2022",
      "Tallest peaks in the image are ~7 light-years high"
    ],
    img: "https://images-assets.nasa.gov/image/PIA25555/PIA25555~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/6S3yP1K2B8M",
    type: "jwst"
  },
  {
    title: "Pillars of Creation",
    mission: "JWST",
    status: "ACTIVE",
    distance: "6,500 Light-Years",
    desc: "Cool interstellar gas and dust columns inside the Eagle Nebula where new stars are actively forming inside dense, glowing knots.",
    facts: [
      "Telescope: James Webb Space Telescope (NIRCam)",
      "Location: Eagle Nebula (M16), Serpens constellation",
      "Release Date: October 19, 2022",
      "First made famous by Hubble in 1995"
    ],
    img: "https://images-assets.nasa.gov/image/PIA25435/PIA25435~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/qU7w4lL0l8E",
    type: "jwst"
  },
  {
    title: "Crab Nebula (Hubble)",
    mission: "Hubble",
    status: "ACTIVE",
    distance: "6,500 Light-Years",
    desc: "The expanding remnant of a massive star that exploded as a supernova, first recorded by astronomers on Earth in the year 1054 CE.",
    facts: [
      "Telescope: Hubble Space Telescope",
      "Core Object: Fast-spinning neutron star (pulsar)",
      "Width: Roughly 11 light-years across and expanding",
      "Constellation: Taurus"
    ],
    img: "https://images-assets.nasa.gov/image/PIA17563/PIA17563~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/1Y6E2p9x7xY",
    type: "hubble"
  },
  {
    title: "Westerlund 2 Star Cluster",
    mission: "Hubble",
    status: "ACTIVE",
    distance: "20,000 Light-Years",
    desc: "A giant, dense stellar nursery hosting roughly 3,000 young stars inside the Gum 29 star-forming region.",
    facts: [
      "Telescope: Hubble Space Telescope (WFC3)",
      "Estimated Age: ~2 million years old",
      "Location: Constellation Carina",
      "Release Date: April 23, 2015 (Hubble 25th Anniversary)"
    ],
    img: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001550/GSFC_20171208_Archive_e001550~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/5c8m2q4eF1k",
    type: "hubble"
  },
  {
    title: "Mars Jezero Crater Delta",
    mission: "Perseverance",
    status: "ON MARS",
    distance: "Mars (~225M km avg)",
    desc: "Sedimentary rock layers shaped by an ancient river delta that flowed into a lake billions of years ago. Perseverance is collecting rock cores here to search for past microbial life.",
    facts: [
      "Rover: NASA Perseverance Rover",
      "Landed: February 18, 2021",
      "Site: Jezero Crater (45 km wide)",
      "Goal: Cache samples for future Mars Sample Return"
    ],
    img: "https://images-assets.nasa.gov/image/PIA24653/PIA24653~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/4czjS9h4Fpg",
    type: "mars"
  },
  {
    title: "Mount Sharp Panoramic",
    mission: "Curiosity",
    status: "ON MARS",
    distance: "Mars (~225M km avg)",
    desc: "Stacked geological layers rising 5 km high inside Gale Crater, preserving a timeline of Mars's transition from a wet world to a cold desert.",
    facts: [
      "Rover: NASA Curiosity Rover",
      "Landed: August 6, 2012",
      "Location: Gale Crater, Mars",
      "Height of Mount Sharp: ~5.5 km"
    ],
    img: "https://images-assets.nasa.gov/image/PIA22212/PIA22212~thumb.jpg",
    embedUrl: "https://www.youtube.com/embed/ME_T4B19wyI",
    type: "mars"
  }
];

let currentGalleryItems = spaceGalleryData;
const BAD_ARCHIVE_RE = /\b(diagram|chart|map|poster|infographic|illustration|plot|spectrum|graphic|logo)\b/i;

function mountNasaArchiveSearch() {
  const gallerySec = document.querySelector('.gallery-section');
  const grid = document.getElementById('galleryGrid');
  if (!gallerySec || !grid || document.getElementById('gxNasaArchiveForm')) return;

  const form = document.createElement('form');
  form.id = 'gxNasaArchiveForm';
  form.className = 'gx-archive-bar';
  form.innerHTML = `
    <input id="gxNasaArchiveInput" type="search" maxlength="100" placeholder="Search live NASA Image Archive (e.g., Saturn Cassini, Artemis, Andromeda, Europa)..." />
    <button type="submit" class="gal-btn active">🔭 Search NASA</button>
    <button type="button" id="gxNasaArchiveReset" class="gal-btn" style="display:none;">↺ Reset</button>
  `;
  gallerySec.insertBefore(form, grid);

  const inp = form.querySelector('#gxNasaArchiveInput');
  const resetBtn = form.querySelector('#gxNasaArchiveReset');

  resetBtn.addEventListener('click', () => {
    inp.value = '';
    resetBtn.style.display = 'none';
    renderGallery('all');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = inp.value.trim();
    if (!q) return;
    grid.innerHTML = '<p style="color:#94a3b8;">Searching NASA Image &amp; Video Library…</p>';
    resetBtn.style.display = 'inline-block';
    try {
      const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=18`;
      const res = await fetch(url);
      const data = await res.json();
      const raw = Array.isArray(data?.collection?.items) ? data.collection.items : [];
      const mapped = raw.map((it) => {
        const href = gxSafeHttps(it?.links?.find((l) => l.href)?.href);
        const m = it?.data?.[0] || {};
        if (!href || !m.title) return null;
        return {
          title: String(m.title),
          mission: String(m.center || 'NASA'),
          status: String(m.date_created || '').slice(0, 4) || 'ARCHIVE',
          distance: 'NASA LIVE ARCHIVE',
          desc: String(m.description || m.description_508 || 'Official photograph from the NASA Image and Video Library.').replace(/<[^>]+>/g, '').slice(0, 320),
          facts: [
            `NASA Center: ${m.center || 'NASA'}`,
            `NASA ID: ${m.nasa_id || '—'}`,
            `Captured / Released: ${String(m.date_created || '').slice(0, 10) || '—'}`
          ],
          img: href,
          embedUrl: '',
          type: 'archive'
        };
      }).filter(Boolean);

      const clean = mapped.filter((x) => !BAD_ARCHIVE_RE.test(x.title));
      const finalItems = (clean.length >= 3 ? clean : mapped).slice(0, 9);
      if (!finalItems.length) {
        grid.innerHTML = '<p style="color:#94a3b8;">No NASA archive photographs matched that search. Try "Jupiter", "Andromeda", or "Artemis".</p>';
        return;
      }
      renderGalleryItems(finalItems);
    } catch {
      grid.innerHTML = '<p style="color:#fca5a5;">Could not reach NASA Image Archive right now.</p>';
    }
  });
}

const detailModal = document.getElementById("detailModal");
const modalClose = document.getElementById("modalClose");
const askAiAboutPhotoBtn = document.getElementById("askAiAboutPhotoBtn");

function openDetailModal(item) {
  if (!item || !detailModal) return;
  activeModalItem = item;

  const mediaEl = document.getElementById("modalMedia");
  if (mediaEl) {
    mediaEl.textContent = "";
    const imgUrl = gxSafeUrl(item.img);
    if (imgUrl) {
      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = item.title || "";
      img.loading = "lazy";
      img.title = "Click photo to inspect in 3D Tilt Viewer";
      mediaEl.appendChild(img);
    }
  }

  const missionEl = document.getElementById("modalMission");
  if (missionEl) missionEl.textContent = item.mission || "";
  const distEl = document.getElementById("modalDistance");
  if (distEl) distEl.textContent = item.distance || "DEEP SPACE";
  const statusEl = document.getElementById("modalStatus");
  if (statusEl) statusEl.textContent = item.status || "ACTIVE";
  const titleEl = document.getElementById("modalTitle");
  if (titleEl) titleEl.textContent = item.title || "";
  const descEl = document.getElementById("modalDesc");
  if (descEl) descEl.textContent = item.desc || "";

  const factsEl = document.getElementById("modalFacts");
  if (factsEl) {
    factsEl.textContent = "";
    const facts = Array.isArray(item.facts) ? item.facts : [];
    facts.forEach((f) => {
      const li = document.createElement("li");
      li.textContent = String(f ?? "");
      factsEl.appendChild(li);
    });
  }

  const videoSection = document.getElementById("modalVideoSection");
  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) {
    videoBox.textContent = "";
    const embedUrl = gxSafeHttps(item.embedUrl);
    if (embedUrl) {
      if (videoSection) videoSection.style.display = "block";
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = item.title ? `${item.title} video` : "Mission video";
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture");
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.allowFullscreen = true;
      iframe.style.border = "0";
      videoBox.appendChild(iframe);
    } else if (videoSection) {
      videoSection.style.display = "none";
    }
  }

  detailModal.classList.add("active");
  if (!detailModalA11y && typeof GX.bindDialogA11y === "function") {
    detailModalA11y = GX.bindDialogA11y(detailModal, closeDetailModal);
  }
  if (detailModalA11y) detailModalA11y.open();
}

function closeDetailModal() {
  if (!detailModal) return;
  detailModal.classList.remove("active");
  if (detailModalA11y) detailModalA11y.close();
  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) videoBox.textContent = "";
}

if (modalClose) modalClose.addEventListener("click", closeDetailModal);
if (detailModal) {
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });
}

function renderGalleryItems(items) {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  currentGalleryItems = items;

  grid.innerHTML = items.map((item, idx) => {
    const imgUrl = gxSafeUrl(item?.img);
    const title = item?.title || "Untitled";
    const mission = item?.mission || "MISSION";
    const desc = item?.desc || "";
    const imgTag = imgUrl
      ? `<img src="${gxEsc(imgUrl)}" alt="${gxEsc(title)}" loading="lazy" />`
      : "";
    return `
      <div class="gallery-card" data-index="${idx}">
        <div class="gallery-img-wrapper">
          <span class="gallery-badge">${gxEsc(mission)}</span>
          ${imgTag}
        </div>
        <div class="gallery-info">
          <h4 class="gallery-title">${gxEsc(title)}</h4>
          <p class="gallery-desc">${gxEsc(desc)}</p>
        </div>
      </div>
    `;
  }).join("");

  grid.querySelectorAll(".gallery-card").forEach((card, i) => {
    card.addEventListener("click", () => openDetailModal(currentGalleryItems[i]));
  });
}

function renderGallery(filter = "all") {
  const filtered = filter === "all"
    ? spaceGalleryData
    : spaceGalleryData.filter((item) => item.type === filter);
  renderGalleryItems(filtered);
}

document.querySelectorAll(".gal-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".gal-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const resetBtn = document.getElementById('gxNasaArchiveReset');
    if (resetBtn) resetBtn.style.display = 'none';
    renderGallery(btn.getAttribute("data-type"));
  });
});

// 5. Built-In Galaxy X AI Assistant
const aiToggleBtn = document.getElementById("aiToggleBtn");
const aiPanel = document.getElementById("aiPanel");
const aiCloseBtn = document.getElementById("aiCloseBtn");
const aiMessages = document.getElementById("aiMessages");
const aiInput = document.getElementById("aiInput");
const aiSendBtn = document.getElementById("aiSendBtn");

function addAiMessage(text, sender = "bot", allowBasicHtml = false) {
  if (!aiMessages) return;
  const div = document.createElement("div");
  div.className = `ai-msg ${sender}`;
  const safe = String(text ?? "");
  if (allowBasicHtml) {
    const escaped = safe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    div.innerHTML = escaped
      .replace(/&lt;(\/?)(strong|b|em)&gt;/gi, "<$1$2>")
      .replace(/&lt;br\s*\/?&gt;/gi, "<br>");
  } else {
    div.textContent = safe;
  }
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

function getGalaxyAiReply(query) {
  const q = query.toLowerCase();
  if (q.includes("iss") || q.includes("station")) {
    return `Right now, the <strong>International Space Station</strong> is at Latitude <strong>${latestISS.latitude}°</strong>, Longitude <strong>${latestISS.longitude}°</strong>, flying at an altitude of <strong>${latestISS.altitude} km</strong> at roughly <strong>${Number(latestISS.velocity).toLocaleString()} km/h</strong>.`;
  }
  if (q.includes("launch") || q.includes("next") || q.includes("rocket")) {
    if (allLaunches.length === 0) return "I don't see any loaded launches right now—wait a moment for the tracker to refresh.";
    const next = allLaunches[0];
    return `Galaxy X is currently tracking <strong>${allLaunches.length}</strong> upcoming launches. The next one on the manifest is <strong>${next.name}</strong> by <strong>${next.provider?.name || 'a global agency'}</strong> using <strong>${next.vehicle?.name || 'an orbital rocket'}</strong>.`;
  }
  const matchedPhoto = spaceGalleryData.find((item) =>
    q.includes(item.title.toLowerCase().split(" ")[0]) ||
    q.includes(item.mission.toLowerCase()) ||
    q.includes(item.type.toLowerCase())
  );
  if (matchedPhoto) {
    return `<strong>${matchedPhoto.title} (${matchedPhoto.mission})</strong>: ${matchedPhoto.desc}<br><br>Distance: <strong>${matchedPhoto.distance}</strong>. Click its card in the gallery to watch the in-app mission video!`;
  }
  return `I'm tracking <strong>${allLaunches.length}</strong> upcoming launches and live ISS telemetry in Galaxy X. Try asking me: <em>"Where is the ISS?"</em>, <em>"What is the next launch?"</em>, or <em>"Tell me about the Crab Nebula"</em>!`;
}

async function handleAiSend(customText) {
  if (aiSendBtn?.disabled) return;
  const text = (customText ?? aiInput.value).trim();
  if (!text) return;
  addAiMessage(text, "user");
  if (!customText && aiInput) aiInput.value = "";

  const q = text.toLowerCase();
  const asksLiveData =
    /\biss\b/i.test(q) ||
    q.includes("space station") ||
    q.includes("next launch") ||
    q.includes("upcoming launch");

  if (asksLiveData) {
    const localReply = getGalaxyAiReply(text);
    if (!/^I['’]m tracking/i.test(localReply)) {
      setTimeout(() => { addAiMessage(localReply, "bot", true); }, 200);
      return;
    }
  }

  const statusMsg = document.createElement("div");
  statusMsg.className = "ai-msg bot";
  statusMsg.textContent = "Checking Galaxy X AI...";
  if (aiMessages) {
    aiMessages.appendChild(statusMsg);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }
  if (aiSendBtn) aiSendBtn.disabled = true;

  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ object: "Space Dashboard", type: "General Space", question: text, mode: "kid" })
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data && data.answer) {
      statusMsg.textContent = data.answer;
    } else {
      statusMsg.textContent = data?.error || "Could not get an answer right now.";
    }
  } catch {
    statusMsg.textContent = "Connection error reaching Galaxy X AI.";
  } finally {
    if (aiSendBtn) aiSendBtn.disabled = false;
    if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
  }
}

if (aiToggleBtn && aiPanel) aiToggleBtn.addEventListener("click", () => aiPanel.classList.toggle("open"));
if (aiCloseBtn && aiPanel) aiCloseBtn.addEventListener("click", () => aiPanel.classList.remove("open"));
if (aiSendBtn) aiSendBtn.addEventListener("click", () => handleAiSend());
if (aiInput) aiInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAiSend();
});

if (askAiAboutPhotoBtn) {
  askAiAboutPhotoBtn.addEventListener("click", () => {
    if (!activeModalItem) return;
    if (aiPanel) aiPanel.classList.add("open");
    handleAiSend(`Tell me about ${activeModalItem.title}`);
  });
}

// Start everything
mountNasaArchiveSearch();
loadAPOD();
loadISS();
loadLaunches();
renderGallery();
setInterval(loadISS, 5000);
