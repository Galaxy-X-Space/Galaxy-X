 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Deep velvet-black space grading + crisp telemetry pills matching Universal Space View
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010308 !important; }
    canvas:not(#gx-real-stars) {
      filter: contrast(1.07) brightness(1.03) saturate(1.08);
    }
    #gx-real-stars {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 2;
      mix-blend-mode: screen;
      opacity: 0.34;
    }
    #gx-real-vignette {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 3;
      background: radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 60%, rgba(1,3,10,0.46) 100%);
    }
    .space-label {
      padding: 3px 8px !important;
      border-radius: 6px !important;
      font-size: 0.64rem !important;
      font-weight: 600 !important;
      letter-spacing: 0.055em !important;
      text-transform: uppercase;
      color: rgba(235, 244, 255, 0.96) !important;
      background: rgba(6, 13, 26, 0.66) !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
      transform: translate(-50%, -152%) !important;
    }
    .space-label:hover {
      border-color: rgba(56, 189, 248, 0.85) !important;
      color: #7dd3fc !important;
      background: rgba(8, 22, 46, 0.88) !important;
    }
    .space-label.sun-lbl {
      border-color: rgba(251, 191, 36, 0.55) !important;
      color: #fef3c7 !important;
      background: rgba(34, 18, 4, 0.68) !important;
    }
    .space-label.gal {
      border-color: rgba(125, 211, 252, 0.42) !important;
      color: #bae6fd !important;
    }
    .space-label.bh {
      border-color: rgba(245, 158, 11, 0.55) !important;
      color: #fcd34d !important;
    }
    .space-label.gx-subtle-lbl {
      font-size: 0.58rem !important;
      opacity: 0.82;
      background: rgba(6, 12, 24, 0.50) !important;
      border-color: rgba(148, 197, 255, 0.20) !important;
    }
    @media (max-width: 640px) {
      .space-label {
        font-size: 0.56rem !important;
        padding: 2px 6px !important;
      }
    }
  `;
  document.head.appendChild(css);

  // Subtle pinpoint foreground star shimmer
  const starCanvas = document.createElement('canvas');
  starCanvas.id = 'gx-real-stars';
  const vignette = document.createElement('div');
  vignette.id = 'gx-real-vignette';
  document.body.append(starCanvas, vignette);

  const sCtx = starCanvas.getContext('2d');
  const starColors = ['#cfe2ff', '#eef4ff', '#ffffff', '#fff4d6', '#ffd2a1'];
  let stars = [];

  function buildStars() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    starCanvas.width = Math.floor(w * dpr);
    starCanvas.height = Math.floor(h * dpr);
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(240, Math.floor((w * h) / 5600));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() < 0.9 ? 0.45 + Math.random() * 0.55 : 1.0 + Math.random() * 0.75,
      a: 0.22 + Math.random() * 0.52,
      tw: 0.6 + Math.random() * 1.9,
      ph: Math.random() * Math.PI * 2,
      c: starColors[Math.floor(Math.random() * starColors.length)]
    }));
  }

  function drawStars(t) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    sCtx.clearRect(0, 0, w, h);
    const sec = t * 0.001;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      sCtx.globalAlpha = s.a * (0.74 + 0.26 * Math.sin(sec * s.tw + s.ph));
      sCtx.fillStyle = s.c;
      sCtx.beginPath();
      sCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      sCtx.fill();
    }
    sCtx.globalAlpha = 1;
    requestAnimationFrame(drawStars);
  }

  buildStars();
  window.addEventListener('resize', buildStars);
  requestAnimationFrame(drawStars);

  // 2. Wait for window.GX to finish initializing in sky.html
  function waitForGX(cb, tries = 0) {
    const gx = window.GX;
    if (gx && gx.THREE && gx.scene && gx.solarGroup && Array.isArray(gx.planets) && gx.planets.length >= 8) {
      cb(gx);
    } else if (tries < 120) {
      setTimeout(() => waitForGX(cb, tries + 1), 60);
    }
  }

  waitForGX((GX) => {
    const {
      THREE, scene, camera, renderer, controls,
      solarGroup, universeGroup, sunMesh, planets,
      starSpriteTex, sunGlowTex, registerItem, rng, labelItems, labelsLayer
    } = GX;

    const isMobile = window.innerWidth < 700;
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

    // ---- A. Photorealistic Lighting & Filmic Exposure ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010308);
      }
      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.55;
        } else if (obj.isPointLight) {
          obj.intensity = 5.4;
          obj.color.setHex(0xfff2d6);
        }
      });
    } catch {}

    // ---- B. Astrophotography Milky Way + Great Rift Dust Sky Dome ----
    try {
      const skyDome = scene.children.find(
        (c) => c.isMesh && c.geometry?.parameters?.radius > 10000 && c.material?.isShaderMaterial
      );
      if (skyDome) {
        skyDome.material = new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          vertexShader: `
            varying vec3 vDir;
            void main() {
              vDir = normalize(position);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vDir;
            float h3(vec3 p) {
              p = fract(p * 0.3183099 + 0.1);
              p *= 17.0;
              return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }
            float n3(vec3 x) {
              vec3 i = floor(x), f = fract(x);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(mix(h3(i + vec3(0,0,0)), h3(i + vec3(1,0,0)), f.x),
                    mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x),
                    mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y),
                f.z
              );
            }
            float fbm5(vec3 p) {
              float v = 0.0, a = 0.5;
              for (int i = 0; i < 5; i++) {
                v += a * n3(p);
                p = p * 2.05 + vec3(1.7, -1.2, 0.9);
                a *= 0.5;
              }
              return v;
            }
            void main() {
              vec3 d = normalize(vDir);
              vec3 col = vec3(0.006, 0.011, 0.024);

              // Diagonal Milky Way plane sweeping lower-left -> upper-right behind Mars/Jupiter
              vec3 mwN = normalize(vec3(-0.386, 0.914, -0.129));
              vec3 gcDir = normalize(vec3(-0.048, -0.095, -0.994));
              float lat = abs(dot(d, mwN));
              float bandWide = exp(-pow(lat * 4.2, 1.35));
              float bandCore = exp(-pow(lat * 10.5, 1.6));
              float coreFocus = pow(max(dot(d, gcDir), 0.0), 4.5);

              float cloudA = fbm5(d * 6.0 + vec3(1.2, -0.5, 2.3));
              float cloudB = fbm5(d * 14.5 - vec3(2.1, 1.6, -0.8));
              float riftNoise = fbm5(d * 9.5 + vec3(4.1, 2.2, -3.1));

              // Dark Great Rift dust lane bisecting the bright galactic band
              float riftBand = exp(-pow((dot(d, mwN) + (cloudA - 0.5) * 0.09) * 18.0, 2.0));
              float dustAbsorb = clamp(riftBand * smoothstep(0.32, 0.72, riftNoise) * 0.84, 0.0, 0.86);

              vec3 outerStarlight = vec3(0.14, 0.21, 0.36);
              vec3 warmBulge = vec3(0.95, 0.76, 0.48);
              vec3 amberDust = vec3(0.54, 0.32, 0.16);
              vec3 pinkHII = vec3(0.58, 0.22, 0.36);

              vec3 mwColor = mix(outerStarlight, amberDust, smoothstep(0.34, 0.74, cloudA));
              mwColor = mix(mwColor, warmBulge, clamp(bandCore * (0.45 + coreFocus * 0.95), 0.0, 1.0));
              mwColor += pinkHII * smoothstep(0.66, 0.86, cloudB) * bandCore * 0.42;

              float starCloudMask = smoothstep(0.24, 0.78, cloudA * 0.68 + cloudB * 0.45);
              col += mwColor * bandWide * (0.28 + starCloudMask * 0.78) * (1.0 - dustAbsorb);
              col += warmBulge * coreFocus * bandCore * (0.55 + cloudB * 0.45) * (1.0 - dustAbsorb * 0.72);

              // Subtle deep-space sapphire/warm background nebula pockets
              float deepNebA = smoothstep(0.58, 0.88, fbm5(d * 3.4 + vec3(-3.2, 1.9, 2.4)));
              float deepNebB = smoothstep(0.60, 0.90, fbm5(d * 4.2 - vec3(1.8, 3.1, -1.5)));
              col += deepNebA * vec3(0.06, 0.12, 0.24) * 0.35;
              col += deepNebB * vec3(0.18, 0.10, 0.06) * 0.22;

              // Dense pinpoint background starfield directly on sky dome
              vec3 cell = floor(d * 340.0);
              float sRand = h3(cell);
              if (sRand > 0.986) {
                float mag = smoothstep(0.986, 0.9995, sRand);
                vec3 sCol = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.90, 0.72), h3(cell + 7.1));
                col += sCol * mag * (0.45 + bandWide * 0.85);
              }

              gl_FragColor = vec4(col, 1.0);
            }
          `
        });
      }
    } catch (e) {
      console.warn('Sky dome upgrade skipped:', e);
    }

    // ---- C. Photorealistic Procedural Spiral Galaxy Texture Generator ----
    function makeRealisticGalaxyTex(coreHex, armHex, outerHex, pinkHex, arms = 2, spin = 4.6, seed = 42, size = 512) {
      const r = rng(seed);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      // Deep galactic glow base
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.96);
      g.addColorStop(0.0, '#fffcf2');
      g.addColorStop(0.12, coreHex);
      g.addColorStop(0.36, armHex);
      g.addColorStop(0.72, outerHex);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);

      // Sweeping star-packed spiral arms + dark inner dust filaments + pink star-birth knots
      ctx.save();
      ctx.translate(cx, cy);
      for (let a = 0; a < arms; a++) {
        const baseAng = (a / arms) * Math.PI * 2;
        for (let step = 0; step < 190; step++) {
          const t = step / 190;
          const rad = size * (0.04 + Math.pow(t, 0.88) * 0.41);
          const ang = baseAng + t * spin;
          const spread = size * (0.018 + t * 0.055);
          const x = Math.cos(ang) * rad + (r() - 0.5) * spread;
          const y = Math.sin(ang) * rad + (r() - 0.5) * spread;

          // Bright star cloud puff
          const puffR = size * (0.015 + (1 - t) * 0.025 + r() * 0.018);
          const pg = ctx.createRadialGradient(x, y, 0, x, y, puffR);
          pg.addColorStop(0, t < 0.25 ? 'rgba(255,244,214,0.34)' : 'rgba(186,222,255,0.24)');
          pg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(x, y, puffR, 0, Math.PI * 2); ctx.fill();

          // Pink H-II star-forming knot along mid-arms
          if (t > 0.22 && t < 0.82 && r() > 0.72) {
            const kr = 2 + r() * 4.5;
            ctx.fillStyle = pinkHex;
            ctx.globalAlpha = 0.22 + r() * 0.28;
            ctx.beginPath(); ctx.arc(x, y, kr, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }

          // Dark dust lane hugging the inner edge of the spiral arm
          if (t > 0.10 && t < 0.78 && step % 2 === 0) {
            const dRad = rad * 0.91;
            const dx = Math.cos(ang - 0.12) * dRad;
            const dy = Math.sin(ang - 0.12) * dRad;
            const dr = size * (0.012 + r() * 0.016);
            ctx.fillStyle = 'rgba(8, 5, 4, 0.26)';
            ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Pinpoint individual foreground/arm stars
      for (let i = 0; i < 620; i++) {
        const t = Math.pow(r(), 1.35);
        const rad = size * (0.02 + t * 0.44);
        const ang = ((i % arms) / arms) * Math.PI * 2 + t * spin + (r() - 0.5) * (0.45 + t * 0.85);
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        ctx.fillStyle = r() > 0.35 ? 'rgba(235,246,255,0.82)' : 'rgba(255,232,188,0.82)';
        const sr = 0.5 + r() * 1.15;
        ctx.fillRect(x, y, sr, sr);
      }

      // Luminous golden galactic bulge core
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.17);
      cg.addColorStop(0.0, 'rgba(255, 253, 240, 1.0)');
      cg.addColorStop(0.32, 'rgba(255, 224, 155, 0.85)');
      cg.addColorStop(0.75, 'rgba(230, 165, 92, 0.22)');
      cg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, size * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }

    // ---- D. Upgraded High-Detail Planet Textures (Mars, Jupiter, Saturn, Neptune, Pluto) ----
    function makeJupiterHiResTex() {
      const w = isMobile ? 512 : 1024, h = isMobile ? 256 : 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [108, 98, 92],   // N Polar hood
        [182, 166, 146], // N Temperate
        [234, 218, 192], // N Tropical Zone (bright cream)
        [168, 108, 68],  // North Equatorial Belt (rusty ochre)
        [244, 232, 212], // Equatorial Zone (ivory)
        [176, 104, 62],  // South Equatorial Belt (deep terracotta)
        [232, 214, 186], // S Tropical Zone
        [154, 126, 100], // S Temperate Belt
        [214, 196, 170], // S Temperate Zone
        [114, 104, 96]   // S Polar hood
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const shear = Math.sin(v * Math.PI * 10.0) * 0.014;
          const turb = (fbm(u + shear, v * 3.0, 10, 10, 4, 815) - 0.5) * 0.068;
          const fine = (fbm(u * 2.0, v * 6.0, 20, 16, 3, 944) - 0.5) * 0.022;
          const vv = clamp01(v + turb + fine);
          const pos = vv * nCol;
          const i0 = Math.min(nCol - 1, Math.floor(pos));
          const k = smoothstep(pos - i0);
          let R = mix(pal[i0][0], pal[i0 + 1][0], k);
          let G = mix(pal[i0][1], pal[i0 + 1][1], k);
          let B = mix(pal[i0][2], pal[i0 + 1][2], k);

          // Great Red Spot with crisp swirling collar
          let dx = u - 0.56; if (dx > 0.5) dx -= 1.0; if (dx < -0.5) dx += 1.0;
          const dy = (v - 0.625) * 2.25;
          const d = Math.hypot(dx / 0.052, dy / 0.068);
          if (d < 1.38) {
            const s = clamp01(1.0 - d / 1.38);
            const swirl = 0.65 + 0.35 * Math.sin(d * 10.0 + Math.atan2(dy, dx) * 2.0);
            const kSpot = s * s * swirl;
            R = mix(R, 210, kSpot); G = mix(G, 86, kSpot); B = mix(B, 50, kSpot);
          }
          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R);
          img.data[idx + 1] = clampByte(G);
          img.data[idx + 2] = clampByte(B);
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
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
          let R = mix(118, 208, n * 0.72 + fine * 0.28);
          let G = mix(94, 184, n * 0.72 + fine * 0.28);
          let B = mix(82, 164, n * 0.72 + fine * 0.28);

          // Bright nitrogen-ice heart (Tombaugh Regio / Sputnik Planitia)
          let dx = u - 0.54; if (dx > 0.5) dx -= 1;
          const dy = (v - 0.52) * 1.9;
          const heart = Math.hypot((dx - 0.025) / 0.085, dy / 0.14);
          const heart2 = Math.hypot((dx + 0.03) / 0.07, (dy + 0.02) / 0.11);
          const hMask = clamp01(1.0 - Math.min(heart, heart2));
          if (hMask > 0) {
            const k = smoothstep(hMask);
            R = mix(R, 242, k * 0.88);
            G = mix(G, 234, k * 0.88);
            B = mix(B, 224, k * 0.88);
          }

          // Dark Cthulhu Macula equatorial belt
          const belt = Math.exp(-Math.pow((v - 0.58) * 7.5, 2)) * clamp01(1.0 - hMask * 2.0) * smoothstep(clamp01((n - 0.35) * 2.2));
          R = mix(R, 76, belt * 0.58);
          G = mix(G, 48, belt * 0.58);
          B = mix(B, 42, belt * 0.58);

          const idx = (y * w + x) * 4;
          img.data[idx] = clampByte(R);
          img.data[idx + 1] = clampByte(G);
          img.data[idx + 2] = clampByte(B);
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    }

    // ---- E. Diagonal Hero Solar System Lineup (Lower-Left Sun -> Upper-Right Pluto) ----
    solarGroup.rotation.set(0.06, 0, 0.24);

    // Enlarge Sun + add extra fiery coronal halo so it anchors the lower-left hero frame
    if (sunMesh) {
      sunMesh.scale.setScalar(1.36);
    }
    const sunBigHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex,
      color: 0xffa630,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    sunBigHalo.scale.set(78, 78, 1);
    solarGroup.add(sunBigHalo);

    // Exact compacted radii + hero angles so all 9 worlds + belt fit inside both PC & Phone screens
    const HERO_PLANETS = {
      Mercury: { dist: 22.0,  angle: 0.22,  incl: 0.04,  scale: 1.04, speedMult: 0.20, label: 'Mercury · 0.39 AU' },
      Venus:   { dist: 31.5,  angle: 0.10,  incl: -0.02, scale: 1.04, speedMult: 0.20, label: 'Venus · 0.72 AU' },
      Earth:   { dist: 43.0,  angle: 0.16,  incl: 0.00,  scale: 1.00, speedMult: 0.22, label: 'Earth · 1.00 AU' },
      Mars:    { dist: 54.5,  angle: -0.04, incl: 0.03,  scale: 1.06, speedMult: 0.22, label: 'Mars · 1.52 AU' },
      Jupiter: { dist: 80.0,  angle: -0.06, incl: -0.01, scale: 1.10, speedMult: 0.24, label: 'Jupiter · 5.20 AU' },
      Saturn:  { dist: 100.5, angle: -0.14, incl: 0.02,  scale: 1.03, speedMult: 0.25, label: 'Saturn · 9.58 AU' },
      Uranus:  { dist: 119.5, angle: -0.22, incl: -0.01, scale: 1.02, speedMult: 0.25, label: 'Uranus · 19.22 AU' },
      Neptune: { dist: 135.0, angle: -0.27, incl: 0.01,  scale: 1.02, speedMult: 0.25, label: 'Neptune · 30.07 AU' }
    };

    // Hide old orbit loops so we can build crisp matched orbits + Pluto orbit
    solarGroup.children.forEach((child) => {
      if (child.isLineLoop) child.visible = false;
    });

    const orbitLinesGroup = new THREE.Group();
    solarGroup.add(orbitLinesGroup);

    function addCrispOrbit(dist, incl, colorHex, opacity) {
      const pts = [];
      const segs = 256;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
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
      p.incl = cfg.incl;
      p.speed = p.speed * cfg.speedMult;
      p.group.scale.setScalar(cfg.scale);
      p.group.position.set(
        Math.cos(p.angle) * p.dist,
        Math.sin(p.angle) * Math.sin(p.incl) * p.dist,
        Math.sin(p.angle) * p.dist
      );

      const orbitCol = name === 'Earth' ? 0x7dd3fc : name === 'Saturn' ? 0xf3ddb4 : 0x9fbce0;
      const orbitOp = name === 'Earth' ? 0.36 : name === 'Saturn' ? 0.28 : 0.20;
      addCrispOrbit(p.dist, p.incl, orbitCol, orbitOp);

      // Upgrade Jupiter with high-res storm bands + Io & Ganymede Galilean moons
      if (name === 'Jupiter' && p.mesh?.material) {
        p.mesh.material.map = makeJupiterHiResTex();
        p.mesh.material.roughness = 0.72;
        p.mesh.material.needsUpdate = true;

        const ioPivot = new THREE.Group();
        const ioMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.54, 20, 20),
          new THREE.MeshStandardMaterial({ color: 0xefd06b, roughness: 0.88 })
        );
        ioMesh.position.set(7.1, 0.25, 2.2);
        ioPivot.add(ioMesh);
        p.group.add(ioPivot);
        p.pivots.push({ grp: ioPivot, spd: 0.026 });

        const ganPivot = new THREE.Group();
        const ganMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.84, 22, 22),
          new THREE.MeshStandardMaterial({ color: 0xb9aea0, roughness: 0.9 })
        );
        ganMesh.position.set(-10.2, -0.3, 3.1);
        ganPivot.add(ganMesh);
        p.group.add(ganPivot);
        p.pivots.push({ grp: ganPivot, spd: 0.014 });
      }

      // Add Neptune's delicate Adams ring
      if (name === 'Neptune') {
        const nRing = new THREE.Mesh(
          new THREE.RingGeometry(4.5, 4.95, 96),
          new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
        );
        nRing.rotation.x = Math.PI / 2;
        p.group.add(nRing);
      }

      // Update floating label text with AU distance
      const lblEntry = labelItems.find((it) => it.obj === p.mesh);
      if (lblEntry) {
        lblEntry.el.textContent = cfg.label;
      }
    });

    // Update Sun label to match telemetry style
    const sunLbl = labelItems.find((it) => it.obj === sunMesh);
    if (sunLbl) {
      sunLbl.el.textContent = 'Sun · G2V';
      sunLbl.yOffset = 16.5;
    }

    // ---- F. Dense Shaded 3D Rocky Asteroid Belt between Mars (54.5) & Jupiter (80.0) ----
    if (GX.asteroidBelt) {
      GX.asteroidBelt.visible = false;
    }
    const rockyBelt = (() => {
      const r = rng(4242);
      const count = isMobile ? 2200 : 3400;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const rockPalette = [0xc9beae, 0xa89b8a, 0x8a7d6d, 0xd8d0c4, 0x73685c];
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const spread = (r() + r()) * 0.5; // Gaussian-like dense core band
        const rad = 59.8 + spread * 10.4;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 3.8 * (0.4 + Math.sin(ang * 2) * 0.3);
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(rockPalette[Math.floor(r() * rockPalette.length)]);
        const b = 0.65 + r() * 0.35;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: isMobile ? 1.05 : 1.25,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      }));
      solarGroup.add(pts);

      // Asteroid Belt anchor label right along the hero arc
      const beltMarker = new THREE.Object3D();
      beltMarker.position.set(Math.cos(0.18) * 65.0, -2.5, Math.sin(0.18) * 65.0);
      solarGroup.add(beltMarker);
      const bLbl = document.createElement('button');
      bLbl.type = 'button';
      bLbl.className = 'space-label gx-subtle-lbl';
      bLbl.textContent = 'Asteroids';
      bLbl.style.pointerEvents = 'none';
      labelsLayer.appendChild(bLbl);
      labelItems.push({ el: bLbl, obj: beltMarker, zone: 'solar', yOffset: -2.2 });
      return pts;
    })();

    // ---- G. Add Pluto + Charon + Icy Kuiper Belt at Upper-Right (39.48 AU) ----
    const plutoGroup = new THREE.Group();
    const plutoDist = 149.5;
    const plutoAngle = -0.33;
    const plutoIncl = 0.06;
    plutoGroup.rotation.z = 2.08;
    plutoGroup.position.set(
      Math.cos(plutoAngle) * plutoDist,
      Math.sin(plutoAngle) * Math.sin(plutoIncl) * plutoDist,
      Math.sin(plutoAngle) * plutoDist
    );
    const plutoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 36, 36),
      new THREE.MeshStandardMaterial({ map: makePlutoTex(), roughness: 0.90, metalness: 0.03 })
    );
    plutoGroup.add(plutoMesh);

    const charonPivot = new THREE.Group();
    const charonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 22, 22),
      new THREE.MeshStandardMaterial({ color: 0xa49c96, roughness: 0.94 })
    );
    charonMesh.position.set(3.2, 0.25, 0);
    charonPivot.add(charonMesh);
    plutoGroup.add(charonPivot);
    solarGroup.add(plutoGroup);

    addCrispOrbit(plutoDist, plutoIncl, 0x94a3b8, 0.16);

    planets.push({
      group: plutoGroup,
      mesh: plutoMesh,
      cloudMesh: null,
      pivots: [{ grp: charonPivot, spd: 0.015 }],
      dist: plutoDist,
      speed: 0.00032,
      spin: 0.008,
      angle: plutoAngle,
      incl: plutoIncl
    });

    registerItem({
      mesh: plutoMesh,
      zone: 'solar',
      cat: 'solar',
      labelText: 'Kuiper Belt / Pluto · 39.48 AU',
      yOffset: 2.8,
      data: {
        name: 'Pluto & Kuiper Belt',
        type: 'Kuiper Belt Dwarf Planet',
        distance: '~5.9B km (39.48 AU avg)',
        size: '~2,377 km wide',
        mass: '~0.0022× Earth mass',
        extra: '~-230 °C · ~248 yr orbit',
        viewDist: 9,
        fact: 'Pluto has a giant bright heart-shaped glacier of frozen nitrogen called Sputnik Planitia and orbits alongside its huge moon Charon!',
        comp: 'Water-ice bedrock mountains, frozen nitrogen/methane plains, and a hazy blue tenuous atmosphere.',
        disc: 'Discovered by Clyde Tombaugh in 1930 and flown past up close by NASA’s New Horizons spacecraft in July 2015.',
        view: 'Requires a large backyard telescope (10-inch+) and star charts; sits far beyond Neptune inside the icy Kuiper Belt.',
        ai: 'Way out past Neptune lives Pluto—an icy world with towering frozen mountains and a giant white heart painted across its surface!'
      }
    });

    // Subtle Icy Kuiper Belt dust ring around 142..166
    const kuiperBelt = (() => {
      const r = rng(8844);
      const count = isMobile ? 950 : 1600;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const rad = 143 + r() * 24;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 9.5;
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(r() > 0.4 ? 0x9ec5e8 : 0xcbd5e1);
        const b = 0.45 + r() * 0.4;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: 1.0,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      }));
      solarGroup.add(pts);
      return pts;
    })();

    // ---- H. Photorealistic Distant Galaxies Visible RIGHT INSIDE Universal Space View ----
    const texAndro = makeRealisticGalaxyTex('#ffe6b0', 'rgba(170,192,255,0.62)', 'rgba(65,105,225,0.12)', 'rgba(244,114,182,0.7)', 2, 5.2, 3101);
    const texWhirl = makeRealisticGalaxyTex('#fff0cc', 'rgba(116,182,255,0.64)', 'rgba(99,102,241,0.14)', 'rgba(244,63,94,0.8)', 2, 6.2, 3102);
    const texPinwh = makeRealisticGalaxyTex('#fff2d2', 'rgba(128,196,255,0.58)', 'rgba(168,85,247,0.12)', 'rgba(232,121,249,0.7)', 4, 4.8, 3103);
    const texSomb  = makeRealisticGalaxyTex('#ffe4a8', 'rgba(225,180,115,0.55)', 'rgba(110,75,45,0.10)', 'rgba(251,191,36,0.45)', 2, 3.8, 3104);
    const texLmc   = makeRealisticGalaxyTex('#d8efff', 'rgba(147,197,253,0.52)', 'rgba(129,140,248,0.12)', 'rgba(244,114,182,0.85)', 3, 2.4, 3105);

    const bgGalaxies = [
      { name: 'Andromeda (M31)', pos: [26, 98, -260],  size: [84, 38], rot: [0.35, 0.15, -0.52], tex: texAndro, target: GX.androHit },
      { name: 'Pinwheel (M101)', pos: [2, 66, -255],   size: [44, 44], rot: [0.18, 0.08, 0.22],  tex: texPinwh, target: GX.m33Hit },
      { name: 'Whirlpool (M51)', pos: [138, -82, -230], size: [54, 46], rot: [0.22, -0.18, 0.42], tex: texWhirl, target: GX.m51Hit },
      { name: 'Magellanic Cloud', pos: [88, -112, -225], size: [48, 34], rot: [0.12, 0.2, -0.3],  tex: texLmc,   target: GX.lmcHit },
      { name: 'Sombrero (M104)', pos: [86, 102, -285], size: [58, 22], rot: [0.12, 0.1, 0.24],   tex: texSomb,  target: GX.m104Hit }
    ];

    bgGalaxies.forEach((bg) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(bg.size[0], bg.size[1]),
        new THREE.MeshBasicMaterial({
          map: bg.tex,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      mesh.position.set(bg.pos[0], bg.pos[1], bg.pos[2]);
      mesh.rotation.set(bg.rot[0], bg.rot[1], bg.rot[2]);
      solarGroup.add(mesh);

      if (bg.target) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'space-label gal gx-subtle-lbl';
        el.textContent = '✦ ' + bg.name;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          GX.selectObject(bg.target);
        });
        labelsLayer.appendChild(el);
        labelItems.push({ el, obj: mesh, zone: 'solar', yOffset: bg.size[1] * 0.48 });
      }
    });

    // Also enhance Deep Universe spiral galaxies with photorealistic spiral-arm + dust-lane planes
    [
      [GX.mwMini, 440, texPinwh],
      [GX.andro,  680, texAndro],
      [GX.m33,    330, texPinwh],
      [GX.m51,    480, texWhirl],
      [GX.m104,   450, texSomb]
    ].forEach(([grp, dim, tex]) => {
      if (!grp) return;
      const disk = new THREE.Mesh(
        new THREE.PlaneGeometry(dim, dim),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      disk.rotation.x = -Math.PI / 2;
      grp.add(disk);
    });

    // ---- I. Hero Camera Framing (Landscape PC + Portrait Phone) & Orbits Toggle ----
    const SOLAR_TARGET = new THREE.Vector3(68, 19, -8);
    function computeHeroCam() {
      const portrait = window.innerWidth < window.innerHeight;
      return portrait
        ? new THREE.Vector3(68, 48, 255)
        : new THREE.Vector3(66, 36, 124);
    }

    GX.SOLAR_HOME.copy(computeHeroCam());
    camera.position.copy(GX.SOLAR_HOME);
    controls.target.copy(SOLAR_TARGET);
    controls.update();

    let heroFly = null;
    function flyToHeroSolar() {
      // Cancel sky.html's internal flyTarget=(0,0,0) cleanly via controls 'start' event
      controls.dispatchEvent({ type: 'start' });
      heroFly = {
        cam: computeHeroCam(),
        tgt: SOLAR_TARGET.clone()
      };
    }

    controls.addEventListener('start', () => { heroFly = null; });

    ['btnSolar', 'ztSolar', 'btnResetView', 'btnFullscreenFit'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', () => {
        setTimeout(() => {
          if (GX.getState().activeZone === 'solar' && !GX.getState().trackedObj) {
            flyToHeroSolar();
          }
        }, 20);
      });
    });

    // Add "Orbits" toggle button inside Gear Controls Sheet
    const topControls = document.querySelector('#controlsSheet .controls');
    if (topControls && !document.getElementById('btnOrbitsToggle')) {
      const btnOrbits = document.createElement('button');
      btnOrbits.id = 'btnOrbitsToggle';
      btnOrbits.type = 'button';
      btnOrbits.className = 'btn btn-primary';
      btnOrbits.textContent = 'Orbits';
      btnOrbits.title = 'Toggle planet orbit paths';
      let orbitsOn = true;
      btnOrbits.addEventListener('click', () => {
        orbitsOn = !orbitsOn;
        orbitLinesGroup.visible = orbitsOn;
        btnOrbits.classList.toggle('btn-primary', orbitsOn);
      });
      topControls.appendChild(btnOrbits);
    }

    // ---- J. Per-Frame Hook for Belt Spin, Coronal Pulse & Smooth Hero Return ----
    GX.hooks.push((dt) => {
      const paused = GX.getState().paused;
      const now = performance.now();
      const pulse = 78 + Math.sin(now * 0.0016) * 3.2;
      sunBigHalo.scale.set(pulse, pulse, 1);

      if (!paused) {
        if (rockyBelt) rockyBelt.rotation.y += 0.00035;
        if (kuiperBelt) kuiperBelt.rotation.y += 0.00012;
      }

      if (heroFly) {
        camera.position.lerp(heroFly.cam, 0.085);
        controls.target.lerp(heroFly.tgt, 0.085);
        if (camera.position.distanceTo(heroFly.cam) < 0.8 && controls.target.distanceTo(heroFly.tgt) < 0.8) {
          camera.position.copy(heroFly.cam);
          controls.target.copy(heroFly.tgt);
          heroFly = null;
        }
      }
    });

    window.addEventListener('resize', () => {
      GX.SOLAR_HOME.copy(computeHeroCam());
    });
  });
})();
