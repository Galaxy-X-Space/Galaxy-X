 const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { catalog, selectObject } = GX;

  // Voice Narration inside Info Card
  const actions = document.querySelector(".card-actions");
  let speaking = false;
  function stopSpeak() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    speaking = false;
    if (speakBtn) speakBtn.textContent = "🔊 Read Aloud";
  }
  const speakBtn = document.createElement("button");
  speakBtn.type = "button"; speakBtn.className = "btn"; speakBtn.textContent = "🔊 Read Aloud";
  if (actions) actions.appendChild(speakBtn);

  function speakText(text) {
    if (!("speechSynthesis" in window) || !text) return;
    stopSpeak();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.onend = () => { speaking = false; speakBtn.textContent = "🔊 Read Aloud"; };
    speaking = true;
    speakBtn.textContent = "⏹ Stop Voice";
    window.speechSynthesis.speak(u);
  }
  speakBtn.addEventListener("click", () => {
    if (speaking) { stopSpeak(); return; }
    const d = GX.getState().selectedData;
    if (!d) return;
    speakText(`${d.name}. ${d.fact || ""} ${d.ai || ""}`);
  });
  document.getElementById("closeCard")?.addEventListener("click", stopSpeak);

  // Curated Auto-Pilot Tours
  const TOURS = {
    grand: { title: "Grand Tour", stops: ["earth", "saturn", "halley", "voyager 1", "orion nebula", "sagittarius a*", "andromeda", "m87", "ton 618"] },
    bh:    { title: "Black Holes", stops: ["sagittarius a*", "cygnus x-1", "centaurus a", "m87", "ton 618"] },
    gal:   { title: "Galaxy Hopper", stops: ["milky way", "andromeda", "triangulum", "cartwheel", "antennae", "whirlpool", "sombrero", "cigar", "ic 1101"] }
  };

  const btnTour = document.createElement("button");
  btnTour.type = "button"; btnTour.className = "btn"; btnTour.textContent = "Tour";
  document.querySelector(".controls").appendChild(btnTour);

  const hud = document.createElement("div");
  hud.style.cssText = "position:fixed;top:calc(var(--sat, 0px) + 64px);left:50%;transform:translateX(-50%);z-index:35;display:none;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:var(--glass-strong, #070d19);border:1px solid var(--border);box-shadow:var(--shadow);font-size:0.78rem;flex-wrap:wrap;justify-content:center;";
  document.body.appendChild(hud);

  let activeStops = [], idx = 0, timer = null, autoVoice = true;
  function stopTour() {
    clearTimeout(timer); timer = null; activeStops = [];
    hud.style.display = "none"; stopSpeak();
  }
  function goStop(n) {
    if (!activeStops.length) return;
    idx = (n + activeStops.length) % activeStops.length;
    const key = activeStops[idx];
    const hit = catalog.find((c) => c.name.toLowerCase().includes(key));
    if (hit) {
      selectObject(hit.mesh);
      if (autoVoice) speakText(`${hit.name}. ${hit.mesh.userData.fact || ""}`);
    }
    hud.innerHTML = `
      <strong>Stop ${idx + 1}/${activeStops.length}</strong>
      <button id="tPrev" class="btn" type="button" style="padding:2px 8px;">◀</button>
      <button id="tNext" class="btn btn-primary" type="button" style="padding:2px 8px;">▶</button>
      <button id="tVoice" class="btn" type="button" style="padding:2px 8px;">${autoVoice ? "🔊" : "🔇"}</button>
      <button id="tStop" class="btn" type="button" style="padding:2px 8px;">✕</button>
    `;
    hud.querySelector("#tPrev").onclick = () => { clearTimeout(timer); goStop(idx - 1); };
    hud.querySelector("#tNext").onclick = () => { clearTimeout(timer); goStop(idx + 1); };
    hud.querySelector("#tVoice").onclick = () => { autoVoice = !autoVoice; if (!autoVoice) stopSpeak(); goStop(idx); };
    hud.querySelector("#tStop").onclick = stopTour;
    clearTimeout(timer);
    timer = setTimeout(() => goStop(idx + 1), 9500);
  }

  btnTour.addEventListener("click", () => {
    if (activeStops.length) { stopTour(); return; }
    hud.style.display = "flex";
    hud.innerHTML = Object.entries(TOURS).map(([k, t]) => `<button data-tour="${k}" class="btn btn-primary" type="button" style="padding:3px 10px;">${t.title}</button>`).join("") + `<button id="tClose" class="btn" type="button" style="padding:3px 8px;">✕</button>`;
    hud.querySelector("#tClose").onclick = stopTour;
    hud.querySelectorAll("[data-tour]").forEach((b) => {
      b.onclick = () => { activeStops = TOURS[b.dataset.tour].stops; goStop(0); };
    });
  });
});