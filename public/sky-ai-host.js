 (() => {
  if (window.__gxTvHostLoaded) return;
  window.__gxTvHostLoaded = true;

  const CATALOG = [
    {
      match: 'andromeda',
      label: 'Andromeda (M31)',
      query: 'Andromeda M31',
      tag: 'SPIRAL GALAXY • ~2.5 MILLION LY',
      kid: 'Andromeda is our giant next-door neighbor galaxy! It holds roughly a trillion stars and is slowly racing closer to merge with our Milky Way in about 4.5 billion years.',
      pro: 'M31 is the largest Local Group spiral galaxy (~2.5 million ly away, ~150,000+ ly wide). Approaching the Milky Way at ~110 km/s toward a future merger in ~4.5 billion years.'
    },
    {
      match: 'm87',
      label: 'M87* Black Hole',
      query: 'M87 black hole Event Horizon Telescope',
      tag: 'SUPERMASSIVE BLACK HOLE • ~53 MILLION LY',
      kid: 'Meet M87 star—a monster black hole billions of times heavier than our Sun! It blasts a super-hot blue beam of glowing particles thousands of light-years into space.',
      pro: 'M87* (~6.5 billion solar masses) lies in Virgo A (~53–55 million ly). First black hole directly imaged (EHT, 2019), powering a relativistic plasma jet extending ~5,000 ly.'
    },
    {
      match: 'cartwheel',
      label: 'Cartwheel Galaxy',
      query: 'Cartwheel Galaxy James Webb JWST',
      tag: 'RING GALAXY • ~500 MILLION LY',
      kid: 'Another galaxy crashed straight through the Cartwheel Galaxy like a rock dropped into a pond, sending out giant glowing blue rings packed with brand-new baby stars!',
      pro: 'Lenticular ring galaxy (~500 million ly in Sculptor) shaped by a high-speed galactic collision ~400 million years ago, driving starburst shockwaves along its outer ring.'
    },
    {
      match: 'sombrero',
      label: 'Sombrero (M104)',
      query: 'Sombrero Galaxy M104 Hubble',
      tag: 'UNBARRED SPIRAL • ~30 MILLION LY',
      kid: 'This galaxy looks just like a glowing space hat! Its crisp dark dust ring hides chilly gas clouds where new stars are born around a super-bright center.',
      pro: 'M104 (~30 million ly) features a prominent dust lane encircling a massive luminous bulge and hosts a central supermassive black hole (~1 billion solar masses).'
    },
    {
      match: 'whirlpool',
      label: 'Whirlpool (M51)',
      query: 'Whirlpool Galaxy M51 Hubble',
      tag: 'GRAND-DESIGN SPIRAL • ~23–31 MILLION LY',
      kid: 'Its swirling arms look like a cosmic waterslide! A smaller buddy galaxy tugs on it with gravity, lighting up bright pink star nurseries along every arm.',
      pro: 'Classic grand-design spiral M51 interacting tidally with companion NGC 5195, compressing molecular clouds and enhancing star formation along symmetric spiral density waves.'
    },
    {
      match: 'pinwheel',
      label: 'Pinwheel (M101)',
      query: 'Pinwheel Galaxy M101 Hubble',
      tag: 'FACE-ON SPIRAL • ~21 MILLION LY',
      kid: 'Almost twice as wide as our Milky Way, the Pinwheel Galaxy holds about a trillion stars sparkling across huge glowing spiral arms.',
      pro: 'M101 (~21 million ly in Ursa Major) spans ~170,000 ly with asymmetric spiral arms triggered by gravitational interactions with neighboring dwarf galaxies.'
    },
    {
      match: 'cigar',
      label: 'Cigar Galaxy (M82)',
      query: 'Cigar Galaxy M82 Hubble starburst',
      tag: 'STARBURST GALAXY • ~12 MILLION LY',
      kid: 'M82 is a baby-star factory gone wild! Stars form ten times faster than in our Milky Way, blowing giant red plumes of hot gas out into space.',
      pro: 'Edge-on starburst galaxy M82 (~12 million ly), gravitationally perturbed by M81, driving bipolar galactic superwinds rich in ionized hydrogen.'
    },
    {
      match: 'centaurus',
      label: 'Centaurus A',
      query: 'Centaurus A galaxy Hubble Chandra',
      tag: 'ACTIVE GALAXY • ~12 MILLION LY',
      kid: 'Centaurus A is one of the closest radio galaxies to Earth, wrapped in a dark dusty stripe with huge jets firing out from its black hole core.',
      pro: 'NGC 5128 (~12 million ly), prominent active galactic nucleus displaying a warped dust lane from a past merger and luminous X-ray/radio synchrotron jets.'
    },
    {
      match: 'black eye',
      label: 'Black Eye (M64)',
      query: 'Black Eye Galaxy M64 Hubble',
      tag: 'SPIRAL GALAXY • ~17 MILLION LY',
      kid: 'Its dark dust ring looks like a cosmic shiner! Amazingly, its outer gas actually spins backward compared to the stars inside.',
      pro: 'M64 (~17 million ly) exhibits counter-rotating inner and outer interstellar gas disks, strong evidence of a satellite galaxy collision within the past billion years.'
    },
    {
      match: 'ton 618',
      label: 'TON 618 (Quasar)',
      query: 'quasar accretion disk jet NASA',
      tag: 'HYPERLUMINOUS QUASAR • ~10.4 GLY',
      kid: 'TON 618 is one of the brightest beacons ever discovered—powered by an ultramassive black hole eating swirling gas so fast it outshines entire galaxies!',
      pro: 'Distant Lyman-alpha blob quasar (~10.4 billion ly light-travel time) hosting an ultramassive black hole estimated at tens of billions of solar masses.'
    },
    {
      match: 'antennae',
      label: 'Antennae Galaxies',
      query: 'Antennae Galaxies Hubble',
      tag: 'MERGING GALAXIES • ~45 MILLION LY',
      kid: 'Two entire galaxies are smashing together in slow motion, flinging out long shimmering tails of stars that look just like insect antennae!',
      pro: 'NGC 4038/4039 interacting pair (~45 million ly) undergoing intense starburst activity with thousands of young super star clusters forming in tidal bridges.'
    },
    {
      match: 'ic 1101',
      label: 'IC 1101 (Supergiant)',
      query: 'elliptical galaxy cluster Hubble',
      tag: 'SUPERGIANT ELLIPTICAL • ~1 BILLION LY',
      kid: 'One of the biggest galaxies ever spotted! It grew gigantic by gobbling up smaller neighboring galaxies over billions of years.',
      pro: 'Central brightest cluster galaxy (BCG) of Abell 2029 (~1 billion ly), spanning hundreds of thousands to millions of light-years in its diffuse outer stellar halo.'
    },
    {
      match: 'triangulum',
      label: 'Triangulum (M33)',
      query: 'Triangulum Galaxy M33 Hubble',
      tag: 'SPIRAL GALAXY • ~2.7–3 MILLION LY',
      kid: 'The third-biggest galaxy in our neighborhood after Andromeda and the Milky Way, sparkling with bright blue young stars.',
      pro: 'M33 (~2.7–3 million ly) is an unbarred Local Group spiral (~60,000 ly across) hosting NGC 604, a giant H II star-forming region.'
    },
    {
      match: 'large magellanic',
      label: 'Large Magellanic Cloud',
      query: 'Large Magellanic Cloud Tarantula Nebula JWST',
      tag: 'SATELLITE GALAXY • ~163,000 LY',
      kid: 'A mini galaxy orbiting right around our Milky Way! You can spot it with your bare eyes from the Southern Hemisphere.',
      pro: 'Largest active Milky Way satellite (~163,000 ly), home to the Tarantula Nebula (30 Doradus), the most vigorous starburst region in the Local Group.'
    },
    {
      match: 'small magellanic',
      label: 'Small Magellanic Cloud',
      query: 'Small Magellanic Cloud Hubble JWST',
      tag: 'DWARF GALAXY • ~200,000 LY',
      kid: 'A shimmering cloud of hundreds of millions of stars dancing alongside the Large Magellanic Cloud around our Milky Way!',
      pro: 'Irregular dwarf satellite galaxy (~200,000 ly) connected to the LMC via a tidal bridge of neutral hydrogen gas shaped by Milky Way gravity.'
    },
    {
      match: 'milky way',
      label: 'Milky Way (Home)',
      query: 'Milky Way galactic center NASA',
      tag: 'BARRED SPIRAL • ~100,000 LY WIDE',
      kid: 'You live right inside this giant sparkling pinwheel of stars! Every star you see in the night sky is part of our Milky Way home.',
      pro: 'Barred spiral galaxy hosting ~100–400 billion stars; Solar System resides on the Orion Spur ~26,000 ly from central black hole Sagittarius A* (~4 million solar masses).'
    }
  ];

  const BAD_TITLE_RE = /\b(diagram|chart|map|poster|infographic|illustration|plot|spectrum|graphic|artist|concept|annotated|comparison|logo|sky chart|finding chart)\b/i;
const css = document.createElement('style');
  css.textContent = `
    /* Unified Left-Side TV Studio Dock (keeps right side clear for 3D info cards) */
    #gx-tv-dock {
      position: fixed; left: 14px; top: 58px; width: min(278px, 42vw);
      max-height: calc(100vh - 236px); overflow-y: auto;
      z-index: 9520; display: flex; flex-direction: column; gap: 8px;
      font-family: system-ui, -apple-system, sans-serif; color: #e2e8f0;
      scrollbar-width: thin; scrollbar-color: rgba(56,189,248,0.4) transparent;
    }
    #gx-real-card {
      background: rgba(6, 12, 26, 0.88);
      border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 12px;
      backdrop-filter: blur(10px); overflow: hidden;
      box-shadow: 0 10px 28px rgba(0,0,0,0.58);
    }
    .gx-rc-head {
      background: rgba(14, 29, 56, 0.94); padding: 5px 8px;
      font-size: 9px; font-weight: 700; letter-spacing: 0.06em;
      color: #7dd3fc; border-bottom: 1px solid rgba(56,189,248,0.22);
      display: flex; justify-content: space-between; align-items: center; gap: 6px;
    }
    .gx-rc-next {
      border: 1px solid rgba(125,211,252,0.35); background: rgba(15,35,68,0.9);
      color: #e0f2fe; border-radius: 5px; padding: 2px 6px;
      font: 700 9px system-ui; cursor: pointer; white-space: nowrap;
    }
    .gx-rc-next:hover { background: #0284c7; }
    .gx-rc-imgwrap { position: relative; background: #020612; aspect-ratio: 16 / 9; max-height: 146px; width: 100%; overflow: hidden; }
    .gx-rc-imgwrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.5s ease; }
    .gx-rc-imgwrap:hover img { transform: scale(1.04); }
    .gx-rc-status {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
      font-size: 10.5px; color: #94a3b8; background: rgba(2,6,18,0.8);
    }
    .gx-rc-meta { padding: 6px 9px; font-size: 10px; line-height: 1.35; color: #cbd5e1; }
    .gx-rc-meta strong { display: block; color: #fff; font-size: 11.5px; margin-bottom: 1px; }

    /* TV Host Speech Panel docked cleanly beneath photo card */
    #gx-tv-bubble {
      background: rgba(6, 14, 30, 0.90);
      border: 1px solid rgba(56, 189, 248, 0.42); border-radius: 12px;
      backdrop-filter: blur(12px); padding: 9px 10px;
      box-shadow: 0 12px 30px rgba(0,0,0,0.62);
    }
    .gx-tvb-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 5px; }
    .gx-tvb-title { font-size: 10px; font-weight: 800; letter-spacing: 0.06em; color: #38bdf8; display: flex; align-items: center; gap: 5px; }
    .gx-onair-dot { width: 7px; height: 7px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 8px #ef4444; animation: gxBlink 0.9s infinite alternate; }
    .gx-mode-pill { display: inline-flex; background: #13213d; border-radius: 999px; padding: 2px; }
    .gx-mode-pill button { border: none; background: transparent; color: #94a3b8; font: 700 9.5px system-ui; padding: 2px 8px; border-radius: 999px; cursor: pointer; }
    .gx-mode-pill button.active { background: #0284c7; color: #fff; }
    .gx-tvb-text { font-size: 11.5px; line-height: 1.42; color: #f1f5f9; min-height: 36px; max-height: 98px; overflow-y: auto; }
    .gx-tvb-form { display: flex; gap: 5px; margin-top: 7px; }
    .gx-tvb-form input {
      flex: 1; min-width: 0; background: rgba(15, 23, 42, 0.92); border: 1px solid #334155;
      color: #fff; border-radius: 7px; padding: 5px 8px; font-size: 11px; outline: none;
    }
    .gx-tvb-form button {
      border: none; background: #0284c7; color: #fff; font: 700 10.5px system-ui;
      border-radius: 7px; padding: 0 10px; cursor: pointer;
    }

    /* Running Astronaut Actor (stays in bottom lane above TV bar) */
    #gx-astro-actor {
      position: fixed; bottom: 58px; left: 24px; width: 92px; height: 100px;
      z-index: 9600; cursor: pointer; background: transparent; border: none; padding: 0;
      filter: drop-shadow(0 8px 18px rgba(0, 160, 255, 0.35));
      will-change: transform, left;
    }
    #gx-astro-sprite { width: 100%; height: 100%; transform-origin: center center; }
    #gx-astro-actor.facing-left #gx-astro-sprite { transform: scaleX(-1); }

    #gx-astro-actor.is-running .gx-body { animation: gxBob 0.38s ease-in-out infinite alternate; transform-origin: 60px 62px; }
    #gx-astro-actor.is-running .gx-leg-l { animation: gxLegL 0.38s ease-in-out infinite alternate; transform-origin: 54px 79px; }
    #gx-astro-actor.is-running .gx-leg-r { animation: gxLegR 0.38s ease-in-out infinite alternate; transform-origin: 66px 79px; }
    #gx-astro-actor.is-running .gx-arm-l { animation: gxArmL 0.38s ease-in-out infinite alternate; transform-origin: 45px 57px; }
    #gx-astro-actor.is-running .gx-arm-r { animation: gxArmR 0.38s ease-in-out infinite alternate; transform-origin: 75px 57px; }
    #gx-astro-actor.is-running .gx-flame { opacity: 1; animation: gxFlame 0.16s ease-in-out infinite alternate; }

    #gx-astro-actor.is-presenting .gx-body { animation: gxFloat 2.4s ease-in-out infinite; transform-origin: 60px 62px; }
    #gx-astro-actor.is-presenting .gx-arm-r { animation: gxWave 1.4s ease-in-out infinite; transform-origin: 75px 57px; }
    #gx-astro-actor.is-presenting .gx-flame { opacity: 0.45; }

    #gx-astro-actor.is-talking .gx-mouth { animation: gxTalk 0.2s ease-in-out infinite alternate; transform-origin: 60px 44px; }
    #gx-astro-actor.is-talking .gx-led { animation: gxBlink 0.35s ease-in-out infinite alternate; }
    .gx-eye { animation: gxEyeBlink 4.2s infinite; transform-origin: center 36px; }

    @keyframes gxBob { from { transform: translateY(0) rotate(5deg); } to { transform: translateY(-7px) rotate(8deg); } }
    @keyframes gxFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    @keyframes gxLegL { from { transform: rotate(-30deg); } to { transform: rotate(28deg); } }
    @keyframes gxLegR { from { transform: rotate(28deg); } to { transform: rotate(-30deg); } }
    @keyframes gxArmL { from { transform: rotate(26deg); } to { transform: rotate(-28deg); } }
    @keyframes gxArmR { from { transform: rotate(-28deg); } to { transform: rotate(26deg); } }
    @keyframes gxWave { 0%,100% { transform: rotate(-18deg); } 50% { transform: rotate(-48deg); } }
    @keyframes gxFlame { from { transform: scaleY(0.7); } to { transform: scaleY(1.25); } }
    @keyframes gxTalk { from { transform: scaleY(0.4); } to { transform: scaleY(1.85); } }
    @keyframes gxBlink { from { opacity: 0.3; } to { opacity: 1; } }
    @keyframes gxEyeBlink { 0%,93%,100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }

    /* Bottom TV Broadcast Lower-Third & Ticker */
    #gx-tv-bar {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 9700;
      background: linear-gradient(90deg, rgba(6,13,28,0.96), rgba(10,22,46,0.96));
      border-top: 2px solid #0ea5e9; color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      display: flex; flex-direction: column;
    }
    .gx-tv-controls {
      display: flex; align-items: center; justify-content: space-between;
      gap: 8px; padding: 4px 12px; border-bottom: 1px solid rgba(56,189,248,0.18);
      flex-wrap: wrap;
    }
    .gx-tv-brand { display: flex; align-items: center; gap: 8px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; }
    .gx-tv-badge { background: #dc2626; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 800; }
    .gx-tv-btns { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .gx-tv-btns button {
      border: 1px solid rgba(125,211,252,0.32); background: rgba(15, 30, 58, 0.85);
      color: #e2e8f0; border-radius: 6px; padding: 2.5px 8px; font: 600 10.5px system-ui; cursor: pointer;
    }
    .gx-tv-btns button.active { background: #0284c7; border-color: #38bdf8; color: #fff; }
    .gx-tv-ticker-wrap { overflow: hidden; white-space: nowrap; padding: 3.5px 0; background: #020817; font-size: 11px; color: #bae6fd; }
    .gx-tv-ticker { display: inline-block; padding-left: 100%; animation: gxScroll 28s linear infinite; }
    @keyframes gxScroll { from { transform: translateX(0); } to { transform: translateX(-100%); } }

    body.gx-tv-min #gx-tv-dock,
    body.gx-tv-min #gx-astro-actor { display: none !important; }
  `;
  document.head.appendChild(css);
  // Unified Left Dock
  const dock = document.createElement('div');
  dock.id = 'gx-tv-dock';

  // Real Photo Card
  const card = document.createElement('aside');
  card.id = 'gx-real-card';
  const cardHead = document.createElement('div');
  cardHead.className = 'gx-rc-head';
  const cardTag = document.createElement('span');
  cardTag.textContent = 'NASA / HUBBLE / JWST PHOTO';
  const nextPhotoBtn = document.createElement('button');
  nextPhotoBtn.type = 'button';
  nextPhotoBtn.className = 'gx-rc-next';
  nextPhotoBtn.textContent = '⟳ Photo';
  nextPhotoBtn.title = 'Cycle next real NASA photograph';
  cardHead.append(cardTag, nextPhotoBtn);

  const imgWrap = document.createElement('div');
  imgWrap.className = 'gx-rc-imgwrap';
  const imgLink = document.createElement('a');
  imgLink.target = '_blank';
  imgLink.rel = 'noopener noreferrer';
  const realImg = document.createElement('img');
  realImg.alt = 'Real NASA telescope photograph';
  imgLink.appendChild(realImg);
  const imgStatus = document.createElement('div');
  imgStatus.className = 'gx-rc-status';
  imgStatus.textContent = 'Loading NASA photo...';
  imgWrap.append(imgLink, imgStatus);

  const cardMeta = document.createElement('div');
  cardMeta.className = 'gx-rc-meta';
  const metaTitle = document.createElement('strong');
  const metaDesc = document.createElement('span');
  cardMeta.append(metaTitle, metaDesc);
  card.append(cardHead, imgWrap, cardMeta);

  // TV Host Speech Box
  const bubble = document.createElement('section');
  bubble.id = 'gx-tv-bubble';
  const bTop = document.createElement('div');
  bTop.className = 'gx-tvb-top';
  const bTitle = document.createElement('span');
  bTitle.className = 'gx-tvb-title';
  const dot = document.createElement('span');
  dot.className = 'gx-onair-dot';
  const titleTxt = document.createElement('span');
  titleTxt.textContent = 'GALAXY X TV HOST';
  bTitle.append(dot, titleTxt);

  const modePill = document.createElement('div');
  modePill.className = 'gx-mode-pill';
  const btnKid = document.createElement('button');
  btnKid.type = 'button';
  btnKid.textContent = 'Kid';
  btnKid.className = 'active';
  const btnPro = document.createElement('button');
  btnPro.type = 'button';
  btnPro.textContent = 'Pro';
  modePill.append(btnKid, btnPro);
  bTop.append(bTitle, modePill);

  const bText = document.createElement('div');
  bText.className = 'gx-tvb-text';
  const bForm = document.createElement('form');
  bForm.className = 'gx-tvb-form';
  const bInput = document.createElement('input');
  bInput.type = 'text';
  bInput.maxLength = 300;
  bInput.placeholder = 'Ask the astronaut on air...';
  const bSend = document.createElement('button');
  bSend.type = 'submit';
  bSend.textContent = 'Ask';
  bForm.append(bInput, bSend);
  bubble.append(bTop, bText, bForm);

  dock.append(card, bubble);

  // Animated Running Astronaut SVG
  const astroBtn = document.createElement('button');
  astroBtn.id = 'gx-astro-actor';
  astroBtn.type = 'button';
  astroBtn.title = 'Click Astronaut to toggle Run / Present';
  astroBtn.className = 'is-running';
  astroBtn.innerHTML = `
    <div id="gx-astro-sprite">
      <svg viewBox="0 0 120 128" width="92" height="100" aria-label="Galaxy X AI Astronaut">
        <defs>
          <linearGradient id="gxSuit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
          <linearGradient id="gxVisor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f2947"/>
            <stop offset="100%" stop-color="#020617"/>
          </linearGradient>
          <linearGradient id="gxFlame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="rgba(56,189,248,0)"/>
          </linearGradient>
        </defs>
        <g class="gx-body">
          <rect x="34" y="52" width="14" height="28" rx="5" fill="#475569" stroke="#94a3b8" stroke-width="1.5"/>
          <polygon class="gx-flame" points="37,80 45,80 41,103" fill="url(#gxFlame)" opacity="0.9"/>
          <g class="gx-arm-l">
            <rect x="39" y="54" width="11" height="26" rx="5.5" fill="url(#gxSuit)" stroke="#64748b"/>
            <circle cx="44.5" cy="80" r="5" fill="#1e293b"/>
          </g>
          <g class="gx-leg-l">
            <rect x="49" y="79" width="12" height="30" rx="6" fill="url(#gxSuit)" stroke="#64748b"/>
            <rect x="48" y="103" width="16" height="9" rx="4" fill="#1e3a8a"/>
          </g>
          <g class="gx-leg-r">
            <rect x="61" y="79" width="12" height="30" rx="6" fill="url(#gxSuit)" stroke="#64748b"/>
            <rect x="60" y="103" width="16" height="9" rx="4" fill="#1e3a8a"/>
          </g>
          <rect x="44" y="50" width="32" height="33" rx="11" fill="url(#gxSuit)" stroke="#64748b" stroke-width="1.5"/>
          <rect x="52" y="59" width="16" height="12" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
          <circle class="gx-led" cx="56" cy="65" r="2" fill="#22d3ee"/>
          <circle class="gx-led" cx="64" cy="65" r="2" fill="#facc15"/>
          <circle cx="60" cy="34" r="22" fill="url(#gxSuit)" stroke="#38bdf8" stroke-width="2"/>
          <rect x="43" y="21" width="34" height="26" rx="12" fill="url(#gxVisor)" stroke="#60a5fa" stroke-width="1.2"/>
          <ellipse cx="60" cy="36" rx="12" ry="10.5" fill="#f6c7a1"/>
          <ellipse class="gx-eye" cx="55.5" cy="34" rx="2" ry="2.2" fill="#0f172a"/>
          <ellipse class="gx-eye" cx="64.5" cy="34" rx="2" ry="2.2" fill="#0f172a"/>
          <ellipse class="gx-mouth" cx="60" cy="41.5" rx="3.8" ry="1.8" fill="#7c2d12"/>
          <path d="M47 26 Q56 21 68 25" stroke="rgba(186,230,253,0.55)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <line x1="78" y1="22" x2="85" y2="9" stroke="#cbd5e1" stroke-width="2"/>
          <circle class="gx-led" cx="85" cy="8" r="3" fill="#ef4444"/>
          <g class="gx-arm-r">
            <rect x="71" y="54" width="11" height="26" rx="5.5" fill="url(#gxSuit)" stroke="#64748b"/>
            <circle cx="76.5" cy="80" r="5" fill="#1e293b"/>
          </g>
        </g>
      </svg>
    </div>
  `;

  // Bottom TV Broadcast Lower-Third & Ticker
  const tvBar = document.createElement('footer');
  tvBar.id = 'gx-tv-bar';
  const controls = document.createElement('div');
  controls.className = 'gx-tv-controls';
  const brand = document.createElement('div');
  brand.className = 'gx-tv-brand';
  const liveBadge = document.createElement('span');
  liveBadge.className = 'gx-tv-badge';
  liveBadge.textContent = 'ON AIR';
  const nowShowing = document.createElement('span');
  nowShowing.textContent = 'GALAXY X SPACE TV';
  brand.append(liveBadge, nowShowing);

  const btns = document.createElement('div');
  btns.className = 'gx-tv-btns';
  function mkBtn(text, onClick, active) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (active) b.className = 'active';
    b.addEventListener('click', onClick);
    return b;
  }
  const bPrev = mkBtn('◀ Prev', () => showItem(idx - 1, true));
  const bNext = mkBtn('Next ▶', () => showItem(idx + 1, true));
  const bAuto = mkBtn('Auto TV', () => toggleAuto());
  const bVoice = mkBtn('🔊 Voice', () => toggleVoice());
  const bRun = mkBtn('🏃 Running', () => toggleRun(), true);
  const bMin = mkBtn('Hide TV', () => {
    const hidden = document.body.classList.toggle('gx-tv-min');
    bMin.textContent = hidden ? 'Show TV' : 'Hide TV';
  });
  btns.append(bPrev, bNext, bAuto, bVoice, bRun, bMin);
  controls.append(brand, btns);

  const tickerWrap = document.createElement('div');
  tickerWrap.className = 'gx-tv-ticker-wrap';
  const ticker = document.createElement('div');
  ticker.className = 'gx-tv-ticker';
  tickerWrap.appendChild(ticker);
  tvBar.append(controls, tickerWrap);

  document.body.append(dock, astroBtn, tvBar);
let idx = 0;
  let mode = 'kid';
  let voiceOn = false;
  let running = true;
  let autoTimer = null;
  let xPos = 24;
  let dir = 1;
  let lastFrame = performance.now();
  let lastSyncedKey = '';
  let photoIdx = 0;
  let activeRequestId = 0;
  const photoCache = new Map();

  function safeHttps(raw) {
    try {
      const u = new URL(String(raw || ''));
      return u.protocol === 'https:' ? u.href : '';
    } catch {
      return '';
    }
  }

  function setTalking(on) {
    astroBtn.classList.toggle('is-talking', Boolean(on));
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!voiceOn) {
      setTalking(true);
      setTimeout(() => setTalking(false), Math.min(4800, 1400 + text.length * 24));
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.rate = mode === 'kid' ? 1.0 : 1.06;
    u.onstart = () => setTalking(true);
    u.onend = () => setTalking(false);
    u.onerror = () => setTalking(false);
    window.speechSynthesis.speak(u);
  }

  function renderPhoto(item, list) {
    if (!list || !list.length) {
      imgStatus.textContent = 'No NASA photo found';
      realImg.style.display = 'none';
      imgStatus.style.display = 'flex';
      nextPhotoBtn.style.display = 'none';
      return;
    }
    const safeIndex = ((photoIdx % list.length) + list.length) % list.length;
    const picked = list[safeIndex];
    realImg.style.display = 'block';
    realImg.src = picked.url;
    imgLink.href = picked.url;
    imgStatus.style.display = 'none';
    metaTitle.textContent = picked.title || item.label;
    metaDesc.textContent = `${item.tag} • ${picked.credit}`;
    nextPhotoBtn.style.display = list.length > 1 ? 'inline-block' : 'none';
    nextPhotoBtn.textContent = `⟳ Photo ${safeIndex + 1}/${list.length}`;
  }

  async function loadRealPhoto(item) {
    const reqId = ++activeRequestId;
    photoIdx = 0;
    metaTitle.textContent = item.label;
    metaDesc.textContent = item.tag;
    if (photoCache.has(item.query)) {
      renderPhoto(item, photoCache.get(item.query));
      return;
    }
    realImg.style.display = 'none';
    imgStatus.textContent = 'Fetching real NASA photo...';
    imgStatus.style.display = 'flex';
    nextPhotoBtn.style.display = 'none';
    try {
      const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(item.query)}&media_type=image&page_size=12`;
      const res = await fetch(url);
      const data = await res.json();
      if (reqId !== activeRequestId) return;
      const items = Array.isArray(data?.collection?.items) ? data.collection.items : [];
      const toEntry = (it) => {
        const href = safeHttps(it?.links?.find((l) => l.href)?.href);
        if (!href) return null;
        const m = it.data?.[0] || {};
        const credit = [m.center || 'NASA', String(m.date_created || '').slice(0, 4)].filter(Boolean).join(' • ');
        return {
          url: href,
          title: String(m.title || item.label).slice(0, 56),
          rawTitle: String(m.title || ''),
          credit
        };
      };
      const all = items.map(toEntry).filter(Boolean);
      const clean = all.filter((e) => !BAD_TITLE_RE.test(e.rawTitle));
      const finalList = (clean.length ? clean : all).slice(0, 6);
      photoCache.set(item.query, finalList);
      renderPhoto(item, finalList);
    } catch {
      if (reqId !== activeRequestId) return;
      imgStatus.textContent = 'NASA archive offline right now';
    }
  }

  nextPhotoBtn.addEventListener('click', () => {
    const item = CATALOG[idx];
    const list = photoCache.get(item.query);
    if (!list || list.length < 2) return;
    photoIdx = (photoIdx + 1) % list.length;
    renderPhoto(item, list);
  });

  function showItem(newIdx, triggerSpeech) {
    idx = (newIdx + CATALOG.length) % CATALOG.length;
    const item = CATALOG[idx];
    const line = mode === 'kid' ? item.kid : item.pro;
    nowShowing.textContent = `NOW ON AIR: ${item.label.toUpperCase()} — ${item.tag}`;
    bText.textContent = line;
    ticker.textContent = `★ ${item.label} (${item.tag})   •   ${line}   •   LIVE TELESCOPE FEED: NASA / HUBBLE / JWST   •   TAP ANY GALAXY IN 3D FOR FACTS   `;
    loadRealPhoto(item);
    if (triggerSpeech) speakText(`${item.label}. ${line}`);
  }

  function toggleRun() {
    running = !running;
    astroBtn.classList.toggle('is-running', running);
    astroBtn.classList.toggle('is-presenting', !running);
    bRun.classList.toggle('active', running);
    bRun.textContent = running ? '🏃 Running' : '🎙 Presenting';
  }

  function toggleVoice() {
    voiceOn = !voiceOn;
    bVoice.classList.toggle('active', voiceOn);
    bVoice.textContent = voiceOn ? '🔊 Voice On' : '🔇 Voice Off';
    if (voiceOn) {
      speakText(bText.textContent);
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setTalking(false);
    }
  }

  function toggleAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      bAuto.classList.remove('active');
      bAuto.textContent = 'Auto TV';
    } else {
      bAuto.classList.add('active');
      bAuto.textContent = '■ Stop TV';
      autoTimer = setInterval(() => showItem(idx + 1, true), 12000);
    }
  }

  astroBtn.addEventListener('click', toggleRun);
  btnKid.addEventListener('click', () => {
    mode = 'kid';
    btnKid.classList.add('active');
    btnPro.classList.remove('active');
    showItem(idx, false);
  });
  btnPro.addEventListener('click', () => {
    mode = 'pro';
    btnPro.classList.add('active');
    btnKid.classList.remove('active');
    showItem(idx, false);
  });

  // Sync automatically when the 3D object info card opens/changes heading
  function syncFromOpenInfoCard() {
    const headings = document.querySelectorAll('h1, h2, h3, h4');
    for (const el of headings) {
      if (el.closest('#gx-tv-dock, #gx-tv-bar, #gx-astro-actor, header, nav, [class*="label" i]')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const txt = String(el.textContent || '').trim().toLowerCase();
      if (!txt || txt.length > 52) continue;
      const found = CATALOG.findIndex((it) => txt.includes(it.match));
      if (found !== -1) {
        const key = CATALOG[found].match;
        if (key !== lastSyncedKey) {
          lastSyncedKey = key;
          if (found !== idx) showItem(found, false);
        }
        return;
      }
    }
    lastSyncedKey = '';
  }

  const observer = new MutationObserver(() => {
    clearTimeout(syncFromOpenInfoCard._t);
    syncFromOpenInfoCard._t = setTimeout(syncFromOpenInfoCard, 120);
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(syncFromOpenInfoCard, 900);

  // Direct label click fallback
  document.addEventListener('click', (e) => {
    if (e.target.closest('#gx-tv-dock, #gx-tv-bar, #gx-astro-actor')) return;
    const raw = String(e.target?.textContent || '').trim().toLowerCase();
    if (!raw || raw.length > 60) return;
    const found = CATALOG.findIndex((it) => raw.includes(it.match));
    if (found !== -1) {
      lastSyncedKey = CATALOG[found].match;
      showItem(found, true);
    }
  });

  // Live Q&A on TV via /api/ask
  bForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = bInput.value.trim();
    if (!q) return;
    bInput.value = '';
    bSend.disabled = true;
    const item = CATALOG[idx];
    bText.textContent = `Checking live space feeds about "${q}"...`;
    setTalking(true);
    try {
      const res = await fetch((window.gxApiUrl ? window.gxApiUrl('/api/ask') : '/api/ask'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ object: item.label, type: item.tag, question: q, mode })
      });
      const data = await res.json();
      const msg = data.answer || data.error || 'Could not get an answer right now.';
      bText.textContent = msg;
      ticker.textContent = `★ LIVE Q&A: ${q}   •   ${msg}   •   `;
      speakText(msg);
    } catch {
      bText.textContent = 'Connection error reaching Galaxy X AI.';
      setTalking(false);
    } finally {
      bSend.disabled = false;
    }
  });

  function moveLoop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0.016);
    lastFrame = now;
    if (running && !document.body.classList.contains('gx-tv-min')) {
      const maxX = Math.max(80, window.innerWidth - 118);
      xPos += dir * 92 * dt;
      if (xPos >= maxX) { xPos = maxX; dir = -1; astroBtn.classList.add('facing-left'); }
      if (xPos <= 16) { xPos = 16; dir = 1; astroBtn.classList.remove('facing-left'); }
      astroBtn.style.left = `${xPos}px`;
    }
    requestAnimationFrame(moveLoop);
  }

  showItem(0, false);
  requestAnimationFrame(moveLoop);
})();