 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Sleek Telemetry HUD, Command Palette & Cinema Mode Styles
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010206 !important; }
    .space-label {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 6px !important;
      border-radius: 6px !important;
      background: rgba(3, 8, 20, 0.56) !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      font-size: 0.65rem !important;
      font-weight: 600 !important;
      letter-spacing: 0.045em !important;
      color: rgba(238, 246, 255, 0.96) !important;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.98) !important;
      transform: translate3d(-50%, -148%, 0) !important;
      transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease, opacity 0.2s ease !important;
      contain: layout style;
    }
    .space-label::before {
      content: "";
      width: 5px; height: 5px; border-radius: 50%;
      background: #7dd3fc; box-shadow: 0 0 6px rgba(125, 211, 252, 0.85); flex-shrink: 0;
    }
    .space-label:hover {
      border-color: rgba(56, 189, 248, 0.92) !important;
      color: #7dd3fc !important;
      background: rgba(7, 20, 44, 0.90) !important;
      z-index: 4;
    }
    .space-label.sun-lbl {
      border-color: rgba(251, 191, 36, 0.52) !important;
      color: #fef3c7 !important;
      background: rgba(28, 14, 3, 0.64) !important;
    }
    .space-label.sun-lbl::before { background: #fbbf24; box-shadow: 0 0 8px rgba(251, 191, 36, 0.95); }
    .space-label.gal {
      border-color: rgba(125, 211, 252, 0.36) !important;
      color: #bae6fd !important;
      font-size: 0.60rem !important;
      background: rgba(5, 12, 28, 0.48) !important;
    }
    .space-label.gal::before { background: #a5b4fc; box-shadow: 0 0 7px rgba(165, 180, 252, 0.9); }
    .space-label.bh { border-color: rgba(245, 158, 11, 0.58) !important; color: #fcd34d !important; }
    .space-label.bh::before { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.95); }
    .space-label.probe-lbl {
      border-color: rgba(52, 211, 153, 0.45) !important;
      color: #a7f3d0 !important;
      font-size: 0.59rem !important;
    }
    .space-label.probe-lbl::before { background: #34d399; box-shadow: 0 0 7px rgba(52, 211, 153, 0.9); }
    .space-label.gx-subtle-lbl {
      font-size: 0.58rem !important; opacity: 0.84;
      background: rgba(4, 10, 22, 0.44) !important;
      border-color: rgba(148, 197, 255, 0.16) !important;
    }
    .space-label.gx-subtle-lbl::before { width: 4px; height: 4px; background: #94a3b8; box-shadow: none; }

    /* Live Flight Telemetry HUD */
    #gx-hud {
      position: fixed; top: 58px; right: 14px; z-index: 26; width: 254px;
      padding: 10px 12px; border-radius: 14px;
      background: rgba(5, 12, 26, 0.78);
      border: 1px solid rgba(56, 189, 248, 0.28);
      backdrop-filter: blur(10px);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.70rem; color: #dbeafe;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
    }
    #gx-hud.hidden { display: none; }
    .gx-hud-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 2.5px 0; }
    .gx-hud-k { color: #7dd3fc; opacity: 0.85; font-size: 0.64rem; letter-spacing: 0.05em; }
    .gx-hud-v { color: #f8fafc; font-weight: 700; text-align: right; }
    .gx-hud-head {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 6px; margin-bottom: 5px;
      border-bottom: 1px solid rgba(56, 189, 248, 0.2);
      font-weight: 800; color: #38bdf8; letter-spacing: 0.08em; font-size: 0.66rem;
    }
    .gx-hud-presets {
      display: flex; gap: 4px; flex-wrap: wrap; margin-top: 7px; padding-top: 7px;
      border-top: 1px solid rgba(56, 189, 248, 0.16);
    }
    .gx-hud-presets button {
      border: 1px solid rgba(125, 211, 252, 0.28);
      background: rgba(15, 30, 58, 0.75); color: #e0f2fe;
      border-radius: 6px; padding: 3px 6px;
      font: 600 0.62rem system-ui, sans-serif; cursor: pointer;
    }
    .gx-hud-presets button:hover { background: #0284c7; border-color: #38bdf8; color: #fff; }

    /* Interplanetary 3D Laser Distance Measurer */
    #gx-measure-box {
      position: fixed; left: 14px; top: 58px; z-index: 33;
      width: min(300px, calc(100vw - 28px)); padding: 12px 14px; border-radius: 14px;
      background: rgba(7, 15, 32, 0.94); border: 1px solid rgba(56, 189, 248, 0.42);
      backdrop-filter: blur(12px); box-shadow: 0 16px 38px rgba(0, 0, 0, 0.65);
      display: none; font-size: 0.78rem; color: #e2e8f0;
    }
    #gx-measure-box.open { display: block; }
    #gx-measure-box select {
      width: 100%; margin: 4px 0 8px; padding: 6px 8px; border-radius: 8px;
      border: 1px solid rgba(125, 211, 252, 0.3); background: #0f172a; color: #f8fafc; font-size: 0.78rem;
    }
    .gx-measure-stat {
      padding: 8px 10px; border-radius: 10px; background: rgba(2, 6, 23, 0.78);
      border: 1px solid rgba(52, 211, 153, 0.35); line-height: 1.5;
      font-family: ui-monospace, monospace; font-size: 0.73rem;
    }

    /* Quick-Jump Command Palette (/ or Ctrl+K) */
    #gx-cmd-overlay {
      position: fixed; inset: 0; z-index: 9850;
      display: none; align-items: flex-start; justify-content: center;
      padding-top: 12vh; background: rgba(2, 6, 18, 0.72); backdrop-filter: blur(6px);
    }
    #gx-cmd-overlay.open { display: flex; }
    #gx-cmd-box {
      width: min(460px, calc(100vw - 28px));
      background: rgba(8, 16, 34, 0.96); border: 1px solid rgba(56, 189, 248, 0.5);
      border-radius: 16px; overflow: hidden; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
    }
    #gx-cmd-input {
      width: 100%; padding: 14px 16px; border: none; outline: none;
      background: transparent; color: #f8fafc; font-size: 0.95rem;
      border-bottom: 1px solid rgba(56, 189, 248, 0.2);
    }
    #gx-cmd-list { max-height: 300px; overflow-y: auto; padding: 6px; }
    .gx-cmd-item {
      width: 100%; display: flex; justify-content: space-between; align-items: center;
      padding: 8px 12px; border: none; border-radius: 10px;
      background: transparent; color: #e2e8f0; cursor: pointer; font-size: 0.84rem; text-align: left;
    }
    .gx-cmd-item:hover, .gx-cmd-item.active { background: rgba(2, 132, 199, 0.35); color: #fff; }
    .gx-cmd-item small { color: #7dd3fc; font-size: 0.70rem; }

    /* Cinema Mode */
    body.gx-cinema-mode .topbar,
    body.gx-cinema-mode #labels,
    body.gx-cinema-mode .scale-badge,
    body.gx-cinema-mode .hint,
    body.gx-cinema-mode #gx-hud,
    body.gx-cinema-mode #gx-measure-box,
    body.gx-cinema-mode #gx-sim-bar,
    body.gx-cinema-mode #gx-tv-bar,
    body.gx-cinema-mode #gx-tv-dock,
    body.gx-cinema-mode #gx-astro-actor {
      opacity: 0 !important; pointer-events: none !important; transition: opacity 0.35s ease;
    }
    #gx-cinema-exit {
      position: fixed; top: 14px; right: 16px; z-index: 9800;
      display: none; padding: 6px 14px; border-radius: 999px;
      border: 1px solid rgba(125, 211, 252, 0.45);
      background: rgba(5, 12, 26, 0.82); color: #e0f2fe;
      font: 600 0.76rem system-ui, sans-serif; cursor: pointer;
    }
    body.gx-cinema-mode #gx-cinema-exit { display: inline-flex; }
    @media (max-width: 820px) { #gx-hud { display: none; } }
  `;
  document.head.appendChild(css);

  // Start with TV Host dock minimized so the 3D space canvas opens unobstructed
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (!document.body.classList.contains('gx-tv-min')) {
        document.body.classList.add('gx-tv-min');
        document.querySelectorAll('#gx-tv-bar button').forEach((b) => {
          if (b.textContent.trim() === 'Hide TV') b.textContent = 'Show TV';
        });
      }
    }, 90);
  });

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
      solarGroup, galaxyGroup, universeGroup, sunMesh, sunCorona, planets, mwSpiral,
      starSpriteTex, sunGlowTex, spikeTex, registerItem, rng, labelItems, labelsLayer, catalog
    } = GX;

    const isLowPower = window.innerWidth < 820;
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

    // ---- A. Cinema Lighting, Tone Mapping & Remove Oversized Legacy Background Dots ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010206);
      }
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;

      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.36;
          obj.color.setHex(0x9bc4ff);
          obj.groundColor.setHex(0x0a1224);
        } else if (obj.isPointLight) {
          obj.intensity = 6.2;
          obj.color.setHex(0xfff5e0);
        }
        // Hide clunky uniform size:56 background star blobs (replaced with 22,000-star GPU shader!)
        if (obj.isPoints && obj.geometry?.attributes?.position?.count >= 4500) {
          obj.visible = false;
        }
      });
    } catch {}

    // ---- B. 22,000-Star Multi-Magnitude Blackbody GPU Shader Starfield + 4K Astrophotography Milky Way Dome ----
    const starfieldMat = (() => {
      const r = rng(77412);
      const count = isLowPower ? 9000 : 22000;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const sz  = new Float32Array(count);
      const ph  = new Float32Array(count);

      const spectral = [
        [0.62, 0.76, 1.00], // O/B blue-white
        [0.78, 0.87, 1.00], // B/A ice-white
        [0.98, 0.99, 1.00], // A pure white
        [1.00, 0.96, 0.88], // F warm ivory
        [1.00, 0.90, 0.72], // G solar yellow
        [1.00, 0.79, 0.56], // K golden orange
        [1.00, 0.65, 0.45]  // M amber red
      ];

      for (let i = 0; i < count; i++) {
        const rad = 10500 + r() * 5200;
        const inGalPlane = i < count * 0.52;
        const theta = r() * Math.PI * 2;
        let phi;
        if (inGalPlane) {
          const bandSpread = ((r() + r() + r()) / 3 - 0.5) * 0.56;
          phi = Math.PI / 2 + bandSpread + Math.sin(theta + 0.4) * 0.34;
        } else {
          phi = Math.acos(2 * r() - 1);
        }
        pos[i * 3]     = rad * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = rad * Math.cos(phi);
        pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);

        const mag = Math.pow(r(), 4.2);
        sz[i] = 1.15 + mag * 6.8;
        ph[i] = r() * Math.PI * 2;

        const sp = spectral[Math.min(spectral.length - 1, Math.floor(Math.pow(r(), 0.85) * spectral.length))];
        const bright = 0.42 + Math.pow(r(), 1.4) * 0.75;
        col[i * 3]     = sp[0] * bright;
        col[i * 3 + 1] = sp[1] * bright;
        col[i * 3 + 2] = sp[2] * bright;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
        },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aPhase;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vColor = aColor;
            vTwinkle = 0.86 + 0.14 * sin(uTime * 1.9 + aPhase);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(aSize * uPixelRatio, 1.1, 14.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vec2 p = gl_PointCoord - 0.5;
            float d = length(p);
            if (d > 0.5) discard;
            float core = exp(-d * d * 42.0);
            float halo = exp(-d * d * 10.0) * 0.38;
            float intensity = (core + halo) * vTwinkle;
            vec3 col = mix(vColor, vec3(1.0), core * 0.55) * intensity;
            gl_FragColor = vec4(col, intensity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const pts = new THREE.Points(g, mat);
      pts.frustumCulled = false;
      scene.add(pts);

      const heroCount = isLowPower ? 60 : 140;
      const hPos = new Float32Array(heroCount * 3);
      const hCol = new Float32Array(heroCount * 3);
      for (let i = 0; i < heroCount; i++) {
        const rad = 11800 + r() * 3000;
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
        size: 150, map: spikeTex, vertexColors: true,
        transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
      })));

      return mat;
    })();

    // Ultra-Detailed 4K-Class Astrophotography Milky Way & Deep Nebula Sky Dome
    function makeMilkyWayDomeTex() {
      const w = isLowPower ? 2048 : 4096;
      const h = isLowPower ? 1024 : 2048;
      const r = rng(202699);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#010206');
      bg.addColorStop(0.42, '#020610');
      bg.addColorStop(0.58, '#020610');
      bg.addColorStop(1.0, '#010206');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      function paintPuff(x, y, rx, ry, rot, inner, mid, outer) {
        for (const ox of [-w, 0, w]) {
          const px = x + ox;
          if (px + rx < 0 || px - rx > w) continue;
          ctx.save();
          ctx.translate(px, y);
          ctx.rotate(rot);
          ctx.scale(1, ry / rx);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          g.addColorStop(0, inner);
          g.addColorStop(0.45, mid);
          g.addColorStop(1, outer);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      const bandGrad = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.76);
      bandGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      bandGrad.addColorStop(0.32, 'rgba(18, 34, 70, 0.18)');
      bandGrad.addColorStop(0.50, 'rgba(44, 74, 128, 0.30)');
      bandGrad.addColorStop(0.68, 'rgba(18, 34, 70, 0.18)');
      bandGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, h * 0.24, w, h * 0.52);

      const coreX = w * 0.75;
      for (let i = 0; i < (isLowPower ? 160 : 320); i++) {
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
            `rgba(255, 224, 166, ${(0.16 + nearCore * 0.22).toFixed(3)})`,
            `rgba(180, 110, 52, ${(0.08 + nearCore * 0.12).toFixed(3)})`,
            'rgba(0,0,0,0)'
          );
        } else if (r() > 0.80) {
          paintPuff(x, y, rx * 0.65, ry * 0.65, rot,
            'rgba(218, 86, 146, 0.15)', 'rgba(116, 44, 102, 0.06)', 'rgba(0,0,0,0)');
        } else {
          paintPuff(x, y, rx, ry, rot,
            'rgba(140, 186, 245, 0.13)', 'rgba(48, 86, 160, 0.06)', 'rgba(0,0,0,0)');
        }
      }

      paintPuff(coreX, h * 0.5, w * 0.125, h * 0.105, 0.02,
        'rgba(255, 244, 212, 0.52)', 'rgba(222, 152, 76, 0.22)', 'rgba(0,0,0,0)');

      for (let i = 0; i < (isLowPower ? 110 : 220); i++) {
        const u = r();
        const x = u * w;
        const y = h * 0.5 + Math.sin(u * Math.PI * 6) * h * 0.015 + (r() - 0.5) * h * 0.048;
        const rx = w * (0.012 + r() * 0.032);
        const ry = h * (0.006 + r() * 0.016);
        paintPuff(x, y, rx, ry, (r() - 0.5) * 0.36, 'rgba(2, 3, 7, 0.78)', 'rgba(8, 6, 7, 0.38)', 'rgba(0,0,0,0)');
      }

      const starPalette = ['#ffffff', '#dbeafe', '#fff2cc', '#bae6fd', '#ffd8a8', '#e2e8f0'];
      const dustStars = isLowPower ? 8000 : 20000;
      for (let i = 0; i < dustStars; i++) {
        const inBand = i < dustStars * 0.75;
        const x = r() * w;
        const y = inBand ? h * 0.5 + ((r() + r() + r()) / 3 - 0.5) * h * 0.30 : r() * h;
        const s = r() < 0.92 ? 0.9 : 1.7;
        ctx.globalAlpha = inBand ? (0.22 + r() * 0.52) : (0.18 + r() * 0.38);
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
        new THREE.SphereGeometry(17500, 48, 32),
        new THREE.MeshBasicMaterial({ map: mwDomeTex, side: THREE.BackSide, depthWrite: false })
      );
      scene.add(skyDome);
    } else {
      skyDome.material = new THREE.MeshBasicMaterial({ map: mwDomeTex, side: THREE.BackSide, depthWrite: false });
    }
    skyDome.rotation.set(-0.08, 0, 0.32);

    // ---- C. Blazing Cinema Sun Corona + Anamorphic Optical Streak + 3D Solar Wind ----
    solarGroup.rotation.set(0, 0, 0);
    if (sunMesh) sunMesh.scale.setScalar(1.34);

    function makeSolarCoronaFlareTex() {
      const size = 512;
      const r = rng(9095);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, size * 0.13, cx, cy, size * 0.49);
      g.addColorStop(0.0, 'rgba(255, 253, 232, 1.0)');
      g.addColorStop(0.22, 'rgba(255, 214, 102, 0.94)');
      g.addColorStop(0.42, 'rgba(255, 136, 26, 0.56)');
      g.addColorStop(0.68, 'rgba(218, 72, 10, 0.16)');
      g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);

      ctx.save(); ctx.translate(cx, cy);
      for (let i = 0; i < 84; i++) {
        const ang = (i / 84) * Math.PI * 2 + (r() - 0.5) * 0.06;
        const hero = i % 10 === 0 || i % 13 === 0;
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
      gx.addColorStop(0.0, 'rgba(0,0,0,0)');
      gx.addColorStop(0.28, 'rgba(255, 180, 72, 0.14)');
      gx.addColorStop(0.50, 'rgba(255, 246, 212, 0.62)');
      gx.addColorStop(0.72, 'rgba(255, 180, 72, 0.14)');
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
      sunCorona.scale.set(54, 54, 1);
    }

    const sunBigHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xff9e2c, transparent: true, opacity: 0.68,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunBigHalo.scale.set(92, 92, 1);
    solarGroup.add(sunBigHalo);

    const sunStreak = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeAnamorphicStreakTex(), transparent: true, opacity: 0.38,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunStreak.scale.set(116, 11, 1);
    solarGroup.add(sunStreak);

    const solarWind = (() => {
      const count = isLowPower ? 180 : 420;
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
        radii[i] = 12 + r() * 78;
        speeds[i] = 8 + r() * 14;
        pos[i * 3] = dirs[i * 3] * radii[i];
        pos[i * 3 + 1] = dirs[i * 3 + 1] * radii[i];
        pos[i * 3 + 2] = dirs[i * 3 + 2] * radii[i];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        color: 0xffd27d, size: 1.0, map: starSpriteTex,
        transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      solarGroup.add(pts);
      return { pts, dirs, radii, speeds, count };
    })();

    // ---- D. REAL-GEOGRAPHY PHOTOREALISTIC EARTH (2048x1024 Continents + Bump + Cyclones + Rayleigh Atmo + Real Cities + Auroras) ----
    const EARTH_CONTINENTS = [
      [[-168,66],[-162,70],[-150,70],[-136,69],[-122,70],[-105,69],[-94,69],[-84,65],[-78,62],[-70,60],[-62,56],[-54,50],[-60,45],[-67,44],[-71,41],[-76,36],[-80,31],[-81,25],[-83,29],[-89,29],[-96,28],[-98,22],[-94,18],[-88,21],[-84,11],[-78,8],[-83,9],[-89,14],[-98,16],[-105,20],[-110,24],[-114,31],[-118,34],[-123,40],[-125,49],[-134,57],[-146,60],[-156,57],[-162,59]],
      [[-44,60],[-51,65],[-57,74],[-54,80],[-38,83],[-20,81],[-18,72],[-25,66],[-36,64]],
      [[-84,22],[-79,23],[-74,20],[-78,20],[-83,21]],
      [[-78,9],[-74,11],[-68,12],[-61,9],[-52,4],[-48,0],[-41,-3],[-35,-6],[-38,-14],[-40,-21],[-45,-24],[-52,-33],[-58,-38],[-65,-43],[-67,-52],[-69,-55],[-74,-52],[-74,-42],[-72,-33],[-71,-20],[-76,-14],[-81,-5],[-80,2]],
      [[-9,37],[-9,43],[-2,43],[-4,48],[1,50],[5,53],[9,55],[11,58],[5,61],[11,66],[17,69],[26,71],[36,68],[42,66],[36,62],[28,60],[22,60],[20,55],[14,54],[16,47],[19,40],[15,38],[12,42],[8,44],[3,43],[-1,38],[-5,36]],
      [[-6,50],[-5,55],[-6,58],[-2,58],[1,53],[1,51],[-3,50]],
      [[-10,52],[-9,55],[-6,54],[-7,52]],
      [[-24,64],[-22,66],[-14,66],[-15,64]],
      [[-17,15],[-16,22],[-11,29],[-6,35],[3,37],[10,37],[12,33],[20,31],[26,31],[33,31],[37,22],[43,12],[51,11],[48,5],[41,-2],[40,-12],[36,-21],[32,-28],[26,-34],[18,-35],[15,-25],[12,-14],[9,-2],[9,4],[2,6],[-8,5],[-15,11]],
      [[49,-12],[50,-17],[47,-25],[44,-24],[45,-16]],
      [[27,41],[35,42],[42,41],[49,39],[55,26],[60,22],[54,16],[44,13],[39,22],[35,29],[36,36],[48,30],[58,25],[67,25],[70,22],[73,19],[77,8],[80,14],[85,20],[89,22],[93,20],[98,15],[100,6],[104,1],[104,10],[109,13],[108,21],[116,23],[121,26],[122,32],[120,37],[124,40],[129,35],[130,41],[136,45],[141,47],[142,54],[152,60],[162,60],[174,64],[178,67],[162,70],[140,73],[120,74],[102,77],[82,73],[68,72],[58,69],[44,67],[34,62],[28,55],[27,41]],
      [[80,9],[82,7],[81,6],[80,7]],
      [[130,31],[134,34],[139,35],[141,40],[145,44],[141,44],[138,38],[132,34]],
      [[120,18],[123,14],[126,8],[124,6],[121,12]],
      [[95,5],[101,1],[105,-5],[104,-6],[99,-1]],
      [[105,-6],[114,-8],[119,-8],[114,-6]],
      [[109,2],[117,6],[119,-2],[114,-3],[110,-2]],
      [[131,-1],[141,-3],[150,-10],[144,-9],[136,-5]],
      [[114,-22],[120,-18],[129,-14],[135,-12],[142,-11],[146,-18],[153,-27],[151,-35],[145,-38],[138,-35],[130,-32],[122,-34],[115,-34],[113,-26]],
      [[145,-41],[148,-41],[147,-43],[145,-43]],
      [[173,-35],[178,-38],[174,-41],[168,-46],[166,-45],[172,-40]],
      [[-180,-74],[-140,-75],[-100,-73],[-62,-64],[-45,-76],[0,-70],[45,-68],[90,-66],[135,-67],[170,-72],[180,-74],[180,-90],[-180,-90]]
    ];

    const EARTH_CITY_HUBS = [
      [-74, 41, 46, 52], [-87, 41, 36, 36], [-118, 34, 34, 34], [-96, 32, 32, 28], [-99, 19, 24, 22],
      [-46, -23, 30, 26], [-58, -34, 24, 20], [-74, 4, 18, 14],
      [2, 48, 52, 65], [12, 46, 48, 58], [-3, 53, 28, 36], [-4, 40, 26, 26], [37, 55, 34, 32],
      [31, 30, 22, 30], [3, 6, 20, 18], [28, -26, 22, 20],
      [77, 28, 54, 72], [73, 19, 44, 54], [80, 13, 38, 44], [88, 23, 40, 46],
      [116, 39, 52, 62], [121, 31, 50, 62], [114, 23, 42, 50], [127, 37, 28, 36], [139, 36, 38, 52],
      [107, -6, 30, 32], [101, 14, 24, 24], [151, -34, 22, 20], [55, 25, 24, 26]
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
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir;
          uniform vec3 uDayCol;
          uniform vec3 uSunsetCol;
          uniform float uPower;
          uniform float uIntensity;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 L = normalize(uSunDir);
            float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), uPower);
            float sunDot = dot(N, L);
            float dayMask = smoothstep(-0.32, 0.35, sunDot);
            float sunsetBand = exp(-pow((sunDot + 0.05) / 0.24, 2.0));
            vec3 col = mix(uDayCol, uSunsetCol, sunsetBand * 0.65);
            float alpha = rim * dayMask * uIntensity;
            gl_FragColor = vec4(col * (1.0 + sunsetBand * 0.35), alpha);
          }
        `,
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      return { mesh: new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 48), mat), mat };
    }

    function upgradePhotorealisticEarth(earthPlanet) {
      const w = isLowPower ? 1024 : 2048;
      const h = isLowPower ? 512 : 1024;
      const r = rng(3039);
      const px = (lo) => ((lo + 180) / 360) * w;
      const py = (la) => ((90 - la) / 180) * h;

      function traceFractalPoly(ctx, poly) {
        ctx.beginPath();
        for (let i = 0; i < poly.length; i++) {
          const [lo0, la0] = poly[i];
          const [lo1, la1] = poly[(i + 1) % poly.length];
          const steps = Math.max(2, Math.min(8, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 3.5)));
          for (let s = 0; s < steps; s++) {
            const t = s / steps;
            let lo = mix(lo0, lo1, t);
            let la = mix(la0, la1, t);
            if (s > 0 && Math.abs(la) < 84) {
              const jitter = (vnoise(lo * 0.22 + 50, la * 0.22 + 50, 128, 701) - 0.5) * 2.8;
              const j2 = (vnoise(lo * 0.55 + 10, la * 0.55 + 10, 256, 709) - 0.5) * 1.1;
              lo += jitter + j2;
              la += (vnoise(lo * 0.24 + 80, la * 0.24 + 20, 128, 719) - 0.5) * 2.1;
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
      og.addColorStop(0.0, '#0a2548');
      og.addColorStop(0.18, '#082752');
      og.addColorStop(0.50, '#062047');
      og.addColorStop(0.82, '#082752');
      og.addColorStop(1.0, '#0a2548');
      dayCtx.fillStyle = og;
      dayCtx.fillRect(0, 0, w, h);

      for (let i = 0; i < 160; i++) {
        const x = r() * w, y = r() * h;
        const rad = w * (0.015 + r() * 0.045);
        const g = dayCtx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, r() > 0.5 ? 'rgba(18, 74, 134, 0.20)' : 'rgba(4, 18, 42, 0.24)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        dayCtx.fillStyle = g;
        dayCtx.beginPath(); dayCtx.arc(x, y, rad, 0, Math.PI * 2); dayCtx.fill();
      }

      dayCtx.save();
      dayCtx.shadowColor = 'rgba(26, 148, 188, 0.72)';
      dayCtx.shadowBlur = w * 0.0085;
      dayCtx.fillStyle = '#185e88';
      EARTH_CONTINENTS.forEach((poly) => { traceFractalPoly(dayCtx, poly); dayCtx.fill(); });
      dayCtx.restore();

      const specC = document.createElement('canvas'); specC.width = w; specC.height = h;
      const specCtx = specC.getContext('2d');
      specCtx.fillStyle = '#ebebe8';
      specCtx.fillRect(0, 0, w, h);
      specCtx.fillStyle = '#101010';
      EARTH_CONTINENTS.forEach((poly) => { traceFractalPoly(specCtx, poly); specCtx.fill(); });

      const bumpC = document.createElement('canvas'); bumpC.width = w; bumpC.height = h;
      const bumpCtx = bumpC.getContext('2d');
      bumpCtx.fillStyle = '#000000';
      bumpCtx.fillRect(0, 0, w, h);

      dayCtx.save();
      dayCtx.beginPath();
      EARTH_CONTINENTS.forEach((poly) => {
        for (let i = 0; i < poly.length; i++) {
          const [lo0, la0] = poly[i];
          const [lo1, la1] = poly[(i + 1) % poly.length];
          const steps = Math.max(2, Math.min(8, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 3.5)));
          for (let s = 0; s < steps; s++) {
            const t = s / steps;
            let lo = mix(lo0, lo1, t);
            let la = mix(la0, la1, t);
            if (s > 0 && Math.abs(la) < 84) {
              lo += (vnoise(lo * 0.22 + 50, la * 0.22 + 50, 128, 701) - 0.5) * 2.8 + (vnoise(lo * 0.55 + 10, la * 0.55 + 10, 256, 709) - 0.5) * 1.1;
              la += (vnoise(lo * 0.24 + 80, la * 0.24 + 20, 128, 719) - 0.5) * 2.1;
            }
            const x = px(lo), y = py(la);
            if (i === 0 && s === 0) dayCtx.moveTo(x, y); else dayCtx.lineTo(x, y);
          }
        }
        dayCtx.closePath();
      });
      dayCtx.clip();

      const landGrad = dayCtx.createLinearGradient(0, 0, 0, h);
      landGrad.addColorStop(0.00, '#dde6f0');
      landGrad.addColorStop(0.14, '#4e6b48');
      landGrad.addColorStop(0.32, '#3d6e3a');
      landGrad.addColorStop(0.50, '#22592c');
      landGrad.addColorStop(0.68, '#46703c');
      landGrad.addColorStop(0.84, '#cddae8');
      landGrad.addColorStop(1.00, '#e8eff7');
      dayCtx.fillStyle = landGrad;
      dayCtx.fillRect(0, 0, w, h);

      const biomes = [
        [14, 24, 34, 14, [198, 166, 114], 0.92], [46, 23, 18, 11, [194, 158, 108], 0.90],
        [66, 40, 24, 10, [176, 148, 102], 0.78], [102, 42, 22, 9, [178, 152, 110], 0.76],
        [133, -25, 22, 12, [186, 122, 74], 0.88], [-110, 34, 14, 10, [176, 144, 104], 0.76],
        [-70, -24, 6, 12, [172, 142, 106], 0.72], [20, -24, 10, 8, [174, 148, 102], 0.68],
        [-62, -5, 22, 15, [20, 74, 34], 0.88], [21, 0, 16, 12, [22, 78, 36], 0.86],
        [106, 2, 24, 14, [24, 82, 38], 0.82], [79, 21, 14, 12, [46, 98, 44], 0.78],
        [86, 31, 20, 7, [218, 224, 232], 0.82], [-112, 48, 10, 18, [168, 174, 178], 0.68],
        [-71, -20, 6, 26, [176, 168, 162], 0.70], [-40, 73, 18, 12, [236, 244, 252], 0.94],
        [0, -82, 180, 14, [238, 246, 254], 0.96]
      ];
      biomes.forEach(([lo, la, rxDeg, ryDeg, rgb, alpha]) => {
        const cx = px(lo), cy = py(la);
        const rx = (rxDeg / 360) * w, ry = (ryDeg / 180) * h;
        const maxR = Math.max(rx, ry);
        const g = dayCtx.createRadialGradient(0, 0, 0, 0, 0, maxR);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`);
        g.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.48).toFixed(2)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        dayCtx.save();
        dayCtx.translate(cx, cy);
        dayCtx.scale(rx / maxR, ry / maxR);
        dayCtx.fillStyle = g;
        dayCtx.beginPath(); dayCtx.arc(0, 0, maxR, 0, Math.PI * 2); dayCtx.fill();
        dayCtx.restore();
      });

      for (let i = 0; i < 1800; i++) {
        const x = r() * w, y = h * (0.08 + r() * 0.80);
        const rad = 2 + r() * (w * 0.012);
        dayCtx.fillStyle = r() > 0.5 ? 'rgba(255, 245, 224, 0.08)' : 'rgba(14, 34, 18, 0.12)';
        dayCtx.beginPath(); dayCtx.ellipse(x, y, rad * 1.4, rad * 0.7, r() * Math.PI, 0, Math.PI * 2); dayCtx.fill();
      }
      dayCtx.restore();

      bumpCtx.fillStyle = '#383838';
      EARTH_CONTINENTS.forEach((poly) => { traceFractalPoly(bumpCtx, poly); bumpCtx.fill(); });
      bumpCtx.save();
      [
        [86, 31, 20, 6, 250], [-71, -18, 5, 26, 220], [-112, 46, 8, 18, 205],
        [10, 46, 10, 4, 195], [38, 0, 6, 14, 185]
      ].forEach(([lo, la, rxDeg, ryDeg, elev]) => {
        const cx = px(lo), cy = py(la);
        const rx = (rxDeg / 360) * w, ry = (ryDeg / 180) * h;
        const g = bumpCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
        g.addColorStop(0, `rgb(${elev},${elev},${elev})`);
        g.addColorStop(1, 'rgba(60,60,60,0)');
        bumpCtx.fillStyle = g;
        bumpCtx.beginPath(); bumpCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); bumpCtx.fill();
      });
      bumpCtx.restore();

      const nightC = document.createElement('canvas'); nightC.width = w; nightC.height = h;
      const nightCtx = nightC.getContext('2d');
      nightCtx.fillStyle = '#000000';
      nightCtx.fillRect(0, 0, w, h);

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
        const hx = px(lo), hy = py(la);
        const rr = rad * scaleHub;
        const hg = nightCtx.createRadialGradient(hx, hy, 0, hx, hy, rr * 1.15);
        hg.addColorStop(0, 'rgba(255, 198, 102, 0.42)');
        hg.addColorStop(0.5, 'rgba(255, 152, 54, 0.14)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        nightCtx.fillStyle = hg;
        nightCtx.beginPath(); nightCtx.arc(hx, hy, rr * 1.15, 0, Math.PI * 2); nightCtx.fill();

        for (let i = 0; i < count; i++) {
          const ang = r() * Math.PI * 2;
          const dist = Math.pow(r(), 1.35) * rr;
          const cx = hx + Math.cos(ang) * dist * 1.35;
          const cy = hy + Math.sin(ang) * dist * 0.85;
          const cr = (0.7 + r() * 1.7) * scaleHub;
          nightCtx.fillStyle = r() > 0.35 ? 'rgba(255, 224, 146, 0.94)' : 'rgba(255, 182, 86, 0.82)';
          nightCtx.beginPath(); nightCtx.arc(cx, cy, cr, 0, Math.PI * 2); nightCtx.fill();
        }
      });
      nightCtx.restore();

      const cloudC = document.createElement('canvas'); cloudC.width = w; cloudC.height = h;
      const cloudCtx = cloudC.getContext('2d');
      cloudCtx.clearRect(0, 0, w, h);

      for (let i = 0; i < 420; i++) {
        const x = r() * w;
        const latBand = r() < 0.35 ? (0.44 + (r() - 0.5) * 0.14) : (0.14 + r() * 0.72);
        const y = latBand * h;
        const rx = w * (0.014 + r() * 0.048);
        const ry = h * (0.006 + r() * 0.018);
        const g = cloudCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(255,255,255,${(0.26 + r() * 0.32).toFixed(2)})`);
        g.addColorStop(0.55, `rgba(235,244,255,${(0.10 + r() * 0.14).toFixed(2)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        cloudCtx.save();
        cloudCtx.translate(x, y);
        cloudCtx.rotate((r() - 0.5) * 0.45);
        cloudCtx.scale(1, ry / rx);
        cloudCtx.fillStyle = g;
        cloudCtx.beginPath(); cloudCtx.arc(0, 0, rx, 0, Math.PI * 2); cloudCtx.fill();
        cloudCtx.restore();
      }

      for (let cIdx = 0; cIdx < 7; cIdx++) {
        const cx = (0.08 + r() * 0.84) * w;
        const south = cIdx % 2 === 1;
        const cy = (south ? (0.64 + r() * 0.18) : (0.18 + r() * 0.18)) * h;
        const spinDir = south ? -1 : 1;
        for (let arm = 0; arm < 2; arm++) {
          for (let s = 0; s < 36; s++) {
            const t = s / 36;
            const ang = arm * Math.PI + spinDir * t * 4.4;
            const rad = (w * 0.004) + t * (w * 0.036);
            const sx = cx + Math.cos(ang) * rad;
            const sy = cy + Math.sin(ang) * rad * 0.85;
            const pr = w * (0.005 + (1 - t) * 0.009);
            const g = cloudCtx.createRadialGradient(sx, sy, 0, sx, sy, pr);
            g.addColorStop(0, `rgba(255,255,255,${(0.45 * (1 - t * 0.65)).toFixed(2)})`);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            cloudCtx.fillStyle = g;
            cloudCtx.beginPath(); cloudCtx.arc(sx, sy, pr, 0, Math.PI * 2); cloudCtx.fill();
          }
        }
      }

      const dayTex = new THREE.CanvasTexture(dayC); dayTex.colorSpace = THREE.SRGBColorSpace; dayTex.anisotropy = 4;
      const specTex = new THREE.CanvasTexture(specC);
      const bumpTex = new THREE.CanvasTexture(bumpC);
      const nightTex = new THREE.CanvasTexture(nightC); nightTex.colorSpace = THREE.SRGBColorSpace;
      const cloudTex = new THREE.CanvasTexture(cloudC); cloudTex.colorSpace = THREE.SRGBColorSpace; cloudTex.anisotropy = 4;

      physicalEarthMat = new THREE.ShaderMaterial({
        uniforms: {
          uDay: { value: dayTex },
          uNight: { value: nightTex },
          uSpec: { value: specTex },
          uBump: { value: bumpTex },
          uClouds: { value: cloudTex },
          uCloudShift: { value: 0 },
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) }
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform sampler2D uDay;
          uniform sampler2D uNight;
          uniform sampler2D uSpec;
          uniform sampler2D uBump;
          uniform sampler2D uClouds;
          uniform float uCloudShift;
          uniform vec3 uSunDir;
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;

          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 L = normalize(uSunDir);
            vec3 V = normalize(cameraPosition - vWorldPos);

            float bC = texture2D(uBump, vUv).r;
            float bR = texture2D(uBump, vUv + vec2(0.0012, 0.0)).r;
            float bU = texture2D(uBump, vUv + vec2(0.0, 0.0024)).r;
            float relief = clamp((bC - bR) * 1.4 + (bC - bU) * 1.0, -0.18, 0.22);

            float ndl = dot(N, L);
            float litNdl = ndl + relief * smoothstep(-0.1, 0.5, ndl) * 0.45;

            vec3 dayCol = texture2D(uDay, vUv).rgb;
            vec3 nightCol = texture2D(uNight, vUv).rgb;
            float oceanMask = texture2D(uSpec, vUv).r;

            vec2 cUv = vec2(fract(vUv.x - uCloudShift - 0.0025), clamp(vUv.y + 0.002, 0.0, 1.0));
            float cloudShadow = 1.0 - texture2D(uClouds, cUv).a * 0.34;

            float dayFactor = smoothstep(-0.12, 0.22, ndl);
            vec3 litDay = dayCol * (max(litNdl, 0.0) * 1.24 + 0.04) * cloudShadow;

            vec3 H = normalize(L + V);
            float spec = pow(max(dot(N, H), 0.0), 58.0) * oceanMask * smoothstep(0.0, 0.25, ndl) * cloudShadow;
            litDay += vec3(1.0, 0.94, 0.84) * spec * 0.78;

            float twilight = exp(-pow((ndl + 0.02) / 0.10, 2.0));
            vec3 twilightGlow = vec3(1.0, 0.38, 0.10) * twilight * 0.30;
            vec3 litNight = dayCol * 0.032 + nightCol * 1.75;

            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
            vec3 atmoRim = mix(vec3(0.14, 0.38, 0.88), vec3(0.42, 0.78, 1.0), dayFactor) * fresnel * (0.18 + 0.68 * dayFactor);

            gl_FragColor = vec4(mix(litNight, litDay, dayFactor) + twilightGlow + atmoRim, 1.0);
          }
        `
      });

      earthPlanet.mesh.children.forEach((ch) => {
        if (ch.isMesh && ch.material?.isShaderMaterial) ch.visible = false;
      });
      earthPlanet.group.children.forEach((ch) => {
        if (ch.isMesh && ch !== earthPlanet.mesh && ch !== earthPlanet.cloudMesh && ch.material?.isShaderMaterial) {
          ch.visible = false;
        }
      });
      earthPlanet.mesh.material = physicalEarthMat;

      if (earthPlanet.cloudMesh) {
        earthCloudMat = new THREE.ShaderMaterial({
          uniforms: {
            uClouds: { value: cloudTex },
            uSunDir: { value: new THREE.Vector3(-1, 0, 0) }
          },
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
              vec3 col = mix(vec3(0.04, 0.06, 0.11), vec3(1.0, 0.99, 0.97), dayF);
              col += vec3(1.0, 0.48, 0.18) * sunset * 0.42;
              gl_FragColor = vec4(col, c.a * (0.38 + 0.56 * dayF));
            }
          `,
          transparent: true,
          depthWrite: false
        });
        earthPlanet.cloudMesh.material = earthCloudMat;
      }

      const rE = earthPlanet.mesh.geometry?.parameters?.radius || 2.45;
      const atmo = buildPhysicalAtmoShell(rE * 1.115, 0x4ca6ff, 0xff6b2b, 3.2, 0.95);
      earthPlanet.group.add(atmo.mesh);
      physicalEarthAtmoMat = atmo.mat;

      earthAuroraMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec3 vLocalPos;
          void main() {
            vLocalPos = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime; varying vec3 vLocalPos;
          void main() {
            float absY = abs(vLocalPos.y);
            float oval = exp(-pow((absY - 0.90) / 0.045, 2.0));
            float ang = atan(vLocalPos.z, vLocalPos.x);
            float curtains = 0.55 + 0.45 * sin(ang * 7.0 + uTime * 1.6) * cos(ang * 4.0 - uTime * 1.1);
            vec3 col = mix(vec3(0.12, 0.96, 0.58), vec3(0.45, 0.35, 1.0), smoothstep(0.88, 0.95, absY));
            gl_FragColor = vec4(col, oval * curtains * 0.65);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      earthPlanet.mesh.add(new THREE.Mesh(new THREE.SphereGeometry(rE * 1.042, 36, 36), earthAuroraMat));
    }

    // ---- E. High-Res PBR + Bump-Mapped Textures for Mercury, Moon, Venus, Mars, Jupiter, Saturn, Neptune, Pluto ----
    function makeCrateredMaps(baseRGB, darkRGB, lightRGB, craterCount, rayCount, seed) {
      const w = 1024, h = 512;
      const r = rng(seed);
      const colC = document.createElement('canvas'); colC.width = w; colC.height = h;
      const ctx = colC.getContext('2d');
      const bmpC = document.createElement('canvas'); bmpC.width = w; bmpC.height = h;
      const btx = bmpC.getContext('2d');

      ctx.fillStyle = `rgb(${baseRGB[0]},${baseRGB[1]},${baseRGB[2]})`;
      ctx.fillRect(0, 0, w, h);
      btx.fillStyle = '#808080';
      btx.fillRect(0, 0, w, h);

      for (let i = 0; i < 48; i++) {
        const x = r() * w, y = r() * h, rad = 22 + r() * 78;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        const col = r() > 0.35 ? darkRGB : lightRGB;
        g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.34)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }

      for (let i = 0; i < craterCount; i++) {
        const x = r() * w, y = h * (0.06 + r() * 0.88);
        const rad = 2.0 + Math.pow(r(), 2.8) * 26;
        const cg = ctx.createRadialGradient(x, y, rad * 0.15, x, y, rad);
        cg.addColorStop(0.0, `rgba(${darkRGB[0]},${darkRGB[1]},${darkRGB[2]},0.55)`);
        cg.addColorStop(0.72, `rgba(${darkRGB[0]},${darkRGB[1]},${darkRGB[2]},0.30)`);
        cg.addColorStop(0.88, `rgba(${lightRGB[0]},${lightRGB[1]},${lightRGB[2]},0.48)`);
        cg.addColorStop(1.0, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();

        const bg = btx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
        bg.addColorStop(0.0, 'rgba(20,20,20,0.85)');
        bg.addColorStop(0.70, 'rgba(40,40,40,0.65)');
        bg.addColorStop(0.88, 'rgba(240,240,240,0.85)');
        bg.addColorStop(1.0, 'rgba(128,128,128,0)');
        btx.fillStyle = bg; btx.beginPath(); btx.arc(x, y, rad, 0, Math.PI * 2); btx.fill();
      }

      for (let i = 0; i < rayCount; i++) {
        const cx = r() * w, cy = h * (0.15 + r() * 0.70);
        for (let k = 0; k < 14; k++) {
          const ang = r() * Math.PI * 2, len = 25 + r() * 75;
          ctx.strokeStyle = `rgba(${lightRGB[0]},${lightRGB[1]},${lightRGB[2]},${(0.10 + r() * 0.18).toFixed(2)})`;
          ctx.lineWidth = 1 + r() * 2.2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); ctx.stroke();
        }
      }

      const map = new THREE.CanvasTexture(colC); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(bmpC); bumpMap.wrapS = THREE.RepeatWrapping;
      return { map, bumpMap };
    }

    function makeVenusCloudTex() {
      const w = 1024, h = 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h;
        const chevron = Math.abs((v - 0.5) * 2.0) * 0.32;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const n1 = fbm(u + chevron, v * 2.2, 8, 6, 4, 221);
          const n2 = fbm(u * 2.0 - chevron * 0.6, v * 4.5, 16, 12, 3, 229);
          const k = clamp01(n1 * 0.68 + n2 * 0.32);
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(mix(194, 248, k));
          img.data[idx + 1] = clampByte(mix(148, 224, k));
          img.data[idx + 2] = clampByte(mix(92, 174, k));
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
      return tex;
    }

    function makeMarsHiResMaps() {
      const w = 1024, h = 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const bc = document.createElement('canvas'); bc.width = w; bc.height = h;
      const btx = bc.getContext('2d');
      const img = ctx.createImageData(w, h);
      const bImg = btx.createImageData(w, h);

      for (let y = 0; y < h; y++) {
        const v = y / h;
        const lat = Math.abs(v - 0.5) * 2.0;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const base = fbm(u, v, 6, 3, 4, 441);
          const fine = fbm(u, v, 24, 12, 3, 449);
          const hVal = base * 0.72 + fine * 0.28;
          let R = mix(122, 224, hVal);
          let G = mix(52, 118, hVal);
          let B = mix(32, 72, hVal);

          const canyon = Math.exp(-Math.pow((v - 0.54) / 0.025, 2)) * Math.exp(-Math.pow((u - 0.36) / 0.11, 2));
          const syrtis = Math.exp(-Math.pow((v - 0.48) / 0.10, 2)) * Math.exp(-Math.pow((u - 0.68) / 0.08, 2));
          const darkM = clamp01(canyon * 0.75 + syrtis * 0.55);
          R = mix(R, 70, darkM); G = mix(G, 30, darkM); B = mix(B, 22, darkM);

          const oly = Math.exp(-Math.pow((u - 0.18) / 0.032, 2) - Math.pow((v - 0.39) / 0.055, 2));
          let elev = clampByte((hVal - canyon * 0.42 + oly * 0.55) * 255);
          if (lat > 0.87 + (fine - 0.5) * 0.07) {
            R = 240; G = 234; B = 228; elev = 210;
          }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
          bImg.data[idx] = elev; bImg.data[idx + 1] = elev; bImg.data[idx + 2] = elev; bImg.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      btx.putImageData(bImg, 0, 0);
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(bc); bumpMap.wrapS = THREE.RepeatWrapping;
      return { map, bumpMap };
    }

    function makeJupiterHiResTex() {
      const w = 1024, h = 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [102, 94, 88], [184, 168, 148], [238, 222, 198], [172, 108, 66],
        [246, 234, 214], [178, 102, 58], [234, 216, 188], [152, 124, 98],
        [218, 200, 174], [112, 102, 94]
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h;
        const shear = Math.sin(v * Math.PI * 10.0) * 0.016;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const turb = (fbm(u + shear, v * 3.0, 10, 10, 4, 815) - 0.5) * 0.072;
          const fine = (fbm(u * 2.0, v * 6.0, 20, 16, 3, 944) - 0.5) * 0.025;
          const vv = clamp01(v + turb + fine);
          const pos = vv * nCol;
          const i0 = Math.min(nCol - 1, Math.floor(pos));
          const k = smoothstep(pos - i0);
          let R = mix(pal[i0][0], pal[i0 + 1][0], k);
          let G = mix(pal[i0][1], pal[i0 + 1][1], k);
          let B = mix(pal[i0][2], pal[i0 + 1][2], k);

          let dx = u - 0.56; if (dx > 0.5) dx -= 1.0; if (dx < -0.5) dx += 1.0;
          const dy = (v - 0.625) * 2.25;
          const d = Math.hypot(dx / 0.052, dy / 0.068);
          if (d < 1.38) {
            const s = clamp01(1.0 - d / 1.38);
            const swirl = 0.65 + 0.35 * Math.sin(d * 10.0 + Math.atan2(dy, dx) * 2.0);
            const kSpot = s * s * swirl;
            R = mix(R, 216, kSpot); G = mix(G, 82, kSpot); B = mix(B, 46, kSpot);
          }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
      return tex;
    }

    function makeSaturnHiResTex() {
      const w = 1024, h = 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [116, 128, 126], [194, 178, 142], [234, 216, 174], [216, 194, 146],
        [244, 232, 196], [220, 196, 148], [202, 178, 134], [148, 138, 118]
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const turb = (fbm(u, v * 4.0, 8, 8, 3, 661) - 0.5) * 0.022;
          const vv = clamp01(v + turb);
          const pos = vv * nCol;
          const i0 = Math.min(nCol - 1, Math.floor(pos));
          const k = smoothstep(pos - i0);
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(mix(pal[i0][0], pal[i0 + 1][0], k));
          img.data[idx + 1] = clampByte(mix(pal[i0][1], pal[i0 + 1][1], k));
          img.data[idx + 2] = clampByte(mix(pal[i0][2], pal[i0 + 1][2], k));
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
      return tex;
    }

    function makeNeptuneHiResTex() {
      const w = 1024, h = 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const band = 0.5 + 0.5 * Math.sin(v * Math.PI * 9.0 + (fbm(u, v * 3.0, 8, 8, 3, 881) - 0.5) * 1.4);
          let R = mix(30, 74, band);
          let G = mix(64, 134, band);
          let B = mix(172, 242, band);

          let dx = u - 0.42; if (dx > 0.5) dx -= 1;
          const dSpot = Math.hypot(dx / 0.055, (v - 0.62) / 0.042);
          if (dSpot < 1.2) {
            const s = clamp01(1.0 - dSpot / 1.2);
            R = mix(R, 18, s * 0.72); G = mix(G, 36, s * 0.72); B = mix(B, 118, s * 0.72);
          }
          const cirrus = smoothstep(clamp01((fbm(u * 2.5, v * 12.0, 14, 18, 3, 889) - 0.67) * 5.2));
          R = mix(R, 224, cirrus * 0.75); G = mix(G, 240, cirrus * 0.75); B = mix(B, 255, cirrus * 0.75);

          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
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
          uPlanetRadius: { value: 4.5 * 1.18 }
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
              shadow = mix(0.12, 1.0, smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, length(perp)));
            }
            float microBand = 0.88 + 0.12 * sin(vUv.x * 240.0) * cos(vUv.x * 55.0);
            gl_FragColor = vec4(tex.rgb * microBand * shadow * 1.10, tex.a * 0.96);
          }
        `,
        side: THREE.DoubleSide, transparent: true, depthWrite: false
      });
      ringMesh.material = saturnRingShadowMat;
    }

    function makePlutoTex() {
      const w = 512, h = 256;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const n = fbm(u, v, 6, 3, 4, 909);
          const fine = fbm(u, v, 18, 9, 3, 977);
          let R = mix(118, 210, n * 0.72 + fine * 0.28);
          let G = mix(94, 186, n * 0.72 + fine * 0.28);
          let B = mix(82, 166, n * 0.72 + fine * 0.28);
          let dx = u - 0.54; if (dx > 0.5) dx -= 1;
          const dy = (v - 0.52) * 1.9;
          const hMask = clamp01(1.0 - Math.min(Math.hypot((dx - 0.025) / 0.085, dy / 0.14), Math.hypot((dx + 0.03) / 0.07, (dy + 0.02) / 0.11)));
          if (hMask > 0) {
            const k = smoothstep(hMask);
            R = mix(R, 244, k * 0.88); G = mix(G, 236, k * 0.88); B = mix(B, 226, k * 0.88);
          }
          const belt = Math.exp(-Math.pow((v - 0.58) * 7.5, 2)) * clamp01(1.0 - hMask * 2.0) * smoothstep(clamp01((n - 0.35) * 2.2));
          R = mix(R, 76, belt * 0.58); G = mix(G, 48, belt * 0.58); B = mix(B, 42, belt * 0.58);
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R); img.data[idx + 1] = clampByte(G); img.data[idx + 2] = clampByte(B); img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
      return tex;
    }

    // ---- F. Photorealistic 1024x1024 Spiral Galaxies & 38,000-Star GPU Milky Way ----
    function makeRealisticGalaxyTex(coreHex, armHex, outerHex, pinkHex, arms = 2, spin = 4.8, seed = 42) {
      const size = isLowPower ? 512 : 1024;
      const r = rng(seed);
      const c = document.createElement('canvas'); c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.96);
      g.addColorStop(0.0, '#fffef6'); g.addColorStop(0.11, coreHex); g.addColorStop(0.36, armHex);
      g.addColorStop(0.72, outerHex); g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);

      ctx.save(); ctx.translate(cx, cy);
      const steps = isLowPower ? 180 : 280;
      for (let a = 0; a < arms; a++) {
        const baseAng = (a / arms) * Math.PI * 2;
        for (let step = 0; step < steps; step++) {
          const t = step / steps;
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

          if (t > 0.20 && t < 0.84 && r() > 0.70) {
            ctx.fillStyle = pinkHex; ctx.globalAlpha = 0.26 + r() * 0.30;
            ctx.beginPath(); ctx.arc(x, y, (size / 512) * (2.0 + r() * 4.5), 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }
          if (t > 0.08 && t < 0.80 && step % 2 === 0) {
            const dRad = rad * 0.91;
            ctx.fillStyle = 'rgba(6, 4, 3, 0.34)';
            ctx.beginPath();
            ctx.arc(Math.cos(ang - 0.11) * dRad, Math.sin(ang - 0.11) * dRad, size * (0.011 + r() * 0.015), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const starPts = isLowPower ? 700 : 1800;
      for (let i = 0; i < starPts; i++) {
        const t = Math.pow(r(), 1.35);
        const rad = size * (0.02 + t * 0.45);
        const ang = ((i % arms) / arms) * Math.PI * 2 + t * spin + (r() - 0.5) * (0.45 + t * 0.85);
        ctx.fillStyle = r() > 0.35 ? 'rgba(238,248,255,0.88)' : 'rgba(255,232,188,0.88)';
        const sr = (size / 512) * (0.55 + r() * 1.05);
        ctx.fillRect(Math.cos(ang) * rad, Math.sin(ang) * rad, sr, sr);
      }

      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.16);
      cg.addColorStop(0.0, 'rgba(255, 254, 244, 1.0)');
      cg.addColorStop(0.32, 'rgba(255, 224, 155, 0.86)');
      cg.addColorStop(0.75, 'rgba(230, 165, 92, 0.22)');
      cg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      return tex;
    }

    const texMilky = makeRealisticGalaxyTex('#ffecc4', 'rgba(132,196,255,0.58)', 'rgba(67,97,238,0.14)', 'rgba(244,114,182,0.75)', 4, 5.2, 3100);
    const texAndro = makeRealisticGalaxyTex('#ffe6b0', 'rgba(170,192,255,0.62)', 'rgba(65,105,225,0.12)', 'rgba(244,114,182,0.72)', 2, 5.2, 3101);
    const texWhirl = makeRealisticGalaxyTex('#fff0cc', 'rgba(116,182,255,0.64)', 'rgba(99,102,241,0.14)', 'rgba(244,63,94,0.80)', 2, 6.2, 3102);
    const texPinwh = makeRealisticGalaxyTex('#fff2d2', 'rgba(128,196,255,0.58)', 'rgba(168,85,247,0.12)', 'rgba(232,121,249,0.72)', 4, 4.8, 3103);
    const texSomb  = makeRealisticGalaxyTex('#ffe4a8', 'rgba(225,180,115,0.55)', 'rgba(110,75,45,0.10)', 'rgba(251,191,36,0.45)', 2, 3.8, 3104);
    const texLmc   = makeRealisticGalaxyTex('#d8efff', 'rgba(147,197,253,0.52)', 'rgba(129,140,248,0.12)', 'rgba(244,114,182,0.85)', 3, 2.4, 3105);

    let mwShaderMat = null;
    if (mwSpiral) {
      if (mwSpiral.children[0] && mwSpiral.children[0].isPoints) {
        mwSpiral.children[0].visible = false;
      }

      const r = rng(202644);
      const count = isLowPower ? 16000 : 38000;
      const radius = 1140;
      const arms = 4;
      const spin = 4.9;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const sz  = new Float32Array(count);

      const cCore = new THREE.Color(0xfff0cc);
      const cArm  = new THREE.Color(0x88c8ff);
      const cOut  = new THREE.Color(0x4b6ef5);
      const cPink = new THREE.Color(0xf472b6);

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
        if (t > 0.16 && t < 0.78 && r() > 0.945) {
          c = cPink.clone();
          sz[i] = 3.2 + r() * 4.5;
        } else {
          c = t < 0.34 ? cCore.clone().lerp(cArm, t / 0.34) : cArm.clone().lerp(cOut, (t - 0.34) / 0.66);
          sz[i] = 1.2 + Math.pow(r(), 3.6) * 6.5;
        }
        const br = 0.45 + Math.pow(r(), 1.2) * 0.70;
        col[i * 3] = c.r * br; col[i * 3 + 1] = c.g * br; col[i * 3 + 2] = c.b * br;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));

      mwShaderMat = new THREE.ShaderMaterial({
        uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) } },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          uniform float uPixelRatio;
          varying vec3 vColor;
          void main() {
            vColor = aColor;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float distScale = 1100.0 / max(140.0, -mv.z);
            gl_PointSize = clamp(aSize * distScale * uPixelRatio, 1.0, 14.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          void main() {
            vec2 p = gl_PointCoord - 0.5;
            float d = length(p);
            if (d > 0.5) discard;
            float core = exp(-d * d * 32.0);
            float glow = exp(-d * d * 9.0) * 0.42;
            float a = core + glow;
            gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.45) * a, a * 0.92);
          }
        `,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });

      mwSpiral.add(new THREE.Points(g, mwShaderMat));

      const mwDiskPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2240, 2240),
        new THREE.MeshBasicMaterial({
          map: texMilky, transparent: true, opacity: 0.46,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      mwDiskPlane.rotation.x = -Math.PI / 2;
      mwSpiral.add(mwDiskPlane);
    }

    // ---- G. Panoramic Centered-Sun Solar System Composition + All Planets Upgraded ----
    const REAL_AU = {
      'The Sun': 0, Mercury: 0.39, Venus: 0.72, Earth: 1.00, Mars: 1.52,
      Jupiter: 5.20, Saturn: 9.58, Uranus: 19.22, Neptune: 30.07,
      'Pluto & Kuiper Belt': 39.48, 'Parker Solar Probe': 0.05, 'New Horizons': 63.0, 'Voyager 1': 173.1
    };
    const ORB_KMS = {
      'The Sun': 0, Mercury: 47.36, Venus: 35.02, Earth: 29.78, Mars: 24.07,
      Jupiter: 13.07, Saturn: 9.68, Uranus: 6.80, Neptune: 5.43,
      'Pluto & Kuiper Belt': 4.67, 'Parker Solar Probe': 192.0, 'New Horizons': 13.6, 'Voyager 1': 16.9
    };

    const HERO_PLANETS = {
      Mercury: { dist: 19.5,  angle: 2.45, incl: 0.05,  scale: 1.08, speedMult: 0.22, label: 'Mercury · 0.39 AU' },
      Venus:   { dist: 29.0,  angle: 3.72, incl: -0.03, scale: 1.08, speedMult: 0.22, label: 'Venus · 0.72 AU' },
      Earth:   { dist: 41.5,  angle: 0.76, incl: 0.00,  scale: 1.32, speedMult: 0.24, label: 'Earth · 1.00 AU' },
      Mars:    { dist: 52.5,  angle: 5.58, incl: 0.04,  scale: 1.18, speedMult: 0.24, label: 'Mars · 1.52 AU' },
      Jupiter: { dist: 76.0,  angle: 3.16, incl: -0.02, scale: 1.12, speedMult: 0.26, label: 'Jupiter · 5.20 AU' },
      Saturn:  { dist: 93.0,  angle: 1.92, incl: 0.03,  scale: 1.18, speedMult: 0.26, label: 'Saturn · 9.58 AU' },
      Uranus:  { dist: 112.0, angle: 0.24, incl: -0.02, scale: 1.12, speedMult: 0.28, label: 'Uranus · 19.22 AU' },
      Neptune: { dist: 128.0, angle: 5.86, incl: 0.02,  scale: 1.12, speedMult: 0.28, label: 'Neptune · 30.07 AU' }
    };

    solarGroup.children.forEach((child) => {
      if (child.isMesh && child.geometry?.type === 'RingGeometry' && child.position.lengthSq() < 0.01) child.visible = false;
      if (child.isLineLoop) child.visible = false;
    });

    const orbitLinesGroup = new THREE.Group();
    solarGroup.add(orbitLinesGroup);

    function addCrispOrbit(dist, incl, colorHex, opacity) {
      const pts = [];
      for (let i = 0; i < 256; i++) {
        const a = (i / 256) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * dist, Math.sin(a) * Math.sin(incl) * dist, Math.sin(a) * dist));
      }
      const loop = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      );
      orbitLinesGroup.add(loop);
      return loop;
    }

    const mercuryMaps = makeCrateredMaps([146, 140, 134], [88, 84, 80], [202, 196, 188], 260, 5, 111);
    const moonMaps    = makeCrateredMaps([166, 164, 160], [92, 92, 94], [224, 222, 218], 220, 6, 199);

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
        name === 'Earth' ? 0.42 : name === 'Saturn' ? 0.34 : 0.22
      );

      if (name === 'Mercury' && p.mesh?.material) {
        p.mesh.material.map = mercuryMaps.map;
        p.mesh.material.bumpMap = mercuryMaps.bumpMap;
        p.mesh.material.bumpScale = 0.08;
        p.mesh.material.roughness = 0.94;
        p.mesh.material.needsUpdate = true;
      }

      if (name === 'Venus' && p.mesh?.material) {
        p.mesh.material.map = makeVenusCloudTex();
        p.mesh.material.roughness = 0.78;
        p.mesh.material.needsUpdate = true;
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const vAtmo = buildPhysicalAtmoShell(2.15 * 1.10, 0xf8d48b, 0xff9f45, 2.8, 0.85);
        p.group.add(vAtmo.mesh);
        venusAtmoMat = vAtmo.mat;
      }

      if (name === 'Earth') {
        upgradePhotorealisticEarth(p);
        const moonObj = catalog.find((c) => c.name === 'The Moon')?.mesh;
        if (moonObj && moonObj.material) {
          moonObj.material.map = moonMaps.map;
          moonObj.material.bumpMap = moonMaps.bumpMap;
          moonObj.material.bumpScale = 0.07;
          moonObj.material.roughness = 0.96;
          moonObj.material.needsUpdate = true;
        }
      }

      if (name === 'Mars' && p.mesh?.material) {
        const marsMaps = makeMarsHiResMaps();
        p.mesh.material.map = marsMaps.map;
        p.mesh.material.bumpMap = marsMaps.bumpMap;
        p.mesh.material.bumpScale = 0.09;
        p.mesh.material.roughness = 0.90;
        p.mesh.material.needsUpdate = true;
        p.group.children.forEach((ch) => { if (ch.isMesh && ch !== p.mesh && ch.material?.isShaderMaterial) ch.visible = false; });
        const mAtmo = buildPhysicalAtmoShell(1.75 * 1.095, 0xff9a68, 0xe85a2a, 3.0, 0.72);
        p.group.add(mAtmo.mesh);
        marsAtmoMat = mAtmo.mat;
      }

      if (name === 'Jupiter' && p.mesh?.material) {
        p.mesh.material.map = makeJupiterHiResTex();
        p.mesh.material.roughness = 0.72;
        p.mesh.material.needsUpdate = true;
        p.mesh.scale.set(1.0, 0.94, 1.0);
        [
          { r: 0.50, col: 0xf1d268, pos: [7.0, 0.2, 1.8], spd: 0.028 },
          { r: 0.82, col: 0xb9aea0, pos: [-10.4, -0.3, 2.8], spd: 0.015 },
          { r: 0.72, col: 0x8d8278, pos: [12.4, 0.5, -2.5], spd: 0.010 }
        ].forEach((m) => {
          const piv = new THREE.Group();
          const mm = new THREE.Mesh(new THREE.SphereGeometry(m.r, 18, 18), new THREE.MeshStandardMaterial({ color: m.col, roughness: 0.88 }));
          mm.position.set(...m.pos);
          piv.add(mm);
          p.group.add(piv);
          p.pivots.push({ grp: piv, spd: m.spd });
        });
      }

      if (name === 'Saturn') {
        if (p.mesh?.material) {
          p.mesh.material.map = makeSaturnHiResTex();
          p.mesh.material.roughness = 0.76;
          p.mesh.material.needsUpdate = true;
        }
        p.mesh.scale.set(1.0, 0.91, 1.0);
        upgradeSaturnRingShadow(p);
      }

      if (name === 'Neptune') {
        if (p.mesh?.material) {
          p.mesh.material.map = makeNeptuneHiResTex();
          p.mesh.material.roughness = 0.74;
          p.mesh.material.needsUpdate = true;
        }
        const nRing = new THREE.Mesh(
          new THREE.RingGeometry(4.3, 4.75, 96),
          new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
        );
        nRing.rotation.x = Math.PI / 2;
        p.group.add(nRing);

        const triPiv = new THREE.Group();
        const triMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshStandardMaterial({ color: 0xd8d0cc, roughness: 0.85 }));
        triMesh.position.set(5.8, 0.6, 0);
        triPiv.add(triMesh);
        p.group.add(triPiv);
        p.pivots.push({ grp: triPiv, spd: -0.018 });
      }

      const lblEntry = labelItems.find((it) => it.obj === p.mesh);
      if (lblEntry) {
        lblEntry.el.textContent = cfg.label;
        lblEntry.yOffset = (p.mesh.geometry?.parameters?.radius || 3) * cfg.scale + 2.2;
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
      sunLbl.yOffset = 15.2;
    }

    const voyCatalog = catalog.find((c) => c.name.toLowerCase().includes('voyager 1'));
    if (voyCatalog?.mesh?.userData) {
      voyCatalog.mesh.userData.distance = '~25.9B km (1 Light-Day · ~173 AU)';
      voyCatalog.mesh.userData.fact = 'On November 18, 2026, Voyager 1 became the first human-made spacecraft to reach 1 full Light-Day (~25.9 billion km) from Earth!';
    }

    // ---- H. Rocky Asteroid Belt + Pluto/Charon + Kuiper Belt + Deep Space Probes ----
    if (GX.asteroidBelt) GX.asteroidBelt.visible = false;
    const rockyBelt = (() => {
      const r = rng(4242);
      const count = isLowPower ? 1400 : 3800;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const rockPalette = [0xc9beae, 0xa89b8a, 0x8a7d6d, 0xd8d0c4, 0x73685c];
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const rad = 58.5 + ((r() + r()) * 0.5) * 10.5;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 3.4 * (0.4 + Math.sin(ang * 2) * 0.3);
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(rockPalette[Math.floor(r() * rockPalette.length)]);
        const b = 0.68 + r() * 0.32;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: 1.15, map: starSpriteTex, vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false
      }));
      solarGroup.add(pts);

      const beltMarker = new THREE.Object3D();
      beltMarker.position.set(Math.cos(4.8) * 64.0, 0, Math.sin(4.8) * 64.0);
      solarGroup.add(beltMarker);
      const bLbl = document.createElement('button');
      bLbl.type = 'button'; bLbl.className = 'space-label gx-subtle-lbl'; bLbl.textContent = 'Asteroid Belt';
      bLbl.style.pointerEvents = 'none';
      labelsLayer.appendChild(bLbl);
      labelItems.push({ el: bLbl, obj: beltMarker, zone: 'solar', yOffset: 1.5, zoomDetail: true });
      return pts;
    })();

    const plutoGroup = new THREE.Group();
    const plutoDist = 142.0, plutoAngle = 3.58, plutoIncl = 0.07;
    plutoGroup.rotation.z = 2.08;
    plutoGroup.position.set(Math.cos(plutoAngle) * plutoDist, Math.sin(plutoAngle) * Math.sin(plutoIncl) * plutoDist, Math.sin(plutoAngle) * plutoDist);
    const plutoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.52, 36, 36),
      new THREE.MeshStandardMaterial({ map: makePlutoTex(), roughness: 0.88, metalness: 0.03 })
    );
    plutoGroup.add(plutoMesh);
    const charonPivot = new THREE.Group();
    const charonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.72, 22, 22), new THREE.MeshStandardMaterial({ color: 0xa49c96, roughness: 0.94 }));
    charonMesh.position.set(3.4, 0.25, 0);
    charonPivot.add(charonMesh);
    plutoGroup.add(charonPivot);
    solarGroup.add(plutoGroup);
    addCrispOrbit(plutoDist, plutoIncl, 0x94a3b8, 0.16);

    planets.push({
      group: plutoGroup, mesh: plutoMesh, cloudMesh: null,
      pivots: [{ grp: charonPivot, spd: 0.015 }],
      dist: plutoDist, speed: 0.00032, spin: 0.008, angle: plutoAngle, heroAngle: plutoAngle, incl: plutoIncl
    });

    registerItem({
      mesh: plutoMesh, zone: 'solar', cat: 'solar',
      labelText: 'Kuiper Belt / Pluto · 39.48 AU', yOffset: 3.1,
      data: {
        name: 'Pluto & Kuiper Belt', type: 'Kuiper Belt Dwarf Planet',
        distance: '~5.9B km (39.48 AU avg)', size: '~2,377 km wide',
        mass: '~0.0022× Earth mass', extra: '~-230 °C · ~248 yr orbit', viewDist: 9,
        fact: 'Pluto has a giant bright heart-shaped glacier of frozen nitrogen called Sputnik Planitia and orbits alongside its huge moon Charon!',
        comp: 'Water-ice bedrock mountains, frozen nitrogen/methane plains, and a hazy blue tenuous atmosphere.',
        disc: 'Discovered by Clyde Tombaugh in 1930 and flown past up close by NASA’s New Horizons spacecraft in July 2015.',
        view: 'Requires a large backyard telescope (10-inch+) and star charts; sits far beyond Neptune inside the icy Kuiper Belt.',
        ai: 'Way out past Neptune lives Pluto—an icy world with towering frozen mountains and a giant white heart painted across its surface!'
      }
    });

    const kuiperBelt = (() => {
      const r = rng(8844);
      const count = isLowPower ? 700 : 1800;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const rad = 136 + r() * 24;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 9.0;
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(r() > 0.4 ? 0x9ec5e8 : 0xcbd5e1);
        const b = 0.48 + r() * 0.38;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: 1.05, map: starSpriteTex, vertexColors: true, transparent: true, opacity: 0.44, depthWrite: false
      }));
      solarGroup.add(pts);
      return pts;
    })();

    const parkerGroup = new THREE.Group();
    const parkerSp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: spikeTex, color: 0xfde047, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    parkerSp.scale.set(4.5, 4.5, 1); parkerGroup.add(parkerSp);
    const parkerHit = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    parkerGroup.add(parkerHit);
    solarGroup.add(parkerGroup);
    const parkerPts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      parkerPts.push(new THREE.Vector3(Math.cos(a) * 19.5 - 5.5, Math.sin(a) * 2.5, Math.sin(a) * 13.5));
    }
    orbitLinesGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(parkerPts),
      new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.25 })
    ));
    registerItem({
      mesh: parkerHit, zone: 'solar', cat: 'mission',
      labelText: 'Parker Solar Probe', labelClass: 'probe-lbl', yOffset: 2.2,
      data: {
        name: 'Parker Solar Probe', type: 'Heliophysics Spacecraft',
        distance: '~6.1M km at perihelion (~0.04 AU)', size: '~3 m carbon-composite shield',
        mass: '~685 kg launch mass', extra: '~692,000 km/h · fastest human object', viewDist: 10,
        fact: 'Parker Solar Probe dives directly through the Sun’s scorching outer corona at ~192 km/s—the fastest spacecraft ever built!',
        comp: '11.4 cm carbon-carbon heat shield keeping instruments near room temperature while facing ~1,400 °C sunlight.',
        disc: 'Launched in 2018; completed historic closest-ever solar passes through 2024–2026 to solve the coronal heating mystery.',
        view: 'Zoom inside Mercury’s orbit near the Sun to watch Parker skim the solar corona!',
        ai: 'Parker Solar Probe wears a super-tough heat shield so it can literally touch the Sun’s outer atmosphere!'
      }
    });
    const parkerLblItem = labelItems.find((it) => it.obj === parkerHit);
    if (parkerLblItem) parkerLblItem.zoomDetail = true;

    const nhPos = new THREE.Vector3(-156, 16, 62);
    const nhGrp = new THREE.Group(); nhGrp.position.copy(nhPos);
    const nhSp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: spikeTex, color: 0x34d399, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    nhSp.scale.set(5.2, 5.2, 1); nhGrp.add(nhSp);
    const nhHit = new THREE.Mesh(new THREE.SphereGeometry(3.2, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    nhGrp.add(nhHit);
    solarGroup.add(nhGrp);
    orbitLinesGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3([
        new THREE.Vector3(41.5, 0, 0), new THREE.Vector3(-42, 4, 24), new THREE.Vector3(-115, 11, 48), nhPos.clone()
      ]).getPoints(44)),
      new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.22 })
    ));
    registerItem({
      mesh: nhHit, zone: 'solar', cat: 'mission',
      labelText: 'New Horizons', labelClass: 'probe-lbl', yOffset: 3.6,
      data: {
        name: 'New Horizons', type: 'Kuiper Belt Explorer',
        distance: '~9.4B km (~63 AU)', size: '~2.1 m dish · grand-piano sized',
        mass: '~478 kg launch mass', extra: 'Flew past Pluto (2015) & Arrokoth (2019)', viewDist: 16,
        fact: 'New Horizons captured the first close-up images of Pluto’s nitrogen-ice heart and continues exploring deep Kuiper Belt space!',
        comp: 'Plutonium-238 RTG power source, LORRI telescopic camera, dust counter, and solar wind spectrometers.',
        disc: 'Launched in 2006 as the fastest probe ever to leave Earth directly, passing the Moon in just 9 hours.',
        view: 'Look outward past Pluto and Neptune in the Kuiper Belt to find New Horizons.',
        ai: 'After snapping Pluto’s portrait, New Horizons kept flying deeper into the icy frontier of our Solar System!'
      }
    });

    const voyEntry = labelItems.find((it) => it.el.textContent.trim().toLowerCase().includes('voyager'));
    if (voyEntry && voyEntry.obj) {
      const vp = new THREE.Vector3();
      voyEntry.obj.getWorldPosition(vp);
      orbitLinesGroup.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3([
          new THREE.Vector3(41.5, 0, 0), new THREE.Vector3(75, 4, -22), new THREE.Vector3(112, 12, -55), vp.clone()
        ]).getPoints(48)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
      ));
    }

    // ---- I. 5 Clickable Corner Galaxies + Upgraded High-Res Deep Universe Galaxies ----
    const bgGalaxies = [
      { name: 'Andromeda (M31)',  pos: [155, 62, -165],  size: [76, 34], rot: [0.32, -0.18, -0.45], tex: texAndro, target: GX.androHit },
      { name: 'Pinwheel (M101)',  pos: [-150, 60, -170], size: [44, 44], rot: [0.18, 0.14, 0.22],   tex: texPinwh, target: GX.m33Hit },
      { name: 'Whirlpool (M51)',  pos: [-165, -88, -65], size: [52, 44], rot: [0.22, -0.18, 0.38],  tex: texWhirl, target: GX.m51Hit },
      { name: 'Magellanic Cloud', pos: [-92, -104, -45], size: [46, 32], rot: [0.12, 0.20, -0.28],  tex: texLmc,   target: GX.lmcHit },
      { name: 'Sombrero (M104)',  pos: [162, -88, -70],  size: [56, 22], rot: [0.12, 0.10, 0.24],   tex: texSomb,  target: GX.m104Hit }
    ];

    bgGalaxies.forEach((bg) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(bg.size[0], bg.size[1]),
        new THREE.MeshBasicMaterial({
          map: bg.tex, transparent: true, opacity: 0.92,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      mesh.position.set(bg.pos[0], bg.pos[1], bg.pos[2]);
      mesh.rotation.set(bg.rot[0], bg.rot[1], bg.rot[2]);
      solarGroup.add(mesh);

      if (bg.target) {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'space-label gal'; el.textContent = bg.name;
        el.addEventListener('click', (e) => { e.stopPropagation(); GX.selectObject(bg.target); });
        labelsLayer.appendChild(el);
        labelItems.push({ el, obj: mesh, zone: 'solar', yOffset: bg.size[1] * 0.45 });
      }
    });

    [
      [GX.mwMini, 480, texMilky], [GX.andro, 720, texAndro],
      [GX.m33, 360, texPinwh], [GX.m51, 510, texWhirl], [GX.m104, 460, texSomb]
    ].forEach(([grp, dim, tex]) => {
      if (!grp) return;
      const disk = new THREE.Mesh(
        new THREE.PlaneGeometry(dim, dim),
        new THREE.MeshBasicMaterial({
          map: tex, transparent: true, opacity: 0.90,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      disk.rotation.x = -Math.PI / 2;
      grp.add(disk);
    });

    // ---- J. Adaptive Panoramic Camera + Flight Telemetry HUD + Presets ----
    const SOLAR_TARGET = new THREE.Vector3(0, -3, 0);
    function computeHeroCam() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const scale = Math.max(1.0, Math.min(1.48, 1.55 / Math.max(0.75, aspect)));
      return new THREE.Vector3(0, 68 * scale, 196 * scale);
    }

    GX.SOLAR_HOME.copy(computeHeroCam());
    camera.position.copy(GX.SOLAR_HOME);
    controls.target.copy(SOLAR_TARGET);
    controls.update();

    let heroFly = null;
    let autoCruise = false;
    function flyToPose(camVec, tgtVec) {
      controls.dispatchEvent({ type: 'start' });
      heroFly = { cam: camVec.clone(), tgt: tgtVec.clone() };
    }
    controls.addEventListener('start', () => { heroFly = null; });

    ['btnSolar', 'btnResetView'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', () => {
        setTimeout(() => {
          if (GX.getState().activeZone === 'solar' && !GX.getState().trackedObj) {
            flyToPose(computeHeroCam(), SOLAR_TARGET);
          }
        }, 20);
      });
    });

    const hud = document.createElement('aside');
    hud.id = 'gx-hud';
    hud.innerHTML = `
      <div class="gx-hud-head">
        <span>📡 FLIGHT TELEMETRY</span>
        <span id="gxHudFps">60 FPS</span>
      </div>
      <div class="gx-hud-row"><span class="gx-hud-k">ZONE</span><span id="gxHudZone" class="gx-hud-v">SOLAR SYSTEM</span></div>
      <div class="gx-hud-row"><span class="gx-hud-k">TARGET</span><span id="gxHudTgt" class="gx-hud-v">Panoramic</span></div>
      <div class="gx-hud-row"><span class="gx-hud-k">SUN DIST</span><span id="gxHudAu" class="gx-hud-v">—</span></div>
      <div class="gx-hud-row"><span class="gx-hud-k">LIGHT DELAY</span><span id="gxHudLight" class="gx-hud-v">—</span></div>
      <div class="gx-hud-row"><span class="gx-hud-k">ORB SPEED</span><span id="gxHudVel" class="gx-hud-v">—</span></div>
      <div class="gx-hud-presets">
        <button type="button" data-preset="hero">Overview</button>
        <button type="button" data-preset="earth">Earth</button>
        <button type="button" data-preset="saturn">Saturn</button>
        <button type="button" data-preset="sgr">Sgr A* BH</button>
        <button type="button" data-preset="m87">M87* BH</button>
        <button type="button" data-preset="andro">Andromeda</button>
      </div>
    `;
    document.body.appendChild(hud);

    const earthRef = planets.find((p) => p.mesh?.userData?.name === 'Earth');
    const marsRef  = planets.find((p) => p.mesh?.userData?.name === 'Mars');
    const venusRef = planets.find((p) => p.mesh?.userData?.name === 'Venus');

    hud.querySelector('.gx-hud-presets').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-preset]');
      if (!b) return;
      const p = b.dataset.preset;
      if (p === 'hero') {
        GX.setZone('solar', computeHeroCam());
        flyToPose(computeHeroCam(), SOLAR_TARGET);
      } else if (p === 'earth' && earthRef) GX.selectObject(earthRef.mesh);
      else if (p === 'saturn' && saturnPlanetRef) GX.selectObject(saturnPlanetRef.mesh);
      else if (p === 'sgr' && GX.sgrHit) GX.selectObject(GX.sgrHit);
      else if (p === 'm87' && GX.m87Hit) GX.selectObject(GX.m87Hit);
      else if (p === 'andro' && GX.androHit) GX.selectObject(GX.androHit);
    });

    // ---- K. 3D Interplanetary Laser Distance Measurer + Quick-Jump Command Palette ----
    const measureTargets = [
      { name: 'The Sun', obj: sunMesh, au: 0 },
      ...planets.map((p) => ({ name: p.mesh.userData.name, obj: p.mesh, au: REAL_AU[p.mesh.userData.name] ?? 1 })),
      { name: 'Parker Solar Probe', obj: parkerHit, au: 0.05 },
      { name: 'New Horizons', obj: nhHit, au: 63.0 },
      ...(voyCatalog ? [{ name: 'Voyager 1', obj: voyCatalog.mesh, au: 173.1 }] : [])
    ];

    const measureLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.92 })
    );
    measureLine.visible = false;
    solarGroup.add(measureLine);

    const measureBox = document.createElement('aside');
    measureBox.id = 'gx-measure-box';
    const mOpts = measureTargets.map((t, i) => `<option value="${i}">${t.name}</option>`).join('');
    measureBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#34d399;">📐 Live 3D Distance Laser</strong>
        <button id="gxMeasureClose" class="close-btn" type="button">×</button>
      </div>
      <label style="font-size:0.68rem;color:#94a3b8;">ORIGIN BODY</label>
      <select id="gxMeasA">${mOpts}</select>
      <label style="font-size:0.68rem;color:#94a3b8;">DESTINATION BODY</label>
      <select id="gxMeasB">${mOpts}</select>
      <div id="gxMeasOut" class="gx-measure-stat">Select two worlds to measure…</div>
    `;
    document.body.appendChild(measureBox);
    const measA = measureBox.querySelector('#gxMeasA');
    const measB = measureBox.querySelector('#gxMeasB');
    const measOut = measureBox.querySelector('#gxMeasOut');
    const idxEarth = measureTargets.findIndex((t) => t.name === 'Earth');
    const idxMars = measureTargets.findIndex((t) => t.name === 'Mars');
    if (idxEarth >= 0) measA.value = String(idxEarth);
    if (idxMars >= 0) measB.value = String(idxMars);

    let measureOn = false;
    const pA = new THREE.Vector3(), pB = new THREE.Vector3();
    function updateMeasure() {
      if (!measureOn || GX.getState().activeZone !== 'solar') { measureLine.visible = false; return; }
      const a = measureTargets[+measA.value], b = measureTargets[+measB.value];
      if (!a || !b || a === b) {
        measureLine.visible = false;
        measOut.textContent = 'Pick two different objects to measure separation.';
        return;
      }
      a.obj.getWorldPosition(pA);
      b.obj.getWorldPosition(pB);
      const pos = measureLine.geometry.attributes.position;
      pos.setXYZ(0, pA.x, pA.y, pA.z);
      pos.setXYZ(1, pB.x, pB.y, pB.z);
      pos.needsUpdate = true;
      measureLine.visible = true;

      const angA = Math.atan2(pA.z, pA.x), angB = Math.atan2(pB.z, pB.x);
      const distAU = Math.hypot(Math.cos(angA) * a.au - Math.cos(angB) * b.au, Math.sin(angA) * a.au - Math.sin(angB) * b.au);
      const distKm = distAU * 149597870.7;
      const lightSec = distAU * 499.005;
      const lightStr = lightSec < 120 ? `${lightSec.toFixed(1)} sec` : lightSec < 7200 ? `${(lightSec / 60).toFixed(1)} min` : `${(lightSec / 3600).toFixed(2)} hrs`;
      const voyDays = distKm / (16.9 * 86400);
      const voyStr = voyDays > 730 ? `${(voyDays / 365.25).toFixed(1)} yrs` : `${Math.round(voyDays).toLocaleString()} days`;

      measOut.innerHTML =
        `Distance: <strong>${distAU.toFixed(2)} AU</strong> (${(distKm / 1e6).toFixed(1)}M km)<br>` +
        `Light-Time: <strong>${lightStr}</strong><br>` +
        `At Voyager Speed: <strong>${voyStr}</strong>`;
    }

    const cmdOverlay = document.createElement('div');
    cmdOverlay.id = 'gx-cmd-overlay';
    cmdOverlay.innerHTML = `
      <div id="gx-cmd-box">
        <input id="gx-cmd-input" type="search" placeholder="Jump anywhere… (Earth, Saturn, Sgr A*, M87*, Andromeda, Pluto)" autocomplete="off" />
        <div id="gx-cmd-list"></div>
      </div>
    `;
    document.body.appendChild(cmdOverlay);
    const cmdInput = cmdOverlay.querySelector('#gx-cmd-input');
    const cmdList = cmdOverlay.querySelector('#gx-cmd-list');
    let cmdHits = [], cmdIdx = 0;

    function renderCmdList() {
      const q = cmdInput.value.trim().toLowerCase();
      cmdHits = catalog.filter((c) => !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q)).slice(0, 12);
      cmdIdx = Math.min(cmdIdx, Math.max(0, cmdHits.length - 1));
      cmdList.innerHTML = '';
      cmdHits.forEach((it, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gx-cmd-item' + (i === cmdIdx ? ' active' : '');
        b.innerHTML = `<span>${it.name}</span><small>${it.zone.toUpperCase()} • ${it.type}</small>`;
        b.addEventListener('click', () => { closeCmd(); GX.selectObject(it.mesh); });
        cmdList.appendChild(b);
      });
    }
    function openCmd() {
      cmdOverlay.classList.add('open'); cmdInput.value = ''; cmdIdx = 0; renderCmdList();
      setTimeout(() => cmdInput.focus(), 10);
    }
    function closeCmd() { cmdOverlay.classList.remove('open'); }
    cmdOverlay.addEventListener('click', (e) => { if (e.target === cmdOverlay) closeCmd(); });
    cmdInput.addEventListener('input', () => { cmdIdx = 0; renderCmdList(); });
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeCmd(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx = (cmdIdx + 1) % Math.max(1, cmdHits.length); renderCmdList(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx = (cmdIdx - 1 + Math.max(1, cmdHits.length)) % Math.max(1, cmdHits.length); renderCmdList(); }
      if (e.key === 'Enter' && cmdHits[cmdIdx]) { closeCmd(); GX.selectObject(cmdHits[cmdIdx].mesh); }
    });

    // ---- L. Top Controls Integration ----
    const topControls = document.querySelector('.controls');
    if (topControls) {
      const addCtrl = (id, text, title, onClick, primary = false) => {
        if (document.getElementById(id)) return null;
        const b = document.createElement('button');
        b.id = id; b.type = 'button';
        b.className = 'btn' + (primary ? ' btn-primary' : '');
        b.textContent = text; b.title = title;
        b.addEventListener('click', () => onClick(b));
        topControls.appendChild(b);
        return b;
      };

      let orbitsOn = true;
      addCtrl('btnOrbitsToggle', '⭕ Orbits', 'Toggle orbital paths', (b) => {
        orbitsOn = !orbitsOn;
        orbitLinesGroup.visible = orbitsOn;
        b.classList.toggle('btn-primary', orbitsOn);
      }, true);

      addCtrl('btnMeasure', '📐 Measure', '3D Laser Distance & Light-Time Measurer', (b) => {
        measureOn = !measureOn;
        measureBox.classList.toggle('open', measureOn);
        b.classList.toggle('btn-primary', measureOn);
        updateMeasure();
      });
      measureBox.querySelector('#gxMeasureClose').addEventListener('click', () => {
        measureOn = false;
        measureBox.classList.remove('open');
        document.getElementById('btnMeasure')?.classList.remove('btn-primary');
        measureLine.visible = false;
      });
      measA.addEventListener('change', updateMeasure);
      measB.addEventListener('change', updateMeasure);

      addCtrl('btnJumpCmd', '⌘ Jump (/)', 'Quick-Jump Command Palette (Shortcut: /)', openCmd);
      addCtrl('btnCruise', '🎥 Orbit', 'Gentle cinematic auto-orbit', (b) => {
        autoCruise = !autoCruise;
        controls.autoRotate = autoCruise;
        controls.autoRotateSpeed = 0.45;
        b.classList.toggle('btn-primary', autoCruise);
      });
      addCtrl('btnHudToggle', '📡 HUD', 'Toggle Flight Telemetry HUD', (b) => {
        const hidden = hud.classList.toggle('hidden');
        b.classList.toggle('btn-primary', !hidden);
      }, true);

      const exitBtn = document.createElement('button');
      exitBtn.id = 'gx-cinema-exit'; exitBtn.type = 'button'; exitBtn.textContent = '✕ Exit Cinema (C)';
      document.body.appendChild(exitBtn);
      const toggleCinema = () => {
        const on = document.body.classList.toggle('gx-cinema-mode');
        document.getElementById('btnCinema')?.classList.toggle('btn-primary', on);
      };
      addCtrl('btnCinema', '🎬 Cinema', 'Hide all UI for full-screen space view (Shortcut: C)', toggleCinema);
      exitBtn.addEventListener('click', toggleCinema);

      window.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        if (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
          e.preventDefault(); openCmd();
        } else if (e.key.toLowerCase() === 'c') {
          toggleCinema();
        }
      });
    }

    // ---- M. Smart 2D Label Anti-Overlap ----
    function declutterLabels() {
      const state = GX.getState();
      if (!state.labelsOn || state.activeZone !== 'solar') return;
      const camDist = camera.position.length();
      const showMicro = camDist < 88 || Boolean(state.trackedObj);
      const visibleRects = [];

      for (let i = 0; i < labelItems.length; i++) {
        const item = labelItems[i];
        if (item.zone !== 'solar') continue;
        const el = item.el;
        if (el.style.display === 'none') continue;
        const txt = el.textContent.trim().toLowerCase();
        const isMicro = item.zoomDetail || txt === 'iss' || txt === 'jwst';
        if (isMicro && !showMicro) { el.style.display = 'none'; continue; }

        const x = parseFloat(el.style.left);
        let y = parseFloat(el.style.top);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

        const halfW = Math.max(36, txt.length * 3.4 + 10);
        const boxH = 22;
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

    // ---- N. Per-Frame Physical Shader & Animation Hook ----
    const tmpPos = new THREE.Vector3();
    const tmpSun = new THREE.Vector3();
    const hudFps = document.getElementById('gxHudFps');
    const hudZone = document.getElementById('gxHudZone');
    const hudTgt = document.getElementById('gxHudTgt');
    const hudAu = document.getElementById('gxHudAu');
    const hudLight = document.getElementById('gxHudLight');
    const hudVel = document.getElementById('gxHudVel');
    let fpsFrames = 0, fpsLast = performance.now(), parkerAng = 0.6;

    GX.hooks.push((dt) => {
      const now = performance.now();
      const state = GX.getState();
      const paused = state.paused;

      starfieldMat.uniforms.uTime.value += dt;
      starfieldMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      if (mwShaderMat) mwShaderMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();

      const pulse = 92 + Math.sin(now * 0.0016) * 3.2;
      sunBigHalo.scale.set(pulse, pulse, 1);
      sunStreak.material.opacity = 0.34 + Math.sin(now * 0.0022) * 0.06;

      if (!paused && state.activeZone === 'solar') {
        const pAttr = solarWind.pts.geometry.attributes.position;
        for (let i = 0; i < solarWind.count; i++) {
          solarWind.radii[i] += solarWind.speeds[i] * dt;
          if (solarWind.radii[i] > 94) solarWind.radii[i] = 12;
          const rad = solarWind.radii[i];
          pAttr.setXYZ(i, solarWind.dirs[i * 3] * rad, solarWind.dirs[i * 3 + 1] * rad, solarWind.dirs[i * 3 + 2] * rad);
        }
        pAttr.needsUpdate = true;

        parkerAng += dt * 0.85;
        parkerGroup.position.set(Math.cos(parkerAng) * 19.5 - 5.5, Math.sin(parkerAng) * 2.5, Math.sin(parkerAng) * 13.5);
      }

      // Sync sun-direction vectors & millimeter-accurate cloud shadows for Earth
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

      if (!paused) {
        if (rockyBelt) rockyBelt.rotation.y += 0.00032;
        if (kuiperBelt) kuiperBelt.rotation.y += 0.00010;
      }

      if (heroFly) {
        camera.position.lerp(heroFly.cam, 0.09);
        controls.target.lerp(heroFly.tgt, 0.09);
        if (camera.position.distanceTo(heroFly.cam) < 0.8 && controls.target.distanceTo(heroFly.tgt) < 0.8) {
          camera.position.copy(heroFly.cam);
          controls.target.copy(heroFly.tgt);
          heroFly = null;
        }
      }

      if (measureOn) updateMeasure();

      fpsFrames++;
      if (now - fpsLast >= 350) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
        fpsFrames = 0; fpsLast = now;
        if (hudFps) hudFps.textContent = `${fps} FPS`;
        if (hudZone) {
          hudZone.textContent = state.activeZone === 'solar' ? 'SOLAR SYSTEM' : state.activeZone === 'galaxy' ? 'MILKY WAY' : 'DEEP UNIVERSE';
        }
        const sel = state.selectedData;
        if (sel && state.trackedObj) {
          if (hudTgt) hudTgt.textContent = sel.name.slice(0, 18);
          const au = REAL_AU[sel.name];
          if (typeof au === 'number') {
            if (hudAu) hudAu.textContent = au === 0 ? '0.00 AU' : `${au.toFixed(2)} AU`;
            const lSec = au * 499.005;
            if (hudLight) hudLight.textContent = lSec === 0 ? '0.0 s' : lSec < 120 ? `${lSec.toFixed(1)} s` : lSec < 7200 ? `${(lSec / 60).toFixed(1)} min` : `${(lSec / 3600).toFixed(2)} hr`;
            const vel = ORB_KMS[sel.name];
            if (hudVel) hudVel.textContent = typeof vel === 'number' && vel > 0 ? `${vel.toFixed(1)} km/s` : '—';
          } else {
            if (hudAu) hudAu.textContent = sel.distance || 'Deep Space';
            if (hudLight) hudLight.textContent = 'Relativistic';
            if (hudVel) hudVel.textContent = sel.type?.slice(0, 16) || '—';
          }
        } else {
          if (hudTgt) hudTgt.textContent = 'Free Orbit';
          const d = camera.position.length();
          if (hudAu) hudAu.textContent = state.activeZone === 'solar' ? `${(d / 41.5).toFixed(1)} AU cam` : state.activeZone === 'galaxy' ? `${Math.round(d * 48).toLocaleString()} ly` : `${(d / 50).toFixed(1)} Mly`;
          if (hudLight) hudLight.textContent = state.activeZone === 'solar' ? `${((d / 41.5) * 8.32).toFixed(1)} min` : 'Deep Time';
          if (hudVel) hudVel.textContent = '60Hz WebGL';
        }
      }

      queueMicrotask(declutterLabels);
    });

    window.addEventListener('resize', () => {
      GX.SOLAR_HOME.copy(computeHeroCam());
    });
  });
})();
