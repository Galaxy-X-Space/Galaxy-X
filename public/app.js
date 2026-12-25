 let allLaunches = [];
let selectedAgency = 'All';
let searchQuery = '';
let latestISS = { latitude: '--', longitude: '--', altitude: '--', velocity: '--' };
let activeModalItem = null;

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
  try {
    const res = await fetch('/api/apod');
    const data = await res.json();
    document.getElementById('apodSource').textContent = (data.source || 'NASA').toUpperCase();
    document.getElementById('apodDate').textContent = `${data.date || ''} • NASA`;
    document.getElementById('apodTitle').textContent = data.title || 'Space Photo';
    document.getElementById('apodDesc').textContent = data.explanation || '';
    const mediaEl = document.getElementById('apodMedia');
    if (data.media_type === 'video') {
      mediaEl.innerHTML = `<iframe src="${data.url}" frameborder="0" allowfullscreen></iframe>`;
    } else {
      mediaEl.innerHTML = `<img src="${data.url}" alt="${data.title}" />`;
    }
  } catch (err) {
    document.getElementById('apodTitle').textContent = 'Unable to load space photo.';
  }
}

// 2. Load Live ISS Position (updates every 5 seconds)
async function loadISS() {
  try {
    const res = await fetch('/api/iss');
    const data = await res.json();
    latestISS = data;
    document.getElementById('issLat').textContent = `${data.latitude}°`;
    document.getElementById('issLon').textContent = `${data.longitude}°`;
    document.getElementById('issAlt').textContent = data.altitude;
    document.getElementById('issVel').textContent = Number(data.velocity).toLocaleString();
    document.getElementById('issSource').textContent = (data.source || 'LIVE').toUpperCase();
  } catch (err) {
    console.error('ISS fetch error:', err);
  }
}

// 3. Load Global Rocket Launches
async function loadLaunches() {
  try {
    const res = await fetch('/api/launches');
    const data = await res.json();
    document.getElementById('launchSource').textContent = (data.source || 'LIVE').toUpperCase();
    allLaunches = data.result || [];

    const totalEl = document.getElementById('totalLaunches');
    const agenciesEl = document.getElementById('totalAgencies');
    if (totalEl) totalEl.textContent = allLaunches.length;
    if (agenciesEl) {
      const uniqueAgencies = new Set(allLaunches.map(l => l.provider?.name).filter(Boolean));
      agenciesEl.textContent = uniqueAgencies.size;
    }

    renderLaunches();
  } catch (err) {
    document.getElementById('launchGrid').innerHTML = '<p>Unable to load launches right now.</p>';
  }
}

