const waitGX = () => new Promise((res) => {
  const tick = () => (window.GX ? res(window.GX) : requestAnimationFrame(tick));
  tick();
});

waitGX().then((GX) => {
  const {
    THREE, universeGroup, galaxyGroup, controls,
    createSpiralGalaxy, createNebulaCloud, registerItem,
    rng, makeTex, starSpriteTex, sunGlowTex, nebulaGlowTex, jetTex,
    mwMini, andro, m33, m51, m104, m87Grp, tonGrp,
    androHit, m33Hit, m51Hit, m104Hit, m87Hit, tonHit, lmcHit
  } = GX;

  // Allow wider panoramic zoom out so every galaxy fits cleanly
  controls.maxDistance = 8200;
  GX.UNIVERSE_HOME.set(0, 1520, 3100);

  // Soft glowing spiral disk texture so galaxies stay vivid on LCD & phone screens
  function makeDiskGlowTex(cCore, cMid, cOuter, arms = 4, seed = 7) {
    const r = rng(seed);
    return makeTex(256, 256, (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, cx);
      g.addColorStop(0.0, cCore);
      g.addColorStop(0.32, cMid);
      g.addColorStop(0.7, cOuter);
      g.addColorStop(1.0, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      for (let a = 0; a < arms; a++) {
        ctx.beginPath();
        const base = (a / arms) * Math.PI * 2;
        for (let t = 0; t < 1; t += 0.025) {
          const rad = 10 + t * (cx - 18);
          const ang = base + t * 3.8;
          const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = cMid;
        ctx.lineWidth = 10 + r() * 8;
        ctx.globalAlpha = 0.28;
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function addHaloDisk(grp, radius, cCore, cMid, cOuter, arms, seed) {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2.25, radius * 2.25),
      new THREE.MeshBasicMaterial({
        map: makeDiskGlowTex(cCore, cMid, cOuter, arms, seed),
        transparent: true, opacity: 0.72, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    plane.rotation.x = -Math.PI / 2;
    grp.add(plane);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: (typeof cCore === 'string' ? cCore.replace(/^rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,[^)]+\)$/i, 'rgb($1)') : cCore), transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    core.scale.set(radius * 0.72, radius * 0.72, 1);
    grp.add(core);
  }

  // Boost visibility of existing Deep Universe galaxies
  addHaloDisk(mwMini, 225, "rgba(255,232,180,0.95)", "rgba(110,185,255,0.5)", "rgba(45,80,220,0.14)", 4, 10);
  addHaloDisk(andro, 355, "rgba(255,226,165,0.95)", "rgba(165,180,255,0.55)", "rgba(59,130,246,0.16)", 4, 11);
  addHaloDisk(m33, 175, "rgba(220,245,255,0.9)", "rgba(56,189,248,0.52)", "rgba(99,102,241,0.14)", 3, 12);
  addHaloDisk(m51, 250, "rgba(255,232,200,0.92)", "rgba(96,165,250,0.55)", "rgba(244,114,182,0.16)", 2, 13);
  addHaloDisk(m104, 240, "rgba(255,228,175,0.95)", "rgba(210,160,95,0.45)", "rgba(120,80,45,0.1)", 0, 14);
  addHaloDisk(m87Grp, 210, "rgba(255,240,180,0.95)", "rgba(251,191,36,0.45)", "rgba(180,90,20,0.12)", 0, 15);
  addHaloDisk(tonGrp, 240, "rgba(255,255,255,0.95)", "rgba(56,189,248,0.55)", "rgba(168,85,247,0.18)", 0, 16);

  const spinners = [];

  // 1. Pinwheel Galaxy (M101)
  const m101 = createSpiralGalaxy({
    count: 6800, radius: 270, arms: 5, spin: 5.5,
    coreHex: 0xfff0c8, midHex: 0x60a5fa, outHex: 0xe879f9,
    nebCount: 38, nebHex1: 0x38bdf8, nebHex2: 0xf43f5e, yFlat: 12, size: 16, seed: 701
  });
  m101.position.set(-1250, 280, 140);
  m101.rotation.set(0.28, 0.1, 0.15);
  addHaloDisk(m101, 275, "rgba(255,242,205,0.9)", "rgba(96,165,250,0.5)", "rgba(232,121,249,0.16)", 5, 701);
  universeGroup.add(m101); spinners.push({ g: m101, s: 0.00032 });
  const m101Hit = new THREE.Mesh(new THREE.SphereGeometry(155, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  m101.add(m101Hit);
  registerItem({
    mesh: m101Hit, zone: "universe", cat: "galaxy", labelText: "Pinwheel (M101)", labelClass: "gal", yOffset: 145,
    data: {
      name: "Pinwheel Galaxy (M101)", type: "Face-On Spiral Galaxy", distance: "~21M light-years",
      size: "~170,000 light-years wide", mass: "~1 trillion stars (est.)", extra: "Huge blue star-birth knots",
      viewDist: 470, fact: "One of the largest spirals near our neighborhood—its lopsided arms come from gravity tugs by smaller nearby galaxies.",
      comp: "Broad thin disk of young blue stars, glowing pink ionized hydrogen clouds, and dust lanes.",
      disc: "Cataloged by Pierre Méchain and Charles Messier in 1781; famously photographed in crisp detail by Hubble and JWST.",
      view: "Lies just off the Big Dipper's handle; low surface brightness means dark skies help spot it.",
      ai: "Picture a giant glowing blue pinwheel spinning in space—nearly twice as wide as our entire Milky Way!"
    }
  });

  // 2. Cartwheel Galaxy (Ring + Inner Hub + Radial Spokes)
  const cw = new THREE.Group();
  cw.position.set(1480, -240, 420);
  cw.rotation.set(0.52, -0.25, 0.35);
  const cwRing = new THREE.Mesh(
    new THREE.RingGeometry(165, 225, 128),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  cwRing.rotation.x = Math.PI / 2; cw.add(cwRing);
  const cwInner = new THREE.Mesh(
    new THREE.RingGeometry(36, 78, 96),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  cwInner.rotation.x = Math.PI / 2; cw.add(cwInner);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const pts = [
      new THREE.Vector3(Math.cos(ang) * 65, 0, Math.sin(ang) * 65),
      new THREE.Vector3(Math.cos(ang + 0.42) * 185, 0, Math.sin(ang + 0.42) * 185)
    ];
    cw.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.6 })));
  }
  cw.add(createNebulaCloud(85, [0xfde68a, 0xfb923c, 0x38bdf8], 702));
  const cwHit = new THREE.Mesh(new THREE.SphereGeometry(170, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  cw.add(cwHit); universeGroup.add(cw); spinners.push({ g: cw, s: 0.0004 });
  registerItem({
    mesh: cwHit, zone: "universe", cat: "galaxy", labelText: "Cartwheel Galaxy", labelClass: "gal", yOffset: 145,
    data: {
      name: "Cartwheel Galaxy", type: "Lenticular Ring Galaxy", distance: "~500M light-years",
      size: "~150,000 light-years wide", mass: "Hundreds of billions of stars", extra: "Bullseye collision remnant",
      viewDist: 460, fact: "A smaller galaxy punched right through the middle of this spiral ~400 million years ago—launching a giant glowing ripple ring outward!",
      comp: "Warm dusty golden inner hub connected by faint spiral spokes to a fiery turquoise outer ring of newborn stars.",
      disc: "Imaged dramatically by Hubble and JWST, revealing blazing star nurseries bursting around the outer shockwave.",
      view: "Located in constellation Sculptor; too faint for backyard scopes.",
      ai: "Drop a pebble into a pond and watch the ripple expand—that exact thing happened here, except the pebble was a WHOLE galaxy!"
    }
  });

  // 3. Antennae Galaxies (Colliding Twins with Tidal Tails)
  const ant = new THREE.Group();
  ant.position.set(160, 420, -1380);
  ant.add(createNebulaCloud(110, [0xf472b6, 0x38bdf8, 0xfef08a], 703));
  const tailGeoA = new THREE.CatmullRomCurve3([new THREE.Vector3(-45, 0, 0), new THREE.Vector3(-190, 95, 110), new THREE.Vector3(-340, 190, 45)]).getPoints(48);
  const tailGeoB = new THREE.CatmullRomCurve3([new THREE.Vector3(45, 0, 0), new THREE.Vector3(195, -90, -110), new THREE.Vector3(360, -180, -35)]).getPoints(48);
  ant.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tailGeoA), new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })));
  ant.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tailGeoB), new THREE.LineBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.78 })));
  const cA = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, color: 0xffd28a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  cA.position.set(-48, 12, 0); cA.scale.set(145, 145, 1); ant.add(cA);
  const cB = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, color: 0xffb3d9, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  cB.position.set(48, -12, 0); cB.scale.set(145, 145, 1); ant.add(cB);
  const antHit = new THREE.Mesh(new THREE.SphereGeometry(165, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  ant.add(antHit); universeGroup.add(ant); spinners.push({ g: ant, s: 0.0002 });
  registerItem({
    mesh: antHit, zone: "universe", cat: "galaxy", labelText: "Antennae Galaxies", labelClass: "neb", yOffset: 150,
    data: {
      name: "Antennae Galaxies (NGC 4038/4039)", type: "Colliding Starburst Pair", distance: "~45–65M light-years",
      size: "~500,000 ly tidal tails", mass: "Two merging spirals", extra: "Millions of newborn stars",
      viewDist: 490, fact: "Two giant spirals are crashing into each other right now—flinging curved luminous 'insect antennae' tails of stars across space!",
      comp: "Two dense yellow galactic nuclei wrapped in pink hydrogen bursts and long arching blue tidal star streams.",
      disc: "Discovered by William Herschel in 1785; previews how our Milky Way and Andromeda may look billions of years from now.",
      view: "Spot the bright heart with a medium backyard telescope in constellation Corvus.",
      ai: "Imagine two giant swirling crowds bumping together—long sparkling streamers of stars shoot outward like glowing bug antennae!"
    }
  });

  // 4. Cigar Galaxy (M82 — Edge-On Starburst with Crimson Wind Plumes)
  const m82 = new THREE.Group();
  m82.position.set(-460, -420, -1120);
  m82.rotation.set(0.18, 0.25, -0.35);
  const m82Disk = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, color: 0xffe4b5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  m82Disk.scale.set(340, 88, 1); m82.add(m82Disk);
  const plumeMat = new THREE.MeshBasicMaterial({ map: jetTex, color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
  const pGeo = new THREE.CylinderGeometry(86, 18, 260, 24, 1, true);
  const pTop = new THREE.Mesh(pGeo, plumeMat); pTop.position.y = 128; m82.add(pTop);
  const pBot = new THREE.Mesh(pGeo, plumeMat); pBot.rotation.z = Math.PI; pBot.position.y = -128; m82.add(pBot);
  const m82Hit = new THREE.Mesh(new THREE.SphereGeometry(140, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  m82.add(m82Hit); universeGroup.add(m82);
  registerItem({
    mesh: m82Hit, zone: "universe", cat: "galaxy", labelText: "Cigar Galaxy (M82)", labelClass: "neb", yOffset: 145,
    data: {
      name: "Cigar Galaxy (M82)", type: "Edge-On Starburst Galaxy", distance: "~12M light-years",
      size: "~37,000 light-years wide", mass: "~50 billion stars", extra: "~10× Milky Way star birth!",
      viewDist: 420, fact: "Exploding supernovae inside M82 fire glowing red plumes of hydrogen gas soaring thousands of light-years out of both sides!",
      comp: "Narrow edge-on disk crammed with hyper-dense star clusters blowing intense reddish galactic superwinds.",
      disc: "Discovered in 1774; shines ~5× brighter overall than our entire Milky Way in infrared light.",
      view: "Pairs wonderfully with neighbor M81 in the same binocular or telescope field near the Big Dipper.",
      ai: "M82 is making new stars SO furiously fast that giant red fireworks burst straight out the top and bottom of the galaxy!"
    }
  });

  // 5. Centaurus A (Dust Band + Twin Plasma Jets)
  const cen = new THREE.Group();
  cen.position.set(1180, -340, 1180);
  cen.add(createNebulaCloud(140, [0xfde68a, 0xf59e0b, 0xfff5d6], 705));
  const dustLane = new THREE.Mesh(
    new THREE.RingGeometry(18, 165, 96),
    new THREE.MeshBasicMaterial({ color: 0x160f0c, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  dustLane.rotation.x = Math.PI / 2.08; cen.add(dustLane);
  const cJetMat = new THREE.MeshBasicMaterial({ map: jetTex, color: 0x60a5fa, side: THREE.DoubleSide, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  const cJ = new THREE.CylinderGeometry(30, 6, 360, 16, 1, true);
  const cj1 = new THREE.Mesh(cJ, cJetMat); cj1.position.y = 180; cen.add(cj1);
  const cj2 = new THREE.Mesh(cJ, cJetMat); cj2.rotation.z = Math.PI; cj2.position.y = -180; cen.add(cj2);
  cen.rotation.z = -0.35;
  const cenHit = new THREE.Mesh(new THREE.SphereGeometry(145, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  cen.add(cenHit); universeGroup.add(cen);
  registerItem({
    mesh: cenHit, zone: "universe", cat: "bh", labelText: "Centaurus A", labelClass: "bh", yOffset: 155,
    data: {
      name: "Centaurus A (NGC 5128)", type: "Active Radio Galaxy + Jets", distance: "~11–13M light-years",
      size: "~60,000 light-years wide", mass: "~55M solar-mass BH core", extra: "Bright radio/X-ray source",
      viewDist: 440, fact: "One of the closest giant active galaxies to Earth—its black hole launches colossal radio and X-ray jets straight across deep space!",
      comp: "Golden elliptical galaxy wrapped tightly by a thick dark warped band of dust left from swallowing a smaller spiral.",
      disc: "First recognized as an extragalactic radio source in 1949; studied deeply by Chandra, Hubble, and the Event Horizon Telescope.",
      view: "Shines brightly in southern skies inside constellation Centaurus through binoculars or small telescopes.",
      ai: "It looks like a golden cosmic burger with a dark dusty stripe across the middle and blazing blue laser beams shooting out top and bottom!"
    }
  });

  // 6. Black Eye Galaxy (M64)
  const m64 = createSpiralGalaxy({
    count: 5000, radius: 190, arms: 3, spin: 4.4,
    coreHex: 0xffe4b5, midHex: 0x93c5fd, outHex: 0x818cf8,
    nebCount: 16, yFlat: 14, size: 13, seed: 706
  });
  m64.position.set(-1480, -260, 760);
  m64.rotation.set(0.45, 0.2, 0.15);
  const darkEye = new THREE.Mesh(
    new THREE.RingGeometry(24, 78, 96),
    new THREE.MeshBasicMaterial({ color: 0x0c0809, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  darkEye.rotation.x = Math.PI / 2; m64.add(darkEye);
  addHaloDisk(m64, 195, "rgba(255,232,188,0.92)", "rgba(147,197,253,0.45)", "rgba(129,140,248,0.14)", 3, 706);
  universeGroup.add(m64); spinners.push({ g: m64, s: 0.00028 });
  const m64Hit = new THREE.Mesh(new THREE.SphereGeometry(125, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  m64.add(m64Hit);
  registerItem({
    mesh: m64Hit, zone: "universe", cat: "galaxy", labelText: "Black Eye (M64)", yOffset: 120,
    data: {
      name: "Black Eye Galaxy (M64)", type: "Evil Eye / Counter-Rotating Spiral", distance: "~17M light-years",
      size: "~53,000 light-years wide", mass: "~100 billion stars (est.)", extra: "Gas spins backwards!",
      viewDist: 380, fact: "Outer gas clouds in M64 rotate in the OPPOSITE direction to its inner stars—likely sparked by a past galaxy merger!",
      comp: "Bright creamy core encircled by a striking dark belt of cold dust.",
      disc: "Found independently by Edward Pigott and Johann Bode in 1779; listed by Messier shortly after.",
      view: "Spot the dark eyebrow smudge across its oval glow with a medium backyard telescope in Coma Berenices.",
      ai: "Imagine stirring the outside of your milkshake left while the middle spins right—that cosmic traffic jam triggers bright new stars!"
    }
  });

  // 7. Small Magellanic Cloud (SMC)
  const smc = createNebulaCloud(62, [0xbae6fd, 0xfef08a, 0x818cf8], 707);
  smc.position.set(170, -185, 340); universeGroup.add(smc);
  const smcHit = new THREE.Mesh(new THREE.SphereGeometry(52, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  smc.add(smcHit);
  registerItem({
    mesh: smcHit, zone: "universe", cat: "galaxy", labelText: "Small Magellanic Cloud", yOffset: 58,
    data: {
      name: "Small Magellanic Cloud (SMC)", type: "Dwarf Irregular Galaxy", distance: "~200,000 light-years",
      size: "~18,900 light-years wide", mass: "~3 billion stars", extra: "Twin satellite of Milky Way",
      viewDist: 195, fact: "Linked to its larger sibling (LMC) by a long glowing hydrogen ribbon called the Magellanic Stream!",
      comp: "Metal-poor irregular cloud rich in young star clusters and ancient Cepheid variable stars.",
      disc: "Studied by Henrietta Swan Leavitt in the early 1900s—unlocking the cosmic yardstick used to measure galaxy distances!",
      view: "Visible to unaided eyes solely from Southern Hemisphere dark skies.",
      ai: "Astronomers used blinking stars inside this little cloud like rulers to figure out how unimaginably huge the whole universe is!"
    }
  });

  // 8. IC 1101 (Colossal Supergiant Elliptical Galaxy)
  const ic = new THREE.Group();
  ic.position.set(420, 620, 1780);
  ic.add(createNebulaCloud(340, [0xffe4b5, 0xfbbf24, 0xf59e0b, 0xfff8dc], 708));
  const icGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex, color: 0xffdf9a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  icGlow.scale.set(620, 460, 1); ic.add(icGlow);
  const icHit = new THREE.Mesh(new THREE.SphereGeometry(230, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
  ic.add(icHit); universeGroup.add(ic);
  registerItem({
    mesh: icHit, zone: "universe", cat: "galaxy", labelText: "IC 1101 (Supergiant)", labelClass: "gal", yOffset: 215,
    data: {
      name: "IC 1101", type: "Supergiant Elliptical Galaxy", distance: "~1.05B light-years",
      size: "~400,000+ ly core (halo much wider)", mass: "~100 trillion stars (est.)", extra: "Center of Abell 2029 cluster",
      viewDist: 650, fact: "One of the largest single galaxies known—if centered where our Milky Way sits, it would engulf Andromeda and Triangulum!",
      comp: "Vast golden elliptical ocean swollen by swallowing countless smaller galaxies over billions of years.",
      disc: "Found by William Herschel in 1790; hides a colossal supermassive black hole at its core.",
      view: "Seen as a faint speck in Serpens via professional observatories.",
      ai: "If our Milky Way is a bustling town, IC 1101 is a mega-continent stretching across hundreds of cities combined!"
    }
  });

  // Cosmic Web faint bridge lines linking new galaxies
  const extraLinks = [
    [[0,0,0],[170,-185,340]], [[290,-110,180],[170,-185,340]],
    [[-840,210,-490],[-1250,280,140]], [[-1250,280,140],[-1480,-260,760]],
    [[1080,90,-320],[1480,-240,420]], [[1480,-240,420],[1180,-340,1180]],
    [[820,160,-560],[160,420,-1380]], [[160,420,-1380],[-460,-420,-1120]],
    [[460,-180,940],[420,620,1780]], [[420,620,1780],[1180,-340,1180]]
  ];
  extraLinks.forEach(([a, b]) => {
    universeGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]),
      new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.25 })
    ));
  });

  // ---- Visible Neighboring Galaxies in the SKY of Milky Way View! ----
  // Clicking any distant galaxy in Milky Way jumps straight into Deep Universe!
  const skyGalaxies = [
    { pos: [2600, 1250, -3400], size: 520, col: 0xa5b4fc, target: androHit, label: "Andromeda (2.5M ly)" },
    { pos: [3100, 620, -2400], size: 280, col: 0x7dd3fc, target: m33Hit, label: "Triangulum (2.7M ly)" },
    { pos: [-2600, 1450, -2600], size: 320, col: 0xf472b6, target: m51Hit, label: "Whirlpool (M51)" },
    { pos: [2000, -1450, 2900], size: 360, col: 0xfde68a, target: m87Hit, label: "M87 Galaxy" },
    { pos: [1400, -980, 1650], size: 380, col: 0x93c5fd, target: lmcHit, label: "LMC (163k ly)" },
    { pos: [-3100, -820, 2500], size: 290, col: 0xfcd34d, target: m104Hit, label: "Sombrero (M104)" },
    { pos: [-3400, 1550, -2900], size: 310, col: 0xc084fc, target: tonHit, label: "TON 618 Quasar" }
  ];
  const skyDiskTex = makeDiskGlowTex("rgba(255,248,230,0.95)", "rgba(165,205,255,0.52)", "rgba(80,100,255,0.08)", 4, 88);
  skyGalaxies.forEach((sg) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: skyDiskTex, color: sg.col, transparent: true, opacity: 0.78,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.position.set(...sg.pos);
    sp.scale.set(sg.size, sg.size * 0.56, 1);
    galaxyGroup.add(sp);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "space-label gal";
    el.textContent = "✦ " + sg.label;
    el.style.opacity = "0.86";
    el.addEventListener("click", (e) => { e.stopPropagation(); GX.selectObject(sg.target); });
    GX.labelsLayer.appendChild(el);
    GX.labelItems.push({ el, obj: sp, zone: "galaxy", yOffset: 110 });
  });

  // Gently spin all new spiral galaxies inside animate()
  GX.hooks.push(() => {
    if (GX.getState().paused) return;
    spinners.forEach((x) => { x.g.rotation.y += x.s; });
  });
});
