import * as THREE from "/vendor/three-bundle.js";
import { OrbitControls } from "/vendor/three-bundle.js";

(() => {
  const wrap = document.getElementById("earthCanvasWrap");
  if (!wrap) return;

  const isPhone = window.innerWidth < 860 || (navigator.maxTouchPoints || 0) > 0;
  const EARTH_R = 10.0;
  const ISS_ORBIT_R = EARTH_R * 1.135;

  // Deterministic PRNG & fast value noise
  function rng(seed) {
    let a = seed;
    return () => {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  // Convert real-world (lat, lon) in degrees to 3D coordinates matching Three.js SphereGeometry UV mapping
  // SphereGeometry: phi = u * 2*pi, u = (lon + 180) / 360 -> x = -r * sin(theta) * cos(phi), z = r * sin(theta) * sin(phi)
  function latLonToVec3(latDeg, lonDeg, radius) {
    const phi = ((lonDeg + 180) / 360) * Math.PI * 2;
    const theta = ((90 - latDeg) / 180) * Math.PI;
    return new THREE.Vector3(
      -radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.cos(theta),
      radius * Math.sin(theta) * Math.sin(phi)
    );
  }

  // Real-time subsolar (lat, lon) for exact UTC date & time (+ optional slider offset in hours)
  function getSubsolarLatLon(offsetHours = 0) {
    const now = new Date(Date.now() + offsetHours * 3600000);
    const start = Date.UTC(now.getUTCFullYear(), 0, 0);
    const doy = (now.getTime() - start) / 86400000;
    const latDeg = -23.44 * Math.cos((2 * Math.PI / 365.25) * (doy + 10));
    const utcH = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    let lonDeg = (12 - utcH) * 15;
    lonDeg = ((((lonDeg + 180) % 360) + 360) % 360) - 180;
    return { latDeg, lonDeg };
  }

  // ---- Scene, Camera, Renderer ----
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010308);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.08, 600);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.20;
  wrap.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = EARTH_R * 1.18;
  controls.maxDistance = EARTH_R * 4.8;
  controls.rotateSpeed = isPhone ? 0.65 : 0.80;
  controls.zoomSpeed = 0.85;

  // Lighting for 3D Satellite (sun directional light + subtle Earthshine blue bounce light!)
  const sunLight = new THREE.DirectionalLight(0xfff4df, 3.4);
  scene.add(sunLight);
  const earthBounceLight = new THREE.HemisphereLight(0x5ea9ff, 0x0b1526, 0.65);
  scene.add(earthBounceLight);

  // ---- Crisp Multi-Color Starfield Backdrop ----
  {
    const r = rng(44881);
    const count = isPhone ? 2400 : 4800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const pal = [[0.72, 0.85, 1.0], [1.0, 1.0, 1.0], [1.0, 0.94, 0.80], [1.0, 0.82, 0.64]];
    for (let i = 0; i < count; i++) {
      const rad = 180 + r() * 140;
      const theta = r() * Math.PI * 2;
      const phi = Math.acos(2 * r() - 1);
      pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rad * Math.cos(phi);
      pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
      const c = pal[Math.floor(r() * pal.length)];
      const b = 0.45 + Math.pow(r(), 1.6) * 0.75;
      col[i * 3] = c[0] * b; col[i * 3 + 1] = c[1] * b; col[i * 3 + 2] = c[2] * b;
      sz[i] = 1.0 + Math.pow(r(), 4.2) * 3.8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uPr: { value: renderer.getPixelRatio() } },
      vertexShader: `
        attribute vec3 aColor; attribute float aSize; uniform float uPr; varying vec3 vCol;
        void main() {
          vCol = aColor;
          gl_PointSize = clamp(aSize * uPr, 1.1, 7.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vCol;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = exp(-d * d * 28.0);
          gl_FragColor = vec4(vCol * a, a);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    scene.add(new THREE.Points(g, mat));
  }

  // ---- Blazing Sun Disc & Warm Optical Horizon Flare ----
  function makeSunOrbTex() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 2, 128, 128, 126);
    g.addColorStop(0.0, "rgba(255, 255, 248, 1.0)");
    g.addColorStop(0.11, "rgba(255, 244, 210, 0.96)");
    g.addColorStop(0.28, "rgba(255, 196, 118, 0.45)");
    g.addColorStop(0.62, "rgba(218, 122, 54, 0.14)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSunOrbTex(), transparent: true, opacity: 1.0,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  sunSprite.scale.set(56, 56, 1);
  scene.add(sunSprite);

  // ============================================================================
  // HIGH-DETAIL REAL-GEOGRAPHY EARTH (Detailed Europe/Med/Italy/Greece/India/Global)
  // ============================================================================
  const LAND_POLYS = [
    // North America
    [[-168,66],[-162,70],[-150,70],[-136,69],[-122,70],[-105,69],[-94,69],[-84,65],[-78,62],[-70,60],[-62,56],[-54,50],[-60,45],[-67,44],[-71,41],[-76,36],[-80,31],[-81,25],[-83,29],[-89,29],[-96,28],[-98,22],[-94,18],[-88,21],[-84,11],[-78,8],[-83,9],[-89,14],[-98,16],[-105,20],[-110,24],[-114,31],[-118,34],[-123,40],[-125,49],[-134,57],[-146,60],[-156,57],[-162,59]],
    // Greenland
    [[-44,60],[-51,65],[-57,74],[-54,80],[-38,83],[-20,81],[-18,72],[-25,66],[-36,64]],
    // Cuba
    [[-84,22],[-79,23],[-74,20],[-78,20],[-83,21]],
    // South America
    [[-78,9],[-74,11],[-68,12],[-61,9],[-52,4],[-48,0],[-41,-3],[-35,-6],[-38,-14],[-40,-21],[-45,-24],[-52,-33],[-58,-38],[-65,-43],[-67,-52],[-69,-55],[-74,-52],[-74,-42],[-72,-33],[-71,-20],[-76,-14],[-81,-5],[-80,2]],
    // Western, Central & Southern Europe (detailed Iberia, France, Italy boot, Adriatic, Greece!)
    [[-9,37],[-9,43],[-2,43],[-5,48],[1,50],[5,53],[9,55],[11,58],[5,61],[11,66],[17,69],[26,71],[36,68],[44,66],[44,46],[38,45],[34,46],[30,46],[28,42],[26,41],[24,40],[23,38],[22,36.5],[20,39],[19,42],[14,45.5],[12.5,45.5],[13.5,43.5],[16,41.5],[18.4,40.1],[17,39.5],[16,38.0],[15.5,38.3],[14,40.8],[12,42.0],[9,44.4],[7,43.7],[3.5,43.3],[0,39],[-1.5,37],[-5.5,36]],
    // Sicily, Sardinia, Corsica, Crete, Cyprus (iconic Mediterranean details from reference!)
    [[12.5,38.0],[15.6,38.2],[15.2,36.7],[13.6,37.2]],
    [[8.2,41.2],[9.7,41.1],[9.6,39.1],[8.4,39.0]],
    [[8.6,42.9],[9.5,42.9],[9.3,41.4],[8.6,41.5]],
    [[23.5,35.5],[26.3,35.2],[26.1,34.9],[23.6,35.1]],
    [[32.3,35.1],[34.6,35.6],[33.9,34.7],[32.4,34.7]],
    // UK, Ireland & Iceland
    [[-6,50],[-5,55],[-6,58],[-2,58],[1,53],[1,51],[-3,50]],
    [[-10,52],[-9,55],[-6,54],[-7,52]],
    [[-24,64],[-22,66],[-14,66],[-15,64]],
    // Africa (with crisp North Africa / Tunisia / Egypt / Red Sea coast)
    [[-17,15],[-16,22],[-11,29],[-6,35.8],[3,36.8],[10.8,37.2],[11.1,33.2],[15,32.2],[20,32.5],[25,31.6],[32.5,31.3],[34,27],[37,22],[43,12.5],[51,11.5],[48,5],[41,-2],[40,-12],[36,-21],[32,-28],[26,-34],[18,-35],[15,-25],[12,-14],[9,-2],[9,4],[2,6],[-8,5],[-15,11]],
    // Madagascar
    [[49,-12],[50,-17],[47,-25],[44,-24],[45,-16]],
    // Turkey, Levant, Arabia, Iran, India, East Asia & Siberia
    [[26.2,40.0],[30,41.3],[36,41.8],[41,41.5],[44,41],[49,39],[55,26],[60,22],[54,16],[44,12.7],[39,22],[35,29.5],[36,36.5],[32,36.2],[27.2,37.0]],
    [[44,46],[52,46],[56,42],[53,37],[61,25],[67,25],[70,22],[73,19],[77,8],[80,14],[85,20],[89,22],[93,20],[98,15],[100,6],[104,1],[104,10],[109,13],[108,21],[116,23],[121,26],[122,32],[120,37],[124,40],[129,35],[130,41],[136,45],[141,47],[142,54],[152,60],[162,60],[174,64],[178,67],[162,70],[140,73],[120,74],[102,77],[82,73],[68,72],[58,69],[44,67],[44,46]],
    // Sri Lanka, Japan, Philippines, Indonesia, Australia, NZ, Antarctica
    [[80,9.5],[81.8,7.2],[80.7,6.0],[79.8,7.4]],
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

  // Water cutouts (Black Sea, Caspian Sea, Persian Gulf) for authentic orbital geography
  const INLAND_SEAS = [
    [[28,42],[30,46],[34,46],[38,45],[41.5,41.6],[36,41.7],[30,41.3]],
    [[47,46],[52,46],[54,41],[53,37],[49,37],[48,42]],
    [[48,30],[50,27],[54,24.5],[56.5,26.2],[54,27.5],[50,29.5]]
  ];

  // Major real metropolitan & coastal night-light hubs [lon, lat, radPx, dotCount]
  const CITY_HUBS = [
    // Europe & Mediterranean (intense golden coastlines like reference!)
    [12.5, 42.0, 26, 52], [9.2, 45.4, 34, 68], [14.3, 40.8, 22, 44], [15.0, 37.6, 16, 28], // Italy!
    [2.3, 48.8, 38, 66], [4.8, 51.5, 36, 66], [10.0, 50.5, 40, 68], [-0.1, 51.5, 30, 54], // France/Benelux/Germany/UK
    [-3.7, 40.4, 28, 42], [2.1, 41.4, 20, 36], [23.7, 38.0, 22, 36], [29.0, 41.0, 26, 46], // Spain/Greece/Istanbul
    [19.0, 47.5, 30, 42], [21.0, 52.2, 30, 44], [37.6, 55.7, 34, 48], [30.5, 50.4, 26, 34], // Central/East Europe
    [10.2, 36.8, 20, 34], [3.0, 36.7, 22, 32], [31.2, 30.0, 28, 64], [32.0, 26.0, 18, 36], // Tunisia/Algiers/Nile!
    // India (glowing golden subcontinental web!)
    [77.2, 28.6, 48, 86], [72.8, 19.0, 42, 74], [72.6, 23.0, 34, 58], [77.6, 13.0, 38, 62],
    [80.2, 13.1, 32, 50], [88.4, 22.6, 40, 64], [78.5, 17.4, 34, 52],
    // Middle East, East Asia, SE Asia, Australia
    [55.3, 25.2, 26, 42], [46.7, 24.7, 24, 34], [51.4, 35.7, 24, 34],
    [116.4, 39.9, 46, 76], [121.5, 31.2, 46, 78], [113.3, 23.1, 40, 66], [127.0, 37.5, 28, 52], [139.7, 35.7, 36, 70],
    [106.8, -6.2, 28, 44], [100.5, 13.7, 24, 34], [151.2, -33.9, 20, 28],
    // Americas & Southern Africa
    [-74.0, 40.7, 46, 76], [-87.6, 41.8, 38, 56], [-118.2, 34.0, 34, 52], [-96.8, 32.8, 34, 48],
    [-80.2, 25.8, 26, 36], [-99.1, 19.4, 26, 38], [-46.6, -23.5, 30, 42], [-58.4, -34.6, 24, 32],
    [28.0, -26.2, 22, 30], [3.4, 6.5, 22, 28]
  ];

  function buildPhotorealisticEarthTextures() {
    const w = 2048;
    const h = 1024;
    const r = rng(92026);
    const px = (lo) => ((lo + 180) / 360) * w;
    const py = (la) => ((90 - la) / 180) * h;

    function tracePoly(ctx, poly, fractal = true) {
      ctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const [lo0, la0] = poly[i];
        const [lo1, la1] = poly[(i + 1) % poly.length];
        const steps = fractal ? Math.max(2, Math.min(6, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 3.2))) : 1;
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          let lo = mix(lo0, lo1, t);
          let la = mix(la0, la1, t);
          if (fractal && s > 0 && Math.abs(la) < 82) {
            lo += (vnoise(lo * 0.35 + 40, la * 0.35 + 40, 180, 701) - 0.5) * 1.45;
            la += (vnoise(lo * 0.35 + 90, la * 0.35 + 15, 180, 719) - 0.5) * 1.15;
          }
          const x = px(lo), y = py(la);
          if (i === 0 && s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
    }

    // 1. Day Albedo Map
    const dayC = document.createElement("canvas"); dayC.width = w; dayC.height = h;
    const dtx = dayC.getContext("2d");

    const oceanG = dtx.createLinearGradient(0, 0, 0, h);
    oceanG.addColorStop(0.0, "#0b2a4d");
    oceanG.addColorStop(0.22, "#092b54");
    oceanG.addColorStop(0.50, "#072247");
    oceanG.addColorStop(0.78, "#092b54");
    oceanG.addColorStop(1.0, "#0b2a4d");
    dtx.fillStyle = oceanG;
    dtx.fillRect(0, 0, w, h);

    // Subtle deep-sea bathymetry variation
    for (let i = 0; i < 160; i++) {
      const x = r() * w, y = r() * h, rad = w * (0.015 + r() * 0.04);
      const g = dtx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, r() > 0.5 ? "rgba(24, 92, 148, 0.22)" : "rgba(4, 16, 38, 0.24)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      dtx.fillStyle = g;
      dtx.beginPath(); dtx.arc(x, y, rad, 0, Math.PI * 2); dtx.fill();
    }

    // Luminous turquoise shallow continental shelves (vivid around Mediterranean, Bahamas, SE Asia!)
    dtx.save();
    dtx.shadowColor = "rgba(45, 178, 206, 0.80)";
    dtx.shadowBlur = w * 0.008;
    dtx.fillStyle = "#1c6b94";
    LAND_POLYS.forEach((p) => { tracePoly(dtx, p, true); dtx.fill(); });
    dtx.restore();

    // Specular mask (oceans reflect sunlight, land stays matte)
    const specC = document.createElement("canvas"); specC.width = w; specC.height = h;
    const stx = specC.getContext("2d");
    stx.fillStyle = "#f0f0f0"; stx.fillRect(0, 0, w, h);
    stx.fillStyle = "#0e0e0e";
    LAND_POLYS.forEach((p) => { tracePoly(stx, p, true); stx.fill(); });
    stx.fillStyle = "#eaeaea";
    INLAND_SEAS.forEach((p) => { tracePoly(stx, p, false); stx.fill(); });

    // Elevation Bump Map
    const bumpC = document.createElement("canvas"); bumpC.width = w; bumpC.height = h;
    const btx = bumpC.getContext("2d");
    btx.fillStyle = "#000000"; btx.fillRect(0, 0, w, h);
    btx.fillStyle = "#3a3a3a";
    LAND_POLYS.forEach((p) => { tracePoly(btx, p, true); btx.fill(); });
    btx.fillStyle = "#000000";
    INLAND_SEAS.forEach((p) => { tracePoly(btx, p, false); btx.fill(); });

    // Paint Rich Realistic Continents & Biomes
    dtx.save();
    dtx.beginPath();
    LAND_POLYS.forEach((poly) => {
      for (let i = 0; i < poly.length; i++) {
        const [lo0, la0] = poly[i];
        const [lo1, la1] = poly[(i + 1) % poly.length];
        const steps = Math.max(2, Math.min(6, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 3.2)));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          let lo = mix(lo0, lo1, t), la = mix(la0, la1, t);
          if (s > 0 && Math.abs(la) < 82) {
            lo += (vnoise(lo * 0.35 + 40, la * 0.35 + 40, 180, 701) - 0.5) * 1.45;
            la += (vnoise(lo * 0.35 + 90, la * 0.35 + 15, 180, 719) - 0.5) * 1.15;
          }
          const x = px(lo), y = py(la);
          if (i === 0 && s === 0) dtx.moveTo(x, y); else dtx.lineTo(x, y);
        }
      }
      dtx.closePath();
    });
    dtx.clip();

    const landG = dtx.createLinearGradient(0, 0, 0, h);
    landG.addColorStop(0.00, "#dce5ef");
    landG.addColorStop(0.14, "#4b6844");
    landG.addColorStop(0.32, "#46703c");
    landG.addColorStop(0.50, "#245b2d");
    landG.addColorStop(0.68, "#4c723e");
    landG.addColorStop(0.84, "#d0dceb");
    landG.addColorStop(1.00, "#eaf1f8");
    dtx.fillStyle = landG;
    dtx.fillRect(0, 0, w, h);

    // Biomes (deserts, steppes, rainforests, snow peaks)
    [
      [14, 24, 34, 14, [202, 168, 114], 0.94], [46, 23, 18, 11, [196, 158, 108], 0.92],
      [66, 40, 24, 10, [178, 148, 102], 0.80], [102, 42, 22, 9, [180, 154, 112], 0.78],
      [34, 39, 10, 5, [166, 142, 106], 0.76], [133, -25, 22, 12, [188, 122, 74], 0.88],
      [-110, 34, 14, 10, [176, 144, 104], 0.78], [-62, -5, 22, 15, [20, 74, 34], 0.88],
      [21, 0, 16, 12, [22, 78, 36], 0.86], [79, 21, 14, 12, [48, 98, 44], 0.78],
      [86, 31, 20, 7, [224, 230, 238], 0.84], [10, 46.5, 9, 3.2, [218, 224, 232], 0.82],
      [-112, 48, 10, 18, [170, 176, 180], 0.70], [-71, -20, 6, 26, [176, 168, 162], 0.72],
      [-40, 73, 18, 12, [238, 245, 252], 0.94], [0, -82, 180, 14, [240, 247, 255], 0.96]
    ].forEach(([lo, la, rxDeg, ryDeg, rgb, alpha]) => {
      const cx = px(lo), cy = py(la);
      const rx = (rxDeg / 360) * w, ry = (ryDeg / 180) * h;
      const mR = Math.max(rx, ry);
      const g = dtx.createRadialGradient(0, 0, 0, 0, 0, mR);
      g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`);
      g.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.48).toFixed(2)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      dtx.save(); dtx.translate(cx, cy); dtx.scale(rx / mR, ry / mR);
      dtx.fillStyle = g; dtx.beginPath(); dtx.arc(0, 0, mR, 0, Math.PI * 2); dtx.fill();
      dtx.restore();
    });

    for (let i = 0; i < 1600; i++) {
      const x = r() * w, y = h * (0.08 + r() * 0.80);
      const rad = 2 + r() * (w * 0.011);
      dtx.fillStyle = r() > 0.5 ? "rgba(255,244,220,0.09)" : "rgba(14,32,18,0.12)";
      dtx.beginPath(); dtx.ellipse(x, y, rad * 1.4, rad * 0.7, r() * Math.PI, 0, Math.PI * 2); dtx.fill();
    }
    dtx.restore();

    // Carve inland seas cleanly into Day Albedo
    dtx.fillStyle = "#10456c";
    INLAND_SEAS.forEach((p) => { tracePoly(dtx, p, false); dtx.fill(); });

    // Mountain ridge highlights into Bump Map
    [
      [86, 31, 20, 6, 250], [10, 46.5, 9, 3.5, 225], [-71, -18, 5, 26, 220],
      [-112, 46, 8, 18, 205], [38, 0, 6, 14, 185]
    ].forEach(([lo, la, rxDeg, ryDeg, elev]) => {
      const cx = px(lo), cy = py(la);
      const rx = (rxDeg / 360) * w, ry = (ryDeg / 180) * h;
      const g = btx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
      g.addColorStop(0, `rgb(${elev},${elev},${elev})`);
      g.addColorStop(1, "rgba(60,60,60,0)");
      btx.fillStyle = g; btx.beginPath(); btx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); btx.fill();
    });

    // 2. Radiant Golden Night City Lights Map (with coastal golden necklace effect!)
    const nightC = document.createElement("canvas"); nightC.width = w; nightC.height = h;
    const ntx = nightC.getContext("2d");
    ntx.fillStyle = "#000000"; ntx.fillRect(0, 0, w, h);

    ntx.save();
    ntx.beginPath();
    LAND_POLYS.forEach((poly) => {
      for (let i = 0; i < poly.length; i++) {
        const [lo0, la0] = poly[i];
        const [lo1, la1] = poly[(i + 1) % poly.length];
        const steps = Math.max(2, Math.min(6, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / 3.2)));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          let lo = mix(lo0, lo1, t), la = mix(la0, la1, t);
          if (s > 0 && Math.abs(la) < 82) {
            lo += (vnoise(lo * 0.35 + 40, la * 0.35 + 40, 180, 701) - 0.5) * 1.45;
            la += (vnoise(lo * 0.35 + 90, la * 0.35 + 15, 180, 719) - 0.5) * 1.15;
          }
          const x = px(lo), y = py(la);
          if (i === 0 && s === 0) ntx.moveTo(x, y); else ntx.lineTo(x, y);
        }
      }
      ntx.closePath();
    });
    ntx.clip();

    // Subtle warm golden coastal outline on populated mid-latitude shores (signature look of reference!)
    ntx.save();
    ntx.strokeStyle = "rgba(255, 206, 108, 0.52)";
    ntx.lineWidth = 3.2;
    ntx.shadowColor = "rgba(255, 178, 66, 0.85)";
    ntx.shadowBlur = 7;
    // Highlight Mediterranean, Europe, Sicily, India, Japan coasts
    [4, 5, 6, 7, 8, 9, 10, 15, 16, 18].forEach((idx) => {
      if (LAND_POLYS[idx]) { tracePoly(ntx, LAND_POLYS[idx], true); ntx.stroke(); }
    });
    ntx.restore();

    // Dense Golden Metropolitan Webs & Connecting Highway Filaments
    const scaleH = w / 1024;
    CITY_HUBS.forEach(([lo, la, rad, count]) => {
      const hx = px(lo), hy = py(la);
      const rr = rad * scaleH;
      const hg = ntx.createRadialGradient(hx, hy, 0, hx, hy, rr * 1.25);
      hg.addColorStop(0, "rgba(255, 212, 118, 0.58)");
      hg.addColorStop(0.45, "rgba(255, 162, 54, 0.22)");
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ntx.fillStyle = hg;
      ntx.beginPath(); ntx.arc(hx, hy, rr * 1.25, 0, Math.PI * 2); ntx.fill();

      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const dist = Math.pow(r(), 1.35) * rr;
        const cx = hx + Math.cos(ang) * dist * 1.25;
        const cy = hy + Math.sin(ang) * dist * 0.85;
        const cr = (0.75 + r() * 1.85) * scaleH;
        ntx.fillStyle = r() > 0.30 ? "rgba(255, 234, 162, 0.96)" : "rgba(255, 184, 78, 0.88)";
        ntx.beginPath(); ntx.arc(cx, cy, cr, 0, Math.PI * 2); ntx.fill();
      }
    });
    ntx.restore();

    // Mask out inland seas from night lights
    ntx.fillStyle = "#000000";
    INLAND_SEAS.forEach((p) => { tracePoly(ntx, p, false); ntx.fill(); });

    // 3. Swirling Weather & Baroclinic Cloud Map
    const cloudC = document.createElement("canvas"); cloudC.width = w; cloudC.height = h;
    const ctxC = cloudC.getContext("2d");
    ctxC.clearRect(0, 0, w, h);

    for (let i = 0; i < 420; i++) {
      const x = r() * w;
      const y = (r() < 0.34 ? (0.44 + (r() - 0.5) * 0.14) : (0.12 + r() * 0.76)) * h;
      const rx = w * (0.013 + r() * 0.044);
      const ry = h * (0.006 + r() * 0.017);
      const g = ctxC.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(255,255,255,${(0.24 + r() * 0.30).toFixed(2)})`);
      g.addColorStop(0.55, `rgba(235,245,255,${(0.08 + r() * 0.12).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctxC.save(); ctxC.translate(x, y); ctxC.rotate((r() - 0.5) * 0.48); ctxC.scale(1, ry / rx);
      ctxC.fillStyle = g; ctxC.beginPath(); ctxC.arc(0, 0, rx, 0, Math.PI * 2); ctxC.fill();
      ctxC.restore();
    }
    for (let cIdx = 0; cIdx < 6; cIdx++) {
      const cx = (0.10 + r() * 0.80) * w;
      const south = cIdx % 2 === 1;
      const cy = (south ? (0.64 + r() * 0.16) : (0.18 + r() * 0.16)) * h;
      const dir = south ? -1 : 1;
      for (let arm = 0; arm < 2; arm++) {
        for (let s = 0; s < 32; s++) {
          const t = s / 32;
          const ang = arm * Math.PI + dir * t * 4.3;
          const rad = (w * 0.004) + t * (w * 0.034);
          const sx = cx + Math.cos(ang) * rad, sy = cy + Math.sin(ang) * rad * 0.84;
          const pr = w * (0.005 + (1 - t) * 0.008);
          const g = ctxC.createRadialGradient(sx, sy, 0, sx, sy, pr);
          g.addColorStop(0, `rgba(255,255,255,${(0.42 * (1 - t * 0.65)).toFixed(2)})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctxC.fillStyle = g; ctxC.beginPath(); ctxC.arc(sx, sy, pr, 0, Math.PI * 2); ctxC.fill();
        }
      }
    }

    const dayTex = new THREE.CanvasTexture(dayC); dayTex.colorSpace = THREE.SRGBColorSpace; dayTex.anisotropy = 4;
    const specTex = new THREE.CanvasTexture(specC);
    const bumpTex = new THREE.CanvasTexture(bumpC);
    const nightTex = new THREE.CanvasTexture(nightC); nightTex.colorSpace = THREE.SRGBColorSpace; nightTex.anisotropy = 4;
    const cloudTex = new THREE.CanvasTexture(cloudC); cloudTex.colorSpace = THREE.SRGBColorSpace; cloudTex.anisotropy = 4;

    return { dayTex, specTex, bumpTex, nightTex, cloudTex };
  }

  const earthGroup = new THREE.Group();
  scene.add(earthGroup);

  const { dayTex, specTex, bumpTex, nightTex, cloudTex } = buildPhotorealisticEarthTextures();

  // Photorealistic Physical Earth Shader (Day + Dual-Lobe Ocean Glint + Sunset Terminator + Glowing Cities + Rayleigh Limb)
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      uDay: { value: dayTex },
      uNight: { value: nightTex },
      uSpec: { value: specTex },
      uBump: { value: bumpTex },
      uClouds: { value: cloudTex },
      uCloudShift: { value: 0.0 },
      uCitiesOn: { value: 1.0 },
      uCloudsOn: { value: 1.0 },
      uSunDir: { value: new THREE.Vector3(1, 0.2, 0.5).normalize() }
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
      uniform float uCitiesOn;
      uniform float uCloudsOn;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uSunDir);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Elevation relief along sunlit mountain ridges
        float bC = texture2D(uBump, vUv).r;
        float bR = texture2D(uBump, vUv + vec2(0.0011, 0.0)).r;
        float bU = texture2D(uBump, vUv + vec2(0.0, 0.0022)).r;
        float relief = clamp((bC - bR) * 1.5 + (bC - bU) * 1.1, -0.18, 0.22);

        float ndl = dot(N, L);
        float litNdl = ndl + relief * smoothstep(-0.1, 0.5, ndl) * 0.45;

        vec3 dayCol = texture2D(uDay, vUv).rgb;
        vec3 nightCol = texture2D(uNight, vUv).rgb;
        float oceanMask = texture2D(uSpec, vUv).r;

        vec2 cUv = vec2(fract(vUv.x - uCloudShift - 0.0022), clamp(vUv.y + 0.0018, 0.0, 1.0));
        float cloudShadow = 1.0 - texture2D(uClouds, cUv).a * 0.34 * uCloudsOn;

        // Smooth cinema terminator (lets golden coastal cities shine right into twilight like reference!)
        float dayFactor = smoothstep(-0.16, 0.24, ndl);
        vec3 litDay = dayCol * (max(litNdl, 0.0) * 1.24 + 0.06) * cloudShadow;

        // Dual-lobe Ocean Sun-Glint: broad silvery sea sheen + tight sparkling sun reflection
        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        float broadSheen = pow(ndh, 14.0) * 0.32;
        float tightGlint = pow(ndh, 76.0) * 0.82;
        float glintMask = oceanMask * smoothstep(-0.08, 0.28, ndl) * cloudShadow;
        litDay += vec3(0.95, 0.96, 1.0) * broadSheen * glintMask + vec3(1.0, 0.94, 0.82) * tightGlint * glintMask;

        // Warm golden-amber atmospheric twilight scattering band
        float twilight = exp(-pow((ndl + 0.02) / 0.13, 2.0));
        vec3 twilightGlow = vec3(1.0, 0.44, 0.14) * twilight * 0.30;

        // Night side: faint moonlit continents + luminous golden coastal city lights
        float cityMask = smoothstep(0.24, -0.10, ndl) * uCitiesOn;
        vec3 litNight = dayCol * 0.045;
        vec3 baseCol = mix(litNight, litDay, dayFactor) + nightCol * cityMask * 1.95;

        // Crisp cyan-blue Rayleigh atmospheric horizon scatter
        float ndv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndv, 3.2);
        vec3 atmoRim = mix(vec3(0.16, 0.42, 0.92), vec3(0.54, 0.84, 1.0), dayFactor) * fresnel * (0.24 + 0.86 * dayFactor);

        gl_FragColor = vec4(baseCol + twilightGlow + atmoRim, 1.0);
      }
    `
  });

  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 64, 48), earthMat);
  earthGroup.add(earthMesh);

  // Elevated 3D Sun-Lit Cloud Sphere
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uClouds: { value: cloudTex },
      uSunDir: { value: new THREE.Vector3(1, 0.2, 0.5).normalize() }
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vWN;
      void main() {
        vUv = uv;
        vWN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uClouds; uniform vec3 uSunDir;
      varying vec2 vUv; varying vec3 vWN;
      void main() {
        vec4 c = texture2D(uClouds, vUv);
        if (c.a < 0.02) discard;
        float ndl = dot(normalize(vWN), normalize(uSunDir));
        float dayF = smoothstep(-0.18, 0.26, ndl);
        float sunset = exp(-pow((ndl + 0.02) / 0.13, 2.0));
        vec3 col = mix(vec3(0.05, 0.07, 0.12), vec3(1.0, 0.99, 0.97), dayF);
        col += vec3(1.0, 0.52, 0.20) * sunset * 0.45;
        gl_FragColor = vec4(col, c.a * (0.28 + 0.62 * dayF));
      }
    `,
    transparent: true, depthWrite: false
  });
  const cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.015, 56, 40), cloudMat);
  earthGroup.add(cloudMesh);

  // Glowing Outer Rayleigh + Mie Horizon Atmosphere Shell
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: new THREE.Vector3(1, 0.2, 0.5).normalize() }
    },
    vertexShader: `
      varying vec3 vWN; varying vec3 vWP;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWP = wp.xyz;
        vWN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vWN; varying vec3 vWP;
      void main() {
        vec3 N = normalize(vWN);
        vec3 V = normalize(cameraPosition - vWP);
        vec3 L = normalize(uSunDir);
        float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 3.1);
        float sunDot = dot(N, L);
        float dayM = smoothstep(-0.32, 0.32, sunDot);
        float sunset = exp(-pow((sunDot + 0.04) / 0.24, 2.0));
        vec3 col = mix(vec3(0.36, 0.74, 1.0), vec3(1.0, 0.62, 0.26), sunset * 0.58);
        gl_FragColor = vec4(col * (1.15 + sunset * 0.35), rim * (0.14 + 0.92 * dayM));
      }
    `,
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.088, 56, 40), atmoMat);
  earthGroup.add(atmoMesh);

  // Dynamic Polar Auroral Ovals
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vLP;
      void main() {
        vLP = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime; varying vec3 vLP;
      void main() {
        float absY = abs(vLP.y);
        float oval = exp(-pow((absY - 0.90) / 0.042, 2.0));
        float ang = atan(vLP.z, vLP.x);
        float curtains = 0.55 + 0.45 * sin(ang * 7.0 + uTime * 1.5) * cos(ang * 4.0 - uTime * 1.0);
        vec3 col = mix(vec3(0.12, 0.96, 0.58), vec3(0.45, 0.35, 1.0), smoothstep(0.88, 0.95, absY));
        gl_FragColor = vec4(col, oval * curtains * 0.65);
      }
    `,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const auroraMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.032, 40, 32), auroraMat);
  earthGroup.add(auroraMesh);

  // ============================================================================
  // DETAILED 3D ORBITAL SATELLITE / ISS SPACECRAFT (Solar Arrays + Dish + Foil Bus)
  // ============================================================================
  function makeSolarPanelTex() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, "#0b1930");
    g.addColorStop(0.5, "#152b4f");
    g.addColorStop(1, "#091529");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Individual silicon photovoltaic cell sub-grid
    ctx.strokeStyle = "rgba(120, 175, 230, 0.36)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    // Bright silver panel segment dividers
    ctx.strokeStyle = "rgba(215, 228, 244, 0.72)";
    ctx.lineWidth = 5;
    for (let x = 128; x < 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    ctx.strokeRect(2, 2, 508, 252);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function createDetailedSatellite() {
    const sat = new THREE.Group();

    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd6dee8, metalness: 0.78, roughness: 0.28 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x3b485c, metalness: 0.82, roughness: 0.38 });
    const goldFoilMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.86, roughness: 0.30 });
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, metalness: 0.35, roughness: 0.42, side: THREE.DoubleSide });
    const solarMat = new THREE.MeshStandardMaterial({
      map: makeSolarPanelTex(), metalness: 0.55, roughness: 0.26
    });

    // Main pressurized bus & instrument drum
    const mainBus = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.46, 12), silverMat);
    sat.add(mainBus);

    // Gold MLI thermal-blanket propulsion module
    const aftBus = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.24, 10), goldFoilMat);
    aftBus.position.y = -0.34;
    sat.add(aftBus);

    // Thruster nozzle bell
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.12, 12, 1, true), darkMetalMat);
    nozzle.position.y = -0.50;
    sat.add(nozzle);

    // Upper hexagonal avionics collar
    const topCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.16, 8), darkMetalMat);
    topCollar.position.y = 0.28;
    sat.add(topCollar);

    // High-gain parabolic communications dish (iconic silhouette from reference!)
    const dishPts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      dishPts.push(new THREE.Vector2(t * 0.34, t * t * 0.12));
    }
    const dishMesh = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 24), dishMat);
    dishMesh.position.y = 0.39;
    sat.add(dishMesh);

    // Dish feed horn + tripod struts
    const feedPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.24, 8), silverMat);
    feedPole.position.y = 0.50;
    sat.add(feedPole);
    const feedTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), darkMetalMat);
    feedTip.position.y = 0.62;
    sat.add(feedTip);

    // Side spherical propellant tank & secondary telemetry dish
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), silverMat);
    tank.position.set(0.19, -0.08, 0.08);
    sat.add(tank);

    const sideDish = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), dishMat);
    sideDish.position.set(-0.18, -0.05, 0.14);
    sideDish.rotation.x = Math.PI * 0.45;
    sat.add(sideDish);

    // Long slender magnetometer boom antenna
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.95, 6), silverMat);
    boom.position.set(0, -0.78, 0.20);
    boom.rotation.x = 0.42;
    sat.add(boom);

    // Twin Wide Articulated Solar Array Wings + Trusses
    const trussGeo = new THREE.BoxGeometry(2.55, 0.03, 0.03);
    const truss = new THREE.Mesh(trussGeo, darkMetalMat);
    truss.position.y = 0.04;
    sat.add(truss);

    const wingGeo = new THREE.BoxGeometry(1.02, 0.018, 0.42);
    const leftWing = new THREE.Mesh(wingGeo, solarMat);
    leftWing.position.set(-0.82, 0.04, 0);
    leftWing.rotation.x = 0.35;
    sat.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, solarMat);
    rightWing.position.set(0.82, 0.04, 0);
    rightWing.rotation.x = 0.35;
    sat.add(rightWing);

    // Pulsing green telemetry navigation beacon
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    beacon.position.set(0, 0.38, 0.19);
    sat.add(beacon);

    sat.userData.beacon = beacon;
    return sat;
  }

  const satellite = createDetailedSatellite();
  scene.add(satellite);

  // Glowing 3D Orbital Track Line around Earth
  const orbitLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48 });
  const orbitLineGeo = new THREE.BufferGeometry();
  const orbitLine = new THREE.Line(orbitLineGeo, orbitLineMat);
  scene.add(orbitLine);

  function rebuildOrbitTrack(latDeg, lonDeg, ascending = true) {
    const inc = 51.6;
    const clamped = Math.max(-inc, Math.min(inc, latDeg));
    let phase = Math.asin(clamped / inc);
    if (!ascending) phase = Math.PI - phase;
    const pts = [];
    for (let m = -45; m <= 48; m += 1.5) {
      const omega = (m / 92.68) * Math.PI * 2;
      const pLat = inc * Math.sin(phase + omega);
      let pLon = lonDeg + m * 3.63;
      pLon = ((((pLon + 180) % 360) + 360) % 360) - 180;
      pts.push(latLonToVec3(pLat, pLon, ISS_ORBIT_R));
    }
    orbitLineGeo.setFromPoints(pts);
  }

  // ---- Live ISS Polling (/api/iss) with Smooth Fallback ----
  let issLat = 39.5;  // Starts over Mediterranean / Italy matching the wallpaper aesthetic until live lock arrives!
  let issLon = 15.2;
  let issAlt = 408;
  let issVel = 27600;
  let issLive = false;
  let issAscending = true;
  let lastIssLat = issLat;
  let demoAngle = 0;

  const elLat = document.getElementById("leLat");
  const elLon = document.getElementById("leLon");
  const elAlt = document.getElementById("leAlt");
  const elState = document.getElementById("leState");
  const elClock = document.getElementById("leUtcClock");

  function updateSatelliteTransform(lat, lon) {
    const pos = latLonToVec3(lat, lon, ISS_ORBIT_R);
    satellite.position.copy(pos);
    // Orient satellite gracefully along orbital tangent facing Earth nadir
    satellite.lookAt(0, 0, 0);
    satellite.rotateX(Math.PI * 0.42);
    satellite.rotateZ(0.32);
  }

  async function pollISS() {
    try {
      const res = await fetch("/api/iss", { cache: "no-store" });
      if (!res.ok) throw new Error("ISS unavailable");
      const j = await res.json();
      const lat = Number(j.latitude ?? j.lat ?? j.iss_position?.latitude);
      const lon = Number(j.longitude ?? j.lon ?? j.iss_position?.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        issAscending = lat >= lastIssLat;
        lastIssLat = lat;
        issLat = lat;
        issLon = lon;
        issAlt = Number.isFinite(Number(j.altitude)) ? Math.round(Number(j.altitude)) : 408;
        issVel = Number.isFinite(Number(j.velocity)) ? Math.round(Number(j.velocity)) : 27600;
        issLive = true;
        rebuildOrbitTrack(issLat, issLon, issAscending);
        updateSatelliteTransform(issLat, issLon);
      }
    } catch {
      issLive = false;
    }
  }

  rebuildOrbitTrack(issLat, issLon, true);
  updateSatelliteTransform(issLat, issLon);
  pollISS();
  setInterval(pollISS, 5000);

  // ---- Solar Time & Live UTC Sync ----
  let useLiveUtc = true;
  let solarOffsetHours = 0;
  let followIss = false;
  let autoSpin = false;

  const sunDirVec = new THREE.Vector3();
  function updateSolarLighting() {
    const { latDeg, lonDeg } = getSubsolarLatLon(useLiveUtc ? 0 : solarOffsetHours);
    sunDirVec.copy(latLonToVec3(latDeg, lonDeg, 1.0)).normalize();
    earthMat.uniforms.uSunDir.value.copy(sunDirVec);
    cloudMat.uniforms.uSunDir.value.copy(sunDirVec);
    atmoMat.uniforms.uSunDir.value.copy(sunDirVec);
    sunLight.position.copy(sunDirVec).multiplyScalar(90);
    sunSprite.position.copy(sunDirVec).multiplyScalar(140);
  }
  updateSolarLighting();

  // ---- Smooth Camera Fly-To System & Presets ----
  let flyCam = null;
  let flyTgt = null;
  controls.addEventListener("start", () => {
    flyCam = null;
    flyTgt = null;
    followIss = false;
  });

  function flyToLatLon(lat, lon, distMult = 2.65) {
    followIss = false;
    flyCam = latLonToVec3(lat, lon, EARTH_R * distMult);
    flyTgt = new THREE.Vector3(0, 0, 0);
  }

  // Hero "Satellite Horizon" framing: places our 3D Satellite in the foreground with curved glowing Earth + Sun behind it!
  function flyToSatelliteHorizon() {
    followIss = true;
    const satPos = satellite.position.clone();
    const normal = satPos.clone().normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3().crossVectors(up, normal).normalize();
    if (tangent.lengthSq() < 0.01) tangent.set(1, 0, 0);
    const camOffset = normal.clone().multiplyScalar(2.65)
      .addScaledVector(tangent, 1.55)
      .addScaledVector(up, 0.55);
    flyCam = satPos.clone().add(camOffset);
    flyTgt = satPos.clone().multiplyScalar(0.55);
  }

  // Start right in the cinematic Satellite Horizon view!
  flyToSatelliteHorizon();
  camera.position.copy(flyCam);
  controls.target.copy(flyTgt);
  controls.update();
  flyCam = null;
  flyTgt = null;

  // ---- Wire Interactive Mobile UI ----
  const presets = document.querySelectorAll(".le-preset");
  function setActivePreset(view) {
    presets.forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  }

  presets.forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.dataset.view;
      setActivePreset(v);
      if (v === "horizon") {
        flyToSatelliteHorizon();
      } else if (v === "iss") {
        followIss = true;
        flyCam = satellite.position.clone().normalize().multiplyScalar(EARTH_R * 1.95);
        flyTgt = new THREE.Vector3(0, 0, 0);
      } else if (v === "india") {
        flyToLatLon(22.0, 78.5, 2.35);
      } else if (v === "europe") {
        flyToLatLon(42.0, 15.0, 2.20);
      } else if (v === "americas") {
        flyToLatLon(28.0, -88.0, 2.55);
      } else if (v === "globe") {
        const sub = getSubsolarLatLon(useLiveUtc ? 0 : solarOffsetHours);
        flyToLatLon(16.0, sub.lonDeg - 28, isPhone ? 3.45 : 2.95);
      } else if (v === "night") {
        const sub = getSubsolarLatLon(useLiveUtc ? 0 : solarOffsetHours);
        let nightLon = sub.lonDeg + 170;
        if (nightLon > 180) nightLon -= 360;
        flyToLatLon(28.0, nightLon, 2.45);
      }
    });
  });

  document.getElementById("btnFocusIss")?.addEventListener("click", () => {
    setActivePreset("horizon");
    flyToSatelliteHorizon();
  });

  const btnToggleSpin = document.getElementById("btnToggleSpin");
  const btnSpinGlobe = document.getElementById("btnSpinGlobe");
  function toggleSpin() {
    autoSpin = !autoSpin;
    controls.autoRotate = autoSpin;
    controls.autoRotateSpeed = 0.65;
    btnToggleSpin?.classList.toggle("active", autoSpin);
    btnSpinGlobe?.classList.toggle("active", autoSpin);
  }
  btnToggleSpin?.addEventListener("click", toggleSpin);
  btnSpinGlobe?.addEventListener("click", toggleSpin);

  // Settings Sheet
  const sheet = document.getElementById("leSettingsSheet");
  const camDrawer = document.getElementById("leCamDrawer");
  const camIframe = document.getElementById("leCamIframe");

  document.getElementById("btnOpenSheet")?.addEventListener("click", () => {
    camDrawer?.classList.remove("open");
    if (camIframe) camIframe.src = "";
    sheet?.classList.toggle("open");
  });
  document.getElementById("btnCloseSheet")?.addEventListener("click", () => sheet?.classList.remove("open"));

  // Live Space Camera Drawer
  let activeVid = "1NnJYU17ulc";
  function openLiveCam(vid) {
    activeVid = vid || activeVid;
    if (camIframe) {
      camIframe.src = `https://www.youtube-nocookie.com/embed/${activeVid}?autoplay=1&mute=1&rel=0&playsinline=1`;
    }
  }
  document.getElementById("btnLiveCam")?.addEventListener("click", () => {
    sheet?.classList.remove("open");
    const isOpen = camDrawer?.classList.toggle("open");
    if (isOpen) openLiveCam(activeVid);
    else if (camIframe) camIframe.src = "";
  });
  document.getElementById("btnCloseCam")?.addEventListener("click", () => {
    camDrawer?.classList.remove("open");
    if (camIframe) camIframe.src = "";
  });
  document.querySelectorAll(".le-cam-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".le-cam-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      openLiveCam(tab.dataset.vid);
    });
  });

  // Layer Toggles
  const btnClouds = document.getElementById("btnClouds");
  btnClouds?.addEventListener("click", () => {
    const on = btnClouds.classList.toggle("active");
    cloudMesh.visible = on;
    earthMat.uniforms.uCloudsOn.value = on ? 1.0 : 0.0;
  });

  const btnCities = document.getElementById("btnCities");
  btnCities?.addEventListener("click", () => {
    const on = btnCities.classList.toggle("active");
    earthMat.uniforms.uCitiesOn.value = on ? 1.0 : 0.0;
  });

  const btnAuroras = document.getElementById("btnAuroras");
  btnAuroras?.addEventListener("click", () => {
    const on = btnAuroras.classList.toggle("active");
    auroraMesh.visible = on;
  });

  const btnOrbitLine = document.getElementById("btnOrbitLine");
  btnOrbitLine?.addEventListener("click", () => {
    const on = btnOrbitLine.classList.toggle("active");
    orbitLine.visible = on;
  });

  const btnSatModel = document.getElementById("btnSatModel");
  btnSatModel?.addEventListener("click", () => {
    const on = btnSatModel.classList.toggle("active");
    satellite.visible = on;
  });

  const btnQuality = document.getElementById("btnQuality");
  let highQ = false;
  btnQuality?.addEventListener("click", () => {
    highQ = !highQ;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, highQ ? 2.0 : 1.35));
    btnQuality.textContent = highQ ? "Ultra 2x" : "Smooth 60";
    btnQuality.classList.toggle("active", true);
  });

  const btnSyncUtc = document.getElementById("btnSyncUtc");
  const timeSlider = document.getElementById("leTimeSlider");
  const offsetLabel = document.getElementById("leOffsetLabel");
  btnSyncUtc?.addEventListener("click", () => {
    useLiveUtc = true;
    solarOffsetHours = 0;
    if (timeSlider) timeSlider.value = "0";
    if (offsetLabel) offsetLabel.textContent = "Live";
    btnSyncUtc.classList.add("active");
    updateSolarLighting();
  });
  timeSlider?.addEventListener("input", () => {
    solarOffsetHours = parseFloat(timeSlider.value);
    useLiveUtc = Math.abs(solarOffsetHours) < 0.01;
    btnSyncUtc?.classList.toggle("active", useLiveUtc);
    if (offsetLabel) {
      offsetLabel.textContent = useLiveUtc ? "Live" : `${solarOffsetHours > 0 ? "+" : ""}${solarOffsetHours.toFixed(1)}h`;
    }
    updateSolarLighting();
  });

  // ---- Main 60 FPS Animation Loop ----
  let lastT = performance.now();
  let lastHudT = 0;
  const satPrev = new THREE.Vector3();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;

    // Gentle cloud drift + synchronized ground shadow shift
    cloudMesh.rotation.y += dt * 0.0042;
    const relShift = (cloudMesh.rotation.y / (Math.PI * 2)) % 1;
    earthMat.uniforms.uCloudShift.value = ((relShift % 1) + 1) % 1;
    auroraMat.uniforms.uTime.value += dt;

    // Smoothly advance satellite along live 51.6° orbit between API polls (or demo orbit if offline)
    satPrev.copy(satellite.position);
    if (!issLive) {
      demoAngle += dt * 0.038;
      issLat = Math.sin(demoAngle) * 51.6;
      issLon = ((((issLon + dt * 2.2) + 180) % 360) + 360) % 360 - 180;
      updateSatelliteTransform(issLat, issLon);
    } else {
      // Gentle real-time forward drift (~0.06 deg/sec) between 5s polls
      issLon = ((((issLon + dt * 0.06) + 180) % 360) + 360) % 360 - 180;
      updateSatelliteTransform(issLat, issLon);
    }

    // Pulse navigation beacon on the 3D satellite
    if (satellite.userData.beacon) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.005);
      satellite.userData.beacon.scale.setScalar(0.8 + pulse * 0.55);
    }

    // Keep camera smoothly locked if following ISS
    if (followIss && !flyCam) {
      const delta = satellite.position.clone().sub(satPrev);
      camera.position.add(delta);
      controls.target.add(delta.multiplyScalar(0.6));
    }

    if (flyCam && flyTgt) {
      camera.position.lerp(flyCam, 0.085);
      controls.target.lerp(flyTgt, 0.085);
      if (camera.position.distanceTo(flyCam) < 0.08 && controls.target.distanceTo(flyTgt) < 0.08) {
        flyCam = null;
        flyTgt = null;
      }
    }

    // Update UTC clock, sun position & ISS telemetry strip ~2x/sec
    if (now - lastHudT >= 500) {
      lastHudT = now;
      if (useLiveUtc) updateSolarLighting();
      const d = new Date();
      if (elClock) {
        elClock.textContent = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}:${String(d.getUTCSeconds()).padStart(2, "0")} UTC`;
      }
      if (elLat) elLat.textContent = `${Math.abs(issLat).toFixed(1)}°${issLat >= 0 ? "N" : "S"}`;
      if (elLon) elLon.textContent = `${Math.abs(issLon).toFixed(1)}°${issLon >= 0 ? "E" : "W"}`;
      if (elAlt) elAlt.textContent = `${issAlt} km`;
      if (elState) {
        const satUnit = satellite.position.clone().normalize();
        const isSunlit = satUnit.dot(sunDirVec) > -0.05;
        elState.textContent = issLive ? (isSunlit ? "DAY" : "NIGHT") : "SIM";
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
