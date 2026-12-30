 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // Deep velvet-black space grading without washing out the Sun or dimming planet faces
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010308 !important; }
    canvas:not(#gx-real-stars) {
      filter: contrast(1.08) brightness(1.02) saturate(1.06);
    }
    #gx-real-stars {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 2;
      mix-blend-mode: screen;
      opacity: 0.42;
    }
    #gx-real-vignette {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 3;
      background: radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 58%, rgba(1,3,10,0.48) 100%);
    }
  `;
  document.head.appendChild(css);

  const starCanvas = document.createElement('canvas');
  starCanvas.id = 'gx-real-stars';
  const vignette = document.createElement('div');
  vignette.id = 'gx-real-vignette';
  document.body.append(starCanvas, vignette);

  const ctx = starCanvas.getContext('2d');
  const starColors = ['#cfe2ff', '#eef4ff', '#ffffff', '#fff4d6', '#ffd2a1'];
  let stars = [];

  function buildStars() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    starCanvas.width = Math.floor(w * dpr);
    starCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(260, Math.floor((w * h) / 5200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() < 0.9 ? 0.55 + Math.random() * 0.65 : 1.15 + Math.random() * 0.85,
      a: 0.28 + Math.random() * 0.6,
      tw: 0.6 + Math.random() * 2.0,
      ph: Math.random() * Math.PI * 2,
      c: starColors[Math.floor(Math.random() * starColors.length)]
    }));
  }

  function drawStars(t) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const sec = t * 0.001;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      ctx.globalAlpha = s.a * (0.72 + 0.28 * Math.sin(sec * s.tw + s.ph));
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(drawStars);
  }

  buildStars();
  window.addEventListener('resize', buildStars);
  requestAnimationFrame(drawStars);

  // Keep vivid Sun exposure and crisp planet lighting intact
  let tries = 0;
  function patchScene() {
    const gx = window.GX;
    if (!gx || (!gx.scene && !gx.renderer)) {
      if (++tries < 30) setTimeout(patchScene, 300);
      return;
    }
    try {
      if (gx.renderer) {
        gx.renderer.toneMapping = 4; // ACESFilmicToneMapping
        gx.renderer.toneMappingExposure = 1.18;
      }
      if (gx.scene && gx.scene.background && typeof gx.scene.background.setHex === 'function') {
        gx.scene.background.setHex(0x010308);
      }
    } catch {}
  }
  patchScene();
})();
