 const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, camera, controls, planets, galaxyGroup, catalog, selectObject } = GX;

  // Approximate J2000 mean circular orbital longitudes (degrees) & periods (days)
  const ORB = {
    Mercury: { L0: 252.25, P: 87.969 }, Venus:   { L0: 181.98, P: 224.701 },
    Earth:   { L0: 100.46, P: 365.256 }, Mars:    { L0: 355.45, P: 686.980 },
    Jupiter: { L0: 34.40,  P: 4332.589 }, Saturn: { L0: 49.94,  P: 10759.22 },
    Uranus:  { L0: 313.23, P: 30688.5 }, Neptune: { L0: 304.88, P: 60182.0 }
  };
  const J2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  const nowDays = (Date.now() - J2000) / 86400000;
  let simOffsetDays = 0;
  let daysPerSec = 1;
  // Keep hero cinematic planet framing on initial load; user enables J2000 ephemeris via Time-Warp inside Gear menu
  let realOrbitMode = false;
  GX.overridePlanetAngles = false;

  function applyOrbitalPositions() {
    const totalD = nowDays + simOffsetDays;
    planets.forEach((p) => {
      const o = ORB[p.mesh.userData?.name];
      if (!o) return;
      const deg = (o.L0 + (360 * totalD) / o.P) % 360;
      p.angle = (deg * Math.PI) / 180;
      const y = Math.sin(p.angle) * Math.sin(p.incl || 0) * p.dist;
      p.group.position.set(Math.cos(p.angle) * p.dist, y, Math.sin(p.angle) * p.dist);
    });
  }

  // ---- Time-Warp Control Bar (tucked cleanly inside Gear controlsSheet so dock stays spotless) ----
  const simBar = document.createElement("div");
  simBar.id = "gxSimBar";
  simBar.style.cssText = "display:flex;align-items:center;gap:5px;padding:7px 9px;margin-top:10px;border-radius:12px;background:var(--btn-bg);border:1px solid var(--border);font-size:0.72rem;flex-wrap:wrap;justify-content:center;";
  simBar.innerHTML = `
    <span id="simDate" style="font-weight:700;min-width:84px;text-align:center;color:var(--text);"></span>
    <button class="btn" data-spd="-30" type="button" style="padding:3px 8px;min-height:28px;font-size:0.68rem;">◀◀</button>
    <button class="btn" data-spd="0.0000116" type="button" style="padding:3px 8px;min-height:28px;font-size:0.68rem;">Live</button>
    <button class="btn" data-spd="1" type="button" style="padding:3px 8px;min-height:28px;font-size:0.68rem;">1d/s</button>
    <button class="btn" data-spd="30" type="button" style="padding:3px 8px;min-height:28px;font-size:0.68rem;">1mo/s</button>
    <button class="btn" data-spd="365" type="button" style="padding:3px 8px;min-height:28px;font-size:0.68rem;">1yr/s</button>
    <input id="simScrub" type="range" min="-3650" max="3650" value="0" style="width:100%;margin-top:4px;accent-color:var(--accent);" title="Scrub days from today (approx. circular orbits)" />
  `;

  const sheetHost = document.getElementById("controlsSheet");
  if (sheetHost) {
    const lbl = document.createElement("div");
    lbl.className = "sheet-section-label";
    lbl.textContent = "Time-Warp Ephemeris";
    sheetHost.append(lbl, simBar);
  } else {
    simBar.style.cssText += "position:fixed;left:50%;transform:translateX(-50%);bottom:88px;z-index:22;max-width:calc(100vw - 24px);";
    document.body.appendChild(simBar);
  }

  const simDate = simBar.querySelector("#simDate");
  const simScrub = simBar.querySelector("#simScrub");

  function updateDateUI() {
    if (!realOrbitMode) {
      simDate.textContent = "Hero Framing";
      return;
    }
    const d = new Date(Date.now() + simOffsetDays * 86400000);
    simDate.textContent = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  updateDateUI();

  simBar.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-spd]");
    if (!b) return;
    realOrbitMode = true;
    GX.overridePlanetAngles = true;
    daysPerSec = parseFloat(b.dataset.spd);
    simBar.querySelectorAll("button[data-spd]").forEach((x) => x.classList.remove("btn-primary"));
    b.classList.add("btn-primary");
    applyOrbitalPositions();
    updateDateUI();
  });
  simScrub.addEventListener("input", () => {
    realOrbitMode = true;
    GX.overridePlanetAngles = true;
    simOffsetDays = parseFloat(simScrub.value);
    applyOrbitalPositions();
    updateDateUI();
  });

  // ---- Controls inside Gear Sheet: Compare, Lines, Fly ----
  const topControls = document.querySelector(".controls");
  const btnCompare = document.createElement("button");
  btnCompare.type = "button"; btnCompare.className = "btn"; btnCompare.textContent = "Compare";
  const btnConst = document.createElement("button");
  btnConst.type = "button"; btnConst.className = "btn"; btnConst.textContent = "Lines";
  const btnShip = document.createElement("button");
  btnShip.type = "button"; btnShip.className = "btn"; btnShip.textContent = "Fly";
  if (topControls) topControls.append(btnCompare, btnConst, btnShip);

  // ---- Constellation Stick-Figures in Milky Way ----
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

  // ---- Side-by-Side Size Comparator Modal ----
  const COMP_DATA = [
    { name: "Moon", km: 3474, col: "#b8b4ad" },
    { name: "Mercury", km: 4879, col: "#9e9890" },
    { name: "Mars", km: 6779, col: "#cf6846" },
    { name: "Earth", km: 12742, col: "#3b82f6" },
    { name: "Neptune", km: 49244, col: "#3867e8" },
    { name: "Saturn", km: 116460, col: "#e6d29f", ring: true },
    { name: "Jupiter", km: 139820, col: "#d9a06b" },
    { name: "Sun", km: 1392700, col: "#ffd24d" },
    { name: "Betelgeuse", km: 1150000000, col: "#fb923c" },
    { name: "Sgr A* Horizon", km: 24000000, col: "#111827", bh: true },
    { name: "M87* Horizon", km: 40000000000, col: "#111827", bh: true },
    { name: "TON 618 Horizon", km: 390000000000, col: "#111827", bh: true },
    { name: "Milky Way", km: 9.46e17, col: "#60a5fa" },
    { name: "Andromeda (M31)", km: 1.44e18, col: "#a5b4fc" }
  ];
  const modal = document.createElement("div");
  modal.style.cssText = "position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,6,16,0.82);backdrop-filter:blur(10px);padding:16px;";
  const opts = COMP_DATA.map((d, i) => `<option value="${i}">${d.name}</option>`).join("");
  modal.innerHTML = `
    <div style="width:min(540px,100%);background:var(--glass-strong, #070d19);color:var(--text, #f3f7ff);border:1px solid var(--border, rgba(148,197,255,0.22));border-radius:18px;padding:18px;box-shadow:var(--shadow);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Approximate Size Comparator</strong>
        <button id="cmpClose" class="close-btn" type="button" aria-label="Close comparator">&times;</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <select id="cmpA" style="flex:1;padding:7px;border-radius:8px;background:var(--btn-bg);color:var(--text);border:1px solid var(--border);">${opts}</select>
        <span style="align-self:center;font-weight:700;">vs</span>
        <select id="cmpB" style="flex:1;padding:7px;border-radius:8px;background:var(--btn-bg);color:var(--text);border:1px solid var(--border);">${opts}</select>
      </div>
      <canvas id="cmpCanvas" width="480" height="220" style="width:100%;height:auto;border-radius:12px;background:#030712;border:1px solid var(--border);"></canvas>
      <div id="cmpText" style="margin-top:10px;font-size:0.84rem;line-height:1.45;text-align:center;"></div>
    </div>
  `;
  document.body.appendChild(modal);
  const cmpA = modal.querySelector("#cmpA"), cmpB = modal.querySelector("#cmpB");
  const cmpC = modal.querySelector("#cmpCanvas"), cmpCtx = cmpC.getContext("2d");
  const cmpText = modal.querySelector("#cmpText");
  cmpA.value = "3"; cmpB.value = "6";

  function drawCompare() {
    const a = COMP_DATA[+cmpA.value], b = COMP_DATA[+cmpB.value];
    const maxKm = Math.max(a.km, b.km);
    const maxR = 72;
    const rA = Math.max(2, (a.km / maxKm) * maxR);
    const rB = Math.max(2, (b.km / maxKm) * maxR);
    cmpCtx.clearRect(0, 0, 480, 220);
    [[a, rA, 130], [b, rB, 350]].forEach(([obj, rad, cx]) => {
      if (obj.ring) {
        cmpCtx.save(); cmpCtx.translate(cx, 108); cmpCtx.rotate(-0.3);
        cmpCtx.strokeStyle = "#d6c391"; cmpCtx.lineWidth = Math.max(1.5, rad * 0.14);
        cmpCtx.beginPath(); cmpCtx.ellipse(0, 0, rad * 1.65, rad * 0.42, 0, 0, Math.PI * 2); cmpCtx.stroke(); cmpCtx.restore();
      }
      const gr = cmpCtx.createRadialGradient(cx - rad * 0.3, 108 - rad * 0.3, rad * 0.1, cx, 108, rad * (obj.bh ? 1.25 : 1));
      if (obj.bh) { gr.addColorStop(0, "#000"); gr.addColorStop(0.75, "#000"); gr.addColorStop(1, "#f59e0b"); }
      else { gr.addColorStop(0, "#fff"); gr.addColorStop(0.28, obj.col); gr.addColorStop(1, "#020617"); }
      cmpCtx.fillStyle = gr; cmpCtx.beginPath(); cmpCtx.arc(cx, 108, rad, 0, Math.PI * 2); cmpCtx.fill();
      cmpCtx.fillStyle = "#e2e8f0"; cmpCtx.font = "600 13px system-ui"; cmpCtx.textAlign = "center";
      cmpCtx.fillText(obj.name, cx, 200);
    });
    const ratio = a.km >= b.km ? a.km / b.km : b.km / a.km;
    const big = a.km >= b.km ? a.name : b.name, small = a.km >= b.km ? b.name : a.name;
    cmpText.textContent = `${big} is ~${ratio >= 1000 ? ratio.toExponential(1) : ratio.toFixed(1)}× wider than ${small} (approx. spherical volume ratio: ~${Math.pow(ratio, 3) >= 10000 ? Math.pow(ratio, 3).toExponential(1) : Math.pow(ratio, 3).toFixed(0)}×).`;
  }
  btnCompare.addEventListener("click", () => { modal.style.display = "flex"; drawCompare(); });
  modal.querySelector("#cmpClose").addEventListener("click", () => { modal.style.display = "none"; });
  cmpA.addEventListener("change", drawCompare); cmpB.addEventListener("change", drawCompare);

  // ---- Spaceship Free-Fly Mode ----
  let shipOn = false, keys = {}, activePadKey = null, yaw = 0, pitch = 0, dragLook = false, lastPt = { x: 0, y: 0 };
  const pad = document.createElement("div");
  pad.style.cssText = "position:fixed;left:14px;bottom:calc(var(--sab, 0px) + 92px);z-index:26;display:none;gap:4px;flex-wrap:wrap;width:130px;background:var(--glass-strong, rgba(7,13,25,0.92));padding:6px;border-radius:14px;border:1px solid var(--border);";
  pad.innerHTML = `<button class="btn" data-k="w" style="flex:1">▲</button><button class="btn" data-k="s" style="flex:1">▼</button><button class="btn" data-k="a" style="flex:1">◄</button><button class="btn" data-k="d" style="flex:1">►</button><button class="btn" data-k="e" style="flex:1">Up</button><button class="btn" data-k="q" style="flex:1">Dn</button>`;
  document.body.appendChild(pad);

  const releasePad = () => { if (activePadKey) { keys[activePadKey] = false; activePadKey = null; } };
  pad.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; activePadKey = b.dataset.k; keys[activePadKey] = true; });
  pad.addEventListener("pointerup", releasePad);
  pad.addEventListener("pointercancel", releasePad);
  pad.addEventListener("pointerleave", releasePad);
  window.addEventListener("pointerup", () => { releasePad(); dragLook = false; });
  window.addEventListener("blur", () => { keys = {}; activePadKey = null; dragLook = false; });
  window.addEventListener("keydown", (e) => { if (shipOn) keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("pointerdown", (e) => { if (shipOn && e.target.tagName === "CANVAS") { dragLook = true; lastPt = { x: e.clientX, y: e.clientY }; } });
  window.addEventListener("pointermove", (e) => {
    if (!shipOn || !dragLook) return;
    yaw -= (e.clientX - lastPt.x) * 0.004;
    pitch = Math.max(-1.4, Math.min(1.4, pitch - (e.clientY - lastPt.y) * 0.004));
    lastPt = { x: e.clientX, y: e.clientY };
  });

  btnShip.addEventListener("click", () => {
    shipOn = !shipOn;
    controls.enabled = !shipOn;
    pad.style.display = shipOn ? "flex" : "none";
    btnShip.classList.toggle("btn-primary", shipOn);
    if (shipOn) {
      const eu = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ");
      yaw = eu.y; pitch = eu.x;
    } else {
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      controls.target.copy(camera.position).add(fwd.multiplyScalar(40));
    }
  });

  // ---- Shareable ?focus= Button ----
  const actions = document.querySelector(".card-actions");
  if (actions) {
    const shareBtn = document.createElement("button");
    shareBtn.type = "button"; shareBtn.className = "btn"; shareBtn.textContent = "Share";
    shareBtn.addEventListener("click", () => {
      const nm = GX.getState().selectedData?.name || "";
      const slug = nm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const url = `${location.origin}${location.pathname}?focus=${encodeURIComponent(slug)}`;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
      shareBtn.textContent = "Copied!";
      setTimeout(() => { shareBtn.textContent = "Share"; }, 1800);
    });
    actions.appendChild(shareBtn);
  }
  const focusParam = new URLSearchParams(location.search).get("focus");
  if (focusParam) {
    const q = focusParam.toLowerCase().replace(/-/g, " ");
    const hit = catalog.find((c) => c.name.toLowerCase().includes(q));
    if (hit) setTimeout(() => selectObject(hit.mesh), 450);
  }

  // ---- Per-Frame Simulator Hook ----
  const fwdVec = new THREE.Vector3(), sideVec = new THREE.Vector3();
  GX.hooks.push((dt) => {
    if (realOrbitMode && !GX.getState().paused) {
      simOffsetDays += daysPerSec * dt;
      applyOrbitalPositions();
      updateDateUI();
    }
    simBar.style.display = GX.getState().activeZone === "solar" ? "flex" : "none";

    if (shipOn) {
      const z = GX.getState().activeZone;
      const spd = (z === "solar" ? 45 : z === "galaxy" ? 360 : 950) * dt;
      camera.rotation.order = "YXZ";
      camera.rotation.set(pitch, yaw, 0);
      camera.getWorldDirection(fwdVec);
      sideVec.crossVectors(fwdVec, camera.up).normalize();
      if (keys["w"] || keys["arrowup"]) camera.position.addScaledVector(fwdVec, spd);
      if (keys["s"] || keys["arrowdown"]) camera.position.addScaledVector(fwdVec, -spd);
      if (keys["d"] || keys["arrowright"]) camera.position.addScaledVector(sideVec, spd);
      if (keys["a"] || keys["arrowleft"]) camera.position.addScaledVector(sideVec, -spd);
      if (keys["e"]) camera.position.y += spd;
      if (keys["q"]) camera.position.y -= spd;
    }
  });
});
