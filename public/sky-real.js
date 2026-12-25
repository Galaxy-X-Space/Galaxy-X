(() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Cinematic contrast & deep-black space grading (reduces flat cartoon wash)
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010308 !important; }
    canvas:not(#gx-real-stars) {
      filter: contrast(1.18) brightness(0.88) saturate(0.86);
      transition: filter 0.35s ease;
    }
    #gx-real-stars {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      mix-blend-mode: screen;
      opacity: 0.48;
    }
    #gx-real-vignette {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2;
      background: radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 46%, rgba(1,3,10,0.68) 100%);
    }
  `;
  document.head.appendChild(css);

  // 2. Crisp multi-color pinpoint starfield + faint galactic dust cloud overlay
  const starCanvas = document.createElement('canvas');
  starCanvas.id = 'gx-real-stars';
  const vignette = document.createElement('div');
  vignette.id = 'gx-real-vignette';
  document.body.append(starCanvas, vignette);

  const ctx = starCanvas.getContext('2d');
  const starColors = ['#bcd7ff', '#e4eeff', '#ffffff', '#fff4d6', '#ffd2a1'];
  let stars = [];

  function buildStars() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    starCanvas.width = Math.floor(w * dpr);
    starCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(340, Math.floor((w * h) / 4200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() < 0.88 ? 0.55 + Math.random() * 0.75 : 1.2 + Math.random() * 0.9,
      a: 0.25 + Math.random() * 0.65,
      tw: 0.6 + Math.random() * 2.2,
      ph: Math.random() * Math.PI * 2,
      c: starColors[Math.floor(Math.random() * starColors.length)]
    }));
  }

  function drawStars(t) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Subtle deep-space dust glow (keeps black background velvet dark)
    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.35, 0, w * 0.28, h * 0.35, w * 0.36);
    g1.addColorStop(0, 'rgba(38, 66, 128, 0.14)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.62, 0, w * 0.72, h * 0.62, w * 0.32);
    g2.addColorStop(0, 'rgba(92, 62, 118, 0.10)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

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

  // 3. Soften oversized yellow glow flares & thick connector lines inside Three.js
  let tries = 0;
  function patchScene() {
    const gx = window.GX;
    if (!gx || (!gx.scene && !gx.renderer)) {
      if (++tries < 30) setTimeout(patchScene, 300);
      return;
    }
    try {
      if (gx.renderer) {
        // 4 === THREE.ACESFilmicToneMapping in Three.js r160
        gx.renderer.toneMapping = 4;
        gx.renderer.toneMappingExposure = 0.86;
      }
      if (gx.scene) {
        if (gx.scene.background && typeof gx.scene.background.setHex === 'function') {
          gx.scene.background.setHex(0x010308);
        }
        gx.scene.traverse((obj) => {
          const mat = obj.material;
          if (!mat) return;
          // Hair-thin telemetry connector lines
          if (obj.isLine || obj.isLineSegments) {
            mat.transparent = true;
            if (typeof mat.opacity === 'number') {
              mat.opacity = Math.min(mat.opacity, 0.26);
            }
          }
          // Dial back giant washed-out additive halos (like the bright M87* cloud)
          if (mat.blending === 2 && mat.transparent && obj.isSprite) {
            const big = Math.max(obj.scale?.x || 0, obj.scale?.y || 0);
            if (big > 16) {
              mat.opacity = Math.min(mat.opacity ?? 1, 0.34);
            }
          }
        });
      }
    } catch {
      // Keep original renderer running if any custom object differs
    }
  }
  patchScene();
})();