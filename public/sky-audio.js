const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, camera, sgrA, cygGrp, m87Grp, tonGrp } = GX;
  const btn = document.createElement("button");
  btn.id = "btnAudio"; btn.type = "button"; btn.className = "btn";
  btn.title = "Toggle Ambient Space Audio"; btn.textContent = "🔇 Sound";
  document.querySelector(".controls").appendChild(btn);

  let ctx = null, master = null, bhGain = null, on = false;
  function initAudio() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.0; master.connect(ctx.destination);

    // Warm ethereal deep-space drone
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 340; lp.connect(master);
    [55, 82.41, 110.25].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 0 ? "sine" : "triangle";
      o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = i === 0 ? 0.16 : 0.07;
      o.connect(g); g.connect(lp); o.start();
    });

    // Subtle sub-bass rumble near black holes
    const bhOsc = ctx.createOscillator(); bhOsc.type = "sawtooth"; bhOsc.frequency.value = 38;
    const bhLp = ctx.createBiquadFilter(); bhLp.type = "lowpass"; bhLp.frequency.value = 95;
    bhGain = ctx.createGain(); bhGain.gain.value = 0;
    bhOsc.connect(bhLp); bhLp.connect(bhGain); bhGain.connect(master); bhOsc.start();
  }

  function chime() {
    if (!on || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(660, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.16);
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.26);
  }

  btn.addEventListener("click", () => {
    initAudio();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    on = !on;
    master.gain.setTargetAtTime(on ? 0.45 : 0.0, ctx.currentTime, 0.25);
    btn.textContent = on ? "🔊 Sound" : "🔇 Sound";
    btn.classList.toggle("btn-primary", on);
    if (on) chime();
  });

  const origSelect = GX.selectObject;
  GX.selectObject = (mesh) => { chime(); return origSelect(mesh); };

  const bhTargets = [sgrA, cygGrp, m87Grp, tonGrp].filter(Boolean);
  const tmp = new THREE.Vector3();
  GX.hooks.push(() => {
    if (!on || !bhGain || !ctx) return;
    const z = GX.getState().activeZone;
    let prox = 0;
    if (z !== "solar") {
      bhTargets.forEach((b) => {
        b.getWorldPosition(tmp);
        const d = camera.position.distanceTo(tmp);
        if (d < 420) prox = Math.max(prox, 1 - d / 420);
      });
    }
    bhGain.gain.setTargetAtTime(prox * 0.22, ctx.currentTime, 0.15);
  });
});

