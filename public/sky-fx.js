 import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const { THREE, scene, camera, renderer, solarGroup, galaxyGroup, sunMesh, planets, sgrA, cygBH, m87BH, tonBH } = GX;

  // ---- 1. Calibrated Cinema HDR Bloom Post-Processing ----
  let composer = null, bloomPass = null, bloomEnabled = true;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.42, 0.38, 0.78
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    GX.customRender = () => (bloomEnabled ? composer.render() : renderer.render(scene, camera));
  } catch (e) {
    console.warn("HDR Bloom unavailable, falling back to standard render:", e);
  }

  GX.setBloom = (on, strength) => {
    bloomEnabled = Boolean(on && composer);
    if (bloomPass) {
      bloomPass.enabled = bloomEnabled;
      if (typeof strength === "number" && strength > 0) bloomPass.strength = strength;
    }
    if (composer) composer.setPixelRatio(renderer.getPixelRatio());
  };

  window.addEventListener("resize", () => {
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(window.innerWidth, window.innerHeight);
    }
    if (bloomPass) bloomPass.resolution.set(window.innerWidth, window.innerHeight);
  });

  // ---- 2. NASA SDO-Grade Boiling 3D Solar Photosphere + Chromosphere Shader ----
  const sunPhotosphereMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vPos = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0.0,0.0,0.0)), hash3(i + vec3(1.0,0.0,0.0)), f.x),
              mix(hash3(i + vec3(0.0,1.0,0.0)), hash3(i + vec3(1.0,1.0,0.0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0.0,0.0,1.0)), hash3(i + vec3(1.0,0.0,1.0)), f.x),
              mix(hash3(i + vec3(0.0,1.0,1.0)), hash3(i + vec3(1.0,1.0,1.0)), f.x), f.y), f.z);
      }
      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.12 + vec3(1.7, -1.3, 0.9);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vWorldNormal);
        float ndv = clamp(dot(N, V), 0.0, 1.0);

        // Animated 3D convective granulation + supergranulation
        vec3 p = vPos * 4.4 + vec3(uTime * 0.055, -uTime * 0.032, uTime * 0.044);
        float warp = fbm3(p * 1.15 - uTime * 0.04);
        float gran = fbm3(p * 2.4 + vec3(warp * 1.8));
        float fine = noise3(vPos * 26.0 + vec3(uTime * 0.16, -uTime * 0.12, 0.0));

        // Realistic active sunspot groups near mid-solar latitudes
        float spotField = fbm3(vPos * 3.1 + vec3(0.0, uTime * 0.015, 0.0));
        float latBand = exp(-pow((abs(vPos.y) - 0.28) / 0.24, 2.0));
        float umbra = smoothstep(0.24, 0.15, spotField) * latBand;
        float penumbra = smoothstep(0.30, 0.22, spotField) * latBand;
        float faculae = smoothstep(0.68, 0.84, gran) * 0.45;

        // Blackbody solar plasma gradient (deep fiery crimson -> golden-orange -> blazing yellow-white)
        float heat = clamp(gran * 0.78 + fine * 0.22 + faculae - penumbra * 0.48 - umbra * 0.52, 0.0, 1.15);
        vec3 darkSpot = vec3(0.22, 0.04, 0.005);
        vec3 crimson  = vec3(0.95, 0.24, 0.02);
        vec3 amber    = vec3(1.00, 0.62, 0.09);
        vec3 hotGold  = vec3(1.00, 0.94, 0.62);
        vec3 whiteHot = vec3(1.18, 1.12, 0.92);

        vec3 col = mix(darkSpot, crimson, smoothstep(0.0, 0.28, heat));
        col = mix(col, amber, smoothstep(0.25, 0.56, heat));
        col = mix(col, hotGold, smoothstep(0.54, 0.84, heat));
        col = mix(col, whiteHot, smoothstep(0.84, 1.12, heat));

        // Physical Eddington solar limb darkening + fiery chromosphere rim
        float limbDark = mix(0.56, 1.08, pow(ndv, 0.52));
        float rimGlow = pow(1.0 - ndv, 3.2);
        col = col * limbDark + vec3(1.25, 0.48, 0.08) * rimGlow * 0.95;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  if (sunMesh) {
    sunMesh.material = sunPhotosphereMat;

    // Volumetric shimmering solar chromosphere / prominence rim shell
    const sunRimMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vN;
        varying vec3 vPos;
        varying vec3 vWorldPos;
        void main() {
          vPos = normalize(position);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vN;
        varying vec3 vPos;
        varying vec3 vWorldPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          float rim = pow(1.0 - clamp(dot(normalize(vN), V), 0.0, 1.0), 3.0);
          float flare = 0.65 + 0.35 * sin(vPos.x * 12.0 + uTime * 1.4) * cos(vPos.y * 10.0 - uTime * 1.1);
          vec3 col = mix(vec3(1.0, 0.36, 0.04), vec3(1.0, 0.86, 0.42), rim);
          gl_FragColor = vec4(col * flare * 1.35, rim * 0.72);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    sunMesh.add(new THREE.Mesh(new THREE.SphereGeometry(8.92, 48, 48), sunRimMat));
    GX._sunRimMat = sunRimMat;
  }

  // ---- 3. TRUE INTERSTELLAR / GARGANTUA RAY-TRACED GRAVITATIONAL-LENSING BLACK HOLES ----
  // Renders curved spacetime geodesics, pitch-black event horizon shadow, razor-sharp
  // Einstein photon ring, warped upper & lower accretion disk arches, and relativistic Doppler beaming!
  const raytracedBHs = [];

  function upgradeBlackHoleGargantua(bhGroup, { scale, boundMult = 6.2, hotCol, midCol, coolCol, spinSpeed = 1.6 }) {
    if (!bhGroup) return;

    // Hide legacy flat primitive sphere/ring/sprite meshes while keeping clickable hit spheres & polar jets
    bhGroup.children.forEach((ch) => {
      if (ch.isSprite) {
        ch.visible = false;
      } else if (ch.isMesh) {
        const gType = ch.geometry?.type || "";
        const isHit = ch.material && ch.material.visible === false;
        const isJet = gType === "CylinderGeometry";
        if (!isHit && !isJet) ch.visible = false;
      }
    });

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: scale },
        uCamLocal: { value: new THREE.Vector3(0, 20, 120) },
        uHot: { value: new THREE.Color(hotCol) },
        uMid: { value: new THREE.Color(midCol) },
        uCool: { value: new THREE.Color(coolCol) },
        uSpin: { value: spinSpeed }
      },
      vertexShader: `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uScale;
        uniform vec3 uCamLocal;
        uniform vec3 uHot;
        uniform vec3 uMid;
        uniform vec3 uCool;
        uniform float uSpin;
        varying vec3 vLocalPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbmDisk(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * noise2(p);
            p = p * 2.15 + vec2(3.1, 1.7);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          float R_BOUND = 6.2;
          vec3 ro = uCamLocal / uScale;
          vec3 rd = normalize(vLocalPos / uScale - ro);

          // Analytically jump to outer bounding sphere entry point
          float b = dot(ro, rd);
          float c = dot(ro, ro) - R_BOUND * R_BOUND;
          float disc = b * b - c;
          if (disc < 0.0) discard;
          float tEnter = max(0.0, -b - sqrt(disc));

          vec3 p = ro + rd * tEnter;
          vec3 d = rd;
          vec3 accum = vec3(0.0);
          float hitHorizon = 0.0;
          float minR = 100.0;

          for (int i = 0; i < 68; i++) {
            float r = length(p);
            minR = min(minR, r);

            if (r < 1.0) {
              hitHorizon = 1.0;
              break;
            }
            if (r > R_BOUND + 0.35 && dot(p, d) > 0.0) {
              break;
            }

            // Schwarzschild null geodesic deflection: a = -1.5 * |p x d|^2 * p / r^5
            vec3 hVec = cross(p, d);
            float h2 = dot(hVec, hVec);
            float r2 = r * r;
            vec3 accel = -1.5 * h2 * p / (r2 * r2 * r + 0.0001);

            float stepSz = clamp(r * 0.11, 0.055, 0.34);
            vec3 prevP = p;
            d = normalize(d + accel * stepSz);
            p += d * stepSz;

            // Detect equatorial accretion disk crossing (y = 0)
            if ((prevP.y > 0.0 && p.y <= 0.0) || (prevP.y < 0.0 && p.y >= 0.0)) {
              float frac = abs(prevP.y) / (abs(prevP.y) + abs(p.y) + 0.00001);
              vec3 cp = mix(prevP, p, frac);
              float rc = length(cp);

              if (rc > 1.48 && rc < 5.35) {
                float radT = clamp((rc - 1.48) / (5.35 - 1.48), 0.0, 1.0);
                float innerFade = smoothstep(1.48, 1.78, rc);
                float outerFade = 1.0 - smoothstep(3.2, 5.35, rc);

                // Keplerian sheared spiral plasma filaments
                float ang = atan(cp.z, cp.x);
                float shear = ang - uTime * uSpin * (1.8 / pow(rc, 0.75)) + 5.8 / sqrt(rc);
                float bands = 0.55 + 0.45 * sin(rc * 11.5 + fbmDisk(vec2(rc * 1.4, shear * 1.2)) * 4.5);
                float spiral = fbmDisk(vec2(cos(shear) * 1.8 + rc * 0.7, sin(shear) * 1.8 - uTime * 0.25));
                float density = innerFade * outerFade * (0.42 + 0.85 * bands * spiral);

                // Relativistic Doppler beaming (approaching side blazes bright white-gold; receding dims to crimson)
                vec3 velDir = normalize(vec3(-cp.z, 0.0, cp.x));
                float doppler = dot(velDir, -d);
                float beam = pow(clamp(1.0 + doppler * 0.56, 0.28, 1.85), 2.1);

                vec3 tempCol = mix(uHot, uMid, smoothstep(0.0, 0.45, radT));
                tempCol = mix(tempCol, uCool, smoothstep(0.40, 1.0, radT));
                // Blueshift brightening on approaching inner edge
                tempCol = mix(tempCol, vec3(1.15, 1.12, 1.05), clamp(doppler * 0.45 * (1.0 - radT), 0.0, 0.65));

                accum += tempCol * density * beam * 1.05;
              }
            }

            // Delicate volumetric glow right around the photon sphere (r ~ 1.45)
            float pShell = exp(-pow((r - 1.48) / 0.16, 2.0));
            accum += uHot * pShell * stepSz * 0.065;
          }

          // Razor-sharp Einstein Photon Ring hugging the black hole shadow edge
          if (hitHorizon < 0.5) {
            float einstein = exp(-pow((minR - 1.08) / 0.14, 2.0));
            accum += mix(uMid, uHot, 0.75) * einstein * 0.88;
          }

          // Tone-curve gentle shoulder while preserving > 0.85 HDR peaks for UnrealBloomPass
          vec3 finalCol = accum / (1.0 + accum * 0.28);
          float luma = max(finalCol.r, max(finalCol.g, finalCol.b));
          float alpha = hitHorizon > 0.5 ? 1.0 : clamp(luma * 1.45, 0.0, 1.0);
          if (alpha < 0.01) discard;

          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      depthTest: true
    });

    const boundMesh = new THREE.Mesh(new THREE.SphereGeometry(scale * boundMult, 40, 32), mat);
    boundMesh.renderOrder = 6;
    bhGroup.add(boundMesh);
    raytracedBHs.push({ group: bhGroup, mat });
  }

  upgradeBlackHoleGargantua(sgrA,  { scale: 12.2, hotCol: 0xfff6d6, midCol: 0xff9a2e, coolCol: 0xb82b08, spinSpeed: 1.5 });
  upgradeBlackHoleGargantua(cygBH, { scale: 5.8,  hotCol: 0xeef8ff, midCol: 0x38bdf8, coolCol: 0x1d4ed8, spinSpeed: 2.2 });
  upgradeBlackHoleGargantua(m87BH, { scale: 14.5, hotCol: 0xfff1c2, midCol: 0xff821c, coolCol: 0xa62106, spinSpeed: 1.3 });
  upgradeBlackHoleGargantua(tonBH, { scale: 26.5, hotCol: 0xffffff, midCol: 0x60a5fa, coolCol: 0x9333ea, spinSpeed: 1.1 });

  // ---- 4. Toggleable 3D Spacetime Gravity Grid ----
  const btn = document.createElement("button");
  btn.id = "btnGrid"; btn.type = "button"; btn.className = "btn";
  btn.title = "Toggle 3D Spacetime Gravity Grid"; btn.textContent = "🕸 Grid";
  document.querySelector(".controls")?.appendChild(btn);

  const solarGridGeo = new THREE.PlaneGeometry(310, 310, 44, 44);
  solarGridGeo.rotateX(-Math.PI / 2);
  const solarGrid = new THREE.Mesh(
    solarGridGeo,
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.22 })
  );
  solarGrid.position.y = -13; solarGrid.visible = false;
  solarGroup.add(solarGrid);

  const galGridGeo = new THREE.PlaneGeometry(2400, 2400, 40, 40);
  galGridGeo.rotateX(-Math.PI / 2);
  const ggPos = galGridGeo.attributes.position;
  for (let i = 0; i < ggPos.count; i++) {
    const x = ggPos.getX(i), z = ggPos.getZ(i);
    const d = Math.hypot(x, z);
    ggPos.setY(i, -260 / (1 + Math.pow(d / 160, 1.35)));
  }
  const galGrid = new THREE.Mesh(
    galGridGeo,
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.20 })
  );
  galGrid.position.y = -45; galGrid.visible = false;
  galaxyGroup.add(galGrid);

  let gridOn = false;
  btn.addEventListener("click", () => {
    gridOn = !gridOn;
    solarGrid.visible = gridOn;
    galGrid.visible = gridOn;
    btn.classList.toggle("btn-primary", gridOn);
  });

  const tmpCam = new THREE.Vector3();
  const pWorld = new THREE.Vector3();
  const sPos = solarGridGeo.attributes.position;

  GX.hooks.push((dt) => {
    const paused = GX.getState().paused;
    const stepDt = paused ? dt * 0.15 : dt;

    sunPhotosphereMat.uniforms.uTime.value += stepDt;
    if (GX._sunRimMat) GX._sunRimMat.uniforms.uTime.value += stepDt;

    // Update camera position in each black hole's local space for true 3D GR lensing
    for (let i = 0; i < raytracedBHs.length; i++) {
      const bh = raytracedBHs[i];
      bh.mat.uniforms.uTime.value += stepDt;
      bh.group.updateMatrixWorld();
      tmpCam.copy(camera.position);
      bh.group.worldToLocal(tmpCam);
      bh.mat.uniforms.uCamLocal.value.copy(tmpCam);
    }

    if (gridOn && GX.getState().activeZone === "solar") {
      const pList = planets.map((p) => {
        p.group.getWorldPosition(pWorld);
        const w = (p.mesh.geometry?.parameters?.radius || 2) * 1.4;
        return [pWorld.x, pWorld.z, w];
      });
      for (let i = 0; i < sPos.count; i++) {
        const x = sPos.getX(i), z = sPos.getZ(i);
        const dSun = Math.hypot(x, z);
        let y = -34 / (1 + Math.pow(dSun / 15, 1.4));
        for (let k = 0; k < pList.length; k++) {
          const d = Math.hypot(x - pList[k][0], z - pList[k][1]);
          if (d < 22) y -= (pList[k][2] * 1.1) / (1 + (d * d) / 14);
        }
        sPos.setY(i, y);
      }
      sPos.needsUpdate = true;
    }
  });
});
