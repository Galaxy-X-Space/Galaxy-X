    import * as THREE from "three";
    import { OrbitControls } from "three/addons/controls/OrbitControls.js";

    // ---- Theme Sync (localStorage shared with index.html) ----
    const THEME_KEY = "galaxy-x-theme";
    const themeToggle = document.getElementById("themeToggle");
    function applyTheme(t) {
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem(THEME_KEY, t);
      themeToggle.textContent = t === "dark" ? "☀️" : "🌙";
    }
    themeToggle.addEventListener("click", () => {
      applyTheme((document.documentElement.getAttribute("data-theme") || "dark") === "dark" ? "light" : "dark");
    });
    applyTheme(localStorage.getItem(THEME_KEY) || "dark");
  // ---- Deterministic PRNG & Canvas Texture Builders ----
    function rng(seed) {
      let a = seed;
      return () => {
        let t = (a += 0x6D2B79F5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function makeTex(w, h, drawFn, srgb = true) {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      drawFn(c.getContext("2d"), w, h);
      const tex = new THREE.CanvasTexture(c);
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function makeGlowTex(stops, size = 128) {
      return makeTex(size, size, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2);
        stops.forEach(([p, col]) => g.addColorStop(p, col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }

    function makeSpikeStarTex(colorStr = "rgba(255,255,255,1)") {
      return makeTex(256, 256, (ctx, w, h) => {
        const cx = w/2, cy = h/2;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w/2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.14, colorStr);
        g.addColorStop(0.36, "rgba(180,220,255,0.28)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.translate(cx, cy);
        for (let k = 0; k < 2; k++) {
          const lg = ctx.createLinearGradient(-cx, 0, cx, 0);
          lg.addColorStop(0, "rgba(255,255,255,0)");
          lg.addColorStop(0.45, "rgba(255,255,255,0.55)");
          lg.addColorStop(0.5, "rgba(255,255,255,0.95)");
          lg.addColorStop(0.55, "rgba(255,255,255,0.55)");
          lg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = lg;
          ctx.fillRect(-cx, -1.6, w, 3.2);
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
      });
    }

    const starSpriteTex = makeGlowTex([
      [0, "rgba(255,255,255,1)"],
      [0.2, "rgba(255,255,255,0.85)"],
      [0.5, "rgba(190,220,255,0.22)"],
      [1, "rgba(0,0,0,0)"]
    ]);
    const sunGlowTex = makeGlowTex([
      [0, "rgba(255,252,226,1)"],
      [0.18, "rgba(255,196,96,0.85)"],
      [0.45, "rgba(255,115,18,0.24)"],
      [1, "rgba(0,0,0,0)"]
    ]);
    const nebulaGlowTex = makeGlowTex([
      [0, "rgba(255,255,255,0.6)"],
      [0.35, "rgba(185,220,255,0.2)"],
      [1, "rgba(0,0,0,0)"]
    ]);
    const spikeTex = makeSpikeStarTex("rgba(220,238,255,0.85)");

    function makeJetTex() {
      return makeTex(64, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, h, 0, 0);
        g.addColorStop(0, "rgba(255,255,255,0.92)");
        g.addColorStop(0.18, "rgba(125,211,252,0.58)");
        g.addColorStop(0.55, "rgba(96,165,250,0.22)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }
    const jetTex = makeJetTex();

    function makeAccretionTex(innerCol, midCol, outerCol, seed = 61) {
      const r = rng(seed);
      return makeTex(512, 512, (ctx, w, h) => {
        const cx = w/2, cy = h/2;
        const g = ctx.createRadialGradient(cx, cy, w * 0.12, cx, cy, w * 0.49);
        g.addColorStop(0.0, "rgba(0,0,0,0)");
        g.addColorStop(0.18, innerCol);
        g.addColorStop(0.38, midCol);
        g.addColorStop(0.68, outerCol);
        g.addColorStop(1.0, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < 120; i++) {
          const rad = w * (0.16 + r() * 0.28);
          const a0 = r() * Math.PI * 2;
          const arcLen = 0.4 + r() * 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, rad, a0, a0 + arcLen);
          ctx.strokeStyle = i % 3 === 0 ? "rgba(255,252,232,0.45)" : (i % 2 === 0 ? innerCol : midCol);
          ctx.globalAlpha = 0.22 + r() * 0.35;
          ctx.lineWidth = 1.5 + r() * 5.5;
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    function makeSunTex() {
      const r = rng(101);
      return makeTex(512, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#ff9900"); g.addColorStop(0.5, "#ffd85e"); g.addColorStop(1, "#ff7e00");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 700; i++) {
          const x = r() * w, y = r() * h, rad = 3 + r() * 20;
          const sg = ctx.createRadialGradient(x, y, 0, x, y, rad);
          sg.addColorStop(0, r() > 0.42 ? "rgba(255,253,218,0.58)" : "rgba(205,58,6,0.42)");
          sg.addColorStop(1, "rgba(255,140,0,0)");
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    function makeEarthTex() {
      const r = rng(303);
      return makeTex(512, 256, (ctx, w, h) => {
        const og = ctx.createLinearGradient(0, 0, 0, h);
        og.addColorStop(0, "#194c87"); og.addColorStop(0.5, "#0d4487"); og.addColorStop(1, "#18467a");
        ctx.fillStyle = og; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 95; i++) {
          ctx.fillStyle = `rgba(38,125,196,${0.12 + r() * 0.14})`;
          ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 14 + r() * 36, 8 + r() * 18, r() * 3, 0, Math.PI * 2); ctx.fill();
        }
        const lands = [
          [110, 88, 38, 28], [135, 118, 22, 20], [155, 165, 22, 34],
          [265, 78, 48, 24], [320, 82, 65, 28], [355, 108, 32, 20],
          [270, 128, 28, 32], [282, 155, 18, 22], [405, 168, 24, 15]
        ];
        lands.forEach(([cx, cy, rx, ry]) => {
          for (let k = 0; k < 14; k++) {
            const dx = (r() - 0.5) * rx * 0.9, dy = (r() - 0.5) * ry * 0.7;
            const desert = Math.abs(cy + dy - h/2) < 38 && r() > 0.45;
            ctx.fillStyle = desert ? "rgba(182,155,104,0.9)" : `rgba(${42 + Math.floor(r()*30)},${122 + Math.floor(r()*36)},58,0.93)`;
            ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, rx * (0.25 + r() * 0.45), ry * (0.25 + r() * 0.45), r() * 2, 0, Math.PI * 2); ctx.fill();
          }
        });
        ctx.fillStyle = "rgba(235,244,255,0.94)";
        ctx.fillRect(0, 0, w, 13); ctx.fillRect(0, h - 17, w, 17);
      });
    }

    function makeCityLightsTex() {
      const r = rng(309);
      return makeTex(512, 256, (ctx, w, h) => {
        ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, w, h);
        const hubs = [
          [116, 92, 26], [134, 102, 16], [160, 158, 12], [268, 84, 30],
          [332, 108, 26], [380, 95, 22], [278, 124, 14], [408, 172, 10]
        ];
        hubs.forEach(([hx, hy, spread]) => {
          for (let i = 0; i < 42; i++) {
            const x = hx + (r() - 0.5) * spread * 1.9;
            const y = hy + (r() - 0.5) * spread * 1.1;
            const rad = 0.7 + r() * 1.9;
            ctx.fillStyle = r() > 0.35 ? "rgba(255,214,120,0.92)" : "rgba(255,180,90,0.75)";
            ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
          }
        });
      });
    }

    function makeCloudsTex() {
      const r = rng(404);
      return makeTex(512, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < 185; i++) {
          ctx.fillStyle = `rgba(255,255,255,${0.18 + r() * 0.34})`;
          ctx.beginPath(); ctx.ellipse(r() * w, 16 + r() * (h - 32), 10 + r() * 32, 3 + r() * 10, (r() - 0.5) * 0.35, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    function makeRockyTex(base, dark, light, craters, polar, seed) {
      const r = rng(seed);
      return makeTex(512, 256, (ctx, w, h) => {
        ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = r() > 0.5 ? dark : light;
          ctx.globalAlpha = 0.14 + r() * 0.22;
          ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 8 + r() * 44, 5 + r() * 24, r() * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < craters; i++) {
          const x = r() * w, y = r() * h, rad = 2 + r() * 9;
          ctx.fillStyle = dark; ctx.globalAlpha = 0.32;
          ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = light; ctx.lineWidth = 1; ctx.globalAlpha = 0.22;
          ctx.beginPath(); ctx.arc(x - 1, y - 1, rad, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (polar) {
          ctx.fillStyle = "rgba(240,235,230,0.88)";
          ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, h - 9, w, 9);
        }
      });
    }

    function makeBandTex(palette, spot = false, seed = 505) {
      const r = rng(seed);
      return makeTex(512, 256, (ctx, w, h) => {
        for (let y = 0; y < h; y++) {
          const idx = Math.floor((y / h) * (palette.length - 1));
          ctx.fillStyle = palette[Math.min(idx + (r() > 0.7 ? 1 : 0), palette.length - 1)];
          ctx.fillRect(0, y, w, 2);
        }
        for (let i = 0; i < 65; i++) {
          ctx.fillStyle = palette[Math.floor(r() * palette.length)];
          ctx.globalAlpha = 0.28 + r() * 0.25;
          ctx.fillRect(0, r() * h, w, 2 + r() * 9);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = r() > 0.5 ? "rgba(255,245,230,0.16)" : "rgba(60,40,25,0.14)";
          ctx.beginPath(); ctx.ellipse(r() * w, r() * h, 18 + r() * 55, 2 + r() * 4, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (spot) {
          const sg = ctx.createRadialGradient(310, 158, 3, 310, 158, 28);
          sg.addColorStop(0, "#b8452e"); sg.addColorStop(0.55, "#d46a4a"); sg.addColorStop(1, "rgba(212,106,74,0)");
          ctx.fillStyle = sg; ctx.save(); ctx.translate(310, 158); ctx.scale(1.5, 0.72);
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      });
    }

    function makeSaturnRingTex() {
      return makeTex(512, 16, (ctx, w, h) => {
        [
          [0.00, 0.08, "rgba(130,115,95,0.12)"], [0.08, 0.22, "rgba(175,155,125,0.40)"],
          [0.22, 0.56, "rgba(232,214,174,0.90)"], [0.56, 0.64, "rgba(20,18,16,0.08)"],
          [0.64, 0.90, "rgba(210,192,155,0.74)"], [0.90, 0.93, "rgba(30,25,20,0.08)"],
          [0.93, 1.00, "rgba(185,168,136,0.32)"]
        ].forEach(([a, b, col]) => { ctx.fillStyle = col; ctx.fillRect(a * w, 0, (b - a) * w, h); });
      });
    }

    function makeAtmo(radius, hex, power = 3.0, strength = 0.85, mult = 1.075) {
      return new THREE.Mesh(
        new THREE.SphereGeometry(radius * mult, 40, 40),
        new THREE.ShaderMaterial({
          uniforms: { glowColor: { value: new THREE.Color(hex) }, p: { value: power }, s: { value: strength } },
          vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `uniform vec3 glowColor; uniform float p; uniform float s; varying vec3 vN; void main(){ float i = pow(1.0 - max(dot(vN, vec3(0.0,0.0,1.0)), 0.0), p); gl_FragColor = vec4(glowColor, i * s); }`,
          blending: THREE.AdditiveBlending, side: THREE.FrontSide, transparent: true, depthWrite: false
        })
      );
    }

    // ---- Reusable 3D Builders ----
    const spinningItems = [];
    const billboardItems = [];

    function createBlackHole({ r, diskInner, diskOuter, innerCol, midCol, outerCol, photonHex, jets = false, jetLen = 220, jetHex = 0x60a5fa, seed = 61 }) {
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 40), new THREE.MeshBasicMaterial({ color: 0x000000 })));
      grp.add(makeAtmo(r, photonHex, 3.8, 1.65, 1.15));
      const diskTex = makeAccretionTex(innerCol, midCol, outerCol, seed);
      const disk = new THREE.Mesh(
        new THREE.RingGeometry(diskInner, diskOuter, 128),
        new THREE.MeshBasicMaterial({ map: diskTex, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      disk.rotation.x = Math.PI / 2.25;
      grp.add(disk);
      spinningItems.push({ obj: disk, axis: "z", speed: 0.012 });

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(r * 1.1, r * 2.35, 96),
        new THREE.MeshBasicMaterial({ map: diskTex, side: THREE.DoubleSide, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      grp.add(halo);
      billboardItems.push(halo);

      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sunGlowTex, color: photonHex, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(diskOuter * 2.5, diskOuter * 2.5, 1);
      grp.add(glow);

      if (jets) {
        const jMat = new THREE.MeshBasicMaterial({
          map: jetTex, color: jetHex, side: THREE.DoubleSide, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const jGeo = new THREE.CylinderGeometry(r * 0.95, r * 0.08, jetLen, 24, 1, true);
        const topJet = new THREE.Mesh(jGeo, jMat);
        topJet.position.y = jetLen / 2;
        grp.add(topJet);
        const botJet = new THREE.Mesh(jGeo, jMat);
        botJet.rotation.z = Math.PI;
        botJet.position.y = -jetLen / 2;
        grp.add(botJet);
      }
      return grp;
    }

    function createSpiralGalaxy({ count, radius, arms, spin, coreHex, midHex, outHex, nebCount = 45, nebHex1 = 0x3b82f6, nebHex2 = 0xa855f7, bar = false, yFlat = 50, size = 14, seed = 100 }) {
      const r = rng(seed);
      const grp = new THREE.Group();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const cIn = new THREE.Color(coreHex), cMid = new THREE.Color(midHex), cOut = new THREE.Color(outHex);

      for (let i = 0; i < count; i++) {
        const d = Math.pow(r(), 1.45) * radius;
        const armAng = ((i % arms) / arms) * Math.PI * 2;
        const sp = d * (spin / radius);
        const scatter = (d * 0.24 + radius * 0.025) * Math.pow(r(), 1.7) * (r() > 0.5 ? 1 : -1);
        let x = Math.cos(armAng + sp) * d + (r() - 0.5) * scatter * 1.4;
        let z = Math.sin(armAng + sp) * d + (r() - 0.5) * scatter * 1.4;
        if (bar && d < radius * 0.16) { x *= 1.45; z *= 0.55; }
        const y = (yFlat * Math.exp(-d / (radius * 0.28)) + yFlat * 0.18) * (r() - 0.5);
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z;

        const t = d / radius;
        const c = t < 0.35 ? cIn.clone().lerp(cMid, t / 0.35) : cMid.clone().lerp(cOut, (t - 0.35) / 0.65);
        const b = 0.55 + r() * 0.45;
        col[i*3] = c.r * b; col[i*3+1] = c.g * b; col[i*3+2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      grp.add(new THREE.Points(g, new THREE.PointsMaterial({
        size, map: starSpriteTex, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
      })));

      if (nebCount > 0) {
        const np = new Float32Array(nebCount * 3);
        const nc = new Float32Array(nebCount * 3);
        for (let i = 0; i < nebCount; i++) {
          const d = radius * (0.12 + r() * 0.72);
          const ang = ((i % arms) / arms) * Math.PI * 2 + d * (spin / radius);
          np[i*3] = Math.cos(ang) * d + (r() - 0.5) * radius * 0.1;
          np[i*3+1] = (r() - 0.5) * yFlat * 0.3;
          np[i*3+2] = Math.sin(ang) * d + (r() - 0.5) * radius * 0.1;
          const c = new THREE.Color(r() > 0.45 ? nebHex1 : nebHex2);
          nc[i*3] = c.r; nc[i*3+1] = c.g; nc[i*3+2] = c.b;
        }
        const ng = new THREE.BufferGeometry();
        ng.setAttribute("position", new THREE.BufferAttribute(np, 3));
        ng.setAttribute("color", new THREE.BufferAttribute(nc, 3));
        grp.add(new THREE.Points(ng, new THREE.PointsMaterial({
          size: radius * 0.22, map: nebulaGlowTex, vertexColors: true, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending
        })));
      }
      const core = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sunGlowTex, color: coreHex, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      core.scale.set(radius * 0.36, radius * 0.36, 1);
      grp.add(core);
      return grp;
    }

    function createNebulaCloud(radius, colors, seed = 200) {
      const r = rng(seed);
      const grp = new THREE.Group();
      for (let i = 0; i < 36; i++) {
        const mat = new THREE.SpriteMaterial({
          map: nebulaGlowTex, color: colors[i % colors.length], transparent: true, opacity: 0.28 + r() * 0.25,
          blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sp = new THREE.Sprite(mat);
        const rad = r() * radius * 0.8;
        const theta = r() * Math.PI * 2, phi = Math.acos(2 * r() - 1);
        sp.position.set(rad * Math.sin(phi) * Math.cos(theta), rad * Math.cos(phi) * 0.7, rad * Math.sin(phi) * Math.sin(theta));
        const sc = radius * (0.55 + r() * 0.9);
        sp.scale.set(sc, sc, 1);
        grp.add(sp);
      }
      return grp;
    }

    // ---- Scene, Camera, Renderer ----
    const container = document.getElementById("canvas-container");
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010308);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 28000);
    const SOLAR_HOME = new THREE.Vector3(0, 76, 168);
    const GALAXY_HOME = new THREE.Vector3(0, 680, 1220);
    const UNIVERSE_HOME = new THREE.Vector3(0, 1180, 2260);
    camera.position.copy(SOLAR_HOME);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 5800;

    scene.add(new THREE.HemisphereLight(0x88b4ff, 0x1a263f, 0.34));
    scene.add(new THREE.PointLight(0xfff4df, 3.3, 0, 0));

    // Deep sky background stars
    {
      const r = rng(999), count = 5200;
      const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
      const pal = [0xffffff, 0xcbe3ff, 0xffe9c2, 0xb5d0ff, 0xffd2a1];
      for (let i = 0; i < count; i++) {
        const rad = 8500 + r() * 7000;
        const theta = r() * Math.PI * 2;
        const phi = i < 1900 ? Math.PI / 2 + (r() - 0.5) * 0.42 + Math.sin(theta) * 0.42 : Math.acos(2 * r() - 1);
        pos[i*3] = rad * Math.sin(phi) * Math.cos(theta);
        pos[i*3+1] = rad * Math.cos(phi);
        pos[i*3+2] = rad * Math.sin(phi) * Math.sin(theta);
        const c = new THREE.Color(pal[Math.floor(r() * pal.length)]);
        const b = 0.55 + r() * 0.45;
        col[i*3] = c.r * b; col[i*3+1] = c.g * b; col[i*3+2] = c.b * b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({
        size: 56, map: starSpriteTex, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
      })));
    }

    // ---- 3 Zone Groups + Catalog Registry ----
    const solarGroup = new THREE.Group();
    const galaxyGroup = new THREE.Group();
    const universeGroup = new THREE.Group();
    scene.add(solarGroup, galaxyGroup, universeGroup);

    const clickables = { solar: [], galaxy: [], universe: [] };
    const catalog = [];
    const labelItems = [];
    const labelsLayer = document.getElementById("labels");

    function registerItem({ mesh, zone, cat, labelText, labelClass = "", yOffset = 3, data }) {
      mesh.userData = { ...data, _zone: zone, _cat: cat };
      clickables[zone].push(mesh);
      catalog.push({ mesh, zone, cat, name: data.name, type: data.type });

      if (labelText) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "space-label " + labelClass;
        el.textContent = labelText;
        el.addEventListener("click", (e) => { e.stopPropagation(); selectObject(mesh); });
        labelsLayer.appendChild(el);
        labelItems.push({ el, obj: mesh, zone, yOffset });
      }
    }
    // =========================================================================
    // ZONE 1: SOLAR SYSTEM
    // =========================================================================
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(8.5, 48, 48), new THREE.MeshBasicMaterial({ map: makeSunTex() }));
    solarGroup.add(sunMesh);
    const sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sunCorona.scale.set(44, 44, 1);
    solarGroup.add(sunCorona);
    registerItem({
      mesh: sunMesh, zone: "solar", cat: "star", labelText: "Sun", yOffset: 10.5,
      data: {
        name: "The Sun", type: "G2V Main-Sequence Star", distance: "Center (0 AU)",
        size: "~1.39M km wide", mass: "~1.99×10³⁰ kg (~99.86% of system)", extra: "~5,500 °C surface · ~4.6B yrs",
        viewDist: 30, fact: "About 1.3 million Earths could fit inside the Sun. Every second it fuses roughly 600 million tons of hydrogen into helium.",
        comp: "Mostly hydrogen (~73%) and helium (~25%) plasma heated by nuclear fusion in its ~15 million °C core.",
        disc: "Observed across human history; studied closely today by missions like NASA's Parker Solar Probe and ESA's Solar Orbiter.",
        view: "Never look straight at the Sun with bare eyes or a telescope. Use certified solar eclipse glasses or a proper solar filter.",
        ai: "Think of the Sun as a giant glowing power plant holding our entire Solar System together with gravity! Sunlight takes just over 8 minutes to travel all the way to Earth."
      }
    });

    const planets = [];
    let earthMeshRef = null, earthCityMat = null;
    const planetDefs = [
      {
        name: "Mercury", r: 1.25, dist: 16, speed: 0.018, spin: 0.008, tilt: 0.03,
        tex: () => makeRockyTex("#948e87", "#5c5752", "#c8c2ba", 95, false, 11),
        data: {
          name: "Mercury", type: "Terrestrial Planet", distance: "~57.9M km (0.39 AU)",
          size: "~4,879 km wide", mass: "~0.055× Earth mass", extra: "~-180 to 430 °C · ~88d year",
          viewDist: 8.5, fact: "Mercury zips around the Sun faster than any other planet and has a giant iron core filling much of its interior.",
          comp: "Heavy metallic iron-nickel core wrapped in a thin silicate rocky mantle and heavily cratered crust.",
          disc: "Visited by Mariner 10, MESSENGER, and studied by the joint ESA/JAXA BepiColombo mission.",
          view: "Look very low near the horizon just after sunset or right before sunrise during its greatest elongation weeks.",
          ai: "Mercury has barely any blanket of air to keep temperatures steady, so the sunny side roasts while the night side freezes solid!"
        }
      },
      {
        name: "Venus", r: 2.15, dist: 23.5, speed: 0.0135, spin: -0.004, tilt: 3.09,
        tex: () => makeBandTex(["#c99c61","#dfc08f","#edd6a8","#d1aa70","#b5864c"], false, 22), atmo: 0xf4c97d,
        data: {
          name: "Venus", type: "Terrestrial Planet", distance: "~108.2M km (0.72 AU)",
          size: "~12,104 km wide", mass: "~0.815× Earth mass", extra: "~465 °C surface · spins backwards",
          viewDist: 11, fact: "Venus is hotter than Mercury because its super-dense CO₂ clouds trap heat in a runaway greenhouse effect.",
          comp: "Rocky crust covered in vast volcanic plains beneath thick sulfuric-acid clouds and ~92× Earth's surface air pressure.",
          disc: "Explored by Soviet Venera landers, NASA's Magellan radar orbiter, and JAXA's Akatsuki; future probes include VERITAS and DAVINCI.",
          view: "The brightest planet in Earth's sky—often called the 'Evening Star' or 'Morning Star' after sunset or before dawn.",
          ai: "On Venus, the Sun rises in the west and sets in the east—and a single Venus day (rotation) lasts longer than its whole year!"
        }
      },
      {
        name: "Earth", r: 2.45, dist: 33.5, speed: 0.010, spin: 0.016, tilt: 0.41,
        tex: makeEarthTex, clouds: true, cityLights: true, moon: true, jwst: true, atmo: 0x4ea8ff,
        data: {
          name: "Earth", type: "Terrestrial Ocean World", distance: "~149.6M km (1 AU)",
          size: "~12,742 km wide", mass: "~5.97×10²⁴ kg", extra: "~15 °C avg · ~4.54B yrs",
          viewDist: 11.5, fact: "Our planet's protective magnetic field and nitrogen-oxygen air shield oceans and life from harmful solar wind.",
          comp: "Iron-nickel core, molten silicate mantle, tectonic crust, ~71% liquid water ocean cover, and layered atmosphere.",
          disc: "Monitored continuously by thousands of weather, GPS, and Earth-observing satellites from agencies worldwide.",
          view: "Spin the camera right around to Earth's dark night side in this 3D view to see glowing golden city lights!",
          ai: "Earth sits in the 'Goldilocks Zone'—not too scorching hot, not too freezing cold—so liquid oceans can splash and life can thrive!"
        }
      },
      {
        name: "Mars", r: 1.75, dist: 44, speed: 0.008, spin: 0.015, tilt: 0.44,
        tex: () => makeRockyTex("#b95c3c", "#6f3322", "#e08c63", 55, true, 44), atmo: 0xff8a61,
        data: {
          name: "Mars", type: "Terrestrial Planet", distance: "~227.9M km (1.52 AU)",
          size: "~6,779 km wide", mass: "~0.107× Earth mass", extra: "~-65 °C avg · ~687d year",
          viewDist: 9.5, fact: "Mars hosts Olympus Mons, a volcano roughly 22 km tall—nearly three times the height of Mount Everest.",
          comp: "Iron-oxide dusty desert surface, frozen CO₂/water polar ice caps, basaltic crust, and thin CO₂ atmosphere.",
          disc: "Explored by NASA's Perseverance & Curiosity rovers, orbiters from NASA, ESA, China (Tianwen-1), and past Indian MOM mission.",
          view: "Spotted easily with bare eyes as a steady reddish-orange 'star' when high in the night sky, brightest roughly every 26 months.",
          ai: "Robots are driving across ancient dried-up rivers on Mars right now, hunting for clues that tiny living things once lived there!"
        }
      },
      {
        name: "Jupiter", r: 5.5, dist: 64, speed: 0.005, spin: 0.028, tilt: 0.05,
        tex: () => makeBandTex(["#8c6b53","#d9c3a5","#b8845a","#f0dfc4","#9e6b4a","#cfa882"], true, 55),
        atmo: 0xd9a87a, europa: true,
        data: {
          name: "Jupiter", type: "Gas Giant", distance: "~778.5M km (5.2 AU)",
          size: "~139,820 km wide", mass: "~318× Earth mass", extra: "~-110 °C tops · ~9.9h day",
          viewDist: 20, fact: "Jupiter is heavier than every other planet in our Solar System combined—and its Great Red Spot storm is wider than Earth.",
          comp: "Mostly hydrogen and helium gas compressed into a huge ocean of liquid metallic hydrogen creating a massive magnetic field.",
          disc: "Visited by Pioneer, Voyager, Galileo, Cassini, and NASA's Juno spacecraft; Europa Clipper launched to explore its icy moon.",
          view: "Even a small pair of binoculars reveals Jupiter's 4 bright Galilean moons lined up like tiny sparkling dots beside it!",
          ai: "Jupiter has no hard rocky ground to stand on—if you floated down into its colorful stripes, you'd just sink deeper into thicker clouds and gas!"
        }
      },
      {
        name: "Saturn", r: 4.5, dist: 86, speed: 0.0036, spin: 0.025, tilt: 0.466,
        tex: () => makeBandTex(["#b89e6e","#e8d8ad","#d4ba86","#f2e5bf","#c4aa74"], false, 66),
        saturnRings: true, atmo: 0xe6d3a3, titan: true,
        data: {
          name: "Saturn", type: "Ringed Gas Giant", distance: "~1.43B km (9.5 AU)",
          size: "~116,460 km wide", mass: "~95× Earth mass", extra: "~-140 °C tops · ~29.5y year",
          viewDist: 21, fact: "Saturn's icy rings stretch ~282,000 km across yet are often only about 10 meters thick.",
          comp: "Low-density hydrogen and helium gas planet encircled by billions of water-ice and rocky ring particles.",
          disc: "Studied closely by Pioneer 11, Voyagers 1 & 2, and the legendary Cassini-Huygens mission (which landed on its moon Titan).",
          view: "A starter backyard telescope shows Saturn's iconic tilted rings and often the tiny orange glow of its largest moon, Titan.",
          ai: "Saturn is so fluffy for its giant size that if you built a swimming pool big enough for the planet, Saturn would actually float!"
        }
      },
      {
        name: "Uranus", r: 3.1, dist: 108, speed: 0.0027, spin: -0.018, tilt: 1.706,
        tex: () => makeBandTex(["#7fd4e0","#9ce3eb","#6ec6d4","#a9eaf0"], false, 77),
        uranusRing: true, atmo: 0x8be9f5,
        data: {
          name: "Uranus", type: "Ice Giant", distance: "~2.87B km (19.2 AU)",
          size: "~50,724 km wide", mass: "~14.5× Earth mass", extra: "~-195 °C tops · ~98° tilt",
          viewDist: 14, fact: "Uranus practically rolls along its orbit on its side, giving each pole ~42 years of sunlight followed by ~42 years of darkness.",
          comp: "Dense 'icy' mantle of water, ammonia, and methane surrounding a rocky core, tinted pale cyan by methane clouds.",
          disc: "Discovered by William Herschel in 1781—the first planet found with a telescope. Visited once so far by Voyager 2 in 1986.",
          view: "Barely visible under very dark skies without optics; looks like a tiny pale cyan star through binoculars.",
          ai: "Scientists think a giant planet-sized object slammed into Uranus long ago and knocked it sideways like a tipped bowling pin!"
        }
      },
      {
        name: "Neptune", r: 2.95, dist: 126, speed: 0.0020, spin: 0.019, tilt: 0.49,
        tex: () => makeBandTex(["#284eb8","#3c6de0","#23429e","#5286f5","#2f57c9"], false, 88),
        atmo: 0x4f83ff,
        data: {
          name: "Neptune", type: "Ice Giant", distance: "~4.5B km (30 AU)",
          size: "~49,244 km wide", mass: "~17.1× Earth mass", extra: "~-200 °C · ~2,100 km/h winds",
          viewDist: 13.5, fact: "Neptune was the first planet discovered using math predictions before anyone saw it through a telescope!",
          comp: "Hot pressurized mantle of water, ammonia, and methane ices beneath a deep cobalt-blue hydrogen-helium-methane sky.",
          disc: "Found in 1846 from gravitational tugs on Uranus; visited closely only by Voyager 2 in 1989.",
          view: "Too faint for naked eyes; requires a telescope or binoculars and a sky chart to locate.",
          ai: "Neptune is so far out that a single Neptune year lasts ~165 Earth years—it only finished its first full lap since discovery back in 2011!"
        }
      }
    ];

    planetDefs.forEach((p, idx) => {
      const orbitRing = new THREE.Mesh(
        new THREE.RingGeometry(p.dist - 0.12, p.dist + 0.12, 160),
        new THREE.MeshBasicMaterial({ color: 0x4a73a8, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
      );
      orbitRing.rotation.x = Math.PI / 2;
      solarGroup.add(orbitRing);

      const group = new THREE.Group();
      group.rotation.z = p.tilt;
      solarGroup.add(group);

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.r, 40, 40),
        new THREE.MeshStandardMaterial({ map: p.tex(), roughness: 0.8, metalness: 0.05 })
      );
      group.add(mesh);

      if (p.cityLights) {
        earthMeshRef = mesh;
        earthCityMat = new THREE.ShaderMaterial({
          uniforms: { cityMap: { value: makeCityLightsTex() }, sunDir: { value: new THREE.Vector3(-1, 0, 0) } },
          vertexShader: `varying vec2 vUv; varying vec3 vWN; void main(){ vUv = uv; vWN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `uniform sampler2D cityMap; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vWN; void main(){ float ndl = dot(normalize(vWN), normalize(sunDir)); float mask = smoothstep(0.14, -0.22, ndl); gl_FragColor = vec4(texture2D(cityMap, vUv).rgb * mask * 1.45, 1.0); }`,
          blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
        });
        mesh.add(new THREE.Mesh(new THREE.SphereGeometry(p.r * 1.008, 40, 40), earthCityMat));
      }

      registerItem({ mesh, zone: "solar", cat: "solar", labelText: p.name, yOffset: p.r + 1.6, data: p.data });
      if (p.atmo) group.add(makeAtmo(p.r, p.atmo, 3.0, 0.72));

      let cloudMesh = null;
      if (p.clouds) {
        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.r * 1.024, 36, 36),
          new THREE.MeshStandardMaterial({ map: makeCloudsTex(), transparent: true, depthWrite: false, opacity: 0.88 })
        );
        group.add(cloudMesh);
      }

      if (p.saturnRings) {
        const innerR = p.r * 1.32, outerR = p.r * 2.52;
        const rGeo = new THREE.RingGeometry(innerR, outerR, 128);
        const pos = rGeo.attributes.position, uv = rGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - innerR) / (outerR - innerR), 0.5);
        const ring = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ map: makeSaturnRingTex(), side: THREE.DoubleSide, transparent: true, depthWrite: false }));
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
      }
      if (p.uranusRing) {
        const ur = new THREE.Mesh(new THREE.RingGeometry(p.r * 1.55, p.r * 1.72, 96), new THREE.MeshBasicMaterial({ color: 0x9ce3eb, side: THREE.DoubleSide, transparent: true, opacity: 0.28 }));
        ur.rotation.x = Math.PI / 2;
        group.add(ur);
      }

      let pivots = [];
      if (p.moon) {
        const mp = new THREE.Group(); group.add(mp);
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 24), new THREE.MeshStandardMaterial({ map: makeRockyTex("#a6a39f", "#666461", "#d4d2ce", 70, false, 99), roughness: 0.95 }));
        m.position.set(5.2, 0.3, 0); mp.add(m);
        registerItem({
          mesh: m, zone: "solar", cat: "solar", labelText: "",
          data: {
            name: "The Moon", type: "Natural Satellite (Earth)", distance: "~384,400 km from Earth",
            size: "~3,474 km wide", mass: "~0.012× Earth mass", extra: "~-130 to 120 °C · ~27.3d orbit",
            viewDist: 4.5, fact: "Earth's Moon drives our ocean tides and helps keep Earth's axial tilt steady across millennia.",
            comp: "Anorthosite highlands, dark basalt volcanic maria, rocky mantle, and a tiny iron-rich core.",
            disc: "Twelve astronauts walked on its surface during NASA's Apollo missions (1969–1972); India's Chandrayaan-3 landed near the south pole in 2023.",
            view: "Best craters appear along the 'terminator' line (the border between day and night) during half-moon phases!",
            ai: "The Moon doesn't create its own light—it acts like a dusty giant mirror bouncing sunshine back to your backyard!"
          }
        });
        pivots.push({ grp: mp, spd: 0.028 });
      }
      if (p.jwst) {
        const jp = new THREE.Group(); group.add(jp);
        const jMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        jMesh.position.set(6.9, -0.4, 2.2); jp.add(jMesh);
        const jGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: starSpriteTex, color: 0xfacc15, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        jGlow.scale.set(2.2, 2.2, 1); jMesh.add(jGlow);
        const jHit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
        jMesh.add(jHit);
        registerItem({
          mesh: jHit, zone: "solar", cat: "mission", labelText: "JWST", labelClass: "gal", yOffset: 1.4,
          data: {
            name: "James Webb Space Telescope", type: "Infrared Space Observatory", distance: "~1.5M km from Earth (L2)",
            size: "~6.5 m gold mirror · tennis-court shield", mass: "~6,160 kg launch mass", extra: "Launched Dec 2021 · ~-223 °C cold side",
            viewDist: 5, fact: "JWST peers in infrared light right through thick cosmic dust to photograph the earliest galaxies and exoplanet atmospheres.",
            comp: "18 hexagonal beryllium-gold mirror segments shielded from solar heat by a 5-layer Kapton sunshield.",
            disc: "Built jointly by NASA, ESA, and CSA—capturing iconic images of the Pillars of Creation, Deep Field galaxies, and alien worlds.",
            view: "Positioned at Sun-Earth Lagrange Point L2 on Earth's night side, keeping its mirrors permanently shaded from Sun and Earth.",
            ai: "JWST acts like a giant golden time machine! Light from the oldest galaxies traveled billions of years to hit those mirrors."
          }
        });
        pivots.push({ grp: jp, spd: 0.01 });
      }
      if (p.europa) {
        const ep = new THREE.Group(); group.add(ep);
        const em = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 20), new THREE.MeshStandardMaterial({ map: makeRockyTex("#ddd5c4", "#9e7c5a", "#f2eee6", 15, false, 123), roughness: 0.5 }));
        em.position.set(8.6, 0.4, 0); ep.add(em);
        registerItem({
          mesh: em, zone: "solar", cat: "solar", labelText: "",
          data: {
            name: "Europa", type: "Icy Galilean Moon (Jupiter)", distance: "~671,000 km from Jupiter",
            size: "~3,121 km wide", mass: "Slightly smaller than our Moon", extra: "~-171 °C icy shell",
            viewDist: 4.5, fact: "Beneath Europa's cracked frozen crust likely hides a vast salty liquid ocean holding roughly twice as much water as all of Earth's oceans!",
            comp: "Smooth water-ice shell laced with reddish mineral streaks above a global subsurface ocean warmed by Jupiter's tidal pull.",
            disc: "Spotted by Galileo Galilei in 1610; targeted by NASA's Europa Clipper mission to check habitability.",
            view: "Visible in binoculars as one of the tiny sparkling dots beside Jupiter on clear nights.",
            ai: "Imagine skating on an ice rink that hides a gigantic dark warm ocean underneath—scientists wonder if tiny alien life could swim down there!"
          }
        });
        pivots.push({ grp: ep, spd: 0.022 });
      }
      if (p.titan) {
        const tp = new THREE.Group(); group.add(tp);
        const tm = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 20), new THREE.MeshStandardMaterial({ color: 0xe3a857, roughness: 0.85 }));
        tm.position.set(13.2, -0.5, 0); tp.add(tm);
        registerItem({
          mesh: tm, zone: "solar", cat: "solar", labelText: "",
          data: {
            name: "Titan", type: "Atmosphere-Rich Moon (Saturn)", distance: "~1.22M km from Saturn",
            size: "~5,150 km wide (larger than Mercury!)", mass: "~1.8× our Moon's mass", extra: "~-179 °C · methane lakes",
            viewDist: 5, fact: "Titan is the only moon known to have a thick nitrogen atmosphere and real rain, rivers, and lakes—made of liquid methane!",
            comp: "Nitrogen-methane hazy orange atmosphere, rock-hard water-ice crust, and hydrocarbon dunes and seas.",
            disc: "ESA's Huygens probe parachuted onto Titan in 2005; NASA's Dragonfly nuclear rotorcraft is planned to fly across its dunes.",
            view: "Visible through modest backyard telescopes as a dim yellowish dot orbiting Saturn.",
            ai: "Because Titan's air is thick and gravity is low, a human wearing fake wings could practically flap and fly right through its orange sky!"
          }
        });
        pivots.push({ grp: tp, spd: 0.015 });
      }

      planets.push({ group, mesh, cloudMesh, pivots, dist: p.dist, speed: p.speed, spin: p.spin, angle: idx * 1.1 });
    });

    // Asteroid Belt
    let asteroidBelt;
    {
      const r = rng(777), count = 950;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2, rad = 50 + r() * 7.8;
        pos[i*3] = Math.cos(ang) * rad; pos[i*3+1] = (r() - 0.5) * 2.2; pos[i*3+2] = Math.sin(ang) * rad;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      asteroidBelt = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xa89f94, size: 0.85, map: starSpriteTex, transparent: true, opacity: 0.7, depthWrite: false }));
      solarGroup.add(asteroidBelt);
    }

    // Halley's Comet (elliptical orbit + glowing tail pointing away from Sun)
    const cometGroup = new THREE.Group();
    const cometCore = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), new THREE.MeshBasicMaterial({ color: 0xdff6ff }));
    cometGroup.add(cometCore);
    const cometComa = new THREE.Sprite(new THREE.SpriteMaterial({ map: starSpriteTex, color: 0x7dd3fc, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    cometComa.scale.set(6.5, 6.5, 1); cometGroup.add(cometComa);
    const tailGeo = new THREE.CylinderGeometry(2.6, 0.3, 24, 18, 1, true);
    tailGeo.translate(0, 12, 0);
    const cometTail = new THREE.Mesh(tailGeo, new THREE.MeshBasicMaterial({
      map: jetTex, color: 0x93c5fd, side: THREE.DoubleSide, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    cometGroup.add(cometTail);
    const cometHit = new THREE.Mesh(new THREE.SphereGeometry(3.2, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    cometGroup.add(cometHit);
    solarGroup.add(cometGroup);
    let cometAngle = 0.8;
    {
      const pts = [];
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * 102 - 68, Math.sin(a) * 18, Math.sin(a) * 44));
      }
      solarGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2 })));
    }
    registerItem({
      mesh: cometHit, zone: "solar", cat: "solar", labelText: "Halley's Comet", yOffset: 3.2,
      data: {
        name: "Halley's Comet (1P/Halley)", type: "Short-Period Comet", distance: "~0.59–35 AU (elliptical)",
        size: "~11 km icy nucleus", mass: "~2.2×10¹⁴ kg", extra: "~75–76 yr return cycle",
        viewDist: 18, fact: "A comet's glowing tail generally points AWAY from the Sun—pushed outward by solar wind and sunlight pressure, not trailing behind its motion!",
        comp: "Dark 'dirty snowball' of water ice, carbon monoxide, dry ice, silicate dust, and carbon compounds.",
        disc: "Recorded since ~240 BCE; Edmond Halley predicted its return using Newton's laws. Next close swing past the Sun is around 2061!",
        view: "Watch out for the annual Orionid & Eta Aquariid meteor showers—those are tiny dust grains shed by Halley's Comet burning in Earth's sky.",
        ai: "Halley's Comet flies like a giant icy snowball whipping past the Sun! Sunshine melts off sparkling trails of gas and dust millions of km long."
      }
    });

    // Voyager 1 Beacon (Interstellar Space)
    const voyPos = new THREE.Vector3(148, 22, -92);
    const voyGrp = new THREE.Group(); voyGrp.position.copy(voyPos);
    const voySp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex, color: 0x38bdf8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    voySp.scale.set(6, 6, 1); voyGrp.add(voySp);
    const voyHit = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    voyGrp.add(voyHit); solarGroup.add(voyGrp);
    registerItem({
      mesh: voyHit, zone: "solar", cat: "mission", labelText: "Voyager 1", labelClass: "gal", yOffset: 4.5,
      data: {
        name: "Voyager 1", type: "Interstellar Spacecraft", distance: "~24B+ km (~160+ AU)",
        size: "~3.7 m dish antenna", mass: "~722 kg dry mass", extra: "Launched 1977 · ~61,000 km/h",
        viewDist: 18, fact: "Voyager 1 is the farthest human-made object from Earth—its faint radio signal takes over 22 hours just to reach home!",
        comp: "Powered by plutonium RTG generators and carrying the famous Golden Record filled with Earth sounds, music, and greetings.",
        disc: "Photographed Jupiter and Saturn up close, took the iconic 'Pale Blue Dot' photo of Earth, and crossed into interstellar space in 2012.",
        view: "Its transmissions are received on Earth by massive 70-meter dishes in NASA's Deep Space Network.",
        ai: "Imagine mailing a time capsule into the stars! Voyager 1 carries a golden album so if aliens ever find it, they can hear birds, music, and 'hello' from Earth."
      }
    });
    // =========================================================================
    // ZONE 2: MILKY WAY GALAXY (Stars, Nebulae, Sagittarius A*, Cygnus X-1)
    // =========================================================================
    const mwSpiral = createSpiralGalaxy({
      count: 24000, radius: 1120, arms: 4, spin: 4.8,
      coreHex: 0xffe6b3, midHex: 0x7ec4ff, outHex: 0x4361ee,
      nebCount: 95, nebHex1: 0x3b82f6, nebHex2: 0xd946ef, bar: true, yFlat: 58, size: 15, seed: 2026
    });
    galaxyGroup.add(mwSpiral);

    // Sagittarius A* (Supermassive Black Hole at Galactic Core)
    const sgrA = createBlackHole({
      r: 18, diskInner: 24, diskOuter: 86,
      innerCol: "rgba(255,248,214,0.95)", midCol: "rgba(255,155,48,0.8)", outerCol: "rgba(180,45,12,0.45)",
      photonHex: 0xffc86b, seed: 42
    });
    galaxyGroup.add(sgrA);
    const sgrHit = new THREE.Mesh(new THREE.SphereGeometry(48, 14, 14), new THREE.MeshBasicMaterial({ visible: false }));
    sgrA.add(sgrHit);
    registerItem({
      mesh: sgrHit, zone: "galaxy", cat: "bh", labelText: "Sagittarius A*", labelClass: "bh", yOffset: 54,
      data: {
        name: "Sagittarius A*", type: "Supermassive Black Hole", distance: "~26,000 light-years",
        size: "~24M km event horizon", mass: "~4.15–4.3M solar masses", extra: "Heart of Milky Way",
        viewDist: 145, fact: "Stars whip around Sagittarius A* at speeds exceeding ~7,000 km/s—strong evidence of an unseen giant at our galaxy's center!",
        comp: "Extreme spacetime singularity hidden behind an event horizon where even light cannot escape, ringed by super-heated glowing gas.",
        disc: "Predicted via decades of star-orbit tracking (2020 Nobel Prize); first directly imaged as a glowing ring by the Event Horizon Telescope in 2022.",
        view: "Hidden behind thick dust toward the constellation Sagittarius; observable only via radio, X-ray, and infrared telescopes.",
        ai: "Picture a cosmic drain so powerful that not even a flashlight beam can climb out once it passes the edge! Yet our Solar System sits safely far away."
      }
    });

    // Cygnus X-1 (Binary Black Hole pulling gas from a Blue Supergiant)
    const cygGrp = new THREE.Group(); cygGrp.position.set(-340, 32, 220);
    const cygBH = createBlackHole({
      r: 8, diskInner: 11, diskOuter: 36,
      innerCol: "rgba(235,248,255,0.95)", midCol: "rgba(96,165,250,0.75)", outerCol: "rgba(29,78,216,0.35)",
      photonHex: 0x93c5fd, seed: 88
    });
    cygGrp.add(cygBH);
    const cygStar = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 24), new THREE.MeshBasicMaterial({ color: 0x93c5fd }));
    cygStar.position.set(42, 0, 0); cygGrp.add(cygStar);
    const cygStarGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex, color: 0x60a5fa, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    cygStarGlow.scale.set(44, 44, 1); cygStar.add(cygStarGlow);
    const streamPts = [new THREE.Vector3(36, 0, 0), new THREE.Vector3(24, 4, -5), new THREE.Vector3(14, 1, 0)];
    cygGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(streamPts), new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 })));
    galaxyGroup.add(cygGrp);
    const cygHit = new THREE.Mesh(new THREE.SphereGeometry(32, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    cygGrp.add(cygHit);
    registerItem({
      mesh: cygHit, zone: "galaxy", cat: "bh", labelText: "Cygnus X-1", labelClass: "bh", yOffset: 38,
      data: {
        name: "Cygnus X-1", type: "Binary Stellar Black Hole", distance: "~7,200 light-years",
        size: "~60+ km horizon (enlarged)", mass: "~21 solar masses", extra: "Famous X-ray source",
        viewDist: 95, fact: "Cygnus X-1 pulls scorching gas straight off its blue supergiant partner star—heating it so intensely it glows brightly in X-rays!",
        comp: "Stellar-mass black hole paired in a tight ~5.6-day orbit around the blue supergiant HDE 226868.",
        disc: "Discovered in 1964 and widely accepted as the first strong black hole candidate (even the subject of a famous bet by Stephen Hawking!).",
        view: "Its blue partner star can actually be seen through a backyard telescope in the constellation Cygnus, right beside the invisible black hole!",
        ai: "Think of Cygnus X-1 like a cosmic vacuum cleaner slowly sipping glowing blue soup off the huge star dancing right beside it!"
      }
    });

    // "You Are Here" Solar System Marker on Orion Arm
    const youPos = new THREE.Vector3(340, 8, 240);
    const youSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex, color: 0x38bdf8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    youSp.position.copy(youPos); youSp.scale.set(58, 58, 1); galaxyGroup.add(youSp);
    const youHit = new THREE.Mesh(new THREE.SphereGeometry(32, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    youHit.position.copy(youPos); galaxyGroup.add(youHit);
    registerItem({
      mesh: youHit, zone: "galaxy", cat: "solar", labelText: "You Are Here (Sun)", labelClass: "gal", yOffset: 36,
      data: {
        name: "Our Solar System", type: "Orion Arm Neighborhood", distance: "~26,000 ly from core",
        size: "~100+ AU planets region", mass: "1 star + 8 planets", extra: "~230M yr galactic orbit",
        actionLabel: "🪐 Zoom Into Solar System", actionZone: "solar",
        fact: "Virtually every individual star visible to your bare eyes at night belongs to this Milky Way neighborhood—our Sun zooms around the galaxy at ~828,000 km/h!",
        comp: "Our G-type Sun surrounded by rocky inner worlds, asteroid belt, gas/ice giants, Kuiper Belt, and distant Oort Cloud.",
        disc: "Located along the quiet inner edge of the Orion-Cygnus spiral spur, comfortably far from chaotic core explosions.",
        view: "Under dark rural skies, the bright band stretching overhead is looking sideways straight through the disk of our Milky Way!",
        ai: "You are standing on one tiny blue marble circling that glowing dot! Tap 'Zoom Into Solar System' below to fly straight home to Earth."
      }
    });

    // Clickable Famous Stars in the Milky Way
    const famousStars = [
      {
        pos: [374, 12, 268], color: 0xfff0b3, scale: 36, label: "Alpha Centauri",
        data: {
          name: "Alpha Centauri System", type: "Triple Star System", distance: "~4.37 light-years",
          size: "3 stars (A, B & Proxima)", mass: "~1.1× + ~0.9× + ~0.12× Sun", extra: "Closest star system to Earth",
          viewDist: 70, fact: "Its dim red dwarf member Proxima Centauri hosts an Earth-sized planet (Proxima b) inside the star's habitable zone!",
          comp: "Two Sun-like yellow/orange stars orbiting each other plus faint flare star Proxima Centauri.",
          disc: "Studied intensely as humanity's closest neighboring stellar frontier and target for potential future tiny light-sail probes.",
          view: "Appears as the brilliant 'Pointer' star next to the Southern Cross in the Southern Hemisphere sky.",
          ai: "Even in our fastest rocket today, flying to Alpha Centauri would take tens of thousands of years—space is REALLY big!"
        }
      },
      {
        pos: [305, 4, 318], color: 0xdbeafe, scale: 48, label: "Sirius A",
        data: {
          name: "Sirius (Alpha Canis Majoris)", type: "Binary Star (A1V + White Dwarf)", distance: "~8.6 light-years",
          size: "~1.7× Sun's diameter", mass: "~2× Sun (Sirius A)", extra: "~9,900 °C surface · brightest star",
          viewDist: 76, fact: "Sirius shines ~25 times brighter than the Sun—and orbiting beside it is Sirius B, a super-dense Earth-sized white dwarf star!",
          comp: "Hot blue-white main-sequence star paired with the burnt-out dense core of a former giant star.",
          disc: "Tracked by ancient Egyptians to predict Nile floods; Sirius B was first seen in 1862 confirming white dwarf stars exist.",
          view: "Find Orion's three belt stars in winter and follow the line down-left straight to Sirius twinkling fiercely in Canis Major.",
          ai: "A single teaspoon of Sirius B's super-squeezed star stuff would weigh roughly as much as a whole pickup truck or elephant on Earth!"
        }
      },
      {
        pos: [432, 22, 118], color: 0xe0f2fe, scale: 42, label: "Vega",
        data: {
          name: "Vega", type: "Blue-White Main Sequence Star", distance: "~25 light-years",
          size: "~2.4× Sun's diameter", mass: "~2.1× Sun's mass", extra: "~9,300 °C · spins in ~12.5 hrs",
          viewDist: 72, fact: "Vega spins so fast that its equator bulges noticeably outward like a squashed cushion—and in ~12,000 years it will likely become our North Star!",
          comp: "Young (~450M yr) hydrogen-fusing star surrounded by a wide icy debris disk hinting at forming worlds.",
          disc: "The very first star ever photographed (in 1850) and long used by astronomers as a brightness reference benchmark.",
          view: "Look nearly straight overhead on summer/monsoon evenings to spot brilliant icy-blue Vega anchoring the Summer Triangle.",
          ai: "Because Earth gently wobbles like a spinning top over ~26,000 years, Polaris eventually hands the 'North Star' crown over to Vega!"
        }
      },
      {
        pos: [195, 115, -245], color: 0xfef08a, scale: 46, label: "Polaris",
        data: {
          name: "Polaris (North Star)", type: "Triple Yellow Supergiant", distance: "~433 light-years",
          size: "~37–46× Sun's diameter", mass: "~5.4× Sun's mass", extra: "Cepheid pulsating star",
          viewDist: 78, fact: "Polaris doesn't hold still because it's special—Earth's North Pole simply happens to point almost directly toward it right now!",
          comp: "Bright F-type pulsating supergiant flanked by two smaller companion stars (Polaris Ab and B).",
          disc: "Guided sailors, desert travelers, and astronomers across the Northern Hemisphere for centuries to pinpoint true north.",
          view: "In India/Northern Hemisphere, follow the two pointer stars on the outer edge of the Big Dipper (Saptarishi) straight to Polaris.",
          ai: "Imagine spinning a basketball on your finger—Polaris sits right above the spot in the ceiling that lines up with the ball's top!"
        }
      },
      {
        pos: [525, 24, 345], color: 0xfb923c, scale: 58, label: "Betelgeuse",
        data: {
          name: "Betelgeuse", type: "Red Supergiant Star", distance: "~548 light-years",
          size: "~750–900× Sun's diameter", mass: "~16–19× Sun's mass", extra: "~3,300 °C · aging giant",
          viewDist: 86, fact: "If Betelgeuse replaced our Sun, its outer skin would swallow Mercury, Venus, Earth, Mars, and reach toward Jupiter!",
          comp: "Bloated, unstable convective star shedding huge clouds of dusty gas as it burns heavier elements in its core.",
          disc: "Dramatically dimmed in 2019–2020 when it ejected a giant dust cloud; astronomers expect it to explode as a supernova sometime in the next ~100,000 years.",
          view: "Easy to spot with bare eyes as the bright reddish-orange shoulder star of Orion the Hunter.",
          ai: "When Betelgeuse finally blasts apart as a supernova, it could glow bright enough to spot right in the middle of the daytime sky!"
        }
      },
      {
        pos: [478, -22, 415], color: 0x93c5fd, scale: 50, label: "Rigel",
        data: {
          name: "Rigel", type: "Blue Supergiant Star", distance: "~863 light-years",
          size: "~79× Sun's diameter", mass: "~21× Sun's mass", extra: "~12,000 °C · ~120,000× Sun's light",
          viewDist: 80, fact: "Even though Rigel looks smaller beside Betelgeuse in some drawings, it actually shines far hotter and radiates over ~100,000× more light than the Sun!",
          comp: "Massive blue-white B-type supergiant lighting up the nearby wispy Witch Head Nebula.",
          disc: "Actually a quadruple star system; its intense ultraviolet light ionizes gas across its neighborhood.",
          view: "Forms the dazzling sapphire-blue lower foot star opposite reddish Betelgeuse in the constellation Orion.",
          ai: "Stars work opposite to bathroom taps—blue stars are blazing scorching HOT, while reddish stars are actually much cooler!"
        }
      },
      {
        pos: [275, -18, 188], color: 0xf87171, scale: 32, label: "TRAPPIST-1",
        data: {
          name: "TRAPPIST-1", type: "Ultra-Cool Red Dwarf + 7 Worlds", distance: "~40 light-years",
          size: "Slightly larger than Jupiter!", mass: "~0.09× Sun's mass", extra: "~2,550 °C · ~7.6B yrs old",
          viewDist: 62, fact: "TRAPPIST-1 packs SEVEN Earth-sized rocky planets tightly around it—three sitting inside the zone where liquid water could exist!",
          comp: "Tiny slow-burning M-dwarf star radiating gentle crimson light and occasional strong solar flares.",
          disc: "Discovered via the TRAPPIST telescope and Spitzer Space Telescope (2017); actively studied by JWST for signs of atmospheres.",
          view: "Far too faint to see with bare eyes; lies in the direction of Aquarius.",
          ai: "Standing on one TRAPPIST-1 planet, the other neighboring worlds would float huge in the sunset sky—looking bigger than our Moon!"
        }
      }
    ];

    famousStars.forEach((st) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex, color: st.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.set(...st.pos); sp.scale.set(st.scale, st.scale, 1); galaxyGroup.add(sp);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(st.scale * 0.48, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(...st.pos); galaxyGroup.add(hit);
      registerItem({ mesh: hit, zone: "galaxy", cat: "star", labelText: st.label, yOffset: st.scale * 0.55, data: st.data });
    });

    // Clickable Glowing Nebulae
    const nebulaeDefs = [
      {
        pos: [498, -14, 385], r: 62, cols: [0xf472b6, 0x38bdf8, 0xc084fc], label: "Orion Nebula",
        data: {
          name: "Orion Nebula (M42)", type: "Diffuse Star-Forming Nebula", distance: "~1,344 light-years",
          size: "~24 light-years wide", mass: "~2,000× Sun's mass", extra: "Active stellar nursery",
          viewDist: 110, fact: "Hundreds of brand-new baby stars and glowing dusty proto-planetary disks are being born inside M42 right now!",
          comp: "Glowing clouds of hydrogen, helium, oxygen, and carbon dust lit by young ultraviolet Trapezium stars.",
          disc: "First noticed through a telescope in 1610; mapped in exquisite crystal detail by Hubble and JWST.",
          view: "Look just below Orion's belt—the middle 'star' of Orion's sword looks slightly fuzzy to bare eyes and gorgeous in binoculars!",
          ai: "Think of a nebula as space's maternity ward—gravity slowly pulls these glowing pink cotton-candy clouds together into brand-new suns and planets!"
        }
      },
      {
        pos: [-185, 14, 470], r: 72, cols: [0xfbbf24, 0x14b8a6, 0xf97316], label: "Eagle Nebula",
        data: {
          name: "Eagle Nebula (M16)", type: "H II Region / Pillars of Creation", distance: "~5,700 light-years",
          size: "~70 × 55 light-years", mass: "Massive molecular cloud", extra: "Iconic Hubble & JWST target",
          viewDist: 120, fact: "Home to the world-famous 'Pillars of Creation'—towering elephant-trunk spires of gas roughly 4 to 5 light-years tall!",
          comp: "Dense cool molecular hydrogen sculpted by blazing winds and radiation from hot newborn stars.",
          disc: "Discovered in 1745; made famous globally by Hubble's 1995 photo and JWST's haunting infrared close-up.",
          view: "A faint glowing patch in constellation Serpens, rewarding under dark skies with binoculars or a telescope.",
          ai: "Those giant golden spires are SO tall that flying across just one pillar at the speed of light would take four whole years!"
        }
      },
      {
        pos: [620, -32, -98], r: 58, cols: [0x22d3ee, 0xfb7185, 0xfde68a], label: "Crab Nebula",
        data: {
          name: "Crab Nebula (M1)", type: "Supernova Remnant & Pulsar", distance: "~6,500 light-years",
          size: "~11 light-years wide", mass: "~4.6 solar masses ejecta", extra: "Expanding ~1,500 km/s",
          viewDist: 100, fact: "Created by a colossal star explosion recorded by astronomers in 1054 CE—so bright it stayed visible during daylight for weeks!",
          comp: "Web of expanding filaments powered by a city-sized neutron star pulsar spinning ~30 times EVERY SECOND at its heart.",
          disc: "First object listed in Charles Messier's 18th-century catalog so comet-hunters wouldn't mistake it for a comet.",
          view: "Requires a telescope in constellation Taurus near the tip of the bull's horn.",
          ai: "At the center sits a tiny star shrunk to the size of a big city that spins like a crazy cosmic lighthouse flashing ~30 times a second!"
        }
      }
    ];

    nebulaeDefs.forEach((n, idx) => {
      const nc = createNebulaCloud(n.r, n.cols, 300 + idx * 17);
      nc.position.set(...n.pos); galaxyGroup.add(nc);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(n.r * 0.72, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(...n.pos); galaxyGroup.add(hit);
      registerItem({ mesh: hit, zone: "galaxy", cat: "nebula", labelText: n.label, labelClass: "neb", yOffset: n.r * 0.7, data: n.data });
    });

    // =========================================================================
    // ZONE 3: DEEP UNIVERSE (Multiple Galaxies, M87*, TON 618, Cosmic Web)
    // =========================================================================
    {
      const nodes = [
        [0,0,0], [290,-110,180], [820,160,-560], [1080,90,-320],
        [-840,210,-490], [-760,-160,620], [460,-180,940], [-1450,380,-1050]
      ];
      const edges = [[0,1],[0,2],[2,3],[0,4],[0,5],[0,6],[4,7],[2,7],[5,6]];
      edges.forEach(([a,b]) => {
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...nodes[a]), new THREE.Vector3(...nodes[b])]),
          new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.16 })
        );
        universeGroup.add(line);
      });
    }

    // 1. Milky Way (overview)
    const mwMini = createSpiralGalaxy({ count: 7000, radius: 220, arms: 4, spin: 4.5, coreHex: 0xffe6b3, midHex: 0x7ec4ff, outHex: 0x4361ee, nebCount: 24, bar: true, yFlat: 18, size: 12, seed: 500 });
    mwMini.rotation.set(0.14, 0, 0.08);
    universeGroup.add(mwMini);
    const mwHit = new THREE.Mesh(new THREE.SphereGeometry(120, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    mwMini.add(mwHit);
    registerItem({
      mesh: mwHit, zone: "universe", cat: "galaxy", labelText: "Milky Way (Home)", labelClass: "gal", yOffset: 130,
      data: {
        name: "Milky Way Galaxy", type: "Barred Spiral Galaxy (SBbc)", distance: "We live inside it!",
        size: "~100,000+ light-years wide", mass: "~100–400 billion stars", extra: "~13.6B yrs old",
        viewDist: 420, actionLabel: "🌀 Enter Milky Way", actionZone: "galaxy",
        fact: "Our galactic home spins around Sagittarius A* and sits inside a cosmic neighborhood called the Local Group.",
        comp: "Dense central bar/bulge, 4 major spiral arms of dust & star nurseries, dark matter halo, and ~150+ globular star clusters.",
        disc: "Astronomers only realized around the 1920s that 'spiral nebulae' like Andromeda were actually separate giant galaxies beyond ours!",
        view: "Click 'Enter Milky Way' below to zoom straight back into our stars, nebulae, Sagittarius A*, and Earth.",
        ai: "Our galaxy is a gigantic rotating city of hundreds of billions of suns—and our whole Solar System lives in a quiet outer suburb!"
      }
    });

    // 2. Large Magellanic Cloud
    const lmc = createNebulaCloud(85, [0x93c5fd, 0xf472b6, 0xfff0d4], 601);
    lmc.position.set(290, -110, 180); universeGroup.add(lmc);
    const lmcHit = new THREE.Mesh(new THREE.SphereGeometry(68, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    lmc.add(lmcHit);
    registerItem({
      mesh: lmcHit, zone: "universe", cat: "galaxy", labelText: "Large Magellanic Cloud", yOffset: 72,
      data: {
        name: "Large Magellanic Cloud", type: "Irregular Satellite Galaxy", distance: "~163,000 light-years",
        size: "~32,000 light-years wide", mass: "~20–30 billion stars", extra: "Orbits our Milky Way",
        viewDist: 210, fact: "Hosts the Tarantula Nebula—the biggest, wildest star-forming factory anywhere near our galaxy!",
        comp: "Distorted dwarf galaxy stretched by the Milky Way's gravity, rich in young hot blue stars and glowing hydrogen gas.",
        disc: "Recorded by Persian astronomer Al-Sufi (~964 CE) and later named after Magellan's voyage; hosted the famous 1987A supernova.",
        view: "Easily visible to bare eyes as a misty glowing cloud strictly from the Southern Hemisphere.",
        ai: "Think of the LMC like a mini puppy galaxy orbiting around our giant Milky Way, slowly being tugged closer over billions of years!"
      }
    });

    // 3. Andromeda Galaxy (M31)
    const andro = createSpiralGalaxy({ count: 9500, radius: 340, arms: 4, spin: 5.2, coreHex: 0xffe0a3, midHex: 0xa5b4fc, outHex: 0x3b82f6, nebCount: 36, nebHex1: 0x60a5fa, nebHex2: 0xe879f9, yFlat: 22, size: 14, seed: 602 });
    andro.position.set(820, 160, -560); andro.rotation.set(0.55, 0.3, -0.45); universeGroup.add(andro);
    const androHit = new THREE.Mesh(new THREE.SphereGeometry(185, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    andro.add(androHit);
    registerItem({
      mesh: androHit, zone: "universe", cat: "galaxy", labelText: "Andromeda (M31)", labelClass: "gal", yOffset: 170,
      data: {
        name: "Andromeda Galaxy (M31)", type: "Giant Spiral Galaxy", distance: "~2.54M light-years",
        size: "~152,000+ light-years wide", mass: "~1 trillion stars", extra: "Approaching at ~110 km/s",
        viewDist: 560, fact: "Andromeda is approaching us and may merge with the Milky Way in roughly ~4.5 billion years to form a giant combined galaxy!",
        comp: "Mammoth spiral disk containing roughly double our galaxy's width and up to twice—or more—as many stars.",
        disc: "Edwin Hubble proved in 1924 that Andromeda lies far outside our Milky Way, suddenly making the known universe millions of times larger!",
        view: "One of the farthest objects visible with unaided human eyes on dark moonless nights—appears as an oval smudge in constellation Andromeda.",
        ai: "When Andromeda and the Milky Way collide, stars are SO far apart that practically no stars would actually crash into each other!"
      }
    });

    // 4. Triangulum Galaxy (M33)
    const m33 = createSpiralGalaxy({ count: 4800, radius: 160, arms: 3, spin: 3.8, coreHex: 0xe0f2fe, midHex: 0x38bdf8, outHex: 0x6366f1, nebCount: 22, nebHex1: 0x38bdf8, nebHex2: 0xf472b6, yFlat: 12, size: 11, seed: 603 });
    m33.position.set(1080, 90, -320); m33.rotation.set(0.2, 0.1, 0.2); universeGroup.add(m33);
    const m33Hit = new THREE.Mesh(new THREE.SphereGeometry(95, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    m33.add(m33Hit);
    registerItem({
      mesh: m33Hit, zone: "universe", cat: "galaxy", labelText: "Triangulum (M33)", yOffset: 100,
      data: {
        name: "Triangulum Galaxy (M33)", type: "Unbarred Spiral Galaxy", distance: "~2.73M light-years",
        size: "~61,000 light-years wide", mass: "~40 billion stars", extra: "3rd largest in Local Group",
        viewDist: 300, fact: "Unlike the Milky Way or Andromeda, Triangulum shows no strong sign of a supermassive black hole at its center!",
        comp: "Loosely wound spiral packed with glowing blue nurseries churning out new stars much faster per area than Andromeda.",
        disc: "Discovered by Giovanni Battista Hodierna before 1654 and cataloged by Messier in 1764.",
        view: "Challenging naked-eye target under ultra-dark skies; nice wide smudge in binoculars.",
        ai: "Triangulum is like Andromeda's lively younger cousin bursting with glittering blue newborn stars!"
      }
    });

    // 5. Whirlpool Galaxy (M51)
    const m51 = createSpiralGalaxy({ count: 7000, radius: 240, arms: 2, spin: 6.2, coreHex: 0xffe8cc, midHex: 0x60a5fa, outHex: 0xf472b6, nebCount: 38, nebHex1: 0xf43f5e, nebHex2: 0x38bdf8, yFlat: 14, size: 13, seed: 604 });
    m51.position.set(-840, 210, -490); m51.rotation.set(0.32, 0, -0.25); universeGroup.add(m51);
    const m51Comp = createNebulaCloud(45, [0xfde68a, 0xfb923c], 605);
    m51Comp.position.set(220, 12, 40); m51.add(m51Comp);
    const m51Hit = new THREE.Mesh(new THREE.SphereGeometry(140, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    m51.add(m51Hit);
    registerItem({
      mesh: m51Hit, zone: "universe", cat: "galaxy", labelText: "Whirlpool (M51)", labelClass: "gal", yOffset: 135,
      data: {
        name: "Whirlpool Galaxy (M51)", type: "Grand-Design Spiral Galaxy", distance: "~31M light-years",
        size: "~76,000 light-years wide", mass: "~160 billion stars", extra: "Interacting with NGC 5195",
        viewDist: 420, fact: "Its stunning symmetrical arms are sculpted by the gravitational tug of the golden companion galaxy brushing past its edge!",
        comp: "Textbook two-arm spiral filled with dark dust lanes and bright pink H-II star-forming knots.",
        disc: "First galaxy ever recognized as having a spiral structure, sketched by Lord Rosse in 1845.",
        view: "A favorite astrophotography and backyard telescope target near the end of the Big Dipper's handle.",
        ai: "Think of M51 like swirling cream stirred into coffee—the smaller galaxy swinging past stirs those gorgeous bright arms into perfect curves!"
      }
    });

    // 6. Sombrero Galaxy (M104)
    const m104 = new THREE.Group(); m104.position.set(-760, -160, 620); m104.rotation.set(0.14, 0, 0.22);
    const m104Bulge = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, color: 0xffe4b5, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
    m104Bulge.scale.set(260, 175, 1); m104.add(m104Bulge);
    const m104Ring = new THREE.Mesh(new THREE.RingGeometry(118, 225, 128), new THREE.MeshBasicMaterial({
      map: makeAccretionTex("rgba(255,235,190,0.85)", "rgba(195,140,85,0.7)", "rgba(90,60,40,0.45)", 606),
      side: THREE.DoubleSide, transparent: true, depthWrite: false
    }));
    m104Ring.rotation.x = Math.PI / 2; m104.add(m104Ring);
    universeGroup.add(m104);
    const m104Hit = new THREE.Mesh(new THREE.SphereGeometry(145, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    m104.add(m104Hit);
    registerItem({
      mesh: m104Hit, zone: "universe", cat: "galaxy", labelText: "Sombrero (M104)", labelClass: "gal", yOffset: 130,
      data: {
        name: "Sombrero Galaxy (M104)", type: "Edge-On Lenticular/Spiral", distance: "~31M light-years",
        size: "~50,000+ light-years wide", mass: "~800 billion stars", extra: "~1B solar-mass core BH",
        viewDist: 420, fact: "Surrounded by nearly ~2,000 globular star clusters—roughly ten times as many as our Milky Way!",
        comp: "Unusually huge glowing central bulge ringed cleanly by a crisp, cool dust lane hosting young star birth.",
        disc: "Discovered in 1781; its iconic edge-on silhouette is one of Hubble's most celebrated photographs.",
        view: "Looks like a tiny glowing Mexican hat through medium backyard telescopes in Virgo.",
        ai: "Because we view it almost flat from the side, its thick golden middle and flat dark brim really do look just like a giant cosmic sun hat!"
      }
    });

    // 7. Messier 87 & M87* Black Hole (with glowing Relativistic Blue Jet)
    const m87Grp = new THREE.Group(); m87Grp.position.set(460, -180, 940);
    const m87Halo = createNebulaCloud(170, [0xfde68a, 0xfbbf24, 0xfff5d6], 607);
    m87Grp.add(m87Halo);
    const m87BH = createBlackHole({
      r: 22, diskInner: 30, diskOuter: 96,
      innerCol: "rgba(255,244,200,0.95)", midCol: "rgba(255,140,36,0.88)", outerCol: "rgba(180,40,10,0.42)",
      photonHex: 0xffb347, jets: true, jetLen: 360, jetHex: 0x38bdf8, seed: 608
    });
    m87BH.rotation.z = 0.42;
    m87Grp.add(m87BH);
    universeGroup.add(m87Grp);
    const m87Hit = new THREE.Mesh(new THREE.SphereGeometry(120, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    m87Grp.add(m87Hit);
    registerItem({
      mesh: m87Hit, zone: "universe", cat: "bh", labelText: "M87* Black Hole (Jet)", labelClass: "bh", yOffset: 115,
      data: {
        name: "Messier 87 & M87*", type: "Elliptical Galaxy + Giant Black Hole", distance: "~53.5M light-years",
        size: "BH ~40B km · Jet ~5,000 ly long", mass: "~6.5 billion solar masses (BH)", extra: "1st black hole ever imaged!",
        viewDist: 340, fact: "M87* fires a ferocious beam of plasma traveling nearly the speed of light straight out through the entire galaxy for ~5,000 light-years!",
        comp: "Colossal yellow elliptical galaxy swollen by ancient mergers, powered at its heart by a super-active rotating black hole.",
        disc: "In April 2019, the Event Horizon Telescope released the historic very first photograph of M87*'s glowing golden ring around darkness.",
        view: "M87 appears as a round fuzzy puff in Virgo's galaxy cluster; professional telescopes reveal its dramatic blue plasma jet.",
        ai: "If Sagittarius A* is a giant cosmic boulder, M87* is a whole mountain range—more than ~1,500 times heavier than our galaxy's black hole!"
      }
    });

    // 8. TON 618 (Ultramassive Quasar Black Hole)
    const tonGrp = new THREE.Group(); tonGrp.position.set(-1450, 380, -1050);
    const tonBH = createBlackHole({
      r: 36, diskInner: 48, diskOuter: 185,
      innerCol: "rgba(255,255,255,1)", midCol: "rgba(56,189,248,0.9)", outerCol: "rgba(168,85,247,0.52)",
      photonHex: 0xe0f2fe, jets: true, jetLen: 520, jetHex: 0xc084fc, seed: 609
    });
    tonBH.rotation.set(0.18, 0, -0.35);
    tonGrp.add(tonBH);
    universeGroup.add(tonGrp);
    const tonHit = new THREE.Mesh(new THREE.SphereGeometry(145, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    tonGrp.add(tonHit);
    registerItem({
      mesh: tonHit, zone: "universe", cat: "bh", labelText: "TON 618 (Quasar)", labelClass: "bh", yOffset: 160,
      data: {
        name: "TON 618", type: "Hyper-Luminous Quasar / Black Hole", distance: "~10.4B+ light-years light-travel",
        size: "~390B km wide (estimated)", mass: "~40–66 billion solar masses", extra: "~140 trillion× Sun's light",
        viewDist: 460, fact: "One of the most massive black holes ever found—its swirling disk shines brighter than ~100 trillion Suns put together!",
        comp: "Ultramassive black hole furiously devouring an enormous spinning quasar disk of blinding plasma and radiation.",
        disc: "Originally cataloged in 1957 as a faint blue star in Tonantzintla Observatory surveys before being recognized as a distant monster quasar.",
        view: "Too distant for backyard scopes; seen as a tiny point whose light left when the universe was young.",
        ai: "TON 618 is so mind-blowingly huge that you could park more than TEN entire Solar Systems side-by-side inside its dark event horizon!"
      }
    });
    // =========================================================================
    // STATE MACHINE, EXPLORER DRAWER & SMOOTH CAMERA FLY-TO
    // =========================================================================
    let activeZone = "solar"; // "solar" | "galaxy" | "universe"
    let labelsOn = true;
    let paused = false;
    let trackedObj = null;
    let selectedData = null;
    let flyCam = null, flyTarget = null;
    let warpSurge = 0;

    const prevTrackedPos = new THREE.Vector3();
    const tmpVec = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const earthWorldPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();

    const btnSolar = document.getElementById("btnSolar");
    const btnGalaxy = document.getElementById("btnGalaxy");
    const btnBH = document.getElementById("btnBH");
    const btnUniverse = document.getElementById("btnUniverse");
    const btnExplore = document.getElementById("btnExplore");
    const btnLabels = document.getElementById("btnLabels");
    const btnPause = document.getElementById("btnPause");
    const scaleBadge = document.getElementById("scaleBadge");

    const infoCard = document.getElementById("infoCard");
    const deepBox = document.getElementById("deepBox");
    const aiBox = document.getElementById("aiBox");
    const jumpBtn = document.getElementById("jumpBtn");

    function updateZoneUI() {
      solarGroup.visible = activeZone === "solar";
      galaxyGroup.visible = activeZone === "galaxy";
      universeGroup.visible = activeZone === "universe";

      btnSolar.classList.toggle("btn-primary", activeZone === "solar");
      btnGalaxy.classList.toggle("btn-primary", activeZone === "galaxy");
      btnUniverse.classList.toggle("btn-primary", activeZone === "universe");

      scaleBadge.textContent =
        activeZone === "solar" ? "Scale: Solar System (~160+ AU)"
        : activeZone === "galaxy" ? "Scale: Milky Way (~100,000 ly)"
        : "Scale: Deep Universe (Millions–Billions ly)";
    }

    function setZone(zone, homePos) {
      if (activeZone !== zone) warpSurge = 1.0;
      activeZone = zone;
      trackedObj = null;
      if (homePos) {
        flyCam = homePos.clone();
        flyTarget = new THREE.Vector3(0, 0, 0);
      }
      updateZoneUI();
    }

    btnSolar.addEventListener("click", () => setZone("solar", SOLAR_HOME));
    btnGalaxy.addEventListener("click", () => setZone("galaxy", GALAXY_HOME));
    btnUniverse.addEventListener("click", () => setZone("universe", UNIVERSE_HOME));
    btnBH.addEventListener("click", () => {
      const target = (selectedData && selectedData.name === "Sagittarius A*") ? m87Hit : sgrHit;
      selectObject(target);
    });

    btnLabels.addEventListener("click", () => {
      labelsOn = !labelsOn;
      labelsLayer.style.display = labelsOn ? "block" : "none";
      btnLabels.style.opacity = labelsOn ? "1" : "0.55";
    });
    btnPause.addEventListener("click", () => {
      paused = !paused;
      btnPause.textContent = paused ? "▶" : "⏸";
    });

    document.getElementById("closeCard").addEventListener("click", () => {
      infoCard.classList.remove("open");
      trackedObj = null;
    });
    document.getElementById("deepBtn").addEventListener("click", () => {
      deepBox.classList.toggle("open");
      aiBox.classList.remove("open");
    });
    document.getElementById("askAiBtn").addEventListener("click", () => {
      aiBox.classList.toggle("open");
      deepBox.classList.remove("open");
    });
    jumpBtn.addEventListener("click", () => {
      if (!selectedData || !selectedData.actionZone) return;
      if (selectedData.actionZone === "solar") setZone("solar", SOLAR_HOME);
      if (selectedData.actionZone === "galaxy") setZone("galaxy", GALAXY_HOME);
      infoCard.classList.remove("open");
    });

    controls.addEventListener("start", () => { flyCam = null; flyTarget = null; });

    function selectObject(mesh) {
      const d = mesh.userData;
      if (!d) return;
      if (d._zone && d._zone !== activeZone) {
        warpSurge = 1.0;
        activeZone = d._zone;
        updateZoneUI();
      }
      selectedData = d;
      document.getElementById("objName").textContent = d.name;
      document.getElementById("objType").textContent = d.type;
      document.getElementById("objDist").textContent = d.distance || "—";
      document.getElementById("objSize").textContent = d.size || "—";
      document.getElementById("objMass").textContent = d.mass || "—";
      document.getElementById("objExtra").textContent = d.extra || "—";
      document.getElementById("objFact").textContent = d.fact || "";
      document.getElementById("dComp").textContent = d.comp || "—";
      document.getElementById("dDisc").textContent = d.disc || "—";
      document.getElementById("dView").textContent = d.view || "—";
      document.getElementById("aiText").textContent = d.ai || "";

      if (d.actionLabel && d.actionZone) {
        jumpBtn.textContent = d.actionLabel;
        jumpBtn.style.display = "inline-flex";
      } else {
        jumpBtn.style.display = "none";
      }

      deepBox.classList.remove("open");
      aiBox.classList.remove("open");
      infoCard.classList.add("open");

      trackedObj = mesh;
      mesh.getWorldPosition(prevTrackedPos);
      const dist = d.viewDist || 35;
      const dir = camera.position.clone().sub(prevTrackedPos).normalize();
      if (dir.lengthSq() < 0.01) dir.set(0.3, 0.45, 1).normalize();
      if (Math.abs(dir.y) < 0.25) { dir.y = 0.34; dir.normalize(); }
      flyTarget = prevTrackedPos.clone();
      flyCam = prevTrackedPos.clone().add(dir.multiplyScalar(dist));
    }

    // Explorer Searchable Drawer
    const explorer = document.getElementById("explorer");
    const expSearch = document.getElementById("expSearch");
    const expList = document.getElementById("expList");
    let activeCat = "all";

    function renderCatalog() {
      const q = expSearch.value.trim().toLowerCase();
      expList.innerHTML = "";
      catalog
        .filter((it) => (activeCat === "all" || it.cat === activeCat) && (!q || it.name.toLowerCase().includes(q) || it.type.toLowerCase().includes(q)))
        .forEach((it) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "exp-item";
          btn.innerHTML = `<span>${it.name}</span><small>${it.zone === "solar" ? "Solar" : it.zone === "galaxy" ? "Milky Way" : "Deep"}</small>`;
          btn.addEventListener("click", () => {
            selectObject(it.mesh);
            if (window.innerWidth < 820) explorer.classList.remove("open");
          });
          expList.appendChild(btn);
        });
    }

    btnExplore.addEventListener("click", () => {
      explorer.classList.toggle("open");
      if (explorer.classList.contains("open")) renderCatalog();
    });
    document.getElementById("closeExp").addEventListener("click", () => explorer.classList.remove("open"));
    expSearch.addEventListener("input", renderCatalog);
    document.getElementById("expChips").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      document.querySelectorAll("#expChips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCat = chip.dataset.cat;
      renderCatalog();
    });

    // Raycast click / tap
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    renderer.domElement.addEventListener("pointerdown", (e) => { downPos = { x: e.clientX, y: e.clientY }; });
    renderer.domElement.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 9) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables[activeZone], false);
      if (hits.length > 0) selectObject(hits[0].object);
    });

    // =========================================================================
    // MAIN ANIMATION LOOP
    // =========================================================================
    updateZoneUI();
    const upVec = new THREE.Vector3(0, 1, 0);
    // ---- Addon Bridge (window.GX) ----
    window.GX = {
      THREE, scene, camera, renderer, controls,
      solarGroup, galaxyGroup, universeGroup,
      sunMesh, sunCorona, planets, asteroidBelt,
      mwSpiral, sgrA, sgrHit, cygGrp, cygBH, cygHit, youHit,
      mwMini, mwHit, lmc, lmcHit, andro, androHit, m33, m33Hit,
      m51, m51Hit, m104, m104Hit, m87Grp, m87BH, m87Hit,
      tonGrp, tonBH, tonHit, earthMeshRef,
      starSpriteTex, sunGlowTex, nebulaGlowTex, spikeTex, jetTex,
      createBlackHole, createSpiralGalaxy, createNebulaCloud,
      registerItem, rng, makeTex, makeAccretionTex,
      clickables, catalog, labelItems, labelsLayer,
      SOLAR_HOME, GALAXY_HOME, UNIVERSE_HOME,
      selectObject, setZone, updateZoneUI, renderCatalog,
      getState: () => ({ activeZone, paused, labelsOn, selectedData, trackedObj }),
      setPaused: (v) => { paused = v; btnPause.textContent = v ? "▶" : "⏸"; },
      hooks: [],
      customRender: null,
    overridePlanetAngles: false };

    function animate() {
      requestAnimationFrame(animate);

      // Solar motion
      planets.forEach((p) => {
        if (!paused) {
          if (!window.GX.overridePlanetAngles) p.angle += p.speed;
          p.group.position.set(Math.cos(p.angle) * p.dist, 0, Math.sin(p.angle) * p.dist);
          p.pivots.forEach((pv) => { pv.grp.rotation.y += pv.spd; });
        }
        p.mesh.rotation.y += p.spin * (paused ? 0.15 : 1);
        if (p.cloudMesh) p.cloudMesh.rotation.y += p.spin * (paused ? 0.2 : 1.25);
      });
      if (earthMeshRef && earthCityMat) {
        earthMeshRef.getWorldPosition(earthWorldPos);
        earthCityMat.uniforms.sunDir.value.copy(earthWorldPos).negate().normalize();
      }
      if (!paused && asteroidBelt) asteroidBelt.rotation.y += 0.0008;

      // Halley's Comet elliptical travel + tail oriented away from Sun
      if (!paused) cometAngle += 0.0036;
      cometGroup.position.set(Math.cos(cometAngle) * 102 - 68, Math.sin(cometAngle) * 18, Math.sin(cometAngle) * 44);
      const awayDir = cometGroup.position.clone().normalize();
      cometTail.quaternion.setFromUnitVectors(upVec, awayDir);

      // Gentle galactic drift & accretion spin
      if (!paused) {
        mwSpiral.rotation.y += 0.00018;
        andro.rotation.y += 0.00022;
        m33.rotation.y += 0.0003;
        m51.rotation.y += 0.00025;
        spinningItems.forEach((s) => { s.obj.rotation[s.axis] += s.speed; });
      }

      // Keep gravitational-lensing halo arcs facing the camera even on tilted black holes
      billboardItems.forEach((b) => {
        if (b.parent) {
          b.parent.getWorldQuaternion(tmpQuat);
          b.quaternion.copy(tmpQuat.invert().multiply(camera.quaternion));
        } else {
          b.quaternion.copy(camera.quaternion);
        }
      });

      // Follow tracked object
      if (trackedObj) {
        trackedObj.getWorldPosition(tmpVec);
        const delta = tmpVec.clone().sub(prevTrackedPos);
        if (flyCam && flyTarget) {
          flyCam.add(delta);
          flyTarget.copy(tmpVec);
        } else {
          camera.position.add(delta);
          controls.target.add(delta);
        }
        prevTrackedPos.copy(tmpVec);
      }

      if (flyCam && flyTarget) {
        camera.position.lerp(flyCam, 0.075);
        controls.target.lerp(flyTarget, 0.075);
        if (camera.position.distanceTo(flyCam) < 0.9 && controls.target.distanceTo(flyTarget) < 0.9) {
          flyCam = null; flyTarget = null;
        }
      }

      // Subtle hyperspace FOV surge on zone transitions
      if (warpSurge > 0.01) {
        warpSurge *= 0.91;
        camera.fov = 50 + warpSurge * 12;
        camera.updateProjectionMatrix();
      } else if (Math.abs(camera.fov - 50) > 0.05) {
        camera.fov = 50;
        camera.updateProjectionMatrix();
      }

      controls.update();

      // Automatic scale switching when scrolling freely
      if (!trackedObj && !flyCam) {
        const d = camera.position.length();
        if (activeZone === "solar" && d > 360) {
          activeZone = "galaxy"; warpSurge = 0.7; updateZoneUI();
          camera.position.multiplyScalar(2.0);
        } else if (activeZone === "galaxy" && d > 2350) {
          activeZone = "universe"; warpSurge = 0.7; updateZoneUI();
        } else if (activeZone === "galaxy" && d < 210) {
          activeZone = "solar"; warpSurge = 0.5; updateZoneUI();
        } else if (activeZone === "universe" && d < 1250) {
          activeZone = "galaxy"; warpSurge = 0.5; updateZoneUI();
        }
      }

      const _now = performance.now();
      const _dt = Math.min(0.05, (_now - (window._gxT || _now)) / 1000 || 0.016);
      window._gxT = _now;
      window.GX.hooks.forEach((fn) => fn(_dt));
      if (window.GX.customRender) window.GX.customRender();
      else renderer.render(scene, camera);

      // Update floating 2D labels for active zone only
      if (labelsOn) {
        const w = window.innerWidth, h = window.innerHeight;
        labelItems.forEach(({ el, obj, zone, yOffset }) => {
          if (zone !== activeZone) { el.style.display = "none"; return; }
          obj.getWorldPosition(projVec);
          projVec.y += yOffset;
          projVec.project(camera);
          if (projVec.z > 1 || projVec.z < -1) { el.style.display = "none"; return; }
          const x = (projVec.x * 0.5 + 0.5) * w;
          const y = (-projVec.y * 0.5 + 0.5) * h;
          if (x < -40 || x > w + 40 || y < 44 || y > h + 20) { el.style.display = "none"; return; }
          el.style.display = "block";
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
        });
      }
    }
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  
