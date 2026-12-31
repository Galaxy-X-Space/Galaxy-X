 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Cohesive Dark-Glass Mobile Console, Tools Sheet & Crisp Telemetry Labels CSS
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010206 !important; }
    .space-label {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px !important;
      border-radius: 6px !important;
      background: rgba(3, 8, 20, 0.66) !important;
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
      background: rgba(5, 12, 28, 0.56) !important;
    }
    .space-label.gal::before { background: #a5b4fc; box-shadow: 0 0 7px rgba(165, 180, 252, 0.9); }
    .space-label.bh { border-color: rgba(245, 158, 11, 0.58) !important; color: #fcd34d !important; }
    .space-label.bh::before { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.95); }
    .space-label.scope-lbl {
      border-color: rgba(250, 204, 21, 0.55) !important;
      color: #fef08a !important;
      background: rgba(22, 16, 4, 0.70) !important;
      font-size: 0.59rem !important;
    }
    .space-label.scope-lbl::before { background: #facc15; box-shadow: 0 0 7px rgba(250, 204, 21, 0.95); }

    /* Hide legacy overlapping toolbars, hints & ghost FAB buttons */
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
      width: min(470px, 100%);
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
    .gx-mob-chip.scope-chip {
      border-color: rgba(250, 204, 21, 0.36);
      color: #fef08a;
    }
    .gx-mob-chip.scope-chip.active {
      background: linear-gradient(135deg, #d97706, #b45309);
      border-color: #fde047;
      color: #ffffff;
    }
    .gx-mob-chip svg {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }

    /* Cohesive 5-Tab Dark-Glass Navigation Dock with Uniform Vector SVG Icons */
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
    .gx-dock-tab.earth-tab { color: #34d399; }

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
      gap: 7px;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(5, 12, 26, 0.82);
      border: 1px solid rgba(56, 189, 248, 0.28);
      font: 600 0.64rem ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #bae6fd;
      pointer-events: none;
      white-space: nowrap;
      max-width: calc(100vw - 20px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #gx-mob-telemetry strong { color: #ffffff; }
    #gx-mob-telemetry .fps { color: #34d399; }
    #gx-mob-telemetry .nasa-badge { color: #facc15; }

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
    const maxAniso = Math.min(8, renderer.capabilities?.getMaxAnisotropy?.() || 4);

    // =========================================================================
    // 1. REAL NASA / ESA / HUBBLE / JWST TEXTURE STREAMING ENGINE (CORS-SAFE)
    // =========================================================================
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    let realAssetsLoaded = 0;
    function updateNasaBadge() {
      const b = document.getElementById('gxNasaTag');
      if (b) b.textContent = realAssetsLoaded >= 6 ? 'NASA HD' : `HD ${realAssetsLoaded}`;
    }

    function loadRealTexture(urls, { srgb = true, wrapRepeat = false, onLoad } = {}) {
      const list = Array.isArray(urls) ? urls : [urls];
      let idx = 0;
      function tryNext() {
        if (idx >= list.length) return;
        const url = list[idx++];
        texLoader.load(
          url,
          (tex) => {
            if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            tex.generateMipmaps = true;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            if (wrapRepeat) {
              tex.wrapS = THREE.RepeatWrapping;
              tex.wrapT = THREE.ClampToEdgeWrapping;
            }
            tex.needsUpdate = true;
            realAssetsLoaded++;
            updateNasaBadge();
            if (typeof onLoad === 'function') onLoad(tex);
          },
          undefined,
          () => tryNext()
        );
      }
      tryNext();
    }

    // Verified CORS-enabled Real NASA / ESA / Hubble / JWST Image Sources
    const T_THREE = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/';
    const T_PLANETS = 'https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/';
    const T_ESO_MW = [
      'https://cdn.jsdelivr.net/gh/ViperiaStudios/solar-system-explorer@main/Assets/SolarExplorer/Resources/Textures/eso0932a_milky_way.jpg',
      'https://cdn.eso.org/images/screen/eso0932a.jpg'
    ];
    const T_ASTRO = {
      andromeda: ['https://images-assets.nasa.gov/image/PIA04921/PIA04921~medium.jpg'],
      whirlpool: ['https://upload.wikimedia.org/wikipedia/commons/1/11/Messier51.jpg'],
      orion:     ['https://images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg'],
      carina:    ['https://images-assets.nasa.gov/image/carina_nebula/carina_nebula~medium.jpg'],
      helix:     ['https://images-assets.nasa.gov/image/PIA15658/PIA15658~medium.jpg']
    };

    // ---- A. Calibrated Cinema Lighting & Clean Legacy Dots ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010206);
      }
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.rotateSpeed = isPhone ? 0.72 : 0.85;

      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.56;
          obj.color.setHex(0xc8deff);
          obj.groundColor.setHex(0x142238);
        } else if (obj.isPointLight) {
          obj.intensity = 7.6;
          obj.color.setHex(0xfff7e8);
        }
        if (obj.isPoints && obj.geometry?.attributes?.position?.count >= 4000) {
          obj.visible = false;
        }
      });
      scene.add(new THREE.AmbientLight(0x88b2e8, 0.22));
    } catch {}

    // ---- B. Real ESO 360° Milky Way Panorama Sky Dome + 10,500-Star GPU Blackbody Starfield ----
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
        const inGal = i < count * 0.46;
        const theta = r() * Math.PI * 2;
        const phi = inGal
          ? Math.PI / 2 + ((r() + r() + r()) / 3 - 0.5) * 0.54 + Math.sin(theta + 0.4) * 0.32
          : Math.acos(2 * r() - 1);
        pos[i * 3]     = rad * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = rad * Math.cos(phi);
        pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
        sz[i] = 1.1 + Math.pow(r(), 4.1) * 6.0;
        ph[i] = r() * Math.PI * 2;
        const sp = spectral[Math.min(spectral.length - 1, Math.floor(Math.pow(r(), 0.85) * spectral.length))];
        const bright = 0.42 + Math.pow(r(), 1.4) * 0.74;
        col[i * 3] = sp[0] * bright; col[i * 3 + 1] = sp[1] * bright; col[i * 3 + 2] = sp[2] * bright;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) } },
        vertexShader: `
          attribute vec3 aColor; attribute float aSize; attribute float aPhase;
          uniform float uTime; uniform float uPixelRatio;
          varying vec3 vColor; varying float vTwinkle;
          void main() {
            vColor = aColor;
            vTwinkle = 0.88 + 0.12 * sin(uTime * 1.8 + aPhase);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(aSize * uPixelRatio, 1.1, 11.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vColor; varying float vTwinkle;
          void main() {
            vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
            float core = exp(-d * d * 42.0);
            float halo = exp(-d * d * 11.0) * 0.34;
            float intensity = (core + halo) * vTwinkle;
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.55) * intensity, intensity);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const pts = new THREE.Points(g, mat);
      pts.frustumCulled = false;
      scene.add(pts);

      const heroCount = isPhone ? 65 : 120;
      const hPos = new Float32Array(heroCount * 3), hCol = new Float32Array(heroCount * 3);
      for (let i = 0; i < heroCount; i++) {
        const rad = 11800 + r() * 2800, theta = r() * Math.PI * 2, phi = Math.acos(2 * r() - 1);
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
        size: 130, map: spikeTex, vertexColors: true,
        transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
      })));
      return mat;
    })();

    // Fast fallback sky dome replaced seamlessly by the REAL ESO 360° Milky Way Photograph!
    function makeFallbackSkyTex() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, '#010206'); g.addColorStop(0.5, '#071022'); g.addColorStop(1.0, '#010206');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const skyDomeMat = new THREE.ShaderMaterial({
      uniforms: { uSky: { value: makeFallbackSkyTex() }, uExposure: { value: 0.88 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform sampler2D uSky; uniform float uExposure; varying vec2 vUv;
        void main() {
          vec3 col = texture2D(uSky, vUv).rgb;
          // Deepen dark sky contrast while preserving real ESO Milky Way dust lanes & core glow
          col = pow(max(col, 0.0), vec3(1.18)) * uExposure;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide, depthWrite: false
    });

    let skyDome = scene.children.find((c) => c.isMesh && c.geometry?.parameters?.radius > 10000);
    if (!skyDome) {
      skyDome = new THREE.Mesh(new THREE.SphereGeometry(17200, 40, 28), skyDomeMat);
      scene.add(skyDome);
    } else {
      skyDome.material = skyDomeMat;
    }
    skyDome.rotation.set(-0.08, 0.6, 0.36);

    loadRealTexture(T_ESO_MW, {
      srgb: true, wrapRepeat: true,
      onLoad: (tex) => { skyDomeMat.uniforms.uSky.value = tex; }
    });

    // ---- C. Blazing Sun Corona + Anamorphic Streak + 3D Solar Wind + Twin Comets ----
    solarGroup.rotation.set(0, 0, 0);
    if (sunMesh) sunMesh.scale.setScalar(1.24);

    function makeSolarCoronaFlareTex() {
      const size = 512, r = rng(9095);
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
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    if (sunCorona && sunCorona.material) {
      sunCorona.material.map = makeSolarCoronaFlareTex();
      sunCorona.material.opacity = 0.96;
      sunCorona.material.needsUpdate = true;
      sunCorona.scale.set(48, 48, 1);
    }

    const sunBigHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xff9e2c, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunBigHalo.scale.set(80, 80, 1);
    solarGroup.add(sunBigHalo);

    const solarWind = (() => {
      const count = isPhone ? 180 : 340, r = rng(5512);
      const pos = new Float32Array(count * 3), dirs = new Float32Array(count * 3);
      const radii = new Float32Array(count), speeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const theta = r() * Math.PI * 2, yOff = (r() - 0.5) * 0.34;
        const len = Math.hypot(Math.cos(theta), yOff, Math.sin(theta));
        dirs[i * 3] = Math.cos(theta) / len; dirs[i * 3 + 1] = yOff / len; dirs[i * 3 + 2] = Math.sin(theta) / len;
        radii[i] = 12 + r() * 68; speeds[i] = 8 + r() * 14;
        pos[i * 3] = dirs[i * 3] * radii[i]; pos[i * 3 + 1] = dirs[i * 3 + 1] * radii[i]; pos[i * 3 + 2] = dirs[i * 3 + 2] * radii[i];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        color: 0xffd27d, size: 0.92, map: starSpriteTex,
        transparent: true, opacity: 0.40, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      solarGroup.add(pts);
      return { pts, dirs, radii, speeds, count };
    })();

    // =========================================================================
    // 2. REAL ORIGINAL NASA BLUE MARBLE + BLACK MARBLE + MODIS EARTH SHADER
    // =========================================================================
    function makeTinyFallbackTex(hex) {
      const c = document.createElement('canvas'); c.width = 4; c.height = 4;
      const ctx = c.getContext('2d'); ctx.fillStyle = hex; ctx.fillRect(0, 0, 4, 4);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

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
            float dayMask = smoothstep(-0.34, 0.34, sunDot);
            float sunsetBand = exp(-pow((sunDot + 0.04) / 0.24, 2.0));
            vec3 col = mix(uDayCol, uSunsetCol, sunsetBand * 0.62);
            gl_FragColor = vec4(col * (1.05 + sunsetBand * 0.35), rim * dayMask * uIntensity);
          }
        `,
        side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      return { mesh: new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 40), mat), mat };
    }

    function upgradeRealNasaEarth(earthPlanet) {
      const initDay = earthPlanet.mesh.material?.map || makeTinyFallbackTex('#144a84');
      const initNight = makeTinyFallbackTex('#000000');
      const initSpec = makeTinyFallbackTex('#555555');
      const initNorm = makeTinyFallbackTex('#8080ff');
      const initCloud = makeTinyFallbackTex('rgba(0,0,0,0)');

      physicalEarthMat = new THREE.ShaderMaterial({
        uniforms: {
          uDay: { value: initDay },
          uNight: { value: initNight },
          uSpec: { value: initSpec },
          uNormal: { value: initNorm },
          uClouds: { value: initCloud },
          uCloudShift: { value: 0 },
          uHasRealMaps: { value: 0.0 },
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
          uniform sampler2D uNormal; uniform sampler2D uClouds;
          uniform float uCloudShift; uniform float uHasRealMaps; uniform vec3 uSunDir;
          varying vec2 vUv; varying vec3 vWorldNormal; varying vec3 vWorldPos;

          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 L = normalize(uSunDir);
            vec3 V = normalize(cameraPosition - vWorldPos);

            // Real NASA normal-map topographic slope shading on mountains!
            vec3 nMap = texture2D(uNormal, vUv).rgb * 2.0 - 1.0;
            float slopeBoost = (nMap.r * 0.22 + nMap.g * 0.16) * uHasRealMaps;

            float ndl = dot(N, L);
            float litNdl = ndl + slopeBoost * smoothstep(-0.08, 0.45, ndl);

            vec3 dayCol = texture2D(uDay, vUv).rgb;
            vec3 nightRaw = texture2D(uNight, vUv).rgb;
            float oceanMask = texture2D(uSpec, vUv).r;

            // Synchronized real MODIS cloud shadows on oceans & continents
            vec2 cUv = vec2(fract(vUv.x - uCloudShift - 0.0022), clamp(vUv.y + 0.0018, 0.0, 1.0));
            vec4 cSample = texture2D(uClouds, cUv);
            float cloudAlpha = max(cSample.a, cSample.r) * uHasRealMaps;
            float cloudShadow = 1.0 - cloudAlpha * 0.34;

            float dayFactor = smoothstep(-0.16, 0.24, ndl);
            vec3 litDay = dayCol * (max(litNdl, 0.0) * 1.32 + 0.07) * cloudShadow;

            // Dual-lobe Ocean Sun-Glint (silvery sea sheen + sharp specular sun sparkle!)
            vec3 H = normalize(L + V);
            float ndh = max(dot(N, H), 0.0);
            float broadSheen = pow(ndh, 14.0) * 0.30;
            float tightGlint = pow(ndh, 74.0) * 0.88;
            float glintMask = oceanMask * smoothstep(-0.05, 0.26, ndl) * cloudShadow;
            litDay += vec3(0.92, 0.96, 1.0) * broadSheen * glintMask + vec3(1.0, 0.94, 0.82) * tightGlint * glintMask;

            // Warm golden-amber sunset twilight scattering band along terminator
            float twilight = exp(-pow((ndl + 0.02) / 0.12, 2.0));
            vec3 twilightGlow = vec3(1.0, 0.44, 0.14) * twilight * 0.34;

            // Real NASA Black Marble City Lights (warm golden boost!)
            vec3 goldenCities = nightRaw * vec3(1.22, 0.92, 0.56) * 2.25;
            float cityMask = smoothstep(0.18, -0.14, ndl);
            vec3 litNight = dayCol * 0.048;

            // Crisp Rayleigh blue atmospheric limb scatter
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
            vec3 atmoRim = mix(vec3(0.16, 0.44, 0.94), vec3(0.50, 0.84, 1.0), dayFactor) * fresnel * (0.24 + 0.78 * dayFactor);

            gl_FragColor = vec4(mix(litNight, litDay, dayFactor) + goldenCities * cityMask + twilightGlow + atmoRim, 1.0);
          }
        `
      });

      // Stream all 5 REAL NASA Earth textures in parallel!
      loadRealTexture(T_THREE + 'earth_atmos_2048.jpg', {
        srgb: true, wrapRepeat: true,
        onLoad: (t) => { physicalEarthMat.uniforms.uDay.value = t; physicalEarthMat.uniforms.uHasRealMaps.value = 1.0; }
      });
      loadRealTexture(T_THREE + 'earth_lights_2048.png', {
        srgb: true, wrapRepeat: true,
        onLoad: (t) => { physicalEarthMat.uniforms.uNight.value = t; }
      });
      loadRealTexture(T_THREE + 'earth_specular_2048.jpg', {
        srgb: false, wrapRepeat: true,
        onLoad: (t) => { physicalEarthMat.uniforms.uSpec.value = t; }
      });
      loadRealTexture(T_THREE + 'earth_normal_2048.jpg', {
        srgb: false, wrapRepeat: true,
        onLoad: (t) => { physicalEarthMat.uniforms.uNormal.value = t; }
      });

      earthPlanet.mesh.children.forEach((ch) => { if (ch.isMesh && ch.material?.isShaderMaterial) ch.visible = false; });
      earthPlanet.group.children.forEach((ch) => {
        if (ch.isMesh && ch !== earthPlanet.mesh && ch !== earthPlanet.cloudMesh && ch.material?.isShaderMaterial) ch.visible = false;
      });
      earthPlanet.mesh.material = physicalEarthMat;

      if (earthPlanet.cloudMesh) {
        earthCloudMat = new THREE.ShaderMaterial({
          uniforms: { uClouds: { value: initCloud }, uSunDir: { value: new THREE.Vector3(-1, 0, 0) } },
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
              float a = max(c.a, c.r);
              if (a < 0.04) discard;
              float ndl = dot(normalize(vWorldNormal), normalize(uSunDir));
              float dayF = smoothstep(-0.16, 0.25, ndl);
              float sunset = exp(-pow((ndl + 0.02) / 0.12, 2.0));
              vec3 col = mix(vec3(0.06, 0.09, 0.15), vec3(1.0, 0.99, 0.98), dayF) + vec3(1.0, 0.50, 0.20) * sunset * 0.44;
              gl_FragColor = vec4(col, a * (0.28 + 0.64 * dayF));
            }
          `,
          transparent: true, depthWrite: false
        });
        earthPlanet.cloudMesh.material = earthCloudMat;
        loadRealTexture(T_THREE + 'earth_clouds_1024.png', {
          srgb: true, wrapRepeat: true,
          onLoad: (t) => {
            earthCloudMat.uniforms.uClouds.value = t;
            physicalEarthMat.uniforms.uClouds.value = t;
          }
        });
      }

      // Upgrade Earth's orbiting Moon with real NASA LRO 1024px photograph!
      earthPlanet.pivots.forEach((pv) => {
        pv.grp.traverse((child) => {
          if (child.isMesh && child.geometry?.type === 'SphereGeometry' && child.material?.isMeshStandardMaterial) {
            loadRealTexture(T_THREE + 'moon_1024.jpg', {
              srgb: true, wrapRepeat: true,
              onLoad: (t) => {
                child.material.map = t;
                child.material.bumpMap = t;
                child.material.bumpScale = 0.04;
                child.material.roughness = 0.92;
                child.material.needsUpdate = true;
              }
            });
          }
        });
      });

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

    // ---- D. REAL NASA / HUBBLE / JWST SEAMLESS GALAXY & NEBULA PHOTO SHADER ----
    function makeSeamlessAstroPhotoMat(initialTex, tintHex = 0xffffff, boost = 1.22) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: initialTex },
          uTint: { value: new THREE.Color(tintHex) },
          uBoost: { value: boost }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: `
          uniform sampler2D uMap; uniform vec3 uTint; uniform float uBoost;
          varying vec2 vUv;
          void main() {
            vec2 d = (vUv - 0.5) * 2.0;
            float r = length(d);
            if (r > 1.0) discard;
            vec3 tex = texture2D(uMap, vUv).rgb;
            float luma = dot(tex, vec3(0.299, 0.587, 0.114));
            // Smooth circular edge vignette + clean black-sky alpha extraction (ZERO square borders!)
            float edgeFade = smoothstep(1.0, 0.42, r);
            float skyCut = smoothstep(0.055, 0.32, luma);
            float alpha = edgeFade * skyCut;
            if (alpha < 0.01) discard;
            vec3 col = pow(max(tex, 0.0), vec3(1.06)) * uTint * uBoost;
            gl_FragColor = vec4(col * alpha, alpha);
          }
        `,
        side: THREE.DoubleSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
    }

    // Fallback spiral texture while real Hubble/NASA photo streams in
    function makeSpiralFallbackTex(coreHex, armHex, seed = 42) {
      const s = 256, r = rng(seed);
      const c = document.createElement('canvas'); c.width = s; c.height = s;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 122);
      g.addColorStop(0, '#fffef4'); g.addColorStop(0.18, coreHex); g.addColorStop(0.55, armHex); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const matAndroReal = makeSeamlessAstroPhotoMat(makeSpiralFallbackTex('#ffe8b8', 'rgba(130,175,255,0.5)', 3101), 0xfff6eb, 1.32);
    const matWhirlReal = makeSeamlessAstroPhotoMat(makeSpiralFallbackTex('#fff0cc', 'rgba(116,182,255,0.5)', 3102), 0xf5f9ff, 1.28);
    const matOrionReal = makeSeamlessAstroPhotoMat(makeSpiralFallbackTex('#ffd2e6', 'rgba(147,197,253,0.45)', 3103), 0xfff0fa, 1.25);
    const matCarinaReal = makeSeamlessAstroPhotoMat(makeSpiralFallbackTex('#ffcf8a', 'rgba(96,165,250,0.45)', 3104), 0xfff4e6, 1.22);

    loadRealTexture(T_ASTRO.andromeda, { srgb: true, onLoad: (t) => { matAndroReal.uniforms.uMap.value = t; } });
    loadRealTexture(T_ASTRO.whirlpool, { srgb: true, onLoad: (t) => { matWhirlReal.uniforms.uMap.value = t; } });
    loadRealTexture(T_ASTRO.orion,     { srgb: true, onLoad: (t) => { matOrionReal.uniforms.uMap.value = t; } });
    loadRealTexture(T_ASTRO.carina,    { srgb: true, onLoad: (t) => { matCarinaReal.uniforms.uMap.value = t; } });

    // Upgrade 3D Milky Way with 20,000-Star GPU Volumetric Barred Spiral + Real ESO/Hubble Core Glow
    let mwShaderMat = null;
    if (mwSpiral) {
      if (mwSpiral.children[0] && mwSpiral.children[0].isPoints) mwSpiral.children[0].visible = false;
      const r = rng(202644);
      const count = isPhone ? 20000 : 32000;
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
        const y = (64 * Math.exp(-d / (radius * 0.24)) + 12) * (r() - 0.5);
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;

        const t = d / radius;
        let c;
        if (t > 0.16 && t < 0.78 && r() > 0.942) { c = cPink.clone(); sz[i] = 3.2 + r() * 4.4; }
        else {
          c = t < 0.34 ? cCore.clone().lerp(cArm, t / 0.34) : cArm.clone().lerp(cOut, (t - 0.34) / 0.66);
          sz[i] = 1.2 + Math.pow(r(), 3.6) * 6.0;
        }
        const br = 0.48 + Math.pow(r(), 1.2) * 0.72;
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
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.45) * a, a * 0.94);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      mwSpiral.add(new THREE.Points(g, mwShaderMat));

      // Blend real Hubble Whirlpool spiral structure softly under our 3D volumetric Milky Way stars
      const mwDiskPlane = new THREE.Mesh(new THREE.PlaneGeometry(2180, 2180), matWhirlReal);
      mwDiskPlane.rotation.x = -Math.PI / 2;
      mwSpiral.add(mwDiskPlane);

      // Add real JWST Carina & Hubble Orion Nebula 3D showcase billboards inside the Milky Way arms!
      const orionRealPlane = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), matOrionReal);
      orionRealPlane.position.set(420, 18, 290);
      orionRealPlane.rotation.set(-0.35, -0.5, 0.12);
      galaxyGroup.add(orionRealPlane);

      const carinaRealPlane = new THREE.Mesh(new THREE.PlaneGeometry(260, 210), matCarinaReal);
      carinaRealPlane.position.set(-390, -14, 340);
      carinaRealPlane.rotation.set(-0.28, 0.65, -0.18);
      galaxyGroup.add(carinaRealPlane);
    }

    // Upgrade Deep-Universe Galaxy Zone (`GX.andro`, `GX.m51`, `GX.mwMini`, `GX.m33`, `GX.m104`) with REAL Hubble/NASA photos!
    [
      [GX.mwMini, 480, matWhirlReal],
      [GX.andro,  720, matAndroReal],
      [GX.m33,    360, matOrionReal],
      [GX.m51,    520, matWhirlReal],
      [GX.m104,   460, matAndroReal]
    ].forEach(([grp, dim, mat]) => {
      if (!grp) return;
      const disk = new THREE.Mesh(new THREE.PlaneGeometry(dim, dim), mat);
      disk.rotation.x = -Math.PI / 2;
      grp.add(disk);
    });

    // =========================================================================
    // 3. MUSEUM-GRADE HIGH-PRECISION 3D PBR SPACE TELESCOPES & SATELLITES!
    //    - James Webb Space Telescope (18 Gold Hex Mirrors + 5-Layer Kapton Shield)
    //    - Hubble Space Telescope (Silver MLI Tube + Open Aperture Door + Solar Wings)
    //    - Orbital Earth Satellite (Matching your Parabolic Dish + Solar Array photo!)
    //    - Voyager 1 Interstellar Probe (3.7m Dish + Golden Record + RTG Boom)
    // =========================================================================
    function makeSolarArrayTex() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 512, 256);
      g.addColorStop(0, '#0a1933'); g.addColorStop(0.5, '#173668'); g.addColorStop(1, '#081428');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = 'rgba(125, 190, 245, 0.42)'; ctx.lineWidth = 1.5;
      for (let x = 0; x <= 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      for (let y = 0; y <= 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(220, 232, 248, 0.78)'; ctx.lineWidth = 5;
      for (let x = 128; x < 512; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      ctx.strokeRect(2, 2, 508, 252);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
      return tex;
    }

    const sharedSolarTex = makeSolarArrayTex();
    const matGoldMirror = new THREE.MeshStandardMaterial({ color: 0xffc93c, metalness: 0.94, roughness: 0.12, emissive: 0x3b2400, emissiveIntensity: 0.25 });
    const matGoldFoil   = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.88, roughness: 0.28 });
    const matSilverMLI  = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, metalness: 0.84, roughness: 0.24 });
    const matDarkCarbon = new THREE.MeshStandardMaterial({ color: 0x263142, metalness: 0.65, roughness: 0.42 });
    const matDishWhite  = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, metalness: 0.25, roughness: 0.36, side: THREE.DoubleSide });
    const matSolarCell  = new THREE.MeshStandardMaterial({ map: sharedSolarTex, metalness: 0.58, roughness: 0.24 });
    const matKaptonTop  = new THREE.MeshStandardMaterial({ color: 0xd9b8c8, metalness: 0.82, roughness: 0.22, side: THREE.DoubleSide });
    const matKaptonMid  = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.86, roughness: 0.26, side: THREE.DoubleSide });

    // 3A. JAMES WEBB SPACE TELESCOPE (JWST) — Authentic 18 Hex Gold Mirrors + 5-Layer Kite Sunshield!
    function buildRealJWST() {
      const grp = new THREE.Group();

      // 5-Layer Diamond/Kite Kapton Sunshield
      const kiteShape = new THREE.Shape();
      kiteShape.moveTo(0, 1.55);
      kiteShape.lineTo(0.95, 0.35);
      kiteShape.lineTo(0.70, -1.35);
      kiteShape.lineTo(0, -1.60);
      kiteShape.lineTo(-0.70, -1.35);
      kiteShape.lineTo(-0.95, 0.35);
      kiteShape.closePath();
      const shieldGeo = new THREE.ShapeGeometry(kiteShape);

      for (let i = 0; i < 5; i++) {
        const layer = new THREE.Mesh(shieldGeo, i === 4 ? matKaptonTop : matKaptonMid);
        layer.rotation.x = -Math.PI / 2;
        layer.position.y = -0.34 + i * 0.055;
        const sc = 1.0 - i * 0.025;
        layer.scale.set(sc, sc, 1);
        grp.add(layer);
      }

      // Aft Spacecraft Bus, Solar Array & High-Gain Dish beneath Sunshield
      const bus = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.52), matDarkCarbon);
      bus.position.set(0, -0.52, -0.1);
      grp.add(bus);
      const busSolar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.95), matSolarCell);
      busSolar.position.set(0, -0.52, -0.82);
      grp.add(busSolar);

      // Optical Telescope Element Tower & Aft ISIM Instrument Bay
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.44, 10), matDarkCarbon);
      tower.position.set(0, 0.08, -0.05);
      grp.add(tower);

      const isimBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.34), matDarkCarbon);
      isimBack.position.set(0, 0.68, -0.26);
      grp.add(isimBack);

      // 18 Individual Hexagonal Gold-Coated Beryllium Mirror Segments (True 2-Ring Honeycomb!)
      const hexR = 0.145;
      const hexGeo = new THREE.CylinderGeometry(hexR * 0.94, hexR * 0.94, 0.036, 6);
      hexGeo.rotateX(Math.PI / 2);
      const mirrorGroup = new THREE.Group();
      mirrorGroup.position.set(0, 0.72, 0.02);

      const dx = Math.sqrt(3) * hexR;
      const dy = 1.5 * hexR;
      const hexCoords = [
        // Inner ring (6 segments around central baffle)
        [1, 0], [-1, 0], [0.5, 1], [-0.5, 1], [0.5, -1], [-0.5, -1],
        // Outer ring (12 segments)
        [2, 0], [-2, 0], [1.5, 1], [-1.5, 1], [1.5, -1], [-1.5, -1],
        [1, 2], [0, 2], [-1, 2], [1, -2], [0, -2], [-1, -2]
      ];
      hexCoords.forEach(([qx, qy]) => {
        const seg = new THREE.Mesh(hexGeo, matGoldMirror);
        const mx = qx * dx * 0.52 * 1.92;
        const my = qy * dy;
        seg.position.set(mx, my, (mx * mx + my * my) * 0.065); // Subtle concave parabolic curve!
        seg.lookAt(0, 0, 3.8);
        mirrorGroup.add(seg);
      });
      // Central Optical Baffle Cone
      const baffle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.24, 12), matDarkCarbon);
      baffle.rotation.x = Math.PI / 2;
      baffle.position.z = 0.10;
      mirrorGroup.add(baffle);
      grp.add(mirrorGroup);

      // 3-Strut Carbon-Fiber Tripod + Secondary Mirror Assembly
      const secPos = new THREE.Vector3(0, 0.72, 0.98);
      const secMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.06, 16), matGoldMirror);
      secMirror.rotation.x = Math.PI / 2;
      secMirror.position.copy(secPos);
      grp.add(secMirror);

      [
        new THREE.Vector3(0, 1.32, 0.05),
        new THREE.Vector3(-0.56, 0.24, 0.05),
        new THREE.Vector3(0.56, 0.24, 0.05)
      ].forEach((anchor) => {
        const dir = new THREE.Vector3().subVectors(secPos, anchor);
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dir.length(), 6), matDarkCarbon);
        strut.position.copy(anchor).addScaledVector(dir, 0.5);
        strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        grp.add(strut);
      });

      // Invisible click hit-sphere for easy mobile tap inspection
      const hit = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      grp.add(hit);
      return { grp, hit };
    }

    // 3B. HUBBLE SPACE TELESCOPE (HST) — Silver MLI Optical Tube + Hinged Aperture Door + Twin Solar Wings
    function buildRealHubble() {
      const grp = new THREE.Group();

      // Main Forward Light Shield Tube & Aft Equipment Shroud
      const fwdTube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.92, 18), matSilverMLI);
      fwdTube.position.y = 0.34;
      grp.add(fwdTube);

      const aftShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.64, 18), matSilverMLI);
      aftShroud.position.y = -0.36;
      grp.add(aftShroud);

      // Dark Optical Cavity & Gleaming Primary Mirror Visible Inside Aperture
      const cavity = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 16), new THREE.MeshBasicMaterial({ color: 0x050812 }));
      cavity.position.y = 0.78;
      grp.add(cavity);

      // Open Hinged Aperture Door (Signature Hubble Silhouette!)
      const door = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 16), matSilverMLI);
      door.position.set(0.23, 0.96, 0);
      door.rotation.z = -1.18;
      grp.add(door);

      // Aft Bulkhead & Docking Collar
      const aftCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.14, 16), matGoldFoil);
      aftCap.position.y = -0.74;
      grp.add(aftCap);

      // Twin Articulated Silicon-Cell Solar Array Wings
      const wingTruss = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.25, 8), matDarkCarbon);
      wingTruss.rotation.z = Math.PI / 2;
      wingTruss.position.y = 0.06;
      grp.add(wingTruss);

      const wingGeo = new THREE.BoxGeometry(0.92, 0.02, 0.32);
      const wingL = new THREE.Mesh(wingGeo, matSolarCell);
      wingL.position.set(-0.74, 0.06, 0); wingL.rotation.x = 0.38;
      grp.add(wingL);

      const wingR = new THREE.Mesh(wingGeo, matSolarCell);
      wingR.position.set(0.74, 0.06, 0); wingR.rotation.x = 0.38;
      grp.add(wingR);

      // Twin High-Gain Dish Antennas on Extendable Booms
      [-1, 1].forEach((side) => {
        const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.52, 6), matSilverMLI);
        boom.position.set(0, 0.18, side * 0.44);
        boom.rotation.x = Math.PI / 2;
        grp.add(boom);
        const dish = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), matDishWhite);
        dish.position.set(0, 0.18, side * 0.72);
        dish.rotation.x = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        grp.add(dish);
      });

      const hit = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      grp.add(hit);
      return { grp, hit };
    }

    // 3C. DEEP-SPACE ORBITAL SATELLITE (Matches your Parabolic Dish + Solar Array Wallpaper!)
    function buildRealEarthSatellite() {
      const grp = new THREE.Group();
      const mainBus = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.42, 12), matSilverMLI);
      grp.add(mainBus);
      const aftBus = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.22, 10), matGoldFoil);
      aftBus.position.y = -0.32; grp.add(aftBus);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.11, 12, 1, true), matDarkCarbon);
      nozzle.position.y = -0.47; grp.add(nozzle);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.14, 8), matDarkCarbon);
      collar.position.y = 0.26; grp.add(collar);

      // Large High-Gain Parabolic Dish + Feed Horn
      const dishPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        dishPts.push(new THREE.Vector2(t * 0.34, t * t * 0.12));
      }
      const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 24), matDishWhite);
      dish.position.y = 0.36; grp.add(dish);
      const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.22, 8), matSilverMLI);
      feed.position.y = 0.47; grp.add(feed);

      const tank = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), matSilverMLI);
      tank.position.set(0.18, -0.06, 0.07); grp.add(tank);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.85, 6), matSilverMLI);
      boom.position.set(0, -0.72, 0.18); boom.rotation.x = 0.42; grp.add(boom);

      // Twin Wide Segmented Photovoltaic Solar Array Wings
      const truss = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.028, 0.028), matDarkCarbon);
      truss.position.y = 0.04; grp.add(truss);
      const wingGeo = new THREE.BoxGeometry(0.94, 0.018, 0.38);
      const leftW = new THREE.Mesh(wingGeo, matSolarCell);
      leftW.position.set(-0.74, 0.04, 0); leftW.rotation.x = 0.35; grp.add(leftW);
      const rightW = new THREE.Mesh(wingGeo, matSolarCell);
      rightW.position.set(0.74, 0.04, 0); rightW.rotation.x = 0.35; grp.add(rightW);

      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      beacon.position.set(0, 0.35, 0.18); grp.add(beacon);

      const hit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      grp.add(hit);
      return { grp, hit };
    }

    // 3D. VOYAGER 1 INTERSTELLAR PROBE — 3.7m Dish + Golden Record + RTG Boom
    function buildRealVoyager() {
      const grp = new THREE.Group();
      const dishPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        dishPts.push(new THREE.Vector2(t * 0.48, t * t * 0.14));
      }
      const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 24), matDishWhite);
      dish.position.y = 0.18; grp.add(dish);
      const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.32, 8), matDarkCarbon);
      feed.position.y = 0.34; grp.add(feed);
      const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10), matGoldFoil);
      bus.position.y = 0.04; grp.add(bus);
      // Iconic Golden Record plaque!
      const record = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 18), matGoldMirror);
      record.rotation.z = Math.PI / 2; record.position.set(0.245, 0.04, 0); grp.add(record);
      // Triple RTG Nuclear Power Boom & Long Magnetometer Boom
      const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.85, 8), matDarkCarbon);
      rtg.rotation.z = 1.15; rtg.position.set(-0.52, -0.22, 0); grp.add(rtg);
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 1.85, 6), matSilverMLI);
      mag.rotation.z = -1.22; mag.position.set(0.95, -0.35, 0.15); grp.add(mag);

      const hit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      grp.add(hit);
      return { grp, hit };
    }

    // ---- E. Saturn Real NASA Rings + Planet Shadow Shader ----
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

    // ---- F. Portrait-Perfect Solar System + Real NASA Textures on ALL 8 Planets & Pluto ----
    const HERO_PLANETS = {
      Mercury: { dist: 15.5, angle: 2.35, incl: 0.05,  scale: 1.08, speedMult: 0.22, label: 'Mercury',         map: T_PLANETS + 'mercurymap.jpg',  bump: T_PLANETS + 'mercurybump.jpg', bumpScale: 0.08, rough: 0.92 },
      Venus:   { dist: 23.5, angle: 4.10, incl: -0.03, scale: 1.08, speedMult: 0.22, label: 'Venus',           map: T_PLANETS + 'venusmap.jpg',    bump: T_PLANETS + 'venusbump.jpg',   bumpScale: 0.05, rough: 0.82 },
      Earth:   { dist: 33.0, angle: 1.05, incl: 0.00,  scale: 1.38, speedMult: 0.24, label: 'Earth · 1.0 AU' },
      Mars:    { dist: 42.5, angle: 5.20, incl: 0.04,  scale: 1.18, speedMult: 0.24, label: 'Mars',            map: T_PLANETS + 'marsmap1k.jpg',   bump: T_PLANETS + 'marsbump1k.jpg',  bumpScale: 0.10, rough: 0.88 },
      Jupiter: { dist: 56.0, angle: 2.25, incl: -0.02, scale: 1.12, speedMult: 0.26, label: 'Jupiter · 5.2 AU',map: T_PLANETS + 'jupitermap.jpg',  rough: 0.68 },
      Saturn:  { dist: 69.0, angle: 1.50, incl: 0.03,  scale: 1.22, speedMult: 0.26, label: 'Saturn · 9.6 AU', map: T_PLANETS + 'saturnmap.jpg',   rough: 0.72 },
      Uranus:  { dist: 80.0, angle: 4.42, incl: -0.02, scale: 1.12, speedMult: 0.28, label: 'Uranus',          map: T_PLANETS + 'uranusmap.jpg',   rough: 0.70 },
      Neptune: { dist: 91.0, angle: 5.05, incl: 0.02,  scale: 1.12, speedMult: 0.28, label: 'Neptune',         map: T_PLANETS + 'neptunemap.jpg',  rough: 0.68 }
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

      // Stream Real NASA Planetary Surface + Elevation Bump Maps!
      if (cfg.map && p.mesh?.material) {
        loadRealTexture(cfg.map, {
          srgb: true, wrapRepeat: true,
          onLoad: (tex) => {
            p.mesh.material.map = tex;
            if (typeof cfg.rough === 'number') p.mesh.material.roughness = cfg.rough;
            p.mesh.material.metalness = 0.04;
            p.mesh.material.needsUpdate = true;
          }
        });
      }
      if (cfg.bump && p.mesh?.material) {
        loadRealTexture(cfg.bump, {
          srgb: false, wrapRepeat: true,
          onLoad: (bTex) => {
            p.mesh.material.bumpMap = bTex;
            p.mesh.material.bumpScale = cfg.bumpScale || 0.06;
            p.mesh.material.needsUpdate = true;
          }
        });
      }

      if (name === 'Venus') {
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const vAtmo = buildPhysicalAtmoShell(2.15 * 1.10, 0xf8d48b, 0xff9f45, 2.8, 0.84);
        p.group.add(vAtmo.mesh);
        venusAtmoMat = vAtmo.mat;
      }
      if (name === 'Earth') upgradeRealNasaEarth(p);
      if (name === 'Mars') {
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const mAtmo = buildPhysicalAtmoShell(1.75 * 1.095, 0xff9a68, 0xe85a2a, 3.0, 0.74);
        p.group.add(mAtmo.mesh);
        marsAtmoMat = mAtmo.mat;
      }
      if (name === 'Jupiter') {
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

    // Rocky Asteroid Belt + Real NASA Pluto
    if (GX.asteroidBelt) GX.asteroidBelt.visible = false;
    const rockyBelt = (() => {
      const r = rng(4242), count = isPhone ? 1500 : 3000;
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
    const plutoMat = new THREE.MeshStandardMaterial({ color: 0xd8c3b2, roughness: 0.88 });
    const plutoMesh = new THREE.Mesh(new THREE.SphereGeometry(1.45, 28, 28), plutoMat);
    plutoGroup.add(plutoMesh);
    solarGroup.add(plutoGroup);
    addCrispOrbit(plutoDist, plutoIncl, 0x94a3b8, 0.16);

    loadRealTexture(T_PLANETS + 'plutomap1k.jpg', {
      srgb: true, wrapRepeat: true,
      onLoad: (t) => { plutoMat.map = t; plutoMat.color.setHex(0xffffff); plutoMat.needsUpdate = true; }
    });
    loadRealTexture(T_PLANETS + 'plutobump1k.jpg', {
      srgb: false, wrapRepeat: true,
      onLoad: (t) => { plutoMat.bumpMap = t; plutoMat.bumpScale = 0.06; plutoMat.needsUpdate = true; }
    });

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

    // ---- G. Mount the 4 High-Precision 3D PBR Space Telescopes & Satellites ----
    const earthRef = planets.find((p) => p.mesh?.userData?.name === 'Earth');
    const marsRef  = planets.find((p) => p.mesh?.userData?.name === 'Mars');
    const venusRef = planets.find((p) => p.mesh?.userData?.name === 'Venus');

    // 1. James Webb Space Telescope (orbiting at Sun-Earth L2 just outside Earth!)
    const jwst = buildRealJWST();
    const jwstOrbit = new THREE.Group();
    jwst.grp.scale.setScalar(0.82);
    jwst.grp.position.set(5.4, 0.9, 2.2);
    jwst.grp.rotation.set(0.25, -0.85, 0.12);
    jwstOrbit.add(jwst.grp);
    if (earthRef) earthRef.group.add(jwstOrbit); else solarGroup.add(jwstOrbit);
    registerItem({
      mesh: jwst.hit, zone: 'solar', cat: 'mission', labelText: 'JWST · L2', labelClass: 'scope-lbl', yOffset: 1.5,
      data: {
        name: 'James Webb Space Telescope (JWST)', type: 'Infrared Deep-Space Observatory',
        distance: '1.5 million km from Earth (L2)', size: '21.2 m × 14.2 m sunshield · 6.5 m gold mirror',
        mass: '6,161 kg', extra: '18 Gold-Coated Beryllium Hex Mirrors', viewDist: 4.2,
        fact: 'Webb’s 5-layer Kapton sunshield blocks 99.9999% of solar heat, keeping its golden mirrors at -233 °C!',
        comp: '18 hexagonal gold-plated beryllium mirror segments, 3-strut secondary mirror, and a tennis-court-sized sunshield.',
        disc: 'Launched December 25, 2021 by NASA, ESA, and CSA to see the universe’s very first galaxies.',
        view: 'Hovering in a halo orbit around the Sun-Earth L2 Lagrange point.',
        ai: 'The James Webb Space Telescope uses 18 shimmering golden hexagons to look back over 13.5 billion years!'
      }
    });

    // 2. Hubble Space Telescope (orbiting Earth!)
    const hubble = buildRealHubble();
    const hubbleOrbit = new THREE.Group();
    hubble.grp.scale.setScalar(0.72);
    hubble.grp.position.set(-4.1, 1.35, 1.4);
    hubble.grp.rotation.set(0.35, 0.65, -0.25);
    hubbleOrbit.add(hubble.grp);
    if (earthRef) earthRef.group.add(hubbleOrbit); else solarGroup.add(hubbleOrbit);
    registerItem({
      mesh: hubble.hit, zone: 'solar', cat: 'mission', labelText: 'Hubble', labelClass: 'scope-lbl', yOffset: 1.3,
      data: {
        name: 'Hubble Space Telescope', type: 'Low-Earth Orbit Space Telescope',
        distance: '~535 km above Earth', size: '13.2 m long · 2.4 m primary mirror',
        mass: '11,110 kg', extra: '95-minute orbit · Over 1.6 million observations', viewDist: 3.8,
        fact: 'Hubble has orbited Earth more than 190,000 times and captured iconic views of the Pillars of Creation and Whirlpool Galaxy!',
        comp: 'Silver thermal-blanket optical tube, hinged aperture door, twin silicon solar wings, and high-gain dishes.',
        disc: 'Deployed by Space Shuttle Discovery in April 1990.',
        view: 'Orbits Earth every 95 minutes at ~27,300 km/h.',
        ai: 'Hubble floats high above Earth’s blurry atmosphere, capturing crystal-clear photographs of planets and galaxies!'
      }
    });

    // 3. Orbital Deep-Space Earth Satellite (Inspired by your Parabolic Dish + Solar Wings Reference!)
    const earthSat = buildRealEarthSatellite();
    const satOrbit = new THREE.Group();
    earthSat.grp.scale.setScalar(0.76);
    earthSat.grp.position.set(3.45, -0.65, 2.55);
    earthSat.grp.rotation.set(0.32, -0.55, 0.28);
    satOrbit.add(earthSat.grp);
    if (earthRef) earthRef.group.add(satOrbit); else solarGroup.add(satOrbit);
    registerItem({
      mesh: earthSat.hit, zone: 'solar', cat: 'mission', labelText: 'Earth Sat', labelClass: 'scope-lbl', yOffset: 1.2,
      data: {
        name: 'Orbital Earth Observatory Satellite', type: 'High-Gain Telemetry & Earth Monitor',
        distance: '~420 km Low-Earth Orbit', size: 'Wide dual silicon solar arrays + parabolic dish',
        mass: '4,200 kg', extra: 'Real-time Sunlit Orbital Horizon View', viewDist: 3.6,
        fact: 'Low-Earth observation satellites track global weather, auroras, and city lights while crossing from day to night every 45 minutes.',
        comp: 'Metallic MLI avionics drum, gold thermal propulsion bus, high-gain parabolic dish, and segmented photovoltaic wings.',
        disc: 'Modern spaceflight engineering enables global Earth observation and deep-space communications.',
        view: 'Zoom in closely to frame this 3D satellite directly in front of NASA Blue Marble Earth and golden night city lights!',
        ai: 'This orbital satellite carries a high-gain dish and twin solar wings gliding right above Earth’s glowing horizon!'
      }
    });

    // 4. Voyager 1 Interstellar Probe (Beyond Pluto!)
    const voyager = buildRealVoyager();
    voyager.grp.scale.setScalar(1.35);
    voyager.grp.position.set(-48, 12, -96);
    voyager.grp.rotation.set(0.28, 0.65, -0.18);
    solarGroup.add(voyager.grp);
    registerItem({
      mesh: voyager.hit, zone: 'solar', cat: 'mission', labelText: 'Voyager 1', labelClass: 'scope-lbl', yOffset: 1.8,
      data: {
        name: 'Voyager 1 Interstellar Probe', type: 'Deep-Space Interstellar Spacecraft',
        distance: '>24.8 billion km (~166 AU)', size: '3.7 m high-gain parabolic dish',
        mass: '721.9 kg', extra: 'Carries the Golden Record into Interstellar Space', viewDist: 4.5,
        fact: 'Voyager 1 is the farthest human-made object from Earth—its radio signals take over 23 hours at light speed to reach NASA!',
        comp: 'White 3.7 m parabolic dish, decagonal gold-foil bus, Golden Record disc, long magnetometer boom, and triple RTG nuclear power boom.',
        disc: 'Launched September 5, 1977; crossed into interstellar space in August 2012.',
        view: 'Cruising beyond Pluto and the Kuiper Belt.',
        ai: 'Voyager 1 carries a gleaming Golden Record filled with Earth’s music and greetings into interstellar space!'
      }
    });

    // Distant Real Hubble/NASA Spiral Galaxies in Deep-Sky Corners (Zero Sun Overlap!)
    const bgGalaxies = [
      { name: 'Andromeda (M31)', pos: [58, 58, -172],   size: [60, 42], rot: [0.24, -0.18, -0.35], mat: matAndroReal, target: GX.androHit },
      { name: 'Whirlpool (M51)', pos: [-56, 62, -172],  size: [46, 46], rot: [0.18, 0.14, 0.22],   mat: matWhirlReal, target: GX.m51Hit },
      { name: 'Orion Nebula',    pos: [-72, -26, -162], size: [44, 44], rot: [0.15, -0.14, 0.28],  mat: matOrionReal, target: GX.m33Hit },
      { name: 'Carina (JWST)',   pos: [72, -26, -162],  size: [52, 38], rot: [0.12, 0.10, -0.18],  mat: matCarinaReal, target: GX.m104Hit }
    ];
    bgGalaxies.forEach((bg) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(bg.size[0], bg.size[1]), bg.mat);
      mesh.position.set(...bg.pos);
      mesh.rotation.set(...bg.rot);
      solarGroup.add(mesh);
      if (bg.target) {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'space-label gal'; el.textContent = bg.name;
        el.addEventListener('click', (e) => { e.stopPropagation(); GX.selectObject(bg.target); });
        labelsLayer.appendChild(el);
        labelItems.push({ el, obj: mesh, zone: 'solar', isBgGal: true, yOffset: bg.size[1] * 0.42 });
      }
    });

    // ---- H. Portrait-Adaptive Camera + Unified Mobile Dark-Glass Console ----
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

    // Compact Top Live Telemetry Pill (with live NASA HD status badge!)
    const telPill = document.createElement('div');
    telPill.id = 'gx-mob-telemetry';
    telPill.innerHTML = `<strong id="gxMobZone">SOLAR SYSTEM</strong> · <span id="gxMobTgt">Panoramic</span> · <span id="gxNasaTag" class="nasa-badge">NASA HD</span> · <span id="gxMobFps" class="fps">60 FPS</span>`;
    document.body.appendChild(telPill);

    // Quick-Jump Spotlight Search Palette
    const cmdOverlay = document.createElement('div');
    cmdOverlay.id = 'gx-cmd-overlay';
    cmdOverlay.innerHTML = `
      <div id="gx-cmd-box">
        <input id="gx-cmd-input" type="search" placeholder="Fly to planet, JWST, Hubble, black hole…" autocomplete="off" />
        <div id="gx-cmd-list"></div>
      </div>
    `;
    document.body.appendChild(cmdOverlay);
    const cmdInput = cmdOverlay.querySelector('#gx-cmd-input');
    const cmdList = cmdOverlay.querySelector('#gx-cmd-list');
    function renderCmdList() {
      const q = cmdInput.value.trim().toLowerCase();
      const hits = catalog.filter((c) => !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q)).slice(0, 14);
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

    // Slide-Up Tools Sheet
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
        <button id="gxToolVoyager" class="gx-tool-chip" type="button">Fly to Voyager 1</button>
        <button id="gxToolCinema" class="gx-tool-chip" type="button">Cinema Mode</button>
      </div>
    `;
    document.body.appendChild(toolsSheet);

    toolsSheet.querySelector('#gxToolsClose').addEventListener('click', () => toolsSheet.classList.remove('open'));
    const toolQualBtn = toolsSheet.querySelector('#gxToolQuality');
    toolQualBtn.addEventListener('click', () => {
      if (typeof GX.cycleQuality === 'function') toolQualBtn.textContent = `Graphics: ${GX.cycleQuality()}`;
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
    toolsSheet.querySelector('#gxToolVoyager').addEventListener('click', () => {
      toolsSheet.classList.remove('open');
      GX.selectObject(voyager.hit);
    });
    toolsSheet.querySelector('#gxToolCinema').addEventListener('click', toggleCinema);

    // Unified 2-Row Cohesive Dark-Glass Bottom Console (with Direct JWST, Hubble & Earth Sat 3D Telescope Buttons!)
    let autoCruise = false;
    const dockWrap = document.createElement('nav');
    dockWrap.id = 'gx-mob-dock-wrap';
    dockWrap.setAttribute('aria-label', 'Universal Space Controls');
    dockWrap.innerHTML = `
      <div class="gx-mob-strip">
        <button class="gx-mob-chip active" type="button" data-q="overview">Overview</button>
        <button class="gx-mob-chip" type="button" data-q="earth">Earth</button>
        <button class="gx-mob-chip scope-chip" type="button" data-q="jwst">JWST 3D</button>
        <button class="gx-mob-chip scope-chip" type="button" data-q="hubble">Hubble 3D</button>
        <button class="gx-mob-chip scope-chip" type="button" data-q="sat">Earth Sat</button>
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
        if (typeof GX.toggleTimeBar === 'function') b.classList.toggle('active', GX.toggleTimeBar());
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
        if (typeof GX.getQualityLabel === 'function') toolQualBtn.textContent = `Graphics: ${GX.getQualityLabel()}`;
        b.classList.toggle('active', toolsSheet.classList.toggle('open'));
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
      else if (q === 'jwst') GX.selectObject(jwst.hit);
      else if (q === 'hubble') GX.selectObject(hubble.hit);
      else if (q === 'sat') GX.selectObject(earthSat.hit);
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

    setTimeout(hideLegacyBottomGhosts, 120);
    setTimeout(hideLegacyBottomGhosts, 800);

    // ---- I. Smart Mobile Label Declutter (Zero Overlap Over Sun or Dock!) ----
    const sunProj = new THREE.Vector3();
    function declutterLabels() {
      const state = GX.getState();
      if (!state.labelsOn || state.activeZone !== 'solar') return;
      const camDist = camera.position.length();
      const showMicro = camDist < 85 || Boolean(state.trackedObj);
      const visibleRects = [];

      sunProj.set(0, 0, 0).project(camera);
      const sunX = (sunProj.x * 0.5 + 0.5) * window.innerWidth;
      const sunY = (-sunProj.y * 0.5 + 0.5) * window.innerHeight;
      const maxLabelY = window.innerHeight - 132;

      for (let i = 0; i < labelItems.length; i++) {
        const item = labelItems[i];
        if (item.zone !== 'solar') continue;
        const el = item.el;
        if (el.style.display === 'none') continue;
        const txt = el.textContent.trim().toLowerCase();
        const isMicro = item.zoomDetail || txt === 'iss' || txt.includes('jwst') || txt === 'hubble' || txt === 'earth sat' || txt.includes('voyager') || txt.includes('halley');
        if (isMicro && !showMicro) { el.style.display = 'none'; continue; }

        const x = parseFloat(el.style.left);
        let y = parseFloat(el.style.top);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

        if (y > maxLabelY) { el.style.display = 'none'; continue; }
        if (item.isBgGal && Math.hypot(x - sunX, y - sunY) < 98) { el.style.display = 'none'; continue; }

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

    // ---- J. Per-Frame Physical Shader, Spacecraft Orbit & Telemetry Loop ----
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

      const pulse = 80 + Math.sin(now * 0.0016) * 2.8;
      sunBigHalo.scale.set(pulse, pulse, 1);

      if (!paused && state.activeZone === 'solar') {
        const pAttr = solarWind.pts.geometry.attributes.position;
        for (let i = 0; i < solarWind.count; i++) {
          solarWind.radii[i] += solarWind.speeds[i] * dt;
          if (solarWind.radii[i] > 80) solarWind.radii[i] = 12;
          const rad = solarWind.radii[i];
          pAttr.setXYZ(i, solarWind.dirs[i * 3] * rad, solarWind.dirs[i * 3 + 1] * rad, solarWind.dirs[i * 3 + 2] * rad);
        }
        pAttr.needsUpdate = true;

        // Gentle orbital glide for our 3D PBR Telescopes & Earth Satellite
        jwstOrbit.rotation.y += dt * 0.045;
        hubbleOrbit.rotation.y += dt * 0.14;
        satOrbit.rotation.y -= dt * 0.11;
        voyager.grp.rotation.y += dt * 0.08;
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
          mobTgtEl.textContent = state.trackedObj && state.selectedData?.name ? state.selectedData.name.slice(0, 15) : 'Free Orbit';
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
