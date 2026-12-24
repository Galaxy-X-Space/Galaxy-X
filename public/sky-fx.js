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

  // ---- 1. True HDR Bloom Post-Processing (with safe fallback) ----
  let composer = null, bloomPass = null, bloomEnabled = true;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.52, 0.42, 0.72
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    GX.customRender = () => (bloomEnabled ? composer.render() : renderer.render(scene, camera));
  } catch (e) {
    console.warn("HDR Bloom unavailable, falling back to standard render:", e);
  }
  GX.setBloom = (on) => {
    bloomEnabled = Boolean(on && composer);
    if (bloomPass) bloomPass.enabled = bloomEnabled;
  };
  window.addEventListener("resize", () => {
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
    if (bloomPass) bloomPass.resolution.set(window.innerWidth, window.innerHeight);
  });

  // ---- 2. Animated GLSL Solar Convection Plasma Shell ----
  const sunShaderMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vPos; varying vec3 vN;
      void main() {
        vPos = position; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime; varying vec3 vPos; varying vec3 vN;
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 x) {
        vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      void main() {
        vec3 p = normalize(vPos) * 4.2 + vec3(uTime * 0.18, uTime * 0.12, -uTime * 0.15);
        float n = noise(p) * 0.6 + noise(p * 2.3 - uTime * 0.25) * 0.4;
        float limb = pow(1.0 - max(dot(vN, vec3(0.0, 0.0, 1.0)), 0.0), 2.2);
        vec3 col = mix(vec3(1.0, 0.32, 0.02), vec3(1.0, 0.92, 0.45), smoothstep(0.32, 0.78, n));
        col += vec3(1.0, 0.55, 0.12) * limb * 1.1;
        gl_FragColor = vec4(col, 0.42 + limb * 0.35);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  sunMesh.add(new THREE.Mesh(new THREE.SphereGeometry(8.7, 48, 48), sunShaderMat));

  // ---- 3. Relativistic Doppler-Beamed Black Hole Shader Arcs ----
  const dopplerMats = [];
  function attachDopplerRing(bhGroup, innerR, outerR, hotCol, coolCol) {
    if (!bhGroup) return;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHot: { value: new THREE.Color(hotCol) },
        uCool: { value: new THREE.Color(coolCol) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uHot; uniform vec3 uCool; varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float ang = atan(p.y, p.x);
          float ring = smoothstep(0.36, 0.47, r) * (1.0 - smoothstep(0.62, 0.98, r));
          float swirl = 0.72 + 0.28 * sin(ang * 4.0 + uTime * 2.4 + r * 14.0);
          float beam = mix(0.38, 1.55, 0.5 + 0.5 * cos(ang + 0.75));
          vec3 col = mix(uCool, uHot, clamp(beam * 0.65, 0.0, 1.0));
          gl_FragColor = vec4(col * beam * swirl, ring * 0.78);
        }`,
      transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(outerR * 2, outerR * 2), mat);
    bhGroup.add(mesh);
    dopplerMats.push({ mat, mesh });
  }
  attachDopplerRing(sgrA, 22, 62, 0xfff5cf, 0xd9480f);
  attachDopplerRing(cygBH, 9, 28, 0xe0f2fe, 0x2563eb);
  attachDopplerRing(m87BH, 26, 78, 0xfff0b8, 0xc2410c);
  attachDopplerRing(tonBH, 42, 138, 0xffffff, 0x9333ea);

  // ---- 4. Toggleable 3D Spacetime Gravity Grid ----
  const btn = document.createElement("button");
  btn.id = "btnGrid"; btn.type = "button"; btn.className = "btn";
  btn.title = "Toggle 3D Spacetime Gravity Grid"; btn.textContent = "🕸 Grid";
  document.querySelector(".controls").appendChild(btn);

  const solarGridGeo = new THREE.PlaneGeometry(310, 310, 44, 44);
  solarGridGeo.rotateX(-Math.PI / 2);
  const solarGrid = new THREE.Mesh(
    solarGridGeo,
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24 })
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
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.2 })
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

  const tmpQuat = new THREE.Quaternion();
  const pWorld = new THREE.Vector3();
  const sPos = solarGridGeo.attributes.position;

  GX.hooks.push((dt) => {
    sunShaderMat.uniforms.uTime.value += dt;
    dopplerMats.forEach(({ mat, mesh }) => {
      mat.uniforms.uTime.value += dt;
      if (mesh.parent) {
        mesh.parent.getWorldQuaternion(tmpQuat);
        mesh.quaternion.copy(tmpQuat.invert().multiply(camera.quaternion));
      }
    });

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