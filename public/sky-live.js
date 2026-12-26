const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, renderer, earthMeshRef, starSpriteTex, registerItem } = GX;

  // ---- 1. Adaptive Quality Toggle (HQ Bloom vs Smooth Low Mode) ----
  const Q_KEY = "galaxy-x-quality";
  let quality = localStorage.getItem(Q_KEY) || "high";
  const btnQ = document.createElement("button");
  btnQ.type = "button"; btnQ.className = "btn";
  function applyQ(q) {
    quality = q;
    localStorage.setItem(Q_KEY, q);
    renderer.setPixelRatio(q === "high" ? Math.min(window.devicePixelRatio, 2) : 1);
    if (GX.setBloom) GX.setBloom(q === "high");
    btnQ.textContent = q === "high" ? "⚡ HQ" : "⚡ Low";
  }
  btnQ.addEventListener("click", () => applyQ(quality === "high" ? "low" : "high"));
  document.querySelector(".controls").appendChild(btnQ);
  applyQ(quality);

  // ---- 2. Live ISS Beacon Orbiting 3D Earth ----
  let issLat = 20, issLon = 73, issLive = false;
  if (earthMeshRef) {
    const issDot = new THREE.Sprite(new THREE.SpriteMaterial({
      map: starSpriteTex, color: 0x4ade80, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    issDot.scale.set(1.5, 1.5, 1);
    const issHit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    issDot.add(issHit);
    earthMeshRef.add(issDot);

    registerItem({
      mesh: issHit, zone: "solar", cat: "mission", labelText: "ISS", labelClass: "gal", yOffset: 1.0,
      data: {
        name: "International Space Station (ISS)", type: "Orbital Research Laboratory",
        distance: "~408 km above Earth", size: "~109 m wide", mass: "~420 metric tons", extra: "~27,600 km/h · ~92 min orbit",
        viewDist: 6.5, fact: "Astronauts onboard the ISS experience roughly 16 sunrises and 16 sunsets every single day!",
        comp: "Modular pressurized research labs, docking ports, robotic arms, and huge solar array wings.",
        disc: "Continuously inhabited by international crews since November 2000.",
        view: "Looks like a bright steady star gliding smoothly across the evening or dawn sky—check your home tracker tab for live coords.",
        ai: "The ISS is a floating space house zooming faster than a speeding bullet around Earth!"
      }
    });

    const placeISS = (latDeg, lonDeg) => {
      const r = 2.85;
      const phi = (90 - latDeg) * (Math.PI / 180);
      const theta = (lonDeg + 180) * (Math.PI / 180);
      issDot.position.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
    };

    async function pollISS() {
      try {
        const resp = await fetch((window.gxApiUrl ? window.gxApiUrl('/api/iss') : '/api/iss'), { cache: "no-store" });
        if (!resp.ok) throw new Error("No /api/iss");
        const j = await resp.json();
        const lat = Number(j.latitude ?? j.lat ?? j.iss_position?.latitude);
        const lon = Number(j.longitude ?? j.lon ?? j.iss_position?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          issLat = lat; issLon = lon; issLive = true;
          issHit.userData.distance = `~408 km (${lat.toFixed(1)}°, ${lon.toFixed(1)}°)`;
          placeISS(issLat, issLon);
        }
      } catch {
        issLive = false;
      }
    }
    pollISS();
    setInterval(pollISS, 15000);

    let demoT = 0;
    GX.hooks.push((dt) => {
      if (!issLive) {
        demoT += dt * 0.45;
        placeISS(Math.sin(demoT) * 51.6, ((demoT * 58) % 360) - 180);
        issHit.userData.extra = "Simulated path (live feed offline)";
      }
    });
  }

  // ---- 3. Real Interactive Custom Question Box inside #aiBox ----
  const aiBox = document.getElementById("aiBox");
  const aiText = document.getElementById("aiText");
  if (aiBox && aiText) {
    const form = document.createElement("form");
    form.style.cssText = "display:flex;gap:5px;margin-top:8px;";
    form.innerHTML = `<input id="aiCustomQ" type="text" maxlength="240" placeholder="Ask anything about this..." style="flex:1;padding:6px 9px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-size:0.78rem;outline:none;" /><button class="btn btn-primary" type="submit" style="padding:5px 10px;">Ask</button>`;
    aiBox.appendChild(form);
    const input = form.querySelector("#aiCustomQ");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = input.value.trim();
      const d = GX.getState().selectedData;
      if (!q || !d) return;
      input.value = "";
      aiText.textContent = "Thinking through deep space…";
      try {
        const res = await fetch((window.gxApiUrl ? window.gxApiUrl('/api/ask') : '/api/ask'), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ object: d.name, type: d.type, question: q })
        });
        const data = await res.json();
        if (res.ok && data.answer) {
          aiText.textContent = data.answer;
        } else {
          aiText.textContent = (data.error || "Live AI isn't configured yet.") + " " + (d.ai || "");
        }
      } catch {
        aiText.textContent = "Live AI route unreachable—showing built-in note: " + (d.ai || "");
      }
    });
  }
});