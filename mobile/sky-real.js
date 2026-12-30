 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Zero-overhead crisp telemetry pills (no GPU-killing canvas filter, 2D star loop, or label backdrop-filter)
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010308 !important; }
    .space-label {
      padding: 3px 7px !important;
      border-radius: 6px !important;
      font-size: 0.62rem !important;
      font-weight: 600 !important;
      letter-spacing: 0.05em !important;
      text-transform: uppercase;
      color: rgba(235, 244, 255, 0.96) !important;
      background: rgba(6, 13, 26, 0.80) !important;
      border: 1px solid rgba(148, 197, 255, 0.30) !important;
      transform: translate3d(-50%, -152%, 0) !important;
      contain: layout style;
    }
    .space-label:hover {
      border-color: rgba(56, 189, 248, 0.88) !important;
      color: #7dd3fc !important;
      background: rgba(8, 22, 46, 0.92) !important;
    }
    .space-label.sun-lbl {
      border-color: rgba(251, 191, 36, 0.58) !important;
      color: #fef3c7 !important;
      background: rgba(34, 18, 4, 0.82) !important;
    }
    .space-label.gal {
      border-color: rgba(125, 211, 252, 0.44) !important;
      color: #bae6fd !important;
    }
    .space-label.bh {
      border-color: rgba(245, 158, 11, 0.58) !important;
      color: #fcd34d !important;
    }
    .space-label.gx-subtle-lbl {
      font-size: 0.56rem !important;
      opacity: 0.84;
      background: rgba(6, 12, 24, 0.68) !important;
      border-color: rgba(148, 197, 255, 0.22) !important;
    }
    @media (max-width: 640px) {
      .space-label {
        font-size: 0.54rem !important;
        padding: 2px 5px !important;
      }
    }
  `;
  document.head.appendChild(css);

  // 2. Wait for window.GX from sky.html
  function waitForGX(cb, tries = 0) {
    const gx = window.GX;
    if (gx && gx.THREE && gx.scene && gx.solarGroup && Array.isArray(gx.planets) && gx.planets.length >= 8) {
      cb(gx);
    } else if (tries < 120) {
      setTimeout(() => waitForGX(cb, tries + 1), 50);
    }
  }

  waitForGX((GX) => {
    const {
      THREE, scene, camera, renderer, controls,
      solarGroup, galaxyGroup, universeGroup, sunMesh, planets, mwSpiral,
      starSpriteTex, sunGlowTex, registerItem, rng, labelItems, labelsLayer
    } = GX;

    const isMobile = window.innerWidth < 820 || (navigator.maxTouchPoints || 0) > 0;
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

    // ---- A. Smooth Touch Controls & Filmic Lighting ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010308);
      }
      controls.enableDamping = true;
      controls.dampingFactor = 0.085;
      controls.rotateSpeed = isMobile ? 0.78 : 0.9;
      controls.zoomSpeed = isMobile ? 0.85 : 1.0;

      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.58;
        } else if (obj.isPointLight) {
          obj.intensity = 5.4;
          obj.color.setHex(0xfff2d6);
        }
      });

      // Trim heavy mobile overdraw on background ambient clouds & star point clouds
      if (isMobile) {
        scene.children.forEach((obj) => {
          // Hide the two 36-sprite ambient nebula groups (pre-baked Milky Way dome handles nebulae with zero overdraw)
          if (obj.isGroup && obj !== solarGroup && obj !== galaxyGroup && obj !== universeGroup) {
            obj.visible = false;
          }
          // Trim 6000-star Points draw range on mobile (sky dome already renders crisp stars)
          if (obj.isPoints && obj.geometry?.attributes?.position?.count >= 5000) {
            obj.geometry.setDrawRange(0, 2200);
            if (obj.material) obj.material.size = 38;
          }
        });
        if (mwSpiral && mwSpiral.children[0]?.geometry?.attributes?.position?.count > 10000) {
          mwSpiral.children[0].geometry.setDrawRange(0, 9500);
        }
      }
    } catch {}

    // ---- B. Pre-Baked Photorealistic Milky Way Sky Dome (1 texture fetch/px = 60 FPS on mobile!) ----
    function makeMilkyWayDomeTex() {
      const w = isMobile ? 1024 : 2048;
      const h = isMobile ? 512 : 1024;
      const r = rng(202612);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');

      // Deep cosmos base
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0.0, '#02050d');
      bg.addColorStop(0.45, '#040a18');
      bg.addColorStop(0.55, '#040a18');
      bg.addColorStop(1.0, '#02050d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Helper to paint wrapped clouds cleanly across equirectangular seam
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

      // 1. Wide outer sapphire starlight ribbon along equator (y = h * 0.5)
      const bandGrad = ctx.createLinearGradient(0, h * 0.22, 0, h * 0.78);
      bandGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      bandGrad.addColorStop(0.28, 'rgba(26, 48, 92, 0.22)');
      bandGrad.addColorStop(0.5, 'rgba(64, 96, 152, 0.36)');
      bandGrad.addColorStop(0.72, 'rgba(26, 48, 92, 0.22)');
      bandGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, h * 0.22, w, h * 0.56);

      // 2. Luminous Milky Way star clouds + warm amber pockets (core peaks around u = 0.75 = -Z)
      const coreX = w * 0.75;
      for (let i = 0; i < (isMobile ? 95 : 160); i++) {
        const u = r();
        const x = u * w;
        const dCore = Math.min(Math.abs(u - 0.75), 1 - Math.abs(u - 0.75));
        const nearCore = Math.exp(-Math.pow(dCore / 0.17, 2));
        const y = h * 0.5 + (r() - 0.5) * h * (0.16 + nearCore * 0.08);
        const rx = w * (0.03 + r() * 0.065);
        const ry = h * (0.035 + r() * 0.055);
        const rot = (r() - 0.5) * 0.45;
        if (nearCore > 0.35 && r() > 0.28) {
          paintPuff(x, y, rx, ry, rot,
            `rgba(255, 224, 168, ${(0.18 + nearCore * 0.24).toFixed(3)})`,
            `rgba(186, 118, 62, ${(0.10 + nearCore * 0.14).toFixed(3)})`,
            'rgba(0,0,0,0)'
          );
        } else if (r() > 0.84) {
          paintPuff(x, y, rx * 0.7, ry * 0.7, rot,
            'rgba(195, 86, 138, 0.14)',
            'rgba(110, 48, 96, 0.06)',
            'rgba(0,0,0,0)'
          );
        } else {
          paintPuff(x, y, rx, ry, rot,
            'rgba(148, 192, 245, 0.15)',
            'rgba(62, 102, 175, 0.08)',
            'rgba(0,0,0,0)'
          );
        }
      }

      // 3. Intense golden Galactic Bulge at u = 0.75 (behind Mars & Jupiter)
      paintPuff(coreX, h * 0.5, w * 0.14, h * 0.12, 0.02,
        'rgba(255, 244, 212, 0.62)',
        'rgba(235, 168, 92, 0.28)',
        'rgba(0,0,0,0)'
      );
      paintPuff(coreX - w * 0.04, h * 0.48, w * 0.09, h * 0.075, -0.05,
        'rgba(255, 232, 186, 0.42)',
        'rgba(196, 128, 72, 0.18)',
        'rgba(0,0,0,0)'
      );

      // 4. Dark Great Rift dust lanes carving realistic contrast right through the bright core
      for (let i = 0; i < (isMobile ? 65 : 110); i++) {
        const u = r();
        const x = u * w;
        const y = h * 0.5 + Math.sin(u * Math.PI * 6) * h * 0.015 + (r() - 0.5) * h * 0.055;
        const rx = w * (0.018 + r() * 0.045);
        const ry = h * (0.010 + r() * 0.022);
        const rot = (r() - 0.5) * 0.35;
        paintPuff(x, y, rx, ry, rot,
          'rgba(5, 6, 12, 0.68)',
          'rgba(12, 9, 10, 0.32)',
          'rgba(0,0,0,0)'
        );
      }

      // 5. Crisp multi-color pinpoint starfield concentrated along the galactic plane
      const starPalette = ['#ffffff', '#dbeafe', '#fff2cc', '#bae6fd', '#ffd8a8', '#e2e8f0'];
      const totalStars = isMobile ? 2600 : 5200;
      for (let i = 0; i < totalStars; i++) {
        const inBand = i < totalStars * 0.62;
        const x = r() * w;
        const y = inBand
          ? h * 0.5 + ((r() + r() + r()) / 3 - 0.5) * h * 0.34
          : r() * h;
        const sz = r() < 0.88 ? 0.6 + r() * 0.7 : 1.3 + r() * 1.1;
        ctx.globalAlpha = inBand ? (0.35 + r() * 0.65) : (0.25 + r() * 0.55);
        ctx.fillStyle = starPalette[Math.floor(r() * starPalette.length)];
        ctx.fillRect(x, y, sz, sz);
      }
      ctx.globalAlpha = 1;

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    }

    try {
      const skyDome = scene.children.find(
        (c) => c.isMesh && c.geometry?.parameters?.radius > 10000 && c.material
      );
      if (skyDome) {
        const mwTex = makeMilkyWayDomeTex();
        skyDome.material = new THREE.MeshBasicMaterial({
          map: mwTex,
          side: THREE.BackSide,
          depthWrite: false
        });
        // Exact tilt matching diagonal Sun-to-Pluto sweep & Galactic Core behind Mars/Jupiter
        skyDome.rotation.set(-0.14, 0, 0.40);
      }
    } catch (e) {
      console.warn('Pre-baked sky dome skipped:', e);
    }

    // ---- C. Fast Photorealistic Procedural Spiral Galaxy Textures ----
    function makeRealisticGalaxyTex(coreHex, armHex, outerHex, pinkHex, arms = 2, spin = 4.6, seed = 42) {
      const size = isMobile ? 256 : 512;
      const r = rng(seed);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.96);
      g.addColorStop(0.0, '#fffcf2');
      g.addColorStop(0.12, coreHex);
      g.addColorStop(0.36, armHex);
      g.addColorStop(0.72, outerHex);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);

      const steps = isMobile ? 105 : 180;
      ctx.save();
      ctx.translate(cx, cy);
      for (let a = 0; a < arms; a++) {
        const baseAng = (a / arms) * Math.PI * 2;
        for (let step = 0; step < steps; step++) {
          const t = step / steps;
          const rad = size * (0.04 + Math.pow(t, 0.88) * 0.41);
          const ang = baseAng + t * spin;
          const spread = size * (0.018 + t * 0.055);
          const x = Math.cos(ang) * rad + (r() - 0.5) * spread;
          const y = Math.sin(ang) * rad + (r() - 0.5) * spread;

          const puffR = size * (0.016 + (1 - t) * 0.025 + r() * 0.018);
          const pg = ctx.createRadialGradient(x, y, 0, x, y, puffR);
          pg.addColorStop(0, t < 0.25 ? 'rgba(255,244,214,0.34)' : 'rgba(186,222,255,0.24)');
          pg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(x, y, puffR, 0, Math.PI * 2); ctx.fill();

          if (t > 0.22 && t < 0.82 && r() > 0.72) {
            const kr = (isMobile ? 1.4 : 2.2) + r() * (isMobile ? 2.5 : 4.2);
            ctx.fillStyle = pinkHex;
            ctx.globalAlpha = 0.24 + r() * 0.26;
            ctx.beginPath(); ctx.arc(x, y, kr, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }

          if (t > 0.10 && t < 0.78 && step % 2 === 0) {
            const dRad = rad * 0.91;
            const dx = Math.cos(ang - 0.12) * dRad;
            const dy = Math.sin(ang - 0.12) * dRad;
            const dr = size * (0.013 + r() * 0.016);
            ctx.fillStyle = 'rgba(8, 5, 4, 0.26)';
            ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      const armStars = isMobile ? 260 : 580;
      for (let i = 0; i < armStars; i++) {
        const t = Math.pow(r(), 1.35);
        const rad = size * (0.02 + t * 0.44);
        const ang = ((i % arms) / arms) * Math.PI * 2 + t * spin + (r() - 0.5) * (0.45 + t * 0.85);
        ctx.fillStyle = r() > 0.35 ? 'rgba(235,246,255,0.82)' : 'rgba(255,232,188,0.82)';
        const sr = 0.5 + r() * 1.1;
        ctx.fillRect(Math.cos(ang) * rad, Math.sin(ang) * rad, sr, sr);
      }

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
      tex.anisotropy = isMobile ? 2 : 4;
      return tex;
    }

    // ---- D. Upgraded High-Detail Planet Textures (fast mobile sizing) ----
    function makeJupiterHiResTex() {
      const w = isMobile ? 512 : 1024, h = isMobile ? 256 : 512;
      const octA = isMobile ? 3 : 4;
      const octB = isMobile ? 2 : 3;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [108, 98, 92],
        [182, 166, 146],
        [234, 218, 192],
        [168, 108, 68],
        [244, 232, 212],
        [176, 104, 62],
        [232, 214, 186],
        [154, 126, 100],
        [214, 196, 170],
        [114, 104, 96]
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h;
        const shear = Math.sin(v * Math.PI * 10.0) * 0.014;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const turb = (fbm(u + shear, v * 3.0, 10, 10, octA, 815) - 0.5) * 0.068;
          const fine = (fbm(u * 2.0, v * 6.0, 20, 16, octB, 944) - 0.5) * 0.022;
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
      tex.anisotropy = isMobile ? 2 : 4;
      return tex;
    }

    function makePlutoTex() {
      const w = isMobile ? 256 : 512, h = isMobile ? 128 : 256;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const n = fbm(u, v, 6, 3, 3, 909);
          const fine = fbm(u, v, 18, 9, 2, 977);
          let R = mix(118, 208, n * 0.72 + fine * 0.28);
          let G = mix(94, 184, n * 0.72 + fine * 0.28);
          let B = mix(82, 164, n * 0.72 + fine * 0.28);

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
      tex.anisotropy = isMobile ? 2 : 4;
      return tex;
    }

    // ---- E. Diagonal Hero Solar System Lineup (Lower-Left Sun -> Upper-Right Pluto) ----
    solarGroup.rotation.set(0.06, 0, 0.24);

    if (sunMesh) {
      sunMesh.scale.setScalar(1.36);
    }

    // Trim redundant overlapping Sun halo sprites on mobile to cut alpha overdraw in half
    if (isMobile) {
      const originSprites = solarGroup.children.filter(
        (c) => c.isSprite && c.position.lengthSq() < 0.01 && c !== GX.sunCorona
      );
      originSprites.forEach((sp) => { sp.visible = false; });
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

    solarGroup.children.forEach((child) => {
      if (child.isLineLoop) child.visible = false;
    });

    const orbitLinesGroup = new THREE.Group();
    solarGroup.add(orbitLinesGroup);

    function addCrispOrbit(dist, incl, colorHex, opacity) {
      const pts = [];
      const segs = isMobile ? 144 : 256;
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

      if (name === 'Jupiter' && p.mesh?.material) {
        p.mesh.material.map = makeJupiterHiResTex();
        p.mesh.material.roughness = 0.72;
        p.mesh.material.needsUpdate = true;

        const ioPivot = new THREE.Group();
        const ioMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.54, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xefd06b, roughness: 0.88 })
        );
        ioMesh.position.set(7.1, 0.25, 2.2);
        ioPivot.add(ioMesh);
        p.group.add(ioPivot);
        p.pivots.push({ grp: ioPivot, spd: 0.026 });

        const ganPivot = new THREE.Group();
        const ganMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.84, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xb9aea0, roughness: 0.9 })
        );
        ganMesh.position.set(-10.2, -0.3, 3.1);
        ganPivot.add(ganMesh);
        p.group.add(ganPivot);
        p.pivots.push({ grp: ganPivot, spd: 0.014 });
      }

      if (name === 'Neptune') {
        const nRing = new THREE.Mesh(
          new THREE.RingGeometry(4.5, 4.95, 72),
          new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
        );
        nRing.rotation.x = Math.PI / 2;
        p.group.add(nRing);
      }

      const lblEntry = labelItems.find((it) => it.obj === p.mesh);
      if (lblEntry) {
        lblEntry.el.textContent = cfg.label;
      }
    });

    const sunLbl = labelItems.find((it) => it.obj === sunMesh);
    if (sunLbl) {
      sunLbl.el.textContent = 'Sun · G2V';
      sunLbl.yOffset = 16.5;
    }

    // ---- F. Crisp Rocky Asteroid Belt (mobile-tuned particle count) ----
    if (GX.asteroidBelt) {
      GX.asteroidBelt.visible = false;
    }
    const rockyBelt = (() => {
      const r = rng(4242);
      const count = isMobile ? 1150 : 2800;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const rockPalette = [0xc9beae, 0xa89b8a, 0x8a7d6d, 0xd8d0c4, 0x73685c];
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const spread = (r() + r()) * 0.5;
        const rad = 59.8 + spread * 10.4;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 3.8 * (0.4 + Math.sin(ang * 2) * 0.3);
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(rockPalette[Math.floor(r() * rockPalette.length)]);
        const b = 0.68 + r() * 0.32;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: isMobile ? 1.15 : 1.25,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      }));
      solarGroup.add(pts);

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

    // ---- G. Pluto + Charon + Icy Kuiper Belt (39.48 AU) ----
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
      new THREE.SphereGeometry(1.42, 28, 28),
      new THREE.MeshStandardMaterial({ map: makePlutoTex(), roughness: 0.90, metalness: 0.03 })
    );
    plutoGroup.add(plutoMesh);

    const charonPivot = new THREE.Group();
    const charonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 16, 16),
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

    const kuiperBelt = (() => {
      const r = rng(8844);
      const count = isMobile ? 520 : 1250;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const rad = 143 + r() * 24;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = (r() - 0.5) * 9.5;
        pos[i * 3 + 2] = Math.sin(ang) * rad;
        const c = new THREE.Color(r() > 0.4 ? 0x9ec5e8 : 0xcbd5e1);
        const b = 0.48 + r() * 0.38;
        col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({
        size: 1.05,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.46,
        depthWrite: false
      }));
      solarGroup.add(pts);
      return pts;
    })();

    // ---- H. Clickable Distant Galaxies Visible Inside Universal Space View ----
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

    // ---- I. Hero Camera Framing & Orbits Toggle ----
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

    // ---- J. Lightweight Per-Frame Hook ----
    GX.hooks.push(() => {
      const paused = GX.getState().paused;
      const pulse = 78 + Math.sin(performance.now() * 0.0016) * 3.0;
      sunBigHalo.scale.set(pulse, pulse, 1);

      if (!paused) {
        if (rockyBelt) rockyBelt.rotation.y += 0.00035;
        if (kuiperBelt) kuiperBelt.rotation.y += 0.00012;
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
    });

    window.addEventListener('resize', () => {
      GX.SOLAR_HOME.copy(computeHeroCam());
    });
  });
})();
