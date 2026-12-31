 const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, planets, galaxyGroup, catalog, selectObject } = GX;

  // Dedicated high-contrast CSS for the mobile Time Control bar (never clobbered by .btn!)
  const style = document.createElement("style");
  style.textContent = `
    #gx-sim-bar {
      position: fixed;
      left: 50%;
      transform: translateX(-50%);
      bottom: calc(108px + env(safe-area-inset-bottom));
      z-index: 9755;
      width: min(444px, calc(100vw - 16px));
      padding: 6px 8px;
      border-radius: 16px;
      background: rgba(6, 13, 28, 0.94);
      border: 1px solid rgba(125, 211, 252, 0.30);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.68);
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #gx-sim-bar.gx-sim-hidden { display: none !important; }
    .gx-sim-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }
    .gx-tbtn {
      appearance: none;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(30, 41, 59, 0.78);
      color: #f1f5f9 !important;
      border-radius: 999px;
      padding: 4px 8px;
      font-size: 0.68rem;
      font-weight: 700;
      line-height: 1.15;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
    }
    .gx-tbtn:active { transform: scale(0.95); }
    .gx-tbtn.active {
      background: linear-gradient(135deg, #0ea5e9, #2563eb);
      border-color: #7dd3fc;
      color: #ffffff !important;
      box-shadow: 0 0 12px rgba(14, 165, 233, 0.45);
    }
    .gx-tbtn.live-active {
      background: linear-gradient(135deg, #10b981, #059669);
      border-color: #6ee7b7;
      color: #021a10 !important;
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.55);
    }
    .gx-sim-speeds {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .gx-sim-bot {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .gx-tdate {
      flex: 0 0 auto;
      min-width: 78px;
      font-size: 0.70rem;
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #bae6fd;
      letter-spacing: 0.02em;
    }
    .gx-tdate.is-live { color: #34d399; }
    #simScrub {
      flex: 1;
      height: 5px;
      accent-color: #38bdf8;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const ORB = {
    Mercury: { L0: 252.25, P: 87.969 },
    Venus:   { L0: 181.98, P: 224.701 },
    Earth:   { L0: 100.46, P: 365.256 },
    Mars:    { L0: 355.45, P: 686.980 },
    Jupiter: { L0: 34.40,  P: 4332.589 },
    Saturn:  { L0: 49.94,  P: 10759.22 },
    Uranus:  { L0: 313.23, P: 30688.5 },
    Neptune: { L0: 304.88, P: 60182.0 },
    'Pluto & Kuiper Belt': { L0: 238.92, P: 90560.0 }
  };
  const J2000 = Date.UTC(2000, 0, 1, 12, 0, 0);

  let simOffsetDays = 0;
  let daysPerSec = 0;
  let isLiveRealTime = false;
  let ephemerisMode = false;
  let simBarUserVisible = false; // Clean by default! Toggle anytime with the "Time" pill!
  GX.overridePlanetAngles = false;

  function applyOrbitalPositions() {
    if (!ephemerisMode) return;
    const currentDays = (Date.now() - J2000) / 86400000;
    const totalD = isLiveRealTime ? currentDays : (currentDays + simOffsetDays);
    planets.forEach((p) => {
      const o = ORB[p.mesh.userData?.name];
      if (!o) return;
      const deg = (((o.L0 + (360 * totalD) / o.P) % 360) + 360) % 360;
      p.angle = (deg * Math.PI) / 180;
      const inc = p.incl || 0;
      p.group.position.set(
        Math.cos(p.angle) * p.dist,
        Math.sin(p.angle) * Math.sin(inc) * p.dist,
        Math.sin(p.angle) * p.dist
      );
    });
  }

  const simBar = document.createElement("div");
  simBar.id = "gx-sim-bar";
  simBar.classList.add("gx-sim-hidden");
  simBar.innerHTML = `
    <div class="gx-sim-top">
      <button id="simModeBtn" class="gx-tbtn active" type="button">Showcase</button>
      <div class="gx-sim-speeds">
        <button id="btnLiveTime" class="gx-tbtn" data-spd="live" type="button">● Live</button>
        <button class="gx-tbtn" data-spd="1" type="button">1d/s</button>
        <button class="gx-tbtn" data-spd="30" type="button">1m/s</button>
        <button class="gx-tbtn" data-spd="365" type="button">1y/s</button>
      </div>
    </div>
    <div class="gx-sim-bot">
      <span id="simDate" class="gx-tdate">Jan 1, 27</span>
      <input id="simScrub" type="range" min="-3650" max="3650" value="0" aria-label="Scrub orbital date" />
    </div>
  `;
  document.body.appendChild(simBar);

  GX.toggleTimeBar = (forceState) => {
    simBarUserVisible = typeof forceState === "boolean" ? forceState : !simBarUserVisible;
    simBar.classList.toggle("gx-sim-hidden", !simBarUserVisible);
    return simBarUserVisible;
  };

  const simModeBtn = simBar.querySelector("#simModeBtn");
  const simDate = simBar.querySelector("#simDate");
  const simScrub = simBar.querySelector("#simScrub");
  const btnLiveTime = simBar.querySelector("#btnLiveTime");

  function clearSpeedHighlights() {
    simBar.querySelectorAll("button[data-spd]").forEach((x) => {
      x.classList.remove("active", "live-active");
    });
  }

  function updateDateUI() {
    const d = new Date(Date.now() + (isLiveRealTime ? 0 : simOffsetDays * 86400000));
    const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" });
    if (isLiveRealTime && ephemerisMode) {
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      simDate.textContent = `${hh}:${mm} UTC`;
      simDate.classList.add("is-live");
    } else {
      simDate.textContent = dateStr;
      simDate.classList.remove("is-live");
    }
  }

  function setEphemerisMode(on) {
    ephemerisMode = Boolean(on);
    GX.overridePlanetAngles = ephemerisMode;
    simModeBtn.textContent = ephemerisMode ? "Real Orbits" : "Showcase";
    simModeBtn.classList.toggle("active", !ephemerisMode);
    if (ephemerisMode) {
      applyOrbitalPositions();
    } else {
      isLiveRealTime = false;
      clearSpeedHighlights();
      if (typeof GX.restoreShowcaseAngles === "function") GX.restoreShowcaseAngles();
    }
    updateDateUI();
  }

  function activateLiveMode() {
    isLiveRealTime = true;
    simOffsetDays = 0;
    daysPerSec = 0;
    simScrub.value = "0";
    clearSpeedHighlights();
    btnLiveTime.classList.add("live-active");
    if (typeof GX.setPaused === "function" && GX.getState().paused) GX.setPaused(false);
    setEphemerisMode(true);
    applyOrbitalPositions();
    updateDateUI();
  }

  updateDateUI();

  simModeBtn.addEventListener("click", () => {
    if (ephemerisMode) setEphemerisMode(false);
    else activateLiveMode();
  });

  simBar.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-spd]");
    if (!b) return;
    if (b.dataset.spd === "live") {
      activateLiveMode();
      return;
    }
    isLiveRealTime = false;
    daysPerSec = parseFloat(b.dataset.spd);
    clearSpeedHighlights();
    b.classList.add("active");
    if (typeof GX.setPaused === "function" && GX.getState().paused) GX.setPaused(false);
    setEphemerisMode(true);
    updateDateUI();
  });

  simScrub.addEventListener("input", () => {
    isLiveRealTime = false;
    simOffsetDays = parseFloat(simScrub.value);
    daysPerSec = 0;
    clearSpeedHighlights();
    if (!ephemerisMode) setEphemerisMode(true);
    applyOrbitalPositions();
    updateDateUI();
  });

  // Constellation Lines + Size Comparator (exposed cleanly via GX for our Tools sheet!)
  const findPos = (substr) => {
    const item = catalog.find((c) => c.zone === "galaxy" && c.name.toLowerCase().includes(substr));
    if (!item) return null;
    const v = new THREE.Vector3(); item.mesh.getWorldPosition(v); return v;
  };
  const constGroup = new THREE.Group();
  constGroup.visible = false;
  [
    ["betelgeuse", "rigel"], ["rigel", "orion nebula"], ["orion nebula", "sirius"],
    ["polaris", "vega"], ["vega", "cygnus x-1"], ["solar system", "alpha centauri"],
    ["alpha centauri", "sirius"], ["solar system", "trappist-1"], ["eagle nebula", "sagittarius a*"]
  ].forEach(([a, b]) => {
    const pa = findPos(a), pb = findPos(b);
    if (!pa || !pb) return;
    constGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([pa, pb]),
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55 })
    ));
  });
  galaxyGroup.add(constGroup);
  let constOn = false;
  GX.toggleConstellations = () => {
    constOn = !constOn;
    constGroup.visible = constOn;
    return constOn;
  };

  const COMP_DATA = [
    { name: "Moon", km: 3474, col: "#b8b4ad" },
    { name: "Pluto", km: 2377, col: "#cbb6a2" },
    { name: "Mars", km: 6779, col: "#cf6846" },
    { name: "Earth", km: 12742, col: "#3b82f6" },
    { name: "Saturn", km: 116460, col: "#e6d29f", ring: true },
    { name: "Jupiter", km: 139820, col: "#d9a06b" },
    { name: "Sun", km: 1392700, col: "#ffd24d" },
    { name: "Sgr A* Horizon", km: 24000000, col: "#111827", bh: true },
    { name: "M87* Horizon", km: 40000000000, col: "#111827", bh: true },
    { name: "Milky Way", km: 9.46e17, col: "#60a5fa" }
  ];
  const modal = document.createElement("div");
  modal.style.cssText = "position:fixed;inset:0;z-index:9860;display:none;align-items:center;justify-content:center;background:rgba(2,6,16,0.84);padding:14px;";
  const opts = COMP_DATA.map((d, i) => `<option value="${i}">${d.name}</option>`).join("");
  modal.innerHTML = `
    <div style="width:min(440px,100%);background:#0b1324;border:1px solid rgba(56,189,248,0.4);border-radius:18px;padding:16px;color:#f1f5f9;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Size Comparator</strong>
        <button id="cmpClose" type="button" style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#fff;font-size:1.1rem;cursor:pointer;">×</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <select id="cmpA" style="flex:1;padding:7px;border-radius:8px;background:#152238;color:#fff;border:1px solid rgba(148,163,184,0.3);">${opts}</select>
        <span style="align-self:center;font-weight:700;">vs</span>
        <select id="cmpB" style="flex:1;padding:7px;border-radius:8px;background:#152238;color:#fff;border:1px solid rgba(148,163,184,0.3);">${opts}</select>
      </div>
      <canvas id="cmpCanvas" width="440" height="200" style="width:100%;height:auto;border-radius:12px;background:#030712;"></canvas>
      <div id="cmpText" style="margin-top:8px;font-size:0.82rem;line-height:1.45;text-align:center;color:#bae6fd;"></div>
    </div>
  `;
  document.body.appendChild(modal);
  const cmpA = modal.querySelector("#cmpA"), cmpB = modal.querySelector("#cmpB");
  const cmpC = modal.querySelector("#cmpCanvas"), cmpCtx = cmpC.getContext("2d");
  const cmpText = modal.querySelector("#cmpText");
  cmpA.value = "3"; cmpB.value = "5";

  function drawCompare() {
    const a = COMP_DATA[+cmpA.value], b = COMP_DATA[+cmpB.value];
    const maxKm = Math.max(a.km, b.km), maxR = 64;
    const rA = Math.max(2, (a.km / maxKm) * maxR), rB = Math.max(2, (b.km / maxKm) * maxR);
    cmpCtx.clearRect(0, 0, 440, 200);
    [[a, rA, 120], [b, rB, 320]].forEach(([obj, rad, cx]) => {
      if (obj.ring) {
        cmpCtx.save(); cmpCtx.translate(cx, 98); cmpCtx.rotate(-0.3);
        cmpCtx.strokeStyle = "#d6c391"; cmpCtx.lineWidth = Math.max(1.5, rad * 0.14);
        cmpCtx.beginPath(); cmpCtx.ellipse(0, 0, rad * 1.65, rad * 0.42, 0, 0, Math.PI * 2); cmpCtx.stroke(); cmpCtx.restore();
      }
      const gr = cmpCtx.createRadialGradient(cx - rad * 0.3, 98 - rad * 0.3, rad * 0.1, cx, 98, rad * (obj.bh ? 1.25 : 1));
      if (obj.bh) { gr.addColorStop(0, "#000"); gr.addColorStop(0.75, "#000"); gr.addColorStop(1, "#f59e0b"); }
      else { gr.addColorStop(0, "#fff"); gr.addColorStop(0.28, obj.col); gr.addColorStop(1, "#020617"); }
      cmpCtx.fillStyle = gr; cmpCtx.beginPath(); cmpCtx.arc(cx, 98, rad, 0, Math.PI * 2); cmpCtx.fill();
      cmpCtx.fillStyle = "#e2e8f0"; cmpCtx.font = "600 12px system-ui"; cmpCtx.textAlign = "center";
      cmpCtx.fillText(obj.name, cx, 184);
    });
    const ratio = a.km >= b.km ? a.km / b.km : b.km / a.km;
    const big = a.km >= b.km ? a.name : b.name, small = a.km >= b.km ? b.name : a.name;
    cmpText.textContent = `${big} is ~${ratio >= 1000 ? ratio.toExponential(1) : ratio.toFixed(1)}× wider than ${small}.`;
  }
  GX.openSizeComparator = () => { modal.style.display = "flex"; drawCompare(); };
  modal.querySelector("#cmpClose").addEventListener("click", () => { modal.style.display = "none"; });
  cmpA.addEventListener("change", drawCompare); cmpB.addEventListener("change", drawCompare);

  const focusParam = new URLSearchParams(location.search).get("focus");
  if (focusParam) {
    const q = focusParam.toLowerCase().replace(/-/g, " ");
    const hit = catalog.find((c) => c.name.toLowerCase().includes(q));
    if (hit) setTimeout(() => selectObject(hit.mesh), 450);
  }

  let lastClockDraw = 0;
  GX.hooks.push((dt) => {
    const now = performance.now();
    if (!GX.getState().paused && ephemerisMode) {
      if (!isLiveRealTime && daysPerSec !== 0) {
        simOffsetDays += daysPerSec * dt;
        simScrub.value = String(Math.max(-3650, Math.min(3650, Math.round(simOffsetDays))));
      }
      applyOrbitalPositions();
    }
    if (now - lastClockDraw >= 400) {
      lastClockDraw = now;
      updateDateUI();
    }
    if (GX.getState().activeZone !== "solar") {
      simBar.classList.add("gx-sim-hidden");
    } else if (simBarUserVisible) {
      simBar.classList.remove("gx-sim-hidden");
    }
  });
});
