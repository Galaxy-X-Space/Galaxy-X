 let allLaunches = [];
let selectedAgency = 'All';
let searchQuery = '';
let latestISS = { latitude: '--', longitude: '--', altitude: '--', velocity: '--' };
let activeModalItem = null;
let detailModalA11y = null;
let currentGalleryFilter = 'all';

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

// Flat minimalist SVG icons (no letters inside icons)
const ROCKET_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c3 2.3 4.8 6.1 4.8 10l-1.9 2H9.1l-1.9-2c0-3.9 1.8-7.7 4.8-10Z" /><path d="M9.1 13 5.8 15.3l1.4 2.9 2.3-1.4" /><path d="M14.9 13l3.3 2.3-1.4 2.9-2.3-1.4" /><circle cx="12" cy="9.4" r="1.3" /></svg>';
const PIN_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6.5-5.7 6.5-10.8a6.5 6.5 0 1 0-13 0C5.5 15.3 12 21 12 21Z" /><circle cx="12" cy="10.2" r="2.2" /></svg>';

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
        p.className = 'gx-empty-note';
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
        p.className = 'gx-empty-note';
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

// 2. Load Live ISS Position (updates every 5 seconds)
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
      return;
    }

    latestISS = data;
    const velNum = Number(data.velocity);
    if (latEl) latEl.textContent = `${data.latitude}\u00b0`;
    if (lonEl) lonEl.textContent = `${data.longitude}\u00b0`;
    if (altEl) altEl.textContent = data.altitude ?? '--';
    if (velEl) velEl.textContent = Number.isFinite(velNum) ? velNum.toLocaleString() : '--';
  } catch (err) {
    console.error('ISS fetch error:', err);
    gxSetSourceBadge('issSource', 'unavailable', 'wheretheiss.at');
  }
}

// 3. Load Global Rocket Launches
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
        p.className = 'gx-empty-note';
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
    renderLaunches();
  } catch (err) {
    gxSetSourceBadge('launchSource', 'unavailable', 'launch-api');
    if (grid) {
      grid.textContent = '';
      const p = document.createElement('p');
      p.className = 'gx-empty-note';
      p.textContent = 'Unable to load launches right now.';
      grid.appendChild(p);
    }
  }
}