function formatCountdown(targetIso) {
  if (!targetIso) return 'TBD';
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return 'LAUNCH WINDOW OPEN';
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return `T- ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function renderLaunches() {
  const grid = document.getElementById('launchGrid');
  const q = searchQuery.toLowerCase();

  const filtered = allLaunches.filter(l => {
    const provider = (l.provider?.name || '').toLowerCase();
    const matchesAgency = selectedAgency === 'All' || provider.includes(selectedAgency.toLowerCase());
    const haystack = `${l.name || ''} ${provider} ${l.vehicle?.name || ''} ${l.pad?.location?.name || ''} ${l.pad?.location?.country || ''}`.toLowerCase();
    const matchesSearch = !q || haystack.includes(q);
    return matchesAgency && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:#94a3b8;">No upcoming launches match your current filter or search.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(launch => {
    const agency = launch.provider?.name || 'Global Agency';
    const vehicle = launch.vehicle?.name || 'Orbital Vehicle';
    const location = launch.pad?.location?.name || 'Launch Site TBD';
    const country = launch.pad?.location?.country || '';
    const t0 = launch.t0 || launch.win_open;
    return `
      <div class="launch-card">
        <span class="launch-agency">${agency}</span>
        <div class="launch-name">${launch.name}</div>
        <div class="launch-meta">🚀 ${vehicle}</div>
        <div class="launch-meta">📍 ${location}${country ? `, ${country}` : ''}</div>
        <div class="countdown" data-t0="${t0 || ''}">${formatCountdown(t0)}</div>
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

// 4. Full Space Mission Image Gallery Data (with In-App Video Embeds)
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

const detailModal = document.getElementById("detailModal");
const modalClose = document.getElementById("modalClose");
const askAiAboutPhotoBtn = document.getElementById("askAiAboutPhotoBtn");

function openDetailModal(item) {
  activeModalItem = item;
  if (!detailModal) return;
  document.getElementById("modalMedia").innerHTML = `<img src="${item.img}" alt="${item.title}" />`;
  document.getElementById("modalMission").textContent = item.mission;
  document.getElementById("modalDistance").textContent = item.distance || "DEEP SPACE";
  document.getElementById("modalStatus").textContent = item.status || "ACTIVE";
  document.getElementById("modalTitle").textContent = item.title;
  document.getElementById("modalDesc").textContent = item.desc;
  document.getElementById("modalFacts").innerHTML = (item.facts || []).map(f => `<li>${f}</li>`).join("");

  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) {
    videoBox.innerHTML = item.embedUrl
      ? `<iframe src="${item.embedUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
      : `<p style="color:#94a3b8;padding:12px;">No embedded video available for this entry.</p>`;
  }

  detailModal.classList.add("active");
}

function closeDetailModal() {
  if (!detailModal) return;
  detailModal.classList.remove("active");
  // Stop video playback when closing modal
  const videoBox = document.getElementById("modalVideoBox");
  if (videoBox) videoBox.innerHTML = "";
}

if (modalClose) modalClose.addEventListener("click", closeDetailModal);
if (detailModal) {
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });
}

function renderGallery(filter = "all") {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  const filtered = filter === "all"
    ? spaceGalleryData
    : spaceGalleryData.filter(item => item.type === filter);

  grid.innerHTML = filtered.map((item, idx) => `
    <div class="gallery-card" data-index="${idx}">
      <div class="gallery-img-wrapper">
        <span class="gallery-badge">${item.mission}</span>
        <img src="${item.img}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="gallery-info">
        <h4 class="gallery-title">${item.title}</h4>
        <p class="gallery-desc">${item.desc}</p>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll(".gallery-card").forEach((card, i) => {
    card.addEventListener("click", () => openDetailModal(filtered[i]));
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
      div.innerHTML = escaped.replace(/&lt;(\/?(?:strong|b|em)|br\s*\/?)&gt;/gi, "<$1>");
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
    return `Right now, the <strong>International Space Station</strong> is at Latitude <strong>${latestISS.latitude}°</strong>, Longitude <strong>${latestISS.longitude}°</strong>, flying at an altitude of <strong>${latestISS.altitude} km</strong> at roughly <strong>${Number(latestISS.velocity).toLocaleString()} km/h</strong>.`;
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

  // General helpful fallback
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
      const data = await res.json();
      if (res.ok && data.answer) {
        statusMsg.textContent = data.answer;
      } else {
        statusMsg.textContent = data.error || "Could not get an answer right now.";
      }
    } catch {
      statusMsg.textContent = "Connection error reaching Galaxy X AI.";
    } finally {
      if (aiSendBtn) aiSendBtn.disabled = false;
      if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
    }
  }

if (aiToggleBtn) aiToggleBtn.addEventListener("click", () => aiPanel.classList.toggle("open"));
if (aiCloseBtn) aiCloseBtn.addEventListener("click", () => aiPanel.classList.remove("open"));
if (aiSendBtn) aiSendBtn.addEventListener("click", () => handleAiSend());
if (aiInput) aiInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAiSend();
});

if (askAiAboutPhotoBtn) {
  askAiAboutPhotoBtn.addEventListener("click", () => {
    if (!activeModalItem) return;
    aiPanel.classList.add("open");
    handleAiSend(`Tell me about ${activeModalItem.title}`);
  });
}

// Start everything
loadAPOD();
loadISS();
loadLaunches();
renderGallery();
setInterval(loadISS, 5000);