 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Perfected Cohesive Dark-Glass Mobile Console, Tools Sheet & Telemetry Labels CSS
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010206 !important; }
    .space-label {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px !important;
      border-radius: 6px !important;
      background: rgba(3, 8, 20, 0.64) !important;
      border: 1px solid rgba(148, 197, 255, 0.24) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      font-size: 0.62rem !important;
      font-weight: 600 !important;
      letter-spacing: 0.03em !important;
      color: rgba(241, 248, 255, 0.96) !important;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.98) !important;
      transform: translate3d(-50%, -145%, 0) !important;
      contain: layout style;
    }
    .space-label::before {
      content: "";
      width: 4.5px; height: 4.5px; border-radius: 50%;
      background: #7dd3fc; box-shadow: 0 0 6px rgba(125, 211, 252, 0.85); flex-shrink: 0;
    }
    .space-label.sun-lbl {
      border-color: rgba(251, 191, 36, 0.56) !important;
      color: #fef3c7 !important;
      background: rgba(28, 14, 3, 0.72) !important;
    }
    .space-label.sun-lbl::before { background: #fbbf24; box-shadow: 0 0 8px rgba(251, 191, 36, 0.95); }
    .space-label.gal {
      border-color: rgba(125, 211, 252, 0.34) !important;
      color: #bae6fd !important;
      font-size: 0.57rem !important;
      background: rgba(5, 12, 28, 0.54) !important;
    }
    .space-label.gal::before { background: #a5b4fc; box-shadow: 0 0 7px rgba(165, 180, 252, 0.9); }
    .space-label.bh { border-color: rgba(245, 158, 11, 0.58) !important; color: #fcd34d !important; }
    .space-label.bh::before { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.95); }

    /* Hide legacy overlapping bottom toolbars, hints & ghost FAB icons */
    .hint, .scale-badge, #gx-tv-bar, #gx-tv-dock, .controls,
    .sky-fab, .sky-fabs, .fab-stack, .mobile-dock, .bottom-controls, .sky-bottom-bar {
      display: none !important;
    }

    /* Unified 2-Row Mobile Dark-Glass Bottom Console */
    #gx-mob-dock-wrap {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 9760;
      padding: 8px max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
      background: linear-gradient(0deg, rgba(2, 6, 16, 0.98) 0%, rgba(2, 6, 16, 0.82) 68%, rgba(2, 6, 16, 0) 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      pointer-events: none;
    }
    .gx-mob-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      width: min(460px, 100%);
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      padding: 2px 6px;
      pointer-events: auto;
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%);
    }
    .gx-mob-strip::-webkit-scrollbar { display: none; }
    .gx-mob-chip {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid rgba(148, 197, 255, 0.24);
      background: rgba(11, 21, 42, 0.92);
      color: #e2e8f0;
      font: 600 0.71rem -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
    }
    .gx-mob-chip:active { transform: scale(0.95); }
    .gx-mob-chip.active {
      background: linear-gradient(135deg, #0ea5e9, #2563eb);
      border-color: #7dd3fc;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(14, 165, 233, 0.42);
    }
    .gx-mob-chip svg {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }

    /* Solid Cohesive 5-Tab Navigation Dock (Uniform Custom SVG Icons!) */
    .gx-mob-dock {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 4px;
      width: min(444px, 100%);
      padding: 5px;
      border-radius: 20px;
      background: rgba(7, 14, 30, 0.97);
      border: 1px solid rgba(125, 211, 252, 0.26);
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.07);
      pointer-events: auto;
    }
    .gx-dock-tab {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      min-height: 46px;
      border-radius: 14px;
      border: 1px solid transparent;
      background: transparent;
      color: #94a3b8;
      text-decoration: none;
      font: 600 0.63rem -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    }
    .gx-dock-tab svg {
      width: 19px;
      height: 19px;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .gx-dock-tab.active {
      background: linear-gradient(135deg, rgba(14, 165, 233, 0.28), rgba(37, 99, 235, 0.32));
      border-color: rgba(56, 189, 248, 0.68);
      color: #ffffff;
      box-shadow: 0 0 14px rgba(14, 165, 233, 0.24);
    }
    .gx-dock-tab.earth-tab {
      color: #34d399;
    }
    .gx-dock-tab.earth-tab:active {
      background: rgba(16, 185, 129, 0.20);
      border-color: rgba(52, 211, 153, 0.55);
    }

    /* Sleek Slide-Up Tools Sheet */
    #gx-mob-tools {
      position: fixed;
      left: 50%;
      bottom: calc(110px + env(safe-area-inset-bottom));
      transform: translateX(-50%);
      z-index: 9770;
      width: min(410px, calc(100vw - 20px));
      padding: 12px 14px;
      border-radius: 18px;
      background: rgba(7, 14, 30, 0.97);
      border: 1px solid rgba(56, 189, 248, 0.38);
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.82);
      display: none;
    }
    #gx-mob-tools.open { display: block; }
    .gx-tools-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font: 700 0.78rem -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #e0f2fe;
      letter-spacing: 0.03em;
    }
    .gx-tools-close {
      width: 28px; height: 28px; border-radius: 50%;
      border: 1px solid rgba(148, 163, 184, 0.32);
      background: rgba(30, 41, 59, 0.85); color: #f8fafc;
      font-size: 1.1rem; cursor: pointer;
    }
    .gx-tools-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .gx-tool-chip {
      padding: 9px 10px;
      border-radius: 11px;
      border: 1px solid rgba(148, 163, 184, 0.24);
      background: rgba(15, 23, 42, 0.88);
      color: #e2e8f0;
      font: 600 0.75rem -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      text-align: center;
      cursor: pointer;
    }
    .gx-tool-chip.active {
      background: rgba(2, 132, 199, 0.34);
      border-color: #38bdf8;
      color: #ffffff;
    }

    /* Compact Top Live Telemetry Pill */
    #gx-mob-telemetry {
      position: fixed;
      top: calc(56px + env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      z-index: 24;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(5, 12, 26, 0.80);
      border: 1px solid rgba(56, 189, 248, 0.26);
      font: 600 0.65rem ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #bae6fd;
      pointer-events: none;
      white-space: nowrap;
      max-width: calc(100vw - 24px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #gx-mob-telemetry strong { color: #ffffff; }
    #gx-mob-telemetry .fps { color: #34d399; }

    /* Quick-Jump Spotlight Search Overlay */
    #gx-cmd-overlay {
      position: fixed; inset: 0; z-index: 9850;
      display: none; align-items: flex-start; justify-content: center;
      padding-top: 12vh; background: rgba(2, 6, 18, 0.82);
    }
    #gx-cmd-overlay.open { display: flex; }
    #gx-cmd-box {
      width: min(440px, calc(100vw - 24px));
      background: rgba(8, 16, 34, 0.98); border: 1px solid rgba(56, 189, 248, 0.5);
      border-radius: 16px; overflow: hidden; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.78);
    }
    #gx-cmd-input {
      width: 100%; padding: 13px 15px; border: none; outline: none;
      background: transparent; color: #f8fafc; font-size: 1rem;
      border-bottom: 1px solid rgba(56, 189, 248, 0.22);
    }
    #gx-cmd-list { max-height: 290px; overflow-y: auto; padding: 6px; }
    .gx-cmd-item {
      width: 100%; display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; border: none; border-radius: 10px;
      background: transparent; color: #e2e8f0; cursor: pointer; font-size: 0.86rem; text-align: left;
    }
    .gx-cmd-item:hover, .gx-cmd-item.active { background: rgba(2, 132, 199, 0.35); color: #fff; }
    .gx-cmd-item small { color: #7dd3fc; font-size: 0.68rem; }

    /* Cinema Mode */
    body.gx-cinema-mode .topbar,
    body.gx-cinema-mode #labels,
    body.gx-cinema-mode #gx-mob-dock-wrap,
    body.gx-cinema-mode #gx-mob-telemetry,
    body.gx-cinema-mode #gx-mob-tools,
    body.gx-cinema-mode #gx-sim-bar,
    body.gx-cinema-mode #gx-astro-actor {
      opacity: 0 !important; pointer-events: none !important; transition: opacity 0.3s ease;
    }
    #gx-cinema-exit {
      position: fixed; top: max(12px, env(safe-area-inset-top)); right: 14px; z-index: 9800;
      display: none; padding: 7px 14px; border-radius: 999px;
      border: 1px solid rgba(125, 211, 252, 0.55);
      background: rgba(5, 12, 26, 0.92); color: #e0f2fe;
      font: 600 0.76rem system-ui, sans-serif; cursor: pointer;
    }
    body.gx-cinema-mode #gx-cinema-exit { display: inline-flex; }
  `;
  document.head.appendChild(css);

  // Safely hide any legacy ghost floating buttons sitting underneath our unified bottom dock
  function hideLegacyBottomGhosts() {
    const keepIds = new Set([
      'gx-mob-dock-wrap', 'gx-mob-tools', 'gx-sim-bar', 'gx-cmd-overlay',
      'gx-mob-telemetry', 'gx-cinema-exit', 'labels', 'infoCard', 'infoPanel', 'info', 'aiBox'
    ]);
    const vh = window.innerHeight || 800;
    Array.from(document.body.children).forEach((el) => {
      if (!el || el.tagName === 'CANVAS' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
      if (keepIds.has(el.id)) return;
      if (el.classList.contains('topbar') || el.classList.contains('info-card') || el.classList.contains('info-panel') || el.classList.contains('sheet')) return;
      const cs = window.getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
      const rect = el.getBoundingClientRect();
      // Only suppress small floating dock/button overlays positioned in the bottom 155px (never large modals or drawers)
      if (rect.height > 0 && rect.height < 120 && rect.bottom >= vh - 165 && rect.top > vh * 0.55) {
        el.style.setProperty('display', 'none', 'important');
      }
    });
  }

  function waitForGX(cb, tries = 0) {
    const gx = window.GX;
    if (gx && gx.THREE && gx.scene && gx.solarGroup && Array.isArray(gx.planets) && gx.planets.length >= 8) {
      cb(gx);
    } else if (tries < 140) {
      setTimeout(() => waitForGX(cb, tries + 1), 50);
    }
  }

  waitForGX((GX) => {
    const {
      THREE, scene, camera, renderer, controls,
      solarGroup, galaxyGroup, sunMesh, sunCorona, planets, mwSpiral,
      starSpriteTex, sunGlowTex, spikeTex, registerItem, rng, labelItems, labelsLayer, catalog
    } = GX;

    const isPhone = window.innerWidth < 860 || (navigator.maxTouchPoints || 0) > 0;
    const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const clampByte = (n) => (n < 0 ? 0 : n > 255 ? 255 : n | 0);
    const mix = (a, b, t) => a + (b - a) * t;
    const smoothstep = (t) => t * t * (3 - 2 * t);

    function hash2(ix, iy, px, seed) {
      const wx = ((ix % px) + px) % px;
      let n = Math.imul(wx, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
      n = (n ^ (n >>> 13)) | 0;
      n = Math.imul(n, 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }

    function vnoise(x, y, px, seed) {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = smoothstep(x - ix), fy = smoothstep(y - iy);
      const a = hash2(ix, iy, px, seed);
      const b = hash2(ix + 1, iy, px, seed);
      const c = hash2(ix, iy + 1, px, seed);
      const d = hash2(ix + 1, iy + 1, px, seed);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    }

    function fbm(u, v, bx, by, octaves, seed) {
      let val = 0, amp = 0.5, norm = 0, fx = bx, fy = by;
      for (let o = 0; o < octaves; o++) {
        val += amp * vnoise(u * fx, v * fy, fx, seed + o * 97);
        norm += amp; amp *= 0.5; fx *= 2; fy *= 2;
      }
      return val / norm;
    }

    // ---- A. Richer Cinema Lighting (Luminous Planet Colors, Zero Pitch-Black Silhouettes) ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010206);
      }
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.rotateSpeed = isPhone ? 0.72 : 0.85;

      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.62;
          obj.color.setHex(0xb8d8ff);
          obj.groundColor.setHex(0x16243d);
        } else if (obj.isPointLight) {
          obj.intensity = 7.2;
          obj.color.setHex(0xfff6e5);
        }
        if (obj.isPoints && obj.geometry?.attributes?.position?.count >= 4000) {
          obj.visible = false;
        }
      });
      // Subtle ambient bounce so Jupiter's cloud bands & dark planet limbs stay crisp and vivid
      scene.add(new THREE.AmbientLight(0x88b0e6, 0.24));
    } catch {}

    // ---- B. 10,500-Star GPU Blackbody Starfield + 2048x1024 Milky Way Dome ----
    const starfieldMat = (() => {
      const r = rng(77412);
      const count = isPhone ? 10500 : 18000;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const sz  = new Float32Array(count);
      const ph  = new Float32Array(count);

      const spectral = [
        [0.62, 0.76, 1.00], [0.78, 0.87, 1.00], [0.98, 0.99, 1.00],
        [1.00, 0.96, 0.88], [1.00, 0.90, 0.72], [1.00, 0.79, 0.56], [1.00, 0.65, 0.45]
      ];

      for (let i = 0; i < count; i++) {
        const rad = 10500 + r() * 5000;
        const inGal = i < count * 0.52;
        const theta = r() * Math.PI * 2;
        const phi = inGal
          ? Math.PI / 2 + ((r() + r() + r()) / 3 - 0.5) * 0.56 + Math.sin(theta + 0.4) * 0.34
          : Math.acos(2 * r() - 1);
        pos[i * 3]     = rad * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = rad * Math.cos(phi);
        pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);

        sz[i] = 1.15 + Math.pow(r(), 4.0) * 6.4;
        ph[i] = r() * Math.PI * 2;

        const sp = spectral[Math.min(spectral.length - 1, Math.floor(Math.pow(r(), 0.85) * spectral.length))];
        const bright = 0.44 + Math.pow(r(), 1.35) * 0.76;
        col[i * 3] = sp[0] * bright; col[i * 3 + 1] = sp[1] * bright; col[i * 3 + 2] = sp[2] * bright;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) }
        },
        vertexShader: `
          attribute vec3 aColor; attribute float aSize; attribute float aPhase;
          uniform float uTime; uniform float uPixelRatio;
          varying vec3 vColor; varying float vTwinkle;
          void main() {
            vColor = aColor;
            vTwinkle = 0.86 + 0.14 * sin(uTime * 1.9 + aPhase);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(aSize * uPixelRatio, 1.1, 12.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vColor; varying float vTwinkle;
          void main() {
            vec2 p = gl_PointCoord - 0.5;
            float d = length(p);
            if (d > 0.5) discard;
            float core = exp(-d * d * 40.0);
            float halo = exp(-d * d * 10.0) * 0.36;
            float intensity = (core + halo) * vTwinkle;
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.55) * intensity, intensity);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });

      const pts = new THREE.Points(g, mat);
      pts.frustumCulled = false;
      scene.add(pts);

      const heroCount = isPhone ? 75 : 130;
      const hPos = new Float32Array(heroCount * 3);
      const hCol = new Float32Array(heroCount * 3);
      for (let i = 0; i < heroCount; i++) {
        const rad = 11800 + r() * 2800;
        const theta = r() * Math.PI * 2;
        const phi = Math.acos(2 * r() - 1);
        hPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        hPos[i * 3 + 1] = rad * Math.cos(phi);
        hPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
        const sp = spectral[Math.floor(r() * 5)];
        hCol[i * 3] = sp[0]; hCol[i * 3 + 1] = sp[1]; hCol[i * 3 + 2] = sp[2];
      }
      const hg = new THREE.BufferGeometry();
      hg.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
      hg.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
      scene.add(new THREE.Points(hg, new THREE.PointsMaterial({
        size: 140, map: spikeTex, vertexColors: true,
        transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
      })));

      return mat;
    })();

    function makeMilkyWayDomeTex() {
      const w = 2048, h = 1024;
      const r = rng(202699);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#010206'); bg.addColorStop(0.42, '#020610');
      bg.addColorStop(0.58, '#020610'); bg.addColorStop(1.0, '#010206');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      function paintPuff(x, y, rx, ry, rot, inner, mid, outer) {
        for (const ox of [-w, 0, w]) {
          const px = x + ox;
          if (px + rx < 0 || px - rx > w) continue;
          ctx.save(); ctx.translate(px, y); ctx.rotate(rot); ctx.scale(1, ry / rx);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          g.addColorStop(0, inner); g.addColorStop(0.45, mid); g.addColorStop(1, outer);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      const bandGrad = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.76);
      bandGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      bandGrad.addColorStop(0.32, 'rgba(18, 34, 70, 0.20)');
      bandGrad.addColorStop(0.50, 'rgba(46, 78, 134, 0.34)');
      bandGrad.addColorStop(0.68, 'rgba(18, 34, 70, 0.20)');
      bandGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = bandGrad; ctx.fillRect(0, h * 0.24, w, h * 0.52);

      for (let i = 0; i < 180; i++) {
        const u = r();
        const x = u * w;
        const dCore = Math.min(Math.abs(u - 0.75), 1 - Math.abs(u - 0.75));
        const nearCore = Math.exp(-Math.pow(dCore / 0.16, 2));
        const y = h * 0.5 + (r() - 0.5) * h * (0.14 + nearCore * 0.08);
        const rx = w * (0.018 + r() * 0.048);
        const ry = h * (0.024 + r() * 0.045);
        const rot = (r() - 0.5) * 0.48;
        if (nearCore > 0.28 && r() > 0.25) {
          paintPuff(x, y, rx, ry, rot,
            `rgba(255, 224, 166, ${(0.18 + nearCore * 0.22).toFixed(3)})`,
            `rgba(180, 110, 52, ${(0.08 + nearCore * 0.12).toFixed(3)})`,
            'rgba(0,0,0,0)');
        } else if (r() > 0.80) {
          paintPuff(x, y, rx * 0.65, ry * 0.65, rot,
            'rgba(220, 86, 150, 0.16)', 'rgba(116, 44, 102, 0.07)', 'rgba(0,0,0,0)');
        } else {
          paintPuff(x, y, rx, ry, rot,
            'rgba(140, 188, 248, 0.14)', 'rgba(48, 88, 164, 0.06)', 'rgba(0,0,0,0)');
        }
      }

      paintPuff(w * 0.75, h * 0.5, w * 0.125, h * 0.105, 0.02,
        'rgba(255, 244, 212, 0.54)', 'rgba(222, 152, 76, 0.24)', 'rgba(0,0,0,0)');

      for (let i = 0; i < 120; i++) {
        const u = r();
        const x = u * w;
        const y = h * 0.5 + Math.sin(u * Math.PI * 6) * h * 0.015 + (r() - 0.5) * h * 0.048;
        paintPuff(x, y, w * (0.012 + r() * 0.032), h * (0.006 + r() * 0.016), (r() - 0.5) * 0.36,
          'rgba(2, 3, 7, 0.78)', 'rgba(8, 6, 7, 0.38)', 'rgba(0,0,0,0)');
      }

      const starPalette = ['#ffffff', '#dbeafe', '#fff2cc', '#bae6fd', '#ffd8a8', '#e2e8f0'];
      for (let i = 0; i < 9000; i++) {
        const inBand = i < 6600;
        const x = r() * w;
        const y = inBand ? h * 0.5 + ((r() + r() + r()) / 3 - 0.5) * h * 0.30 : r() * h;
        const s = r() < 0.90 ? 0.8 : 1.5;
        ctx.globalAlpha = inBand ? (0.24 + r() * 0.54) : (0.18 + r() * 0.38);
        ctx.fillStyle = starPalette[Math.floor(r() * starPalette.length)];
        ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 4;
      return tex;
    }

    let skyDome = scene.children.find((c) => c.isMesh && c.geometry?.parameters?.radius > 10000);
    const mwDomeTex = makeMilkyWayDomeTex();
    if (!skyDome) {
      skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(17200, 36, 24),
        new THREE.MeshBasicMaterial({ map: mwDomeTex, side: THREE.BackSide, depthWrite: false })
      );
      scene.add(skyDome);
    } else {
      skyDome.material = new THREE.MeshBasicMaterial({ map: mwDomeTex, side: THREE.BackSide, depthWrite: false });
    }
    skyDome.rotation.set(-0.08, 0, 0.34);

    // ---- C. Blazing Cinema Sun Corona + Anamorphic Streak + 3D Solar Wind + Twin Comets ----
    solarGroup.rotation.set(0, 0, 0);
    if (sunMesh) sunMesh.scale.setScalar(1.24);

    function makeSolarCoronaFlareTex() {
      const size = 512;
      const r = rng(9095);
      const c = document.createElement('canvas'); c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, size * 0.13, cx, cy, size * 0.49);
      g.addColorStop(0.0, 'rgba(255, 253, 232, 1.0)');
      g.addColorStop(0.22, 'rgba(255, 214, 102, 0.94)');
      g.addColorStop(0.42, 'rgba(255, 136, 26, 0.56)');
      g.addColorStop(0.68, 'rgba(218, 72, 10, 0.16)');
      g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);

      ctx.save(); ctx.translate(cx, cy);
      for (let i = 0; i < 72; i++) {
        const ang = (i / 72) * Math.PI * 2 + (r() - 0.5) * 0.06;
        const hero = i % 9 === 0 || i % 13 === 0;
        const len = size * (hero ? (0.39 + r() * 0.10) : (0.27 + r() * 0.12));
        const hw = hero ? size * 0.026 : size * 0.012;
        ctx.save(); ctx.rotate(ang);
        const rg = ctx.createLinearGradient(size * 0.13, 0, len, 0);
        rg.addColorStop(0, 'rgba(255, 246, 198, 0.72)');
        rg.addColorStop(0.42, 'rgba(255, 162, 42, 0.28)');
        rg.addColorStop(1, 'rgba(255, 70, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(size * 0.11, -hw * 0.55);
        ctx.quadraticCurveTo(len * 0.52, -hw, len, 0);
        ctx.quadraticCurveTo(len * 0.52, hw, size * 0.11, hw * 0.55);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function makeAnamorphicStreakTex() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 64;
      const ctx = c.getContext('2d');
      const gx = ctx.createLinearGradient(0, 0, 512, 0);
      gx.addColorStop(0.0, 'rgba(0,0,0,0)'); gx.addColorStop(0.28, 'rgba(255, 180, 72, 0.14)');
      gx.addColorStop(0.50, 'rgba(255, 246, 212, 0.62)'); gx.addColorStop(0.72, 'rgba(255, 180, 72, 0.14)');
      gx.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = gx; ctx.fillRect(0, 0, 512, 64);
      ctx.globalCompositeOperation = 'destination-in';
      const gy = ctx.createLinearGradient(0, 0, 0, 64);
      gy.addColorStop(0.0, 'rgba(0,0,0,0)'); gy.addColorStop(0.5, 'rgba(255,255,255,1)'); gy.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = gy; ctx.fillRect(0, 0, 512, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    if (sunCorona && sunCorona.material) {
      sunCorona.material.map = makeSolarCoronaFlareTex();
      sunCorona.material.opacity = 0.98;
      sunCorona.material.needsUpdate = true;
      sunCorona.scale.set(48, 48, 1);
    }

    const sunBigHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xff9e2c, transparent: true, opacity: 0.66,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunBigHalo.scale.set(82, 82, 1);
    solarGroup.add(sunBigHalo);

    const sunStreak = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeAnamorphicStreakTex(), transparent: true, opacity: 0.36,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunStreak.scale.set(104, 10, 1);
    solarGroup.add(sunStreak);

    const solarWind = (() => {
      const count = isPhone ? 190 : 360;
      const r = rng(5512);
      const pos = new Float32Array(count * 3);
      const dirs = new Float32Array(count * 3);
      const radii = new Float32Array(count);
      const speeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const theta = r() * Math.PI * 2;
        const yOff = (r() - 0.5) * 0.34;
        const len = Math.hypot(Math.cos(theta), yOff, Math.sin(theta));
        dirs[i * 3] = Math.cos(theta) / len;
        dirs[i * 3 + 1] = yOff / len;
        dirs[i * 3 + 2] = Math.sin(theta) / len;
        radii[i] = 12 + r() * 68;
        speeds[i] = 8 + r() * 14;
        pos[i * 3] = dirs[i * 3] * radii[i];
        pos[i * 3 + 1] = dirs[i * 3 + 1] * radii[i];
        pos[i * 3 + 2] = dirs[i * 3 + 2] * radii[i];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        color: 0xffd27d, size: 0.95, map: starSpriteTex,
        transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      solarGroup.add(pts);
      return { pts, dirs, radii, speeds, count };
    })();

    function makeCometTailTex(coreCol, midCol) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(24, 32, 250, 32);
      g.addColorStop(0.0, coreCol);
      g.addColorStop(0.25, midCol);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(22, 32);
      ctx.quadraticCurveTo(130, 8, 252, 24);
      ctx.lineTo(252, 40);
      ctx.quadraticCurveTo(130, 56, 22, 32);
      ctx.closePath();
      ctx.fill();
      const headG = ctx.createRadialGradient(24, 32, 1, 24, 32, 16);
      headG.addColorStop(0, '#ffffff');
      headG.addColorStop(0.45, coreCol);
      headG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = headG;
      ctx.beginPath(); ctx.arc(24, 32, 16, 0, Math.PI * 2); ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createStreakingComet(posArr, rotArr, scaleArr, coreCol, midCol) {
      const grp = new THREE.Group();
      grp.position.set(...posArr);
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(scaleArr[0], scaleArr[1]),
        new THREE.MeshBasicMaterial({
          map: makeCometTailTex(coreCol, midCol),
          transparent: true, opacity: 0.92,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      plane.rotation.set(...rotArr);
      grp.add(plane);
      solarGroup.add(grp);
      return grp;
    }

    createStreakingComet([-38, 34, -56], [0.22, 0.15, 0.58], [32, 8.0], 'rgba(224,248,255,0.95)', 'rgba(96,192,255,0.45)');
    createStreakingComet([42, 28, -68], [0.20, -0.18, 2.48], [30, 7.5], 'rgba(255,244,214,0.92)', 'rgba(147,197,253,0.42)');

    // ---- D. REAL-GEOGRAPHY PHOTOREALISTIC EARTH ----
    const EARTH_CONTINENTS = [
      [[-168,66],[-162,70],[-150,70],[-136,69],[-122,70],[-105,69],[-94,69],[-84,65],[-78,62],[-70,60],[-62,56],[-54,50],[-60,45],[-67,44],[-71,41],[-76,36],[-80,31],[-81,25],[-83,29],[-89,29],[-96,28],[-98,22],[-94,18],[-88,21],[-84,11],[-78,8],[-83,9],[-89,14],[-98,16],[-105,20],[-110,24],[-114,31],[-118,34],[-123,40],[-125,49],[-134,57],[-146,60],[-156,57],[-162,59]],
      [[-44,60],[-51,65],[-57,74],[-54,80],[-38,83],[-20,81],[-18,72],[-25,66],[-36,64]],
      [[-78,9],[-74,11],[-68,12],[-61,9],[-52,4],[-48,0],[-41,-3],[-35,-6],[-38,-14],[-40,-21],[-45,-24],[-52,-33],[-58,-38],[-65,-43],[-67,-52],[-69,-55],[-74,-52],[-74,-42],[-72,-33],[-71,-20],[-76,-14],[-81,-5],[-80,2]],
      [[-9,37],[-9,43],[-2,43],[-4,48],[1,50],[5,53],[9,55],[11,58],[5,61],[11,66],[17,69],[26,71],[36,68],[42,66],[36,62],[28,60],[22,60],[20,55],[14,54],[16,47],[19,40],[15,38],[12,42],[8,44],[3,43],[-1,38],[-5,36]],
      [[-6,50],[-5,55],[-6,58],[-2,58],[1,53],[1,51],[-3,50]],
      [[-17,15],[-16,22],[-11,29],[-6,35],[3,37],[10,37],[12,33],[20,31],[26,31],[33,31],[37,22],[43,12],[51,11],[48,5],[41,-2],[40,-12],[36,-21],[32,-28],[26,-34],[18,-35],[15,-25],[12,-14],[9,-2],[9,4],[2,6],[-8,5],[-15,11]],
      [[49,-12],[50,-17],[47,-25],[44,-24],[45,-16]],
      [[27,41],[35,42],[42,41],[49,39],[55,26],[60,22],[54,16],[44,13],[39,22],[35,29],[36,36],[48,30],[58,25],[67,25],[70,22],[73,19],[77,8],[80,14],[85,20],[89,22],[93,20],[98,15],[100,6],[104,1],[104,10],[109,13],[108,21],[116,23],[121,26],[122,32],[120,37],[124,40],[129,35],[130,41],[136,45],[141,47],[142,54],[152,60],[162,60],[174,64],[178,67],[162,70],[140,73],[120,74],[102,77],[82,73],[68,72],[58,69],[44,67],[34,62],[28,55],[27,41]],
      [[130,31],[134,34],[139,35],[141,40],[145,44],[141,44],[138,38],[132,34]],
      [[95,5],[101,1],[105,-5],[104,-6],[99,-1]],
      [[105,-6],[114,-8],[119,-8],[114,-6]],
      [[109,2],[117,6],[119,-2],[114,-3],[110,-2]],
      [[114,-22],[120,-18],[129,-14],[135,-12],[142,-11],[146,-18],[153,-27],[151,-35],[145,-38],[138,-35],[130,-32],[122,-34],[115,-34],[113,-26]],
      [[173,-35],[178,-38],[174,-41],[168,-46],[166,-45],[172,-40]],
      [[-180,-74],[-140,-75],[-100,-73],[-62,-64],[-45,-76],[0,-70],[45,-68],[90,-66],[135,-67],[170,-72],[180,-74],[180,-90],[-180,-90]]
    ];

    const EARTH_CITY_HUBS = [
      [-74, 41, 46, 46], [-87, 41, 36, 32], [-118, 34, 34, 32], [-96, 32, 32, 26],
      [-46, -23, 30, 24], [-58, -34, 24, 18], [2, 48, 52, 56], [12, 46, 48, 52],
      [-3, 53, 28, 32], [37, 55, 34, 30], [31, 30, 22, 28], [28, -26, 22, 18],
      [77, 28, 54, 68], [73, 19, 44, 52], [80, 13, 38, 42], [88, 23, 40, 44],
      [116, 39, 52, 56], [121, 31, 50, 56], [114, 23, 42, 46], [139, 36, 38, 48],
      [107, -6, 30, 30], [151, -34, 22, 18], [55, 25, 24, 26]
    ];

    let physicalEarthMat = null;
    let physicalEarthAtmoMat = null;
    let earthAuroraMat = null;
    let earthCloudMat = null;
    let marsAtmoMat = null;
    let venusAtmoMat = null;

    function buildPhysicalAtmoShell(radius, dayHex, sunsetHex, power, intensity) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
          uDayCol: { value: new THREE.Color(dayHex) },
          uSunsetCol: { value: new THREE.Color(sunsetHex) },
          uPower: { value: power },
          uIntensity: { value: intensity }
        },
        vertexShader: `
          varying vec3 vWorldNormal; varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir; uniform vec3 uDayCol; uniform vec3 uSunsetCol;
          uniform float uPower; uniform float uIntensity;
          varying vec3 vWorldNormal; varying vec3 vWorldPos;
          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 L = normalize(uSunDir);
            float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), uPower);
            float sunDot = dot(N, L);
            float dayMask = smoothstep(-0.32, 0.35, sunDot);
            float sunsetBand = exp(-pow((sunDot + 0.05) / 0.24, 2.0));
            vec3 col = mix(uDayCol, uSunsetCol, sunsetBand * 0.65);
            gl_FragColor = vec4(col * (1.0 + sunsetBand * 0.35), rim * dayMask * uIntensity);
          }
        `,
        side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      return { mesh: new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 36), mat), mat };
    }

    function upgradePhotorealisticEarth(earthPlanet) {
      const w = isPhone ? 1024 : 2048;
      const h = isPhone ? 512 : 1024;
      const r = rng(3039);
      const px = (lo) => ((lo + 180) / 360) * w;
      const py = (la) => ((90 - la) / 180) * h;

      function tracePoly(ctx, poly) {
        ctx.beginPath();
        for (let i = 0; i < poly.length; i++) {
          const [lo0, la0] = poly[i];
          const [lo1, la1] = poly[(i + 1) % poly.length];
          const steps = Math.max(2, Math.min(6, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 4.0)));
          for (let s = 0; s < steps; s++) {
            const t = s / steps;
            let lo = mix(lo0, lo1, t), la = mix(la0, la1, t);
            if (s > 0 && Math.abs(la) < 84) {
              lo += (vnoise(lo * 0.24 + 50, la * 0.24 + 50, 128, 701) - 0.5) * 2.4;
              la += (vnoise(lo * 0.24 + 80, la * 0.24 + 20, 128, 719) - 0.5) * 1.9;
            }
            const x = px(lo), y = py(la);
            if (i === 0 && s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
      }

      const dayC = document.createElement('canvas'); dayC.width = w; dayC.height = h;
      const dayCtx = dayC.getContext('2d');
      const og = dayCtx.createLinearGradient(0, 0, 0, h);
      og.addColorStop(0.0, '#0c2c54'); og.addColorStop(0.50, '#072552'); og.addColorStop(1.0, '#0c2c54');
      dayCtx.fillStyle = og; dayCtx.fillRect(0, 0, w, h);

      dayCtx.save();
      dayCtx.shadowColor = 'rgba(26, 158, 198, 0.76)';
      dayCtx.shadowBlur = w * 0.0085;
      dayCtx.fillStyle = '#1b6794';
      EARTH_CONTINENTS.forEach((poly) => { tracePoly(dayCtx, poly); dayCtx.fill(); });
      dayCtx.restore();

      const specC = document.createElement('canvas'); specC.width = w; specC.height = h;
      const specCtx = specC.getContext('2d');
      specCtx.fillStyle = '#ebebe8'; specCtx.fillRect(0, 0, w, h);
      specCtx.fillStyle = '#101010';
      EARTH_CONTINENTS.forEach((poly) => { tracePoly(specCtx, poly); specCtx.fill(); });

      dayCtx.save();
      dayCtx.beginPath();
      EARTH_CONTINENTS.forEach((poly) => {
        for (let i = 0; i < poly.length; i++) {
          const [lo0, la0] = poly[i], [lo1, la1] = poly[(i + 1) % poly.length];
          const steps = Math.max(2, Math.min(6, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 4.0)));
          for (let s = 0; s < steps; s++) {
            const t = s / steps;
            let lo = mix(lo0, lo1, t), la = mix(la0, la1, t);
            if (s > 0 && Math.abs(la) < 84) {
              lo += (vnoise(lo * 0.24 + 50, la * 0.24 + 50, 128, 701) - 0.5) * 2.4;
              la += (vnoise(lo * 0.24 + 80, la * 0.24 + 20, 128, 719) - 0.5) * 1.9;
            }
            const x = px(lo), y = py(la);
            if (i === 0 && s === 0) dayCtx.moveTo(x, y); else dayCtx.lineTo(x, y);
          }
        }
        dayCtx.closePath();
      });
      dayCtx.clip();

      const landGrad = dayCtx.createLinearGradient(0, 0, 0, h);
      landGrad.addColorStop(0.00, '#dde6f0'); landGrad.addColorStop(0.16, '#4f7048');
      landGrad.addColorStop(0.50, '#24622e'); landGrad.addColorStop(0.84, '#cddae8'); landGrad.addColorStop(1.00, '#e8eff7');
      dayCtx.fillStyle = landGrad; dayCtx.fillRect(0, 0, w, h);

      [
        [14, 24, 34, 14, [202, 170, 118], 0.92], [46, 23, 18, 11, [196, 160, 110], 0.90],
        [66, 40, 24, 10, [178, 150, 104], 0.78], [133, -25, 22, 12, [190, 126, 78], 0.88],
        [-110, 34, 14, 10, [178, 146, 106], 0.76], [-62, -5, 22, 15, [22, 80, 36], 0.88],
        [21, 0, 16, 12, [24, 84, 38], 0.86], [79, 21, 14, 12, [48, 104, 46], 0.78],
        [86, 31, 20, 7, [224, 230, 238], 0.82], [-40, 73, 18, 12, [238, 245, 252], 0.94],
        [0, -82, 180, 14, [240, 247, 254], 0.96]
      ].forEach(([lo, la, rxDeg, ryDeg, rgb, alpha]) => {
        const cx = px(lo), cy = py(la);
        const rx = (rxDeg / 360) * w, ry = (ryDeg / 180) * h;
        const maxR = Math.max(rx, ry);
        const g = dayCtx.createRadialGradient(0, 0, 0, 0, 0, maxR);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`);
        g.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.48).toFixed(2)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        dayCtx.save(); dayCtx.translate(cx, cy); dayCtx.scale(rx / maxR, ry / maxR);
        dayCtx.fillStyle = g; dayCtx.beginPath(); dayCtx.arc(0, 0, maxR, 0, Math.PI * 2); dayCtx.fill();
        dayCtx.restore();
      });
      dayCtx.restore();

      const nightC = document.createElement('canvas'); nightC.width = w; nightC.height = h;
      const nightCtx = nightC.getContext('2d');
      nightCtx.fillStyle = '#000000'; nightCtx.fillRect(0, 0, w, h);
      nightCtx.save();
      nightCtx.beginPath();
      EARTH_CONTINENTS.forEach((poly) => {
        for (let i = 0; i < poly.length; i++) {
          const x = px(poly[i][0]), y = py(poly[i][1]);
          if (i === 0) nightCtx.moveTo(x, y); else nightCtx.lineTo(x, y);
        }
        nightCtx.closePath();
      });
      nightCtx.clip();

      const scaleHub = w / 1024;
      EARTH_CITY_HUBS.forEach(([lo, la, rad, count]) => {
        const hx = px(lo), hy = py(la), rr = rad * scaleHub;
        const hg = nightCtx.createRadialGradient(hx, hy, 0, hx, hy, rr * 1.15);
        hg.addColorStop(0, 'rgba(255, 208, 114, 0.54)');
        hg.addColorStop(0.5, 'rgba(255, 156, 56, 0.18)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        nightCtx.fillStyle = hg;
        nightCtx.beginPath(); nightCtx.arc(hx, hy, rr * 1.15, 0, Math.PI * 2); nightCtx.fill();

        for (let i = 0; i < count; i++) {
          const ang = r() * Math.PI * 2, dist = Math.pow(r(), 1.35) * rr;
          const cx = hx + Math.cos(ang) * dist * 1.35, cy = hy + Math.sin(ang) * dist * 0.85;
          nightCtx.fillStyle = r() > 0.35 ? 'rgba(255, 232, 156, 0.96)' : 'rgba(255, 186, 88, 0.86)';
          nightCtx.beginPath(); nightCtx.arc(cx, cy, (0.75 + r() * 1.7) * scaleHub, 0, Math.PI * 2); nightCtx.fill();
        }
      });
      nightCtx.restore();

      const cloudC = document.createElement('canvas'); cloudC.width = w; cloudC.height = h;
      const cloudCtx = cloudC.getContext('2d');
      cloudCtx.clearRect(0, 0, w, h);
      for (let i = 0; i < 320; i++) {
        const x = r() * w, y = (r() < 0.35 ? (0.44 + (r() - 0.5) * 0.14) : (0.14 + r() * 0.72)) * h;
        const rx = w * (0.014 + r() * 0.046), ry = h * (0.006 + r() * 0.017);
        const g = cloudCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(255,255,255,${(0.26 + r() * 0.32).toFixed(2)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        cloudCtx.save(); cloudCtx.translate(x, y); cloudCtx.rotate((r() - 0.5) * 0.45); cloudCtx.scale(1, ry / rx);
        cloudCtx.fillStyle = g; cloudCtx.beginPath(); cloudCtx.arc(0, 0, rx, 0, Math.PI * 2); cloudCtx.fill();
        cloudCtx.restore();
      }
      for (let cIdx = 0; cIdx < 5; cIdx++) {
        const cx = (0.10 + r() * 0.80) * w;
        const south = cIdx % 2 === 1;
        const cy = (south ? (0.64 + r() * 0.16) : (0.18 + r() * 0.16)) * h;
        const dir = south ? -1 : 1;
        for (let arm = 0; arm < 2; arm++) {
          for (let s = 0; s < 26; s++) {
            const t = s / 26, ang = arm * Math.PI + dir * t * 4.2, rad = (w * 0.004) + t * (w * 0.034);
            const sx = cx + Math.cos(ang) * rad, sy = cy + Math.sin(ang) * rad * 0.85, pr = w * (0.005 + (1 - t) * 0.008);
            const g = cloudCtx.createRadialGradient(sx, sy, 0, sx, sy, pr);
            g.addColorStop(0, `rgba(255,255,255,${(0.45 * (1 - t * 0.65)).toFixed(2)})`);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            cloudCtx.fillStyle = g; cloudCtx.beginPath(); cloudCtx.arc(sx, sy, pr, 0, Math.PI * 2); cloudCtx.fill();
          }
        }
      }

      const dayTex = new THREE.CanvasTexture(dayC); dayTex.colorSpace = THREE.SRGBColorSpace; dayTex.anisotropy = 4;
      const specTex = new THREE.CanvasTexture(specC);
      const nightTex = new THREE.CanvasTexture(nightC); nightTex.colorSpace = THREE.SRGBColorSpace;
      const cloudTex = new THREE.CanvasTexture(cloudC); cloudTex.colorSpace = THREE.SRGBColorSpace;

      physicalEarthMat = new THREE.ShaderMaterial({
        uniforms: {
          uDay: { value: dayTex }, uNight: { value: nightTex }, uSpec: { value: specTex },
          uClouds: { value: cloudTex }, uCloudShift: { value: 0 },
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) }
        },
        vertexShader: `
          varying vec2 vUv; varying vec3 vWorldNormal; varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform sampler2D uDay; uniform sampler2D uNight; uniform sampler2D uSpec;
          uniform sampler2D uClouds; uniform float uCloudShift; uniform vec3 uSunDir;
          varying vec2 vUv; varying vec3 vWorldNormal; varying vec3 vWorldPos;
          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 L = normalize(uSunDir);
            vec3 V = normalize(cameraPosition - vWorldPos);
            float ndl = dot(N, L);
            vec3 dayCol = texture2D(uDay, vUv).rgb;
            vec3 nightCol = texture2D(uNight, vUv).rgb;
            float oceanMask = texture2D(uSpec, vUv).r;

            vec2 cUv = vec2(fract(vUv.x - uCloudShift - 0.0025), clamp(vUv.y + 0.002, 0.0, 1.0));
            float cloudShadow = 1.0 - texture2D(uClouds, cUv).a * 0.32;
            float dayFactor = smoothstep(-0.14, 0.22, ndl);
            vec3 litDay = dayCol * (max(ndl, 0.0) * 1.28 + 0.08) * cloudShadow;

            vec3 H = normalize(L + V);
            float spec = pow(max(dot(N, H), 0.0), 50.0) * oceanMask * smoothstep(0.0, 0.25, ndl) * cloudShadow;
            litDay += vec3(1.0, 0.94, 0.84) * spec * 0.82;

            float twilight = exp(-pow((ndl + 0.02) / 0.11, 2.0));
            vec3 twilightGlow = vec3(1.0, 0.42, 0.12) * twilight * 0.32;
            vec3 litNight = dayCol * 0.065 + nightCol * 1.95;

            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.3);
            vec3 atmoRim = mix(vec3(0.16, 0.42, 0.92), vec3(0.46, 0.82, 1.0), dayFactor) * fresnel * (0.24 + 0.72 * dayFactor);
            gl_FragColor = vec4(mix(litNight, litDay, dayFactor) + twilightGlow + atmoRim, 1.0);
          }
        `
      });

      earthPlanet.mesh.children.forEach((ch) => { if (ch.isMesh && ch.material?.isShaderMaterial) ch.visible = false; });
      earthPlanet.group.children.forEach((ch) => {
        if (ch.isMesh && ch !== earthPlanet.mesh && ch !== earthPlanet.cloudMesh && ch.material?.isShaderMaterial) ch.visible = false;
      });
      earthPlanet.mesh.material = physicalEarthMat;

      if (earthPlanet.cloudMesh) {
        earthCloudMat = new THREE.ShaderMaterial({
          uniforms: { uClouds: { value: cloudTex }, uSunDir: { value: new THREE.Vector3(-1, 0, 0) } },
          vertexShader: `
            varying vec2 vUv; varying vec3 vWorldNormal;
            void main() {
              vUv = uv;
              vWorldNormal = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D uClouds; uniform vec3 uSunDir;
            varying vec2 vUv; varying vec3 vWorldNormal;
            void main() {
              vec4 c = texture2D(uClouds, vUv);
              if (c.a < 0.02) discard;
              float ndl = dot(normalize(vWorldNormal), normalize(uSunDir));
              float dayF = smoothstep(-0.16, 0.25, ndl);
              float sunset = exp(-pow((ndl + 0.02) / 0.12, 2.0));
              vec3 col = mix(vec3(0.06, 0.09, 0.16), vec3(1.0, 0.99, 0.97), dayF) + vec3(1.0, 0.50, 0.20) * sunset * 0.44;
              gl_FragColor = vec4(col, c.a * (0.38 + 0.56 * dayF));
            }
          `,
          transparent: true, depthWrite: false
        });
        earthPlanet.cloudMesh.material = earthCloudMat;
      }

      const rE = earthPlanet.mesh.geometry?.parameters?.radius || 2.45;
      const atmo = buildPhysicalAtmoShell(rE * 1.115, 0x4ca6ff, 0xff6b2b, 3.2, 0.96);
      earthPlanet.group.add(atmo.mesh);
      physicalEarthAtmoMat = atmo.mat;

      earthAuroraMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec3 vLP; void main() { vLP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; varying vec3 vLP;
          void main() {
            float absY = abs(vLP.y);
            float oval = exp(-pow((absY - 0.90) / 0.045, 2.0));
            float ang = atan(vLP.z, vLP.x);
            float curtains = 0.55 + 0.45 * sin(ang * 7.0 + uTime * 1.6) * cos(ang * 4.0 - uTime * 1.1);
            vec3 col = mix(vec3(0.12, 0.96, 0.58), vec3(0.45, 0.35, 1.0), smoothstep(0.88, 0.95, absY));
            gl_FragColor = vec4(col, oval * curtains * 0.65);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      earthPlanet.mesh.add(new THREE.Mesh(new THREE.SphereGeometry(rE * 1.042, 30, 30), earthAuroraMat));
    }

    // ---- E. Sharp Mobile Planet Textures + Saturn Ring Shadow ----
    function makeMarsTex() {
      const w = 512, h = 256;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h, lat = Math.abs(v - 0.5) * 2.0;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const hVal = fbm(u, v, 6, 3, 4, 441) * 0.72 + fbm(u, v, 20, 10, 3, 449) * 0.28;
          let R = mix(132, 232, hVal), G = mix(58, 126, hVal), B = mix(36, 76, hVal);
          const canyon = Math.exp(-Math.pow((v - 0.54) / 0.025, 2)) * Math.exp(-Math.pow((u - 0.36) / 0.11, 2));
          R = mix(R, 76, canyon * 0.72); G = mix(G, 34, canyon * 0.72); B = mix(B, 24, canyon * 0.72);
          if (lat > 0.87) { R = 242; G = 236; B = 230; }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    function makeJupiterTex() {
      const w = 512, h = 256;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [118, 108, 100], [198, 180, 158], [244, 230, 206], [186, 118, 72],
        [250, 240, 222], [192, 112, 64], [240, 222, 194], [166, 134, 106], [226, 208, 182], [126, 114, 104]
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h, shear = Math.sin(v * Math.PI * 10.0) * 0.016;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const turb = (fbm(u + shear, v * 3.0, 10, 10, 4, 815) - 0.5) * 0.072;
          const pos = clamp01(v + turb) * nCol;
          const i0 = Math.min(nCol - 1, Math.floor(pos)), k = smoothstep(pos - i0);
          let R = mix(pal[i0][0], pal[i0 + 1][0], k), G = mix(pal[i0][1], pal[i0 + 1][1], k), B = mix(pal[i0][2], pal[i0 + 1][2], k);
          let dx = u - 0.56; if (dx > 0.5) dx -= 1; if (dx < -0.5) dx += 1;
          const d = Math.hypot(dx / 0.052, (v - 0.625) * 2.25 / 0.068);
          if (d < 1.38) {
            const s = clamp01(1.0 - d / 1.38), kSpot = s * s;
            R = mix(R, 224, kSpot); G = mix(G, 88, kSpot); B = mix(B, 48, kSpot);
          }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    function makePlutoTex() {
      const w = 256, h = 128;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w, n = fbm(u, v, 6, 3, 3, 909);
          let R = mix(124, 214, n), G = mix(100, 190, n), B = mix(86, 170, n);
          let dx = u - 0.54; if (dx > 0.5) dx -= 1;
          const hMask = clamp01(1.0 - Math.hypot(dx / 0.085, (v - 0.52) * 1.9 / 0.14));
          if (hMask > 0) { const k = smoothstep(hMask); R = mix(R, 244, k * 0.88); G = mix(G, 236, k * 0.88); B = mix(B, 226, k * 0.88); }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    let saturnRingShadowMat = null;
    let saturnPlanetRef = null;
    function upgradeSaturnRingShadow(saturnPlanet) {
      saturnPlanetRef = saturnPlanet;
      const ringMesh = saturnPlanet.group.children.find((ch) => ch.isMesh && ch.geometry?.type === 'RingGeometry');
      if (!ringMesh || !ringMesh.material?.map) return;

      saturnRingShadowMat = new THREE.ShaderMaterial({
        uniforms: {
          uRingMap: { value: ringMesh.material.map },
          uPlanetPos: { value: new THREE.Vector3() },
          uPlanetRadius: { value: 4.5 * 1.22 }
        },
        vertexShader: `
          varying vec2 vUv; varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform sampler2D uRingMap; uniform vec3 uPlanetPos; uniform float uPlanetRadius;
          varying vec2 vUv; varying vec3 vWorldPos;
          void main() {
            vec4 tex = texture2D(uRingMap, vUv);
            if (tex.a < 0.03) discard;
            vec3 toSun = normalize(-uPlanetPos);
            vec3 rel = vWorldPos - uPlanetPos;
            float proj = dot(rel, toSun);
            float shadow = 1.0;
            if (proj < 0.0) {
              vec3 perp = rel - toSun * proj;
              shadow = mix(0.14, 1.0, smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, length(perp)));
            }
            float microBand = 0.89 + 0.11 * sin(vUv.x * 200.0);
            gl_FragColor = vec4(tex.rgb * microBand * shadow * 1.15, tex.a * 0.96);
          }
        `,
        side: THREE.DoubleSide, transparent: true, depthWrite: false
      });
      ringMesh.material = saturnRingShadowMat;
    }

    // ---- F. Photorealistic Spiral Galaxies & 18,000-Star Mobile GPU Milky Way ----
    function makeRealisticGalaxyTex(coreHex, armHex, outerHex, pinkHex, arms = 2, spin = 4.8, seed = 42) {
      const size = 512;
      const r = rng(seed);
      const c = document.createElement('canvas'); c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.96);
      g.addColorStop(0.0, '#fffef6'); g.addColorStop(0.11, coreHex); g.addColorStop(0.36, armHex);
      g.addColorStop(0.72, outerHex); g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);

      ctx.save(); ctx.translate(cx, cy);
      for (let a = 0; a < arms; a++) {
        const baseAng = (a / arms) * Math.PI * 2;
        for (let step = 0; step < 170; step++) {
          const t = step / 170;
          const rad = size * (0.035 + Math.pow(t, 0.88) * 0.42);
          const ang = baseAng + t * spin;
          const spread = size * (0.016 + t * 0.052);
          const x = Math.cos(ang) * rad + (r() - 0.5) * spread;
          const y = Math.sin(ang) * rad + (r() - 0.5) * spread;
          const puffR = size * (0.014 + (1 - t) * 0.022 + r() * 0.016);
          const pg = ctx.createRadialGradient(x, y, 0, x, y, puffR);
          pg.addColorStop(0, t < 0.25 ? 'rgba(255,244,214,0.34)' : 'rgba(182,220,255,0.24)');
          pg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, puffR, 0, Math.PI * 2); ctx.fill();
          if (t > 0.20 && t < 0.84 && r() > 0.72) {
            ctx.fillStyle = pinkHex; ctx.globalAlpha = 0.26 + r() * 0.30;
            ctx.beginPath(); ctx.arc(x, y, 2.0 + r() * 4.2, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }
          if (t > 0.08 && t < 0.80 && step % 2 === 0) {
            const dRad = rad * 0.91;
            ctx.fillStyle = 'rgba(6, 4, 3, 0.34)';
            ctx.beginPath(); ctx.arc(Math.cos(ang - 0.11) * dRad, Math.sin(ang - 0.11) * dRad, size * (0.011 + r() * 0.014), 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      for (let i = 0; i < 650; i++) {
        const t = Math.pow(r(), 1.35);
        const rad = size * (0.02 + t * 0.45);
        const ang = ((i % arms) / arms) * Math.PI * 2 + t * spin + (r() - 0.5) * (0.45 + t * 0.85);
        ctx.fillStyle = r() > 0.35 ? 'rgba(238,248,255,0.88)' : 'rgba(255,232,188,0.88)';
        const sr = 0.55 + r() * 1.05;
        ctx.fillRect(Math.cos(ang) * rad, Math.sin(ang) * rad, sr, sr);
      }
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.16);
      cg.addColorStop(0.0, 'rgba(255, 254, 244, 1.0)'); cg.addColorStop(0.32, 'rgba(255, 224, 155, 0.86)');
      cg.addColorStop(0.75, 'rgba(230, 165, 92, 0.22)'); cg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      return tex;
    }

    const texMilky = makeRealisticGalaxyTex('#ffecc4', 'rgba(132,196,255,0.58)', 'rgba(67,97,238,0.14)', 'rgba(244,114,182,0.75)', 4, 5.2, 3100);
    const texAndro = makeRealisticGalaxyTex('#ffe6b0', 'rgba(170,192,255,0.62)', 'rgba(65,105,225,0.12)', 'rgba(244,114,182,0.72)', 2, 5.2, 3101);
    const texWhirl = makeRealisticGalaxyTex('#fff0cc', 'rgba(116,182,255,0.64)', 'rgba(99,102,241,0.14)', 'rgba(244,63,94,0.80)', 2, 6.2, 3102);
    const texPinwh = makeRealisticGalaxyTex('#fff2d2', 'rgba(128,196,255,0.58)', 'rgba(168,85,247,0.12)', 'rgba(232,121,249,0.72)', 4, 4.8, 3103);
    const texSomb  = makeRealisticGalaxyTex('#ffe4a8', 'rgba(225,180,115,0.55)', 'rgba(110,75,45,0.10)', 'rgba(251,191,36,0.45)', 2, 3.8, 3104);

    let mwShaderMat = null;
    if (mwSpiral) {
      if (mwSpiral.children[0] && mwSpiral.children[0].isPoints) mwSpiral.children[0].visible = false;
      const r = rng(202644);
      const count = isPhone ? 18000 : 30000;
      const radius = 1140, arms = 4, spin = 4.9;
      const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), sz = new Float32Array(count);
      const cCore = new THREE.Color(0xfff0cc), cArm = new THREE.Color(0x88c8ff), cOut = new THREE.Color(0x4b6ef5), cPink = new THREE.Color(0xf472b6);

      for (let i = 0; i < count; i++) {
        const d = Math.pow(r(), 1.48) * radius;
        const armAng = ((i % arms) / arms) * Math.PI * 2;
        const sp = d * (spin / radius);
        const scatter = (d * 0.22 + 26) * Math.pow(r(), 1.75) * (r() > 0.5 ? 1 : -1);
        let x = Math.cos(armAng + sp) * d + (r() - 0.5) * scatter * 1.45;
        let z = Math.sin(armAng + sp) * d + (r() - 0.5) * scatter * 1.45;
        if (d < radius * 0.16) { x *= 1.48; z *= 0.56; }
        const y = (62 * Math.exp(-d / (radius * 0.24)) + 12) * (r() - 0.5);
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;

        const t = d / radius;
        let c;
        if (t > 0.16 && t < 0.78 && r() > 0.945) { c = cPink.clone(); sz[i] = 3.2 + r() * 4.2; }
        else {
          c = t < 0.34 ? cCore.clone().lerp(cArm, t / 0.34) : cArm.clone().lerp(cOut, (t - 0.34) / 0.66);
          sz[i] = 1.2 + Math.pow(r(), 3.6) * 6.0;
        }
        const br = 0.45 + Math.pow(r(), 1.2) * 0.70;
        col[i * 3] = c.r * br; col[i * 3 + 1] = c.g * br; col[i * 3 + 2] = c.b * br;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      mwShaderMat = new THREE.ShaderMaterial({
        uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) } },
        vertexShader: `
          attribute vec3 aColor; attribute float aSize; uniform float uPixelRatio; varying vec3 vColor;
          void main() {
            vColor = aColor;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(aSize * (1050.0 / max(140.0, -mv.z)) * uPixelRatio, 1.0, 12.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          void main() {
            vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
            float core = exp(-d * d * 32.0); float glow = exp(-d * d * 9.0) * 0.42; float a = core + glow;
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.45) * a, a * 0.92);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      mwSpiral.add(new THREE.Points(g, mwShaderMat));

      const mwDiskPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2240, 2240),
        new THREE.MeshBasicMaterial({ map: texMilky, transparent: true, opacity: 0.46, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      mwDiskPlane.rotation.x = -Math.PI / 2;
      mwSpiral.add(mwDiskPlane);
    }

    // ---- G. Portrait-Perfect Solar System Framing ----
    const HERO_PLANETS = {
      Mercury: { dist: 15.5, angle: 2.35, incl: 0.05,  scale: 1.08, speedMult: 0.22, label: 'Mercury' },
      Venus:   { dist: 23.5, angle: 4.10, incl: -0.03, scale: 1.08, speedMult: 0.22, label: 'Venus' },
      Earth:   { dist: 33.0, angle: 1.05, incl: 0.00,  scale: 1.38, speedMult: 0.24, label: 'Earth · 1.0 AU' },
      Mars:    { dist: 42.5, angle: 5.20, incl: 0.04,  scale: 1.18, speedMult: 0.24, label: 'Mars' },
      Jupiter: { dist: 56.0, angle: 2.25, incl: -0.02, scale: 1.12, speedMult: 0.26, label: 'Jupiter · 5.2 AU' },
      Saturn:  { dist: 69.0, angle: 1.50, incl: 0.03,  scale: 1.22, speedMult: 0.26, label: 'Saturn · 9.6 AU' },
      Uranus:  { dist: 80.0, angle: 4.42, incl: -0.02, scale: 1.12, speedMult: 0.28, label: 'Uranus' },
      Neptune: { dist: 91.0, angle: 5.05, incl: 0.02,  scale: 1.12, speedMult: 0.28, label: 'Neptune' }
    };

    solarGroup.children.forEach((child) => {
      if (child.isMesh && child.geometry?.type === 'RingGeometry' && child.position.lengthSq() < 0.01) child.visible = false;
      if (child.isLineLoop) child.visible = false;
    });

    const orbitLinesGroup = new THREE.Group();
    solarGroup.add(orbitLinesGroup);

    function addCrispOrbit(dist, incl, colorHex, opacity) {
      const pts = [];
      for (let i = 0; i < 192; i++) {
        const a = (i / 192) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * dist, Math.sin(a) * Math.sin(incl) * dist, Math.sin(a) * dist));
      }
      const loop = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      );
      orbitLinesGroup.add(loop);
      return loop;
    }

    planets.forEach((p) => {
      const name = p.mesh?.userData?.name;
      const cfg = HERO_PLANETS[name];
      if (!cfg) return;
      p.dist = cfg.dist;
      p.angle = cfg.angle;
      p.heroAngle = cfg.angle;
      p.incl = cfg.incl;
      p.speed = p.speed * cfg.speedMult;
      p.group.scale.setScalar(cfg.scale);
      p.group.position.set(Math.cos(p.angle) * p.dist, Math.sin(p.angle) * Math.sin(p.incl) * p.dist, Math.sin(p.angle) * p.dist);

      addCrispOrbit(
        p.dist, p.incl,
        name === 'Earth' ? 0x7dd3fc : name === 'Saturn' ? 0xf5dfb4 : 0x9fbce0,
        name === 'Earth' ? 0.44 : name === 'Saturn' ? 0.36 : 0.22
      );

      if (name === 'Venus' && p.mesh?.material) {
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const vAtmo = buildPhysicalAtmoShell(2.15 * 1.10, 0xf8d48b, 0xff9f45, 2.8, 0.84);
        p.group.add(vAtmo.mesh);
        venusAtmoMat = vAtmo.mat;
      }
      if (name === 'Earth') upgradePhotorealisticEarth(p);
      if (name === 'Mars' && p.mesh?.material) {
        p.mesh.material.map = makeMarsTex();
        p.mesh.material.roughness = 0.86;
        p.mesh.material.needsUpdate = true;
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const mAtmo = buildPhysicalAtmoShell(1.75 * 1.095, 0xff9a68, 0xe85a2a, 3.0, 0.74);
        p.group.add(mAtmo.mesh);
        marsAtmoMat = mAtmo.mat;
      }
      if (name === 'Jupiter' && p.mesh?.material) {
        p.mesh.material.map = makeJupiterTex();
        p.mesh.material.roughness = 0.66;
        p.mesh.material.needsUpdate = true;
        p.mesh.scale.set(1.0, 0.94, 1.0);
        [
          { r: 0.48, col: 0xf1d268, pos: [7.0, 0.2, 1.8], spd: 0.028 },
          { r: 0.78, col: 0xb9aea0, pos: [-10.0, -0.3, 2.6], spd: 0.015 }
        ].forEach((m) => {
          const piv = new THREE.Group();
          const mm = new THREE.Mesh(new THREE.SphereGeometry(m.r, 14, 14), new THREE.MeshStandardMaterial({ color: m.col, roughness: 0.84 }));
          mm.position.set(...m.pos); piv.add(mm); p.group.add(piv); p.pivots.push({ grp: piv, spd: m.spd });
        });
      }
      if (name === 'Saturn') {
        p.mesh.scale.set(1.0, 0.91, 1.0);
        upgradeSaturnRingShadow(p);
      }
      if (name === 'Neptune') {
        const nRing = new THREE.Mesh(
          new THREE.RingGeometry(4.3, 4.75, 64),
          new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
        );
        nRing.rotation.x = Math.PI / 2;
        p.group.add(nRing);
      }

      const lblEntry = labelItems.find((it) => it.obj === p.mesh);
      if (lblEntry) {
        lblEntry.el.textContent = cfg.label;
        lblEntry.yOffset = (p.mesh.geometry?.parameters?.radius || 3) * cfg.scale + 2.0;
      }
    });

    GX.restoreShowcaseAngles = () => {
      planets.forEach((p) => {
        if (typeof p.heroAngle === 'number') {
          p.angle = p.heroAngle;
          const inc = p.incl || 0;
          p.group.position.set(Math.cos(p.angle) * p.dist, Math.sin(p.angle) * Math.sin(inc) * p.dist, Math.sin(p.angle) * p.dist);
        }
      });
    };

    const sunLbl = labelItems.find((it) => it.obj === sunMesh);
    if (sunLbl) {
      sunLbl.el.textContent = 'Sun · G2V';
      sunLbl.el.classList.add('sun-lbl');
      sunLbl.yOffset = 14.5;
    }

    if (GX.asteroidBelt) GX.asteroidBelt.visible = false;
    const rockyBelt = (() => {
      const r = rng(4242);
      const count = isPhone ? 1500 : 3000;
      const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
      const pal = [0xc9beae, 0xa89b8a, 0x8a7d6d, 0xd8d0c4];
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2, rad = 46.5 + ((r() + r()) * 0.5) * 6.0;
        pos[i * 3] = Math.cos(ang) * rad; pos[i * 3 + 1] = (r() - 0.5) * 2.8; pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(pal[Math.floor(r() * pal.length)]), b = 0.68 + r() * 0.32;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: 1.05, map: starSpriteTex, vertexColors: true, transparent: true, opacity: 0.84, depthWrite: false
      }));
      solarGroup.add(pts);
      return pts;
    })();

    const plutoGroup = new THREE.Group();
    const plutoDist = 102.0, plutoAngle = 4.78, plutoIncl = 0.07;
    plutoGroup.rotation.z = 2.08;
    plutoGroup.position.set(Math.cos(plutoAngle) * plutoDist, Math.sin(plutoAngle) * Math.sin(plutoIncl) * plutoDist, Math.sin(plutoAngle) * plutoDist);
    const plutoMesh = new THREE.Mesh(new THREE.SphereGeometry(1.45, 28, 28), new THREE.MeshStandardMaterial({ map: makePlutoTex(), roughness: 0.86 }));
    plutoGroup.add(plutoMesh);
    solarGroup.add(plutoGroup);
    addCrispOrbit(plutoDist, plutoIncl, 0x94a3b8, 0.16);
    planets.push({
      group: plutoGroup, mesh: plutoMesh, cloudMesh: null, pivots: [],
      dist: plutoDist, speed: 0.00032, spin: 0.008, angle: plutoAngle, heroAngle: plutoAngle, incl: plutoIncl
    });
    registerItem({
      mesh: plutoMesh, zone: 'solar', cat: 'solar', labelText: 'Pluto · 39.5 AU', yOffset: 3.0,
      data: {
        name: 'Pluto & Kuiper Belt', type: 'Kuiper Belt Dwarf Planet',
        distance: '~5.9B km (39.48 AU avg)', size: '~2,377 km wide',
        mass: '~0.0022× Earth mass', extra: '~-230 °C · ~248 yr orbit', viewDist: 9,
        fact: 'Pluto has a giant bright heart-shaped glacier of frozen nitrogen called Sputnik Planitia!',
        comp: 'Water-ice mountains, frozen nitrogen plains, and a tenuous blue atmosphere.',
        disc: 'Discovered in 1930 and flown past up close by NASA’s New Horizons in July 2015.',
        view: 'Sits inside the icy Kuiper Belt beyond Neptune.',
        ai: 'Way out past Neptune lives Pluto—an icy world with a giant white heart on its surface!'
      }
    });

    // Distant Spiral Galaxies placed strictly in clean deep-sky corners (NEVER overlapping the Sun!)
    const bgGalaxies = [
      { name: 'Andromeda (M31)', pos: [56, 58, -165],  size: [52, 22], rot: [0.32, -0.18, -0.45], tex: texAndro, target: GX.androHit },
      { name: 'Pinwheel (M101)', pos: [-54, 62, -165], size: [34, 34], rot: [0.18, 0.14, 0.22],   tex: texPinwh, target: GX.m33Hit },
      { name: 'Whirlpool (M51)', pos: [-68, -28, -155], size: [34, 28], rot: [0.22, -0.18, 0.38], tex: texWhirl, target: GX.m51Hit },
      { name: 'Sombrero (M104)', pos: [68, -26, -155],  size: [38, 16], rot: [0.12, 0.10, 0.24],  tex: texSomb,  target: GX.m104Hit }
    ];
    bgGalaxies.forEach((bg) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(bg.size[0], bg.size[1]),
        new THREE.MeshBasicMaterial({ map: bg.tex, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      mesh.position.set(...bg.pos);
      mesh.rotation.set(...bg.rot);
      solarGroup.add(mesh);
      if (bg.target) {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'space-label gal'; el.textContent = bg.name;
        el.addEventListener('click', (e) => { e.stopPropagation(); GX.selectObject(bg.target); });
        labelsLayer.appendChild(el);
        labelItems.push({ el, obj: mesh, zone: 'solar', isBgGal: true, yOffset: bg.size[1] * 0.45 });
      }
    });

    [
      [GX.mwMini, 460, texMilky], [GX.andro, 680, texAndro],
      [GX.m33, 340, texPinwh], [GX.m51, 490, texWhirl], [GX.m104, 440, texSomb]
    ].forEach(([grp, dim, tex]) => {
      if (!grp) return;
      const disk = new THREE.Mesh(
        new THREE.PlaneGeometry(dim, dim),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      disk.rotation.x = -Math.PI / 2;
      grp.add(disk);
    });

    // ---- H. Portrait-Adaptive Camera + Unified Cohesive Mobile Bottom Console ----
    const SOLAR_TARGET = new THREE.Vector3(0, -4, 0);
    function computeHeroCam() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      return aspect < 0.85 ? new THREE.Vector3(0, 165, 236) : new THREE.Vector3(0, 68, 178);
    }

    GX.SOLAR_HOME.copy(computeHeroCam());
    camera.position.copy(GX.SOLAR_HOME);
    controls.target.copy(SOLAR_TARGET);
    controls.update();

    let heroFly = null;
    function flyToPose(camVec, tgtVec) {
      controls.dispatchEvent({ type: 'start' });
      heroFly = { cam: camVec.clone(), tgt: tgtVec.clone() };
    }
    controls.addEventListener('start', () => { heroFly = null; });

    // Compact Top Live Telemetry Pill
    const telPill = document.createElement('div');
    telPill.id = 'gx-mob-telemetry';
    telPill.innerHTML = `<strong id="gxMobZone">SOLAR SYSTEM</strong> · <span id="gxMobTgt">Panoramic</span> · <span id="gxMobFps" class="fps">60 FPS</span>`;
    document.body.appendChild(telPill);

    // Quick-Jump Spotlight Search Palette
    const cmdOverlay = document.createElement('div');
    cmdOverlay.id = 'gx-cmd-overlay';
    cmdOverlay.innerHTML = `
      <div id="gx-cmd-box">
        <input id="gx-cmd-input" type="search" placeholder="Fly to planet, black hole, galaxy…" autocomplete="off" />
        <div id="gx-cmd-list"></div>
      </div>
    `;
    document.body.appendChild(cmdOverlay);
    const cmdInput = cmdOverlay.querySelector('#gx-cmd-input');
    const cmdList = cmdOverlay.querySelector('#gx-cmd-list');
    function renderCmdList() {
      const q = cmdInput.value.trim().toLowerCase();
      const hits = catalog.filter((c) => !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q)).slice(0, 12);
      cmdList.innerHTML = '';
      hits.forEach((it) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'gx-cmd-item';
        b.innerHTML = `<span>${it.name}</span><small>${it.zone.toUpperCase()}</small>`;
        b.addEventListener('click', () => { cmdOverlay.classList.remove('open'); GX.selectObject(it.mesh); });
        cmdList.appendChild(b);
      });
    }
    function openCmd() {
      toolsSheet.classList.remove('open');
      cmdOverlay.classList.add('open'); cmdInput.value = ''; renderCmdList();
      setTimeout(() => cmdInput.focus(), 20);
    }
    cmdOverlay.addEventListener('click', (e) => { if (e.target === cmdOverlay) cmdOverlay.classList.remove('open'); });
    cmdInput.addEventListener('input', renderCmdList);

    // Cinema Exit Button
    const exitCinemaBtn = document.createElement('button');
    exitCinemaBtn.id = 'gx-cinema-exit'; exitCinemaBtn.type = 'button'; exitCinemaBtn.textContent = '✕ Exit Cinema';
    document.body.appendChild(exitCinemaBtn);
    const toggleCinema = () => {
      toolsSheet.classList.remove('open');
      document.body.classList.toggle('gx-cinema-mode');
    };
    exitCinemaBtn.addEventListener('click', toggleCinema);

    // Sleek Slide-Up Tools Sheet (houses Grid, Quality, Constellations, Size Compare, Fullscreen, Cinema)
    const toolsSheet = document.createElement('aside');
    toolsSheet.id = 'gx-mob-tools';
    toolsSheet.innerHTML = `
      <div class="gx-tools-head">
        <span>Space View Tools &amp; Graphics</span>
        <button id="gxToolsClose" class="gx-tools-close" type="button" aria-label="Close tools">&times;</button>
      </div>
      <div class="gx-tools-grid">
        <button id="gxToolQuality" class="gx-tool-chip active" type="button">Graphics: Smooth 60</button>
        <button id="gxToolGrid" class="gx-tool-chip" type="button">Gravity Grid</button>
        <button id="gxToolConst" class="gx-tool-chip" type="button">Constellations</button>
        <button id="gxToolCompare" class="gx-tool-chip" type="button">Size Comparator</button>
        <button id="gxToolFullscreen" class="gx-tool-chip" type="button">Fullscreen</button>
        <button id="gxToolCinema" class="gx-tool-chip" type="button">Cinema Mode</button>
      </div>
    `;
    document.body.appendChild(toolsSheet);

    toolsSheet.querySelector('#gxToolsClose').addEventListener('click', () => toolsSheet.classList.remove('open'));
    const toolQualBtn = toolsSheet.querySelector('#gxToolQuality');
    toolQualBtn.addEventListener('click', () => {
      if (typeof GX.cycleQuality === 'function') {
        const lbl = GX.cycleQuality();
        toolQualBtn.textContent = `Graphics: ${lbl}`;
      }
    });
    toolsSheet.querySelector('#gxToolGrid').addEventListener('click', (e) => {
      if (typeof GX.toggleGrid === 'function') e.currentTarget.classList.toggle('active', GX.toggleGrid());
    });
    toolsSheet.querySelector('#gxToolConst').addEventListener('click', (e) => {
      if (typeof GX.toggleConstellations === 'function') e.currentTarget.classList.toggle('active', GX.toggleConstellations());
    });
    toolsSheet.querySelector('#gxToolCompare').addEventListener('click', () => {
      toolsSheet.classList.remove('open');
      if (typeof GX.openSizeComparator === 'function') GX.openSizeComparator();
    });
    toolsSheet.querySelector('#gxToolFullscreen').addEventListener('click', () => {
      toolsSheet.classList.remove('open');
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    toolsSheet.querySelector('#gxToolCinema').addEventListener('click', toggleCinema);

    // Unified 2-Row Cohesive Dark-Glass Bottom Console with Matching Custom SVG Icons!
    const earthRef = planets.find((p) => p.mesh?.userData?.name === 'Earth');
    const marsRef  = planets.find((p) => p.mesh?.userData?.name === 'Mars');
    const venusRef = planets.find((p) => p.mesh?.userData?.name === 'Venus');
    let autoCruise = false;

    const dockWrap = document.createElement('nav');
    dockWrap.id = 'gx-mob-dock-wrap';
    dockWrap.setAttribute('aria-label', 'Universal Space Controls');
    dockWrap.innerHTML = `
      <div class="gx-mob-strip">
        <button class="gx-mob-chip active" type="button" data-q="overview">Overview</button>
        <button class="gx-mob-chip" type="button" data-q="earth">Earth</button>
        <button class="gx-mob-chip" type="button" data-q="saturn">Saturn</button>
        <button class="gx-mob-chip" type="button" data-q="sgr">Sgr A*</button>
        <button class="gx-mob-chip" type="button" data-q="andro">Andromeda</button>
        <button class="gx-mob-chip" type="button" data-q="time">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
          Time
        </button>
        <button class="gx-mob-chip" type="button" data-q="orbit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
          Orbit
        </button>
        <button class="gx-mob-chip" type="button" data-q="jump">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
          Search
        </button>
        <button class="gx-mob-chip" type="button" data-q="tools">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2"/></svg>
          Tools
        </button>
      </div>
      <div class="gx-mob-dock">
        <button class="gx-dock-tab active" type="button" data-zone="solar">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.8"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-24 12 12)"/></svg>
          <span>Solar</span>
        </button>
        <button class="gx-dock-tab" type="button" data-zone="galaxy">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M12 10c2.2-4.2 7.5-4 8.5 0.5-1 5.5-7 8.5-12.5 5.5"/><path d="M12 14c-2.2 4.2-7.5 4-8.5-0.5 1-5.5 7-8.5 12.5-5.5"/></svg>
          <span>Milky Way</span>
        </button>
        <button class="gx-dock-tab" type="button" data-zone="bh">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity="0.2"/><ellipse cx="12" cy="12" rx="10.2" ry="3.2"/><path d="M7.5 9.2a5.2 5.2 0 0 1 9 0"/></svg>
          <span>Black Hole</span>
        </button>
        <button class="gx-dock-tab" type="button" data-zone="universe">
          <svg viewBox="0 0 24 24"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><circle cx="18.5" cy="5.5" r="1.2"/><circle cx="5.5" cy="18.5" r="1.2"/></svg>
          <span>Galaxies</span>
        </button>
        <a class="gx-dock-tab earth-tab" href="./earth.html">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/><path d="M5 7.5h14"/><path d="M5 16.5h14"/></svg>
          <span>Live Earth</span>
        </a>
      </div>
    `;
    document.body.appendChild(dockWrap);

    const dockTabs = dockWrap.querySelectorAll('.gx-dock-tab[data-zone]');
    function syncDockHighlight(z) {
      dockTabs.forEach((t) => t.classList.toggle('active', t.dataset.zone === z));
    }

    dockWrap.querySelector('.gx-mob-strip').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-q]');
      if (!b) return;
      const q = b.dataset.q;

      if (q === 'time') {
        toolsSheet.classList.remove('open');
        if (typeof GX.toggleTimeBar === 'function') {
          const isOpen = GX.toggleTimeBar();
          b.classList.toggle('active', isOpen);
        }
        return;
      }
      if (q === 'orbit') {
        autoCruise = !autoCruise;
        controls.autoRotate = autoCruise;
        controls.autoRotateSpeed = 0.55;
        b.classList.toggle('active', autoCruise);
        return;
      }
      if (q === 'jump') { openCmd(); return; }
      if (q === 'tools') {
        if (typeof GX.toggleTimeBar === 'function') {
          GX.toggleTimeBar(false);
          dockWrap.querySelector('button[data-q="time"]')?.classList.remove('active');
        }
        if (typeof GX.getQualityLabel === 'function') {
          toolQualBtn.textContent = `Graphics: ${GX.getQualityLabel()}`;
        }
        const open = toolsSheet.classList.toggle('open');
        b.classList.toggle('active', open);
        return;
      }

      toolsSheet.classList.remove('open');
      dockWrap.querySelectorAll('.gx-mob-chip').forEach((x) => {
        if (!['time', 'orbit', 'tools'].includes(x.dataset.q)) x.classList.remove('active');
      });
      b.classList.add('active');

      if (q === 'overview') {
        syncDockHighlight('solar');
        GX.setZone('solar', computeHeroCam());
        flyToPose(computeHeroCam(), SOLAR_TARGET);
      } else if (q === 'earth' && earthRef) GX.selectObject(earthRef.mesh);
      else if (q === 'saturn' && saturnPlanetRef) GX.selectObject(saturnPlanetRef.mesh);
      else if (q === 'sgr' && GX.sgrHit) { syncDockHighlight('bh'); GX.selectObject(GX.sgrHit); }
      else if (q === 'andro' && GX.androHit) { syncDockHighlight('universe'); GX.selectObject(GX.androHit); }
    });

    dockTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        toolsSheet.classList.remove('open');
        const z = tab.dataset.zone;
        syncDockHighlight(z);
        if (z === 'solar') {
          GX.setZone('solar', computeHeroCam());
          flyToPose(computeHeroCam(), SOLAR_TARGET);
        } else if (z === 'galaxy') {
          document.getElementById('btnGalaxy')?.click();
          if (GX.getState().activeZone !== 'galaxy') GX.setZone('galaxy');
        } else if (z === 'bh') {
          if (GX.sgrHit) GX.selectObject(GX.sgrHit);
          else document.getElementById('btnBH')?.click();
        } else if (z === 'universe') {
          document.getElementById('btnUniverse')?.click();
          if (GX.getState().activeZone !== 'universe') GX.setZone('universe');
        }
      });
    });

    // Sweep away any legacy ghost bottom buttons after initial DOM settle
    setTimeout(hideLegacyBottomGhosts, 120);
    setTimeout(hideLegacyBottomGhosts, 800);

    // ---- I. Smart Mobile Label Declutter (Keeps Distant Galaxy Labels OFF the Sun!) ----
    const sunProj = new THREE.Vector3();
    function declutterLabels() {
      const state = GX.getState();
      if (!state.labelsOn || state.activeZone !== 'solar') return;
      const camDist = camera.position.length();
      const showMicro = camDist < 85 || Boolean(state.trackedObj);
      const visibleRects = [];

      // Project Sun screen coordinates so background galaxies never paste text over the Sun
      sunProj.set(0, 0, 0).project(camera);
      const sunX = (sunProj.x * 0.5 + 0.5) * window.innerWidth;
      const sunY = (-sunProj.y * 0.5 + 0.5) * window.innerHeight;
      const maxLabelY = window.innerHeight - 135;

      for (let i = 0; i < labelItems.length; i++) {
        const item = labelItems[i];
        if (item.zone !== 'solar') continue;
        const el = item.el;
        if (el.style.display === 'none') continue;
        const txt = el.textContent.trim().toLowerCase();
        const isMicro = item.zoomDetail || txt === 'iss' || txt === 'jwst' || txt.includes('voyager') || txt.includes('halley');
        if (isMicro && !showMicro) { el.style.display = 'none'; continue; }

        const x = parseFloat(el.style.left);
        let y = parseFloat(el.style.top);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

        // Hide labels drifting behind the bottom dock or distant galaxy labels crossing the Sun disc
        if (y > maxLabelY) { el.style.display = 'none'; continue; }
        if (item.isBgGal && Math.hypot(x - sunX, y - sunY) < 95) {
          el.style.display = 'none';
          continue;
        }

        const halfW = Math.max(30, txt.length * 3.1 + 8);
        const boxH = 20;
        for (let pass = 0; pass < 4; pass++) {
          let collided = false;
          for (let j = 0; j < visibleRects.length; j++) {
            const r = visibleRects[j];
            if (Math.abs(x - r.x) < (halfW + r.halfW) && Math.abs(y - r.y) < boxH) {
              y = (y <= r.y) ? (r.y - boxH) : (r.y + boxH);
              collided = true;
            }
          }
          if (!collided) break;
        }
        el.style.top = `${y}px`;
        visibleRects.push({ x, y, halfW });
      }
    }

    // ---- J. Per-Frame Physical Shader & Telemetry Loop ----
    const tmpPos = new THREE.Vector3();
    const tmpSun = new THREE.Vector3();
    const mobZoneEl = document.getElementById('gxMobZone');
    const mobTgtEl = document.getElementById('gxMobTgt');
    const mobFpsEl = document.getElementById('gxMobFps');
    let fpsFrames = 0, fpsLast = performance.now();

    GX.hooks.push((dt) => {
      const now = performance.now();
      const state = GX.getState();
      const paused = state.paused;

      starfieldMat.uniforms.uTime.value += dt;
      starfieldMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      if (mwShaderMat) mwShaderMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();

      const pulse = 82 + Math.sin(now * 0.0016) * 3.0;
      sunBigHalo.scale.set(pulse, pulse, 1);
      sunStreak.material.opacity = 0.32 + Math.sin(now * 0.0022) * 0.05;

      if (!paused && state.activeZone === 'solar') {
        const pAttr = solarWind.pts.geometry.attributes.position;
        for (let i = 0; i < solarWind.count; i++) {
          solarWind.radii[i] += solarWind.speeds[i] * dt;
          if (solarWind.radii[i] > 80) solarWind.radii[i] = 12;
          const rad = solarWind.radii[i];
          pAttr.setXYZ(i, solarWind.dirs[i * 3] * rad, solarWind.dirs[i * 3 + 1] * rad, solarWind.dirs[i * 3 + 2] * rad);
        }
        pAttr.needsUpdate = true;
      }

      if (earthRef) {
        earthRef.mesh.getWorldPosition(tmpPos);
        tmpSun.copy(tmpPos).negate().normalize();
        if (physicalEarthMat) {
          physicalEarthMat.uniforms.uSunDir.value.copy(tmpSun);
          if (earthRef.cloudMesh) {
            const relRot = (earthRef.cloudMesh.rotation.y - earthRef.mesh.rotation.y) / (Math.PI * 2);
            physicalEarthMat.uniforms.uCloudShift.value = ((relRot % 1) + 1) % 1;
          }
        }
        if (earthCloudMat) earthCloudMat.uniforms.uSunDir.value.copy(tmpSun);
        if (physicalEarthAtmoMat) physicalEarthAtmoMat.uniforms.uSunDir.value.copy(tmpSun);
      }
      if (earthAuroraMat) earthAuroraMat.uniforms.uTime.value += dt;
      if (marsRef && marsAtmoMat) {
        marsRef.mesh.getWorldPosition(tmpPos);
        marsAtmoMat.uniforms.uSunDir.value.copy(tmpPos).negate().normalize();
      }
      if (venusRef && venusAtmoMat) {
        venusRef.mesh.getWorldPosition(tmpPos);
        venusAtmoMat.uniforms.uSunDir.value.copy(tmpPos).negate().normalize();
      }
      if (saturnRingShadowMat && saturnPlanetRef) {
        saturnPlanetRef.mesh.getWorldPosition(tmpPos);
        saturnRingShadowMat.uniforms.uPlanetPos.value.copy(tmpPos);
      }

      planets.forEach((p) => {
        if (p.incl) p.group.position.y = Math.sin(p.angle) * Math.sin(p.incl) * p.dist;
      });
      if (!paused && rockyBelt) rockyBelt.rotation.y += 0.00032;

      if (heroFly) {
        camera.position.lerp(heroFly.cam, 0.09);
        controls.target.lerp(heroFly.tgt, 0.09);
        if (camera.position.distanceTo(heroFly.cam) < 0.8 && controls.target.distanceTo(heroFly.tgt) < 0.8) {
          camera.position.copy(heroFly.cam);
          controls.target.copy(heroFly.tgt);
          heroFly = null;
        }
      }

      fpsFrames++;
      if (now - fpsLast >= 400) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
        fpsFrames = 0; fpsLast = now;
        if (mobFpsEl) mobFpsEl.textContent = `${fps} FPS`;
        if (mobZoneEl) {
          mobZoneEl.textContent = state.activeZone === 'solar' ? 'SOLAR SYSTEM' : state.activeZone === 'galaxy' ? 'MILKY WAY' : 'DEEP UNIVERSE';
        }
        if (mobTgtEl) {
          mobTgtEl.textContent = state.trackedObj && state.selectedData?.name ? state.selectedData.name.slice(0, 16) : 'Free Orbit';
        }
      }

      queueMicrotask(declutterLabels);
    });

    window.addEventListener('resize', () => {
      GX.SOLAR_HOME.copy(computeHeroCam());
      hideLegacyBottomGhosts();
    });
  });
})();