function formatCountdown(targetIso) {
  if (!targetIso) return 'TBD';
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) return 'TBD';
  const diff = targetMs - Date.now();
  if (diff <= 0) return 'LAUNCH WINDOW OPEN';
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return `T- ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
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
    grid.innerHTML = '<p class="gx-empty-note">No upcoming launches match your current filter or search.</p>';
    return;
  }

  grid.innerHTML = filtered.map((launch) => {
    const agency = launch.provider?.name || 'Global Agency';
    const name = launch.name || 'Unnamed Mission';
    const vehicle = launch.vehicle?.name || 'Orbital Vehicle';
    const location = launch.pad?.location?.name || 'Launch Site TBD';
    const country = launch.pad?.location?.country || '';
    const t0 = launch.t0 || launch.win_open || '';
    const locText = country ? `${location}, ${country}` : location;
    const cdText = typeof formatCountdown === 'function' ? formatCountdown(t0) : '--';
    return `
      <div class="launch-card">
        <span class="launch-agency">${gxEsc(agency)}</span>
        <div class="launch-name">${gxEsc(name)}</div>
        <div class="launch-meta">${ROCKET_ICON_SVG}<span>${gxEsc(vehicle)}</span></div>
        <div class="launch-meta">${PIN_ICON_SVG}<span>${gxEsc(locText)}</span></div>
        <div class="countdown" data-t0="${gxEsc(t0)}">${gxEsc(cdText)}</div>
      </div>
    `;
  }).join('');
}

setInterval(() => {
  document.querySelectorAll('.countdown').forEach(el => {
    el.textContent = formatCountdown(el.getAttribute('data-t0'));
  });
}, 1000);

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedAgency = btn.getAttribute('data-agency');
    renderLaunches();
  });
});

const searchInput = document.getElementById('missionSearch');
if (searchInput) {
  searchInput.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderLaunches();
  });
}

// 4. Full Space Mission Image Gallery Data (verified dynamically via images-api.nasa.gov)
const BAD_GALLERY_TITLE_RE = /\b(diagram|chart|map|poster|infographic|illustration|plot|spectrum|graphic|artist|concept|annotated|comparison|logo|sky chart|finding chart|lithograph|fact sheet|aerial|city|urban|earthquake|wildfire|flood)\b/i;

const spaceGalleryData = [
  {
    id: "carina-cliffs",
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
    // Previous mismatched thumbnail cleared; loaded live from NASA Images API
    img: "",
    nasaQuery: "Carina Nebula Cosmic Cliffs NGC 3324",
    mustMatch: /carina|3324|cosmic cliff/i,
    embedUrl: "https://www.youtube.com/embed/6S3yP1K2B8M",
    type: "jwst"
  },
  {
    id: "pillars-creation",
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
    nasaQuery: "Pillars of Creation Eagle Nebula JWST",
    mustMatch: /pillar|eagle|m16/i,
    embedUrl: "https://www.youtube.com/embed/qU7w4lL0l8E",
    type: "jwst"
  },
  {
    id: "crab-nebula",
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
    nasaQuery: "Crab Nebula Hubble",
    mustMatch: /crab|\bm1\b/i,
    embedUrl: "https://www.youtube.com/embed/1Y6E2p9x7xY",
    type: "hubble"
  },
  {
    id: "westerlund-2",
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
    nasaQuery: "Westerlund 2 Hubble",
    mustMatch: /westerlund|gum 29/i,
    embedUrl: "https://www.youtube.com/embed/5c8m2q4eF1k",
    type: "hubble"
  },
  {
    id: "jezero-delta",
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
    nasaQuery: "Jezero Crater Delta Perseverance Mars",
    mustMatch: /jezero|perseverance|delta/i,
    embedUrl: "https://www.youtube.com/embed/4czjS9h4Fpg",
    type: "mars"
  },
  {
    id: "mount-sharp",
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
    nasaQuery: "Mount Sharp Curiosity Gale Crater Mars",
    mustMatch: /mount sharp|curiosity|gale/i,
    embedUrl: "https://www.youtube.com/embed/ME_T4B19wyI",
    type: "mars"
  }
];

function applyResolvedGalleryImg(item, url) {
  item.img = url;
  try {
    sessionStorage.setItem(`gx_gal_img_v1_${item.id}`, url);
  } catch {}
  document.querySelectorAll(`.gallery-card[data-item-id="${item.id}"]`).forEach((card) => {
    const wrap = card.querySelector(".gallery-img-wrapper");
    if (!wrap) return;
    let img = wrap.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      img.alt = item.title || "Space Photo";
      img.loading = "lazy";
      wrap.appendChild(img);
    }
    img.src = url;
    img.classList.remove("gx-img-loading");
    const ph = wrap.querySelector(".gallery-img-placeholder");
    if (ph) ph.remove();
  });
  if (activeModalItem && activeModalItem.id === item.id) {
    const mediaEl = document.getElementById("modalMedia");
    if (mediaEl) {
      let mImg = mediaEl.querySelector("img");
      if (!mImg) {
        mediaEl.textContent = "";
        mImg = document.createElement("img");
        mImg.alt = item.title || "";
        mediaEl.appendChild(mImg);
      }
      mImg.src = url;
    }
  }
}

async function resolveNasaPhoto(item) {
  try {
    const cached = gxSafeHttps(sessionStorage.getItem(`gx_gal_img_v1_${item.id}`));
    if (cached) {
      applyResolvedGalleryImg(item, cached);
      return;
    }
  } catch {}
  if (!item.nasaQuery) return;
  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(item.nasaQuery)}&media_type=image&page_size=12`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`NASA Images API ${res.status}`);
    const data = await res.json();
    const items = Array.isArray(data?.collection?.items) ? data.collection.items : [];
    const candidates = items
      .map((entry) => {
        const meta = entry?.data?.[0] || {};
        const title = String(meta.title || "");
        const desc = String(meta.description || "");
        const imgLink = entry?.links?.find((l) => l.render === "image" && l.href) || entry?.links?.find((l) => l.href);
        const href = gxSafeHttps(imgLink?.href);
        if (!href) return null;
        return { href, title, desc };
      })
      .filter(Boolean);

    const clean = candidates.filter((c) => !BAD_GALLERY_TITLE_RE.test(c.title));
    const matched = clean.find((c) => !item.mustMatch || item.mustMatch.test(`${c.title} ${c.desc}`));
    const chosen = matched || clean[0] || candidates[0];
    if (chosen && chosen.href) {
      applyResolvedGalleryImg(item, chosen.href);
    } else if (!item.img) {
      document.querySelectorAll(`.gallery-card[data-item-id="${item.id}"] .gallery-img-placeholder`).forEach((ph) => {
        ph.textContent = "Photo unavailable right now";
      });
    }
  } catch {
    if (!item.img) {
      document.querySelectorAll(`.gallery-card[data-item-id="${item.id}"] .gallery-img-placeholder`).forEach((ph) => {
        ph.textContent = "NASA photo offline";
      });
    }
  }
}

