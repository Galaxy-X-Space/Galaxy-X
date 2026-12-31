 const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, camera, controls, planets, galaxyGroup, catalog, selectObject } = GX;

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

  // Compact Mobile Time Bar floating safely above the new Dark-Glass Bottom Dock
  const simBar = document.createElement("div");
  simBar.id = "gx-sim-bar";
  simBar.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(102px + env(safe-area-inset-bottom));z-index:9725;display:flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:rgba(7,15,32,0.88);border:1px solid rgba(125,211,252,0.26);font-size:0.66rem;flex-wrap:nowrap;overflow-x:auto;max-width:calc(100vw - 16px);scrollbar-width:none;";
  simBar.innerHTML = `
    <button id="simModeBtn" class="btn btn-primary" type="button" style="padding:2px 7px;font-size:0.64rem;white-space:nowrap;">✨ Showcase</button>
    <span id="simDate" style="font-weight:700;min-width:74px;text-align:center;white-space:nowrap;"></span>
    <button id="btnLiveTime" class="btn" data-spd="live" type="button" style="padding:2px 7px;font-size:0.64rem;white-space:nowrap;">● Live</button>
    <button class="btn" data-spd="1" type="button" style="padding:2px 6px;font-size:0.64rem;">1d/s</button>
    <button class="btn" data-spd="30" type="button" style="padding:2px 6px;font-size:0.64rem;">1mo/s</button>
    <button class="btn" data-spd="365" type="button" style="padding:2px 6px;font-size:0.64rem;">1yr/s</button>
    <input id="simScrub" type="range" min="-3650" max="3650" value="0" style="width:62px;accent-color:#38bdf8;" title="Scrub date" />
  `;
  document.body.appendChild(simBar);

  const simModeBtn = simBar.querySelector("#simModeBtn");
  const simDate = simBar.querySelector("#simDate");
  const simScrub = simBar.querySelector("#simScrub");
  const btnLiveTime = simBar.querySelector("#btnLiveTime");

  function clearSpeedHighlights() {
    simBar.querySelectorAll("button[data-spd]").forEach((x) => {
      x.classList.remove("btn-primary");
      x.style.background = "";
      x.style.color = "";
      x.style.borderColor = "";
    });
  }

  function updateDateUI() {
    const d = new Date(Date.now() + (isLiveRealTime ? 0 : simOffsetDays * 86400000));
    const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" });
    if (isLiveRealTime && ephemerisMode) {
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      simDate.textContent = `${hh}:${mm} UTC`;
      simDate.style.color = "#34d399";
    } else {
      simDate.textContent = dateStr;
      simDate.style.color = "";
    }
  }

  function setEphemerisMode(on) {
    ephemerisMode = Boolean(on);
    GX.overridePlanetAngles = ephemerisMode;
    simModeBtn.textContent = ephemerisMode ? "📅 Real" : "✨ Showcase";
    simModeBtn.classList.toggle("btn-primary", !ephemerisMode);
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
    btnLiveTime.classList.add("btn-primary");
    btnLiveTime.style.background = "#10b981";
    btnLiveTime.style.color = "#03150e";
    btnLiveTime.style.borderColor = "#34d399";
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
    b.classList.add("btn-primary");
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

  // Top Controls: Size Comparator & Constellation Lines
  const topControls = document.querySelector(".controls");
  const btnCompare = document.createElement("button");
  btnCompare.type = "button"; btnCompare.className = "btn"; btnCompare.textContent = "📏 Compare";
  const btnConst = document.createElement("button");
  btnConst.type = "button"; btnConst.className = "btn"; btnConst.textContent = "✨ Lines";
  topControls?.append(btnCompare, btnConst);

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
  btnConst.addEventListener("click", () => {
    constOn = !constOn;
    constGroup.visible = constOn;
    btnConst.classList.toggle("btn-primary", constOn);
  });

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
  modal.style.cssText = "position:fixed;inset:0;z-index:9820;display:none;align-items:center;justify-content:center;background:rgba(2,6,16,0.82);padding:14px;";
  const opts = COMP_DATA.map((d, i) => `<option value="${i}">${d.name}</option>`).join("");
  modal.innerHTML = `
    <div style="width:min(460px,100%);background:#0b1324;border:1px solid rgba(56,189,248,0.35);border-radius:18px;padding:16px;color:#e2e8f0;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>📏 Size Comparator</strong>
        <button id="cmpClose" class="close-btn" type="button">×</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <select id="cmpA" style="flex:1;padding:6px;border-radius:8px;background:#152238;color:#fff;border:1px solid rgba(148,163,184,0.3);">${opts}</select>
        <span style="align-self:center;font-weight:700;">vs</span>
        <select id="cmpB" style="flex:1;padding:6px;border-radius:8px;background:#152238;color:#fff;border:1px solid rgba(148,163,184,0.3);">${opts}</select>
      </div>
      <canvas id="cmpCanvas" width="440" height="200" style="width:100%;height:auto;border-radius:12px;background:#030712;"></canvas>
      <div id="cmpText" style="margin-top:8px;font-size:0.80rem;line-height:1.45;text-align:center;"></div>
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
  btnCompare.addEventListener("click", () => { modal.style.display = "flex"; drawCompare(); });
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
    simBar.style.display = GX.getState().activeZone === "solar" ? "flex" : "none";
  });
});
