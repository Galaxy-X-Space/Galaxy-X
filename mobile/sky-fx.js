 const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

async function loadPostProcessing() {
  try {
    const bundle = await import("/vendor/three-bundle.js");
    if (bundle.EffectComposer && bundle.RenderPass && bundle.UnrealBloomPass && bundle.OutputPass) {
      return bundle;
    }
  } catch {}
  try {
    const [ec, rp, ub, op] = await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js")
    ]);
    return {
      EffectComposer: ec.EffectComposer,
      RenderPass: rp.RenderPass,
      UnrealBloomPass: ub.UnrealBloomPass,
      OutputPass: op.OutputPass
    };
  } catch {
    return null;
  }
}

waitGX().then(async (GX) => {
  const { THREE, scene, camera, renderer, solarGroup, galaxyGroup, sunMesh, planets, sgrA, cygBH, m87BH, tonBH } = GX;
  const isPhone = window.innerWidth < 860 || (navigator.maxTouchPoints || 0) > 0;

  // ---- 1. Optional Calibrated HDR Bloom (defaults OFF on phones for locked 60 FPS; 1-tap toggle in sky-live.js) ----
  let composer = null, bloomPass = null, bloomEnabled = !isPhone;
  const pp = await loadPostProcessing();
  if (pp) {
    try {
      composer = new pp.EffectComposer(renderer);
      composer.addPass(new pp.RenderPass(scene, camera));
      bloomPass = new pp.UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.38, 0.36, 0.80
      );
      bloomPass.enabled = bloomEnabled;
      composer.addPass(bloomPass);
      composer.addPass(new pp.OutputPass());
      GX.customRender = () => (bloomEnabled ? composer.render() : renderer.render(scene, camera));
    } catch (e) {
      console.warn("Mobile HDR Bloom skipped, using native 60 FPS render:", e);
    }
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

  // ---- 2. Mobile-Optimized SDO Boiling 3D Solar Photosphere + Chromosphere Rim ----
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
        for (int i = 0; i < 3; i++) {
          v += a * noise3(p);
          p = p * 2.15 + vec3(1.7, -1.3, 0.9);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vWorldNormal);
        float ndv = clamp(dot(N, V), 0.0, 1.0);

        vec3 p = vPos * 4.4 + vec3(uTime * 0.055, -uTime * 0.032, uTime * 0.044);
        float warp = fbm3(p * 1.15 - uTime * 0.04);
        float gran = fbm3(p * 2.3 + vec3(warp * 1.7));
        float fine = noise3(vPos * 24.0 + vec3(uTime * 0.15, -uTime * 0.10, 0.0));

        float spotField = fbm3(vPos * 3.1 + vec3(0.0, uTime * 0.014, 0.0));
        float latBand = exp(-pow((abs(vPos.y) - 0.28) / 0.24, 2.0));
        float umbra = smoothstep(0.24, 0.15, spotField) * latBand;
        float penumbra = smoothstep(0.30, 0.22, spotField) * latBand;
        float faculae = smoothstep(0.68, 0.84, gran) * 0.45;

        float heat = clamp(gran * 0.78 + fine * 0.22 + faculae - penumbra * 0.46 - umbra * 0.50, 0.0, 1.15);
        vec3 col = mix(vec3(0.22, 0.04, 0.005), vec3(0.96, 0.26, 0.02), smoothstep(0.0, 0.28, heat));
        col = mix(col, vec3(1.00, 0.64, 0.10), smoothstep(0.25, 0.56, heat));
        col = mix(col, vec3(1.00, 0.94, 0.64), smoothstep(0.54, 0.84, heat));
        col = mix(col, vec3(1.18, 1.12, 0.92), smoothstep(0.84, 1.12, heat));

        float limbDark = mix(0.58, 1.08, pow(ndv, 0.52));
        float rimGlow = pow(1.0 - ndv, 3.0);
        col = col * limbDark + vec3(1.25, 0.50, 0.09) * rimGlow * 0.95;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  if (sunMesh) {
    sunMesh.material = sunPhotosphereMat;
    const sunRimMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vPos; varying vec3 vWorldPos;
        void main() {
          vPos = normalize(position);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime; varying vec3 vN; varying vec3 vPos; varying vec3 vWorldPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          float rim = pow(1.0 - clamp(dot(normalize(vN), V), 0.0, 1.0), 3.0);
          float flare = 0.68 + 0.32 * sin(vPos.x * 11.0 + uTime * 1.4) * cos(vPos.y * 9.0 - uTime * 1.1);
          vec3 col = mix(vec3(1.0, 0.38, 0.05), vec3(1.0, 0.88, 0.44), rim);
          gl_FragColor = vec4(col * flare * 1.35, rim * 0.72);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    sunMesh.add(new THREE.Mesh(new THREE.SphereGeometry(8.92, 36, 36), sunRimMat));
    GX._sunRimMat = sunRimMat;
  }

  // ---- 3. MOBILE-TUNED 44-STEP RAY-TRACED GARGANTUA BLACK HOLES (60 FPS on Phones!) ----
  const raytracedBHs = [];

  function upgradeBlackHoleMobile(bhGroup, { scale, boundMult = 6.2, hotCol, midCol, coolCol, spinSpeed = 1.6 }) {
    if (!bhGroup) return;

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
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          float R_BOUND = 6.2;
          vec3 ro = uCamLocal / uScale;
          vec3 rd = normalize(vLocalPos / uScale - ro);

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

          for (int i = 0; i < 44; i++) {
            float r = length(p);
            minR = min(minR, r);

            if (r < 1.0) { hitHorizon = 1.0; break; }
            if (r > R_BOUND + 0.35 && dot(p, d) > 0.0) break;

            vec3 hVec = cross(p, d);
            float h2 = dot(hVec, hVec);
            float r2 = r * r;
            vec3 accel = -1.5 * h2 * p / (r2 * r2 * r + 0.0001);

            float stepSz = clamp(r * 0.145, 0.075, 0.42);
            vec3 prevP = p;
            d = normalize(d + accel * stepSz);
            p += d * stepSz;

            if ((prevP.y > 0.0 && p.y <= 0.0) || (prevP.y < 0.0 && p.y >= 0.0)) {
              float frac = abs(prevP.y) / (abs(prevP.y) + abs(p.y) + 0.00001);
              vec3 cp = mix(prevP, p, frac);
              float rc = length(cp);

              if (rc > 1.46 && rc < 5.35) {
                float radT = clamp((rc - 1.46) / (5.35 - 1.46), 0.0, 1.0);
                float innerFade = smoothstep(1.46, 1.76, rc);
                float outerFade = 1.0 - smoothstep(3.2, 5.35, rc);

                float ang = atan(cp.z, cp.x);
                float shear = ang - uTime * uSpin * (1.8 / pow(rc, 0.75)) + 5.6 / sqrt(rc);
                float n1 = noise2(vec2(rc * 1.5, shear * 1.2));
                float n2 = noise2(vec2(cos(shear) * 1.8 + rc * 0.7, sin(shear) * 1.8 - uTime * 0.25));
                float bands = 0.56 + 0.44 * sin(rc * 11.0 + n1 * 4.2);
                float density = innerFade * outerFade * (0.46 + 0.85 * bands * n2);

                vec3 velDir = normalize(vec3(-cp.z, 0.0, cp.x));
                float doppler = dot(velDir, -d);
                float beam = pow(clamp(1.0 + doppler * 0.55, 0.30, 1.82), 2.0);

                vec3 tempCol = mix(uHot, uMid, smoothstep(0.0, 0.44, radT));
                tempCol = mix(tempCol, uCool, smoothstep(0.40, 1.0, radT));
                tempCol = mix(tempCol, vec3(1.16, 1.12, 1.05), clamp(doppler * 0.45 * (1.0 - radT), 0.0, 0.65));

                accum += tempCol * density * beam * 1.12;
              }
            }

            float pShell = exp(-pow((r - 1.48) / 0.16, 2.0));
            accum += uHot * pShell * stepSz * 0.075;
          }

          if (hitHorizon < 0.5) {
            float einstein = exp(-pow((minR - 1.08) / 0.15, 2.0));
            accum += mix(uMid, uHot, 0.78) * einstein * 0.96;
          }

          vec3 finalCol = accum / (1.0 + accum * 0.26);
          float luma = max(finalCol.r, max(finalCol.g, finalCol.b));
          float alpha = hitHorizon > 0.5 ? 1.0 : clamp(luma * 1.50, 0.0, 1.0);
          if (alpha < 0.01) discard;

          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      depthTest: true
    });

    const boundMesh = new THREE.Mesh(new THREE.SphereGeometry(scale * boundMult, 32, 24), mat);
    boundMesh.renderOrder = 6;
    bhGroup.add(boundMesh);
    raytracedBHs.push({ group: bhGroup, mat });
  }

  upgradeBlackHoleMobile(sgrA,  { scale: 12.2, hotCol: 0xfff6d6, midCol: 0xff9a2e, coolCol: 0xb82b08, spinSpeed: 1.5 });
  upgradeBlackHoleMobile(cygBH, { scale: 5.8,  hotCol: 0xeef8ff, midCol: 0x38bdf8, coolCol: 0x1d4ed8, spinSpeed: 2.2 });
  upgradeBlackHoleMobile(m87BH, { scale: 14.5, hotCol: 0xfff1c2, midCol: 0xff821c, coolCol: 0xa62106, spinSpeed: 1.3 });
  upgradeBlackHoleMobile(tonBH, { scale: 26.5, hotCol: 0xffffff, midCol: 0x60a5fa, coolCol: 0x9333ea, spinSpeed: 1.1 });

  // ---- 4. Toggleable 3D Spacetime Gravity Grid ----
  const topControls = document.querySelector(".controls");
  if (topControls && !document.getElementById("btnGrid")) {
    const btn = document.createElement("button");
    btn.id = "btnGrid"; btn.type = "button"; btn.className = "btn";
    btn.title = "Toggle 3D Spacetime Gravity Grid"; btn.textContent = "🕸 Grid";
    topControls.appendChild(btn);

    const solarGridGeo = new THREE.PlaneGeometry(250, 250, 32, 32);
    solarGridGeo.rotateX(-Math.PI / 2);
    const solarGrid = new THREE.Mesh(
      solarGridGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.22 })
    );
    solarGrid.position.y = -13; solarGrid.visible = false;
    solarGroup.add(solarGrid);

    const galGridGeo = new THREE.PlaneGeometry(2200, 2200, 30, 30);
    galGridGeo.rotateX(-Math.PI / 2);
    const ggPos = galGridGeo.attributes.position;
    for (let i = 0; i < ggPos.count; i++) {
      const x = ggPos.getX(i), z = ggPos.getZ(i);
      ggPos.setY(i, -260 / (1 + Math.pow(Math.hypot(x, z) / 160, 1.35)));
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

    const pWorld = new THREE.Vector3();
    const sPos = solarGridGeo.attributes.position;
    GX.hooks.push(() => {
      if (gridOn && GX.getState().activeZone === "solar") {
        const pList = planets.map((p) => {
          p.group.getWorldPosition(pWorld);
          return [pWorld.x, pWorld.z, (p.mesh.geometry?.parameters?.radius || 2) * 1.35];
        });
        for (let i = 0; i < sPos.count; i++) {
          const x = sPos.getX(i), z = sPos.getZ(i);
          let y = -30 / (1 + Math.pow(Math.hypot(x, z) / 14, 1.4));
          for (let k = 0; k < pList.length; k++) {
            const d = Math.hypot(x - pList[k][0], z - pList[k][1]);
            if (d < 20) y -= (pList[k][2] * 1.1) / (1 + (d * d) / 14);
          }
          sPos.setY(i, y);
        }
        sPos.needsUpdate = true;
      }
    });
  }

  // ---- Per-Frame Sun & Ray-Traced Black Hole Uniforms ----
  const tmpCam = new THREE.Vector3();
  GX.hooks.push((dt) => {
    const paused = GX.getState().paused;
    const stepDt = paused ? dt * 0.15 : dt;

    sunPhotosphereMat.uniforms.uTime.value += stepDt;
    if (GX._sunRimMat) GX._sunRimMat.uniforms.uTime.value += stepDt;

    for (let i = 0; i < raytracedBHs.length; i++) {
      const bh = raytracedBHs[i];
      bh.mat.uniforms.uTime.value += stepDt;
      bh.group.updateMatrixWorld();
      tmpCam.copy(camera.position);
      bh.group.worldToLocal(tmpCam);
      bh.mat.uniforms.uCamLocal.value.copy(tmpCam);
    }
  });
});