function hydrateGalleryImages() {
  spaceGalleryData.forEach((item) => {
    resolveNasaPhoto(item);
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
      mediaEl.appendChild(img);
    } else {
      resolveNasaPhoto(item);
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

  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) {
    videoBox.textContent = "";
    const embedUrl = gxSafeHttps(item.embedUrl);
    if (embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = item.title ? `${item.title} video` : "Mission video";
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture");
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.allowFullscreen = true;
      iframe.style.border = "0";
      videoBox.appendChild(iframe);
    } else {
      const p = document.createElement("p");
      p.className = "gx-empty-note";
      p.textContent = "No embedded video available for this entry.";
      videoBox.appendChild(p);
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
  // Stop video playback when closing modal
  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) videoBox.textContent = "";
}

if (modalClose) modalClose.addEventListener("click", closeDetailModal);
if (detailModal) {
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });
}

function renderGallery(filter = currentGalleryFilter) {
  currentGalleryFilter = filter;
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  const filtered = filter === "all"
    ? spaceGalleryData
    : spaceGalleryData.filter(item => item.type === filter);

  grid.innerHTML = filtered.map((item, idx) => {
    const imgUrl = gxSafeUrl(item?.img);
    const title = item?.title || "Untitled";
    const mission = item?.mission || "MISSION";
    const desc = item?.desc || "";
    const mediaHtml = imgUrl
      ? `<img src="${gxEsc(imgUrl)}" alt="${gxEsc(title)}" loading="lazy" />`
      : `<div class="gallery-img-placeholder">Loading NASA photo...</div>`;
    return `
    <div class="gallery-card" data-index="${idx}" data-item-id="${gxEsc(item.id || '')}">
      <div class="gallery-img-wrapper">
        <span class="gallery-badge">${gxEsc(mission)}</span>
        ${mediaHtml}
      </div>
      <div class="gallery-info">
        <h4 class="gallery-title">${gxEsc(title)}</h4>
        <p class="gallery-desc">${gxEsc(desc)}</p>
      </div>
    </div>
  `;
  }).join("");

  grid.querySelectorAll(".gallery-card").forEach((card, i) => {
    const item = filtered[i];
    const img = card.querySelector("img");
    if (img) {
      img.addEventListener("error", () => {
        img.remove();
        const wrap = card.querySelector(".gallery-img-wrapper");
        if (wrap && !wrap.querySelector(".gallery-img-placeholder")) {
          const ph = document.createElement("div");
          ph.className = "gallery-img-placeholder";
          ph.textContent = "Image unavailable";
          wrap.appendChild(ph);
        }
      });
    }
    // Prevent global 3D tilt viewer in index.html from stacking over #detailModal
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      openDetailModal(item);
    });
  });
}

document.querySelectorAll(".gal-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".gal-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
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

  // Live ISS status
  if (q.includes("iss") || q.includes("station")) {
    const velNum = Number(latestISS.velocity);
    const velTxt = Number.isFinite(velNum) ? velNum.toLocaleString() : "--";
    return `Right now, the <strong>International Space Station</strong> is at Latitude <strong>${latestISS.latitude}°</strong>, Longitude <strong>${latestISS.longitude}°</strong>, flying at an altitude of <strong>${latestISS.altitude} km</strong> at roughly <strong>${velTxt} km/h</strong>.`;
  }

  // Live Launches
  if (q.includes("launch") || q.includes("next") || q.includes("rocket")) {
    if (allLaunches.length === 0) return "I don't see any loaded launches right now—wait a moment for the tracker to refresh.";
    const next = allLaunches[0];
    return `Galaxy X is currently tracking <strong>${allLaunches.length}</strong> upcoming launches. The next one on the manifest is <strong>${next.name}</strong> by <strong>${next.provider?.name || 'a global agency'}</strong> using <strong>${next.vehicle?.name || 'an orbital rocket'}</strong>.`;
  }

  // Search Gallery Photos
  const matchedPhoto = spaceGalleryData.find(item =>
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
      setTimeout(() => {
        addAiMessage(localReply, "bot", true);
      }, 200);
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
      body: JSON.stringify({
        object: "Space Dashboard",
        type: "General Space",
        question: text,
        mode: "kid"
      })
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
loadAPOD();
loadISS();
loadLaunches();
renderGallery();
hydrateGalleryImages();
setInterval(loadISS, 15000);
