 (() => {
  if (window.__gxRealLoaded) return;
  window.__gxRealLoaded = true;

  // 1. Clean borderless floating labels (matches Universal Space View video look, zero blur lag)
  const css = document.createElement('style');
  css.textContent = `
    body { background: #010308 !important; }
    .space-label {
      padding: 2px 5px !important;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      font-size: 0.66rem !important;
      font-weight: 500 !important;
      letter-spacing: 0.025em !important;
      color: rgba(242, 247, 255, 0.94) !important;
      text-shadow: 0 1px 4px rgba(0,0,0,0.98), 0 0 10px rgba(0,0,0,0.90) !important;
      transform: translate3d(-50%, -140%, 0) !important;
      contain: layout style;
    }
    .space-label.sun-lbl {
      font-weight: 600 !important;
      color: #fff6db !important;
      text-shadow: 0 1px 6px rgba(0,0,0,0.98), 0 0 14px rgba(245,158,11,0.55) !important;
    }
    @media (max-width: 640px) {
      .space-label { font-size: 0.60rem !important; }
    }
  `;
  document.head.appendChild(css);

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
      solarGroup, galaxyGroup, universeGroup, sunMesh, sunCorona, planets, mwSpiral,
      starSpriteTex, sunGlowTex, rng, labelItems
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

    // ---- A. Cinema Lighting, Smooth Touch Controls & Mobile Overdraw Cleanup ----
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;
      if (scene.background && typeof scene.background.setHex === 'function') {
        scene.background.setHex(0x010308);
      }

      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.rotateSpeed = isMobile ? 0.78 : 0.90;
      controls.zoomSpeed = isMobile ? 0.85 : 1.0;

      scene.children.forEach((obj) => {
        if (obj.isHemisphereLight) {
          obj.intensity = 0.72;
        } else if (obj.isPointLight) {
          obj.intensity = 5.4;
          obj.color.setHex(0xfff1d0);
        }
        // Hide the two old 36-sprite nebula groups (72 sprites -> replaced by 2 crisp photorealistic billboards!)
        if (obj.isGroup && obj !== solarGroup && obj !== galaxyGroup && obj !== universeGroup) {
          obj.visible = false;
        }
        // Trim 6,000-star point cloud on mobile (pre-baked sky dome already provides sharp stars)
        if (isMobile && obj.isPoints && obj.geometry?.attributes?.position?.count >= 5000) {
          obj.geometry.setDrawRange(0, 2000);
          if (obj.material) obj.material.size = 34;
        }
      });

      if (isMobile && mwSpiral && mwSpiral.children[0]?.geometry?.attributes?.position?.count > 10000) {
        mwSpiral.children[0].geometry.setDrawRange(0, 10000);
      }
    } catch {}

    // ---- B. Pre-Baked Deep Space & Starfield Sky Dome (1 texture lookup/px = 60 FPS!) ----
    function makeDeepSpaceDomeTex() {
      const w = isMobile ? 1024 : 2048;
      const h = isMobile ? 512 : 1024;
      const r = rng(202655);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#010308';
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric galactic mist band across deep space
      const bandGrad = ctx.createLinearGradient(0, h * 0.28, 0, h * 0.76);
      bandGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      bandGrad.addColorStop(0.35, 'rgba(18, 34, 68, 0.16)');
      bandGrad.addColorStop(0.50, 'rgba(42, 64, 108, 0.24)');
      bandGrad.addColorStop(0.65, 'rgba(18, 34, 68, 0.16)');
      bandGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, h * 0.28, w, h * 0.48);

      // Crisp multi-brightness pinpoint starfield
      const pal = ['#ffffff', '#dbeafe', '#fff2cc', '#bae6fd', '#ffd8a8', '#e2e8f0'];
      const count = isMobile ? 2800 : 5600;
      for (let i = 0; i < count; i++) {
        const x = r() * w;
        const y = r() * h;
        const big = r() > 0.93;
        const sz = big ? (1.3 + r() * 1.1) : (0.55 + r() * 0.75);
        ctx.globalAlpha = big ? (0.65 + r() * 0.35) : (0.24 + r() * 0.56);
        ctx.fillStyle = pal[Math.floor(r() * pal.length)];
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
        skyDome.material = new THREE.MeshBasicMaterial({
          map: makeDeepSpaceDomeTex(),
          side: THREE.BackSide,
          depthWrite: false
        });
      }
    } catch {}

    // ---- C. Two Crisp Photographic Nebula Billboards (Upper-Right & Lower-Left from video) ----
    function makePhotographicNebulaTex(primaryRGB, secondaryRGB, coreRGB, seed = 701) {
      const size = isMobile ? 384 : 512;
      const r = rng(seed);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      function puff(x, y, rad, rgba0, rgba1) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, rgba0);
        g.addColorStop(0.5, rgba1);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer sapphire / amber wispy ionization clouds
      for (let i = 0; i < 34; i++) {
        const ang = r() * Math.PI * 2;
        const dist = Math.pow(r(), 0.75) * size * 0.28;
        const x = cx + Math.cos(ang) * dist;
        const y = cy + Math.sin(ang) * dist * 0.86;
        const rad = size * (0.09 + r() * 0.16);
        const col = i % 2 === 0 ? primaryRGB : secondaryRGB;
        puff(x, y, rad, `rgba(${col[0]},${col[1]},${col[2]},0.22)`, `rgba(${col[0]},${col[1]},${col[2]},0.07)`);
      }

      // Luminous inner nebula core
      for (let i = 0; i < 14; i++) {
        const x = cx + (r() - 0.5) * size * 0.22;
        const y = cy + (r() - 0.5) * size * 0.20;
        const rad = size * (0.05 + r() * 0.10);
        puff(x, y, rad, `rgba(${coreRGB[0]},${coreRGB[1]},${coreRGB[2]},0.36)`, `rgba(${primaryRGB[0]},${primaryRGB[1]},${primaryRGB[2]},0.10)`);
      }

      // Sculpted dark cosmic dust filaments for real Hubble/JWST depth
      for (let i = 0; i < 16; i++) {
        const x = cx + (r() - 0.5) * size * 0.30;
        const y = cy + (r() - 0.5) * size * 0.26;
        const rad = size * (0.035 + r() * 0.065);
        puff(x, y, rad, 'rgba(3,4,9,0.52)', 'rgba(8,6,8,0.18)');
      }

      // Embedded newborn cluster stars
      for (let i = 0; i < 65; i++) {
        const ang = r() * Math.PI * 2;
        const dist = Math.pow(r(), 1.3) * size * 0.36;
        const x = cx + Math.cos(ang) * dist;
        const y = cy + Math.sin(ang) * dist;
        const sr = r() > 0.86 ? 1.8 : 0.9;
        ctx.fillStyle = r() > 0.35 ? 'rgba(235,246,255,0.92)' : 'rgba(255,232,188,0.90)';
        ctx.fillRect(x, y, sr, sr);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Upper-right golden-amber & sapphire Carina-like nebula
    const urNebTex = makePhotographicNebulaTex([224, 138, 62], [68, 128, 232], [255, 224, 168], 7011);
    const urNebSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: urNebTex, transparent: true, opacity: 0.90,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    urNebSprite.position.set(44, 30, -95);
    urNebSprite.scale.set(82, 74, 1);
    solarGroup.add(urNebSprite);

    // Lower-left sapphire-blue & warm terracotta nebula
    const llNebTex = makePhotographicNebulaTex([66, 132, 236], [206, 108, 56], [190, 226, 255], 7022);
    const llNebSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: llNebTex, transparent: true, opacity: 0.84,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    llNebSprite.position.set(-28, -38, 46);
    llNebSprite.scale.set(66, 58, 1);
    solarGroup.add(llNebSprite);

    // ---- D. Intense Blazing Centered Sun (looks luminous even in Smooth 60 FPS mode without Bloom) ----
    solarGroup.rotation.set(0, 0, 0);

    if (sunMesh) {
      sunMesh.scale.setScalar(1.42);
    }

    function makeIntenseSolarFlareTex() {
      const size = isMobile ? 384 : 512;
      const r = rng(9091);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const cx = size / 2, cy = size / 2;

      const g = ctx.createRadialGradient(cx, cy, size * 0.14, cx, cy, size * 0.49);
      g.addColorStop(0.0, 'rgba(255, 252, 228, 1.0)');
      g.addColorStop(0.24, 'rgba(255, 212, 92, 0.94)');
      g.addColorStop(0.42, 'rgba(255, 134, 24, 0.62)');
      g.addColorStop(0.65, 'rgba(220, 72, 10, 0.22)');
      g.addColorStop(0.86, 'rgba(150, 36, 4, 0.05)');
      g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);

      // Fiery coronal prominence plumes bursting around the Sun rim
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 72; i++) {
        const ang = (i / 72) * Math.PI * 2 + (r() - 0.5) * 0.07;
        const heroFlare = i % 9 === 0 || i % 13 === 0;
        const len = size * (heroFlare ? (0.39 + r() * 0.10) : (0.28 + r() * 0.13));
        const halfW = heroFlare ? (size * 0.032) : (size * 0.015);
        ctx.save();
        ctx.rotate(ang);
        const rg = ctx.createLinearGradient(size * 0.14, 0, len, 0);
        rg.addColorStop(0, 'rgba(255, 244, 192, 0.72)');
        rg.addColorStop(0.40, 'rgba(255, 162, 38, 0.34)');
        rg.addColorStop(0.78, 'rgba(232, 86, 12, 0.09)');
        rg.addColorStop(1, 'rgba(255, 60, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(size * 0.12, -halfW * 0.6);
        ctx.quadraticCurveTo(len * 0.52, -halfW, len, 0);
        ctx.quadraticCurveTo(len * 0.52, halfW, size * 0.12, halfW * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Replace existing sun corona with crisp fiery prominence flare, trim duplicate halos on mobile
    if (sunCorona && sunCorona.material) {
      sunCorona.material.map = makeIntenseSolarFlareTex();
      sunCorona.material.opacity = 1.0;
      sunCorona.material.needsUpdate = true;
    }
    if (isMobile) {
      solarGroup.children.forEach((child) => {
        if (child.isSprite && child.position.lengthSq() < 0.01 && child !== sunCorona) {
          child.visible = false;
        }
      });
    }

    const sunWarmGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex,
      color: 0xffa42c,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    sunWarmGlow.scale.set(96, 96, 1);
    solarGroup.add(sunWarmGlow);

    // ---- E. Centered Solar System Planets & Concentric Orbits (exact match to video screenshot) ----
    function makeJupiterCrispTex() {
      const w = isMobile ? 512 : 1024, h = isMobile ? 256 : 512;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(w, h);
      const pal = [
        [112, 98, 90], [186, 168, 146], [238, 222, 196], [174, 110, 68],
        [246, 234, 214], [180, 106, 60], [234, 216, 188], [156, 126, 98],
        [218, 198, 172], [116, 104, 94]
      ];
      const nCol = pal.length - 1;
      for (let y = 0; y < h; y++) {
        const v = y / h;
        const shear = Math.sin(v * Math.PI * 10.0) * 0.014;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const turb = (fbm(u + shear, v * 3.0, 10, 10, isMobile ? 3 : 4, 815) - 0.5) * 0.068;
          const vv = clamp01(v + turb);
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
            const kSpot = s * s * (0.68 + 0.32 * Math.sin(d * 10.0));
            R = mix(R, 214, kSpot); G = mix(G, 84, kSpot); B = mix(B, 48, kSpot);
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
      return tex;
    }

    const HERO_PLANETS = {
      Mercury: { dist: 21.5, angle: 2.42, incl: 0.03,  scale: 1.14, speedMult: 0.28 },
      Venus:   { dist: 28.5, angle: 3.08, incl: -0.02, scale: 1.10, speedMult: 0.28 },
      Earth:   { dist: 39.5, angle: 2.30, incl: 0.00,  scale: 1.28, speedMult: 0.30 },
      Mars:    { dist: 44.5, angle: 6.05, incl: 0.02,  scale: 1.08, speedMult: 0.30 },
      Jupiter: { dist: 50.5, angle: 0.16, incl: -0.01, scale: 1.02, speedMult: 0.32 },
      Saturn:  { dist: 59.0, angle: 1.16, incl: 0.02,  scale: 1.06, speedMult: 0.32 },
      Uranus:  { dist: 68.0, angle: 3.78, incl: -0.02, scale: 1.10, speedMult: 0.34 },
      Neptune: { dist: 76.5, angle: 5.02, incl: 0.02,  scale: 1.06, speedMult: 0.34 }
    };

    // Hide old wider orbit rings and draw crisp concentric rings matching our refined portrait framing
    solarGroup.children.forEach((child) => {
      if (child.isLineLoop) child.visible = false;
    });

    const orbitLinesGroup = new THREE.Group();
    solarGroup.add(orbitLinesGroup);

    function addOrbitRing(dist, incl, colorHex, opacity) {
      const pts = [];
      const segs = isMobile ? 128 : 220;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * dist, Math.sin(a) * Math.sin(incl) * dist, Math.sin(a) * dist));
      }
      orbitLinesGroup.add(new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      ));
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

      const orbitCol = name === 'Earth' ? 0x9bdcff : name === 'Saturn' ? 0xf5dfb8 : 0xd0e2ff;
      const orbitOp = name === 'Earth' ? 0.42 : name === 'Saturn' ? 0.34 : 0.24;
      addOrbitRing(p.dist, p.incl, orbitCol, orbitOp);

      if (name === 'Jupiter' && p.mesh?.material) {
        p.mesh.material.map = makeJupiterCrispTex();
        p.mesh.material.roughness = 0.74;
        p.mesh.material.needsUpdate = true;
      }

      const lbl = labelItems.find((it) => it.obj === p.mesh);
      if (lbl) lbl.el.textContent = name;
    });

    // Keep clean short Sun label
    const sunLbl = labelItems.find((it) => it.obj === sunMesh);
    if (sunLbl) {
      sunLbl.el.textContent = 'Sun';
      sunLbl.yOffset = 16.5;
    }

    // Reposition asteroid belt cleanly between Mars (44.5) and Jupiter (50.5)
    if (GX.asteroidBelt && GX.asteroidBelt.geometry?.attributes?.position) {
      const posAttr = GX.asteroidBelt.geometry.attributes.position;
      const r = rng(777);
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const rad = 46.2 + r() * 2.8;
        posAttr.setXYZ(i, Math.cos(ang) * rad, (r() - 0.5) * 1.4, Math.sin(ang) * rad);
      }
      posAttr.needsUpdate = true;
      if (isMobile) GX.asteroidBelt.geometry.setDrawRange(0, Math.min(count, 650));
    }

    // ---- F. Two Crisp Streaking Hero Comets Framed in Upper-Left & Lower-Right (matching video) ----
    function makeCometTailTex() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0.0, 'rgba(255,255,255,0.98)');
      g.addColorStop(0.22, 'rgba(182,228,255,0.62)');
      g.addColorStop(0.65, 'rgba(130,185,245,0.18)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(56, 256);
      ctx.lineTo(72, 256);
      ctx.lineTo(122, 0);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const tailTex = makeCometTailTex();
    const heroComets = [];
    function createHeroComet(basePos, tailLen, coreR) {
      const grp = new THREE.Group();
      grp.position.set(basePos[0], basePos[1], basePos[2]);
      const coma = new THREE.Sprite(new THREE.SpriteMaterial({
        map: starSpriteTex, color: 0xe6f7ff, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      coma.scale.set(coreR * 12, coreR * 12, 1);
      grp.add(coma);

      const tGeo = new THREE.PlaneGeometry(coreR * 6.5, tailLen);
      tGeo.translate(0, tailLen / 2, 0);
      const tMat = new THREE.MeshBasicMaterial({
        map: tailTex, side: THREE.DoubleSide, transparent: true, opacity: 0.92,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const p1 = new THREE.Mesh(tGeo, tMat);
      const p2 = new THREE.Mesh(tGeo, tMat);
      p2.rotation.y = Math.PI / 2;
      const tailRig = new THREE.Group();
      tailRig.add(p1, p2);
      grp.add(tailRig);

      solarGroup.add(grp);
      heroComets.push({ grp, tailRig, base: new THREE.Vector3(...basePos), phase: basePos[0] * 0.05 });
    }

    createHeroComet([-28, 28, -54], 34, 0.95); // Upper-left streaking comet
    createHeroComet([28, -24, 54], 32, 1.00);  // Lower-right bright foreground comet

    // ---- G. Exact Hero Camera Framing (Portrait Mobile + Landscape PC) & Orbits Toggle ----
    const SOLAR_TARGET = new THREE.Vector3(0, -2, 0);
    function computeHeroCam() {
      return window.innerWidth < window.innerHeight
        ? new THREE.Vector3(0, 134, 232)
        : new THREE.Vector3(0, 92, 162);
    }

    GX.SOLAR_HOME.copy(computeHeroCam());
    camera.position.copy(GX.SOLAR_HOME);
    controls.target.copy(SOLAR_TARGET);
    controls.update();

    let heroFly = null;
    function flyToHeroSolar() {
      controls.dispatchEvent({ type: 'start' });
      heroFly = { cam: computeHeroCam(), tgt: SOLAR_TARGET.clone() };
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
      let orbitsOn = true;
      btnOrbits.addEventListener('click', () => {
        orbitsOn = !orbitsOn;
        orbitLinesGroup.visible = orbitsOn;
        btnOrbits.classList.toggle('btn-primary', orbitsOn);
      });
      topControls.appendChild(btnOrbits);
    }

    // ---- H. Ultra-Light Per-Frame Hook (60 FPS on Mobile) ----
    const upAxis = new THREE.Vector3(0, 1, 0);
    const awayDir = new THREE.Vector3();
    GX.hooks.push(() => {
      const now = performance.now();
      const pulse = 96 + Math.sin(now * 0.0017) * 3.5;
      sunWarmGlow.scale.set(pulse, pulse, 1);

      const paused = GX.getState().paused;
      const t = now * 0.00025;
      for (let i = 0; i < heroComets.length; i++) {
        const c = heroComets[i];
        if (!paused) {
          c.grp.position.set(
            c.base.x + Math.sin(t + c.phase) * 3.5,
            c.base.y + Math.cos(t * 0.8 + c.phase) * 2.2,
            c.base.z + Math.cos(t + c.phase) * 3.0
          );
        }
        awayDir.copy(c.grp.position).normalize();
        c.tailRig.quaternion.setFromUnitVectors(upAxis, awayDir);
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
