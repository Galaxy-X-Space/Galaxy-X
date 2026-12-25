const KNOWLEDGE_ENTRIES = [
  {
    title: 'Sun',
    category: 'Star',
    keywords: ['sun', 'solar', 'sol', 'star'],
    kid: 'The Sun is the glowing ball of hot gas at the center of our Solar System. It gives Earth light and warmth, and roughly 1.3 million Earths could fit inside it!',
    pro: 'A G2V main-sequence yellow dwarf star holding ~99.86% of the Solar System mass. Powered by proton-proton nuclear fusion in its ~15 million K core, converting hydrogen into helium.'
  },
  {
    title: 'Mercury',
    category: 'Planet',
    keywords: ['mercury'],
    kid: 'Mercury is the smallest planet and the closest one to the Sun. It has almost no air, so daytime is scorching hot and nighttime is freezing cold!',
    pro: 'Smallest terrestrial planet (~0.39 AU from the Sun) with a huge iron core, cratered surface, minimal exosphere, and extreme surface temperature swings (~-180 C to 430 C).'
  },
  {
    title: 'Venus',
    category: 'Planet',
    keywords: ['venus'],
    kid: 'Venus is Earth’s twin in size, but thick yellow clouds trap heat like a giant oven—making it the hottest planet in our Solar System!',
    pro: 'Terrestrial planet (~0.72 AU) shrouded in dense CO2 and sulfuric acid clouds. A runaway greenhouse effect holds surface temperatures near ~465 C, and it rotates retrograde.'
  },
  {
    title: 'Earth',
    category: 'Planet',
    keywords: ['earth', 'planet earth', 'world', 'home planet'],
    kid: 'Earth is our home planet—the only world we know with liquid oceans, breathable air, and living creatures!',
    pro: 'Densest Solar System planet (~1 AU) with plate tectonics, a protective dipolar magnetosphere, nitrogen-oxygen atmosphere, and ~71% liquid-water surface coverage.'
  },
  {
    title: 'Moon',
    category: 'Natural Satellite',
    keywords: ['moon', 'luna', 'lunar'],
    kid: 'The Moon is Earth’s rocky neighbor in the night sky. Its gravity gently pulls on Earth’s oceans to make daily high and low tides!',
    pro: 'Tidally locked natural satellite (~384,400 km average distance), likely formed from debris after a giant impact with early Earth (~4.5 billion years ago). Drives oceanic tides and stabilizes Earth’s axial tilt.'
  },
  {
    title: 'Mars',
    category: 'Planet',
    keywords: ['mars', 'red planet'],
    kid: 'Mars is called the Red Planet because its rocky ground is full of rusty iron dust. It has the tallest volcano in our Solar System, Olympus Mons!',
    pro: 'Cold desert terrestrial planet (~1.52 AU) with a thin CO2 atmosphere (~0.6% of Earth’s sea-level pressure), polar water/CO2 ice caps, Valles Marineris canyon, and Olympus Mons.'
  },
  {
    title: 'Jupiter',
    category: 'Gas Giant',
    keywords: ['jupiter', 'great red spot'],
    kid: 'Jupiter is the biggest planet in our Solar System—over 1,300 Earths could fit inside! It has a giant swirling storm called the Great Red Spot.',
    pro: 'Largest gas giant (~5.2 AU), composed mainly of hydrogen and helium. Exhibits rapid ~10-hour rotation, intense magnetosphere, banded cloud decks, and major Galilean moons (Io, Europa, Ganymede, Callisto).'
  },
  {
    title: 'Saturn',
    category: 'Gas Giant',
    keywords: ['saturn', 'saturn rings'],
    kid: 'Saturn is famous for its dazzling golden rings made of billions of floating chunks of ice and rock—some as small as dust and some as big as houses!',
    pro: 'Gas giant (~9.5 AU) with an expansive icy ring system, lowest mean density of any Solar System planet (~0.69 g/cm3), a hexagonal north polar jet stream, and large moons Titan and Enceladus.'
  },
  {
    title: 'Uranus',
    category: 'Ice Giant',
    keywords: ['uranus'],
    kid: 'Uranus is a chilly blue-green planet that spins lying almost completely on its side, rolling around the Sun like a marble!',
    pro: 'Ice giant (~19.2 AU) rich in water, ammonia, and methane ices with a ~98-degree axial tilt producing extreme seasonal cycles and faint narrow rings.'
  },
  {
    title: 'Neptune',
    category: 'Ice Giant',
    keywords: ['neptune'],
    kid: 'Neptune is the farthest main planet from the Sun, wrapped in deep-blue clouds with the fastest winds in our Solar System!',
    pro: 'Outermost ice giant (~30.1 AU) with supersonic zonal winds exceeding ~2,000 km/h, strong internal heat emission, and retrograde-orbiting moon Triton.'
  },
  {
    title: 'Pluto',
    category: 'Dwarf Planet',
    keywords: ['pluto', 'kuiper'],
    kid: 'Pluto is a small icy dwarf planet way out past Neptune with a bright heart-shaped plain made of frozen nitrogen!',
    pro: 'Kuiper Belt dwarf planet (~39.5 AU average distance) with a water-ice crust, nitrogen-ice glaciers (Sputnik Planitia), thin dynamic atmosphere, and large companion Charon.'
  },
  {
    title: 'Milky Way',
    category: 'Galaxy',
    keywords: ['milky way', 'our galaxy', 'sagittarius a'],
    kid: 'The Milky Way is our giant home galaxy—a sparkling pinwheel holding hundreds of billions of stars, including our Sun!',
    pro: 'Barred spiral galaxy (~100,000+ ly diameter, ~100-400 billion stars). The Solar System sits on the Orion Spur ~26,000 ly from central supermassive black hole Sagittarius A* (~4 million solar masses).'
  },
  {
    title: 'Andromeda (M31)',
    category: 'Galaxy',
    keywords: ['andromeda', 'm31'],
    kid: 'Andromeda is our giant next-door neighbor galaxy! It is packed with roughly a trillion stars and is slowly drifting closer to the Milky Way.',
    pro: 'Largest Local Group spiral galaxy (~2.5 million ly away), approaching the Milky Way at ~110 km/s toward a projected merger in roughly ~4.5 billion years.'
  },
  {
    title: 'Black Hole',
    category: 'Compact Object',
    keywords: ['black hole', 'event horizon', 'm87', 'ton 618', 'quasar', 'singularity'],
    kid: 'A black hole is a spot in space where gravity pulls so strongly that nothing—not even a beam of light—can escape once it crosses the edge!',
    pro: 'Region of spacetime bounded by an event horizon where gravity prevents light from escaping. Includes stellar-mass remnants, supermassive galactic cores (e.g., Sgr A*, M87*), and bright accretion-powered quasars (e.g., TON 618).'
  },
  {
    title: 'Nebula',
    category: 'Deep Space',
    keywords: ['nebula', 'orion nebula', 'carina', 'pillars of creation', 'star nursery'],
    kid: 'A nebula is a giant glowing cloud of gas and dust in space. Many nebulae work like cosmic nurseries where brand-new baby stars are born!',
    pro: 'Interstellar cloud of ionized gas, molecular hydrogen, and cosmic dust. Includes H II star-forming emission regions (Orion, Carina), reflection nebulae, planetary nebulae, and supernova remnants.'
  },
  {
    title: 'Exoplanet',
    category: 'Planet',
    keywords: ['exoplanet', 'habitable zone', 'goldilocks', 'trappist'],
    kid: 'An exoplanet is a planet that orbits a different star far away from our Sun! Scientists hunt for ones that might be just right for liquid water.',
    pro: 'Planet outside the Solar System, detected mainly via transit photometry and radial velocity. Habitability assessments focus on stellar irradiation, atmospheric retention, and orbital stability.'
  },

{
    title: 'International Space Station (ISS)',
    category: 'Space Station',
    keywords: ['iss', 'space station', 'orbital lab', 'cupola'],
    kid: 'The ISS is a giant flying science house circling Earth! Astronauts live and work up there floating in space and watch roughly 16 sunrises and sunsets every single day.',
    pro: 'Modular low Earth orbit laboratory (~408-432 km altitude, ~7.66 km/s or ~27,540 km/h, ~92-minute orbit). Operated by five partner agencies: NASA, Roscosmos, ESA, JAXA, and CSA, with a target decommission date of 2030.'
  },
  {
    title: 'Artemis II',
    category: 'Moon Mission',
    keywords: ['artemis', 'artemis ii', 'artemis 2', 'orion', 'integrity', 'sls'],
    kid: 'In April 2026, Artemis II flew four astronauts all the way around the Moon and safely splashed down back on Earth inside a spacecraft named Integrity!',
    pro: 'First crewed flight of NASA’s SLS rocket and Orion spacecraft (CM-003 Integrity), launched April 1, 2026 and splashed down April 11, 2026 UTC after a ~9-day lunar flyby passing ~6,545 km from the Moon.'
  },
  {
    title: 'James Webb Space Telescope (JWST)',
    category: 'Telescope',
    keywords: ['jwst', 'webb', 'james webb', 'infrared telescope'],
    kid: 'Webb is a giant golden space mirror far beyond the Moon! It sees invisible heat light called infrared to peek at the very first galaxies and baby stars.',
    pro: 'Launched December 25, 2021, with a 6.5 m segmented primary mirror in a halo orbit around the Sun-Earth L2 point (~1.5 million km away). Observes from ~0.6 to 28.5 micrometers across near- and mid-infrared bands.'
  },
  {
    title: 'Hubble Space Telescope',
    category: 'Telescope',
    keywords: ['hubble', 'hst'],
    kid: 'Hubble has floated above Earth’s clouds since 1990, snapping famous crystal-clear pictures of glowing galaxies, nebulae, and planets!',
    pro: '2.4 m space observatory (launched April 1990) imaging ultraviolet, visible, and near-infrared light. Orbits at roughly 468-475 km altitude (~94-minute period) as of late 2026, slowly decaying without a reboost.'
  },
  {
    title: 'Nancy Grace Roman Space Telescope',
    category: 'Telescope',
    keywords: ['roman', 'nancy grace roman', 'roman telescope'],
    kid: 'NASA’s newest wide-view space telescope launched in August 2026 to take huge panorama snapshots of stars, planets, and distant galaxies!',
    pro: 'Wide-field space observatory launched August 30, 2026, serving alongside JWST as a successor mission to Hubble.'
  },
  {
    title: 'ISRO (India)',
    category: 'Space Agency',
    keywords: ['isro', 'india', 'gaganyaan', 'chandrayaan', 'aditya', 'sriharikota', 'navic', 'pslv', 'gslv'],
    kid: 'ISRO is India’s space agency! After landing Chandrayaan-3 near the Moon’s south pole and watching the Sun with Aditya-L1, it is building the Gaganyaan spaceship to fly Indian astronauts.',
    pro: 'Indian Space Research Organisation. Highlights include Chandrayaan-3, Aditya-L1 (halo orbit at Sun-Earth L1), and 2026 launches GSLV-F17/EOS-05 and GSLV-F18/NVS-03. As of December 2026, Gaganyaan’s first uncrewed flight (G1) is targeted for Q1 2027, with first crewed flight (H1) scheduled for 2028.'
  },
  {
    title: 'SpaceX Starship',
    category: 'Rocket',
    keywords: ['spacex', 'starship', 'super heavy', 'falcon 9', 'starbase', 'raptor'],
    kid: 'Starship is a giant reusable rocket! In December 2026, a launch tower at Starbase caught both the huge booster and the spaceship itself right out of the sky.',
    pro: 'Fully reusable two-stage super-heavy launch system. On Flight 16 (December 21-22, 2026), SpaceX achieved the first full recovery of an orbital rocket—catching both the Super Heavy booster (B23) and upper stage Ship 43 with tower arms at Starbase while deploying 24 Starlink V3 satellites.'
  },
  {
    title: 'ESA (Europe)',
    category: 'Space Agency',
    keywords: ['esa', 'european space agency', 'proba-3', 'proba 3', 'europe'],
    kid: 'ESA brings European countries together to explore space—it builds the power module for NASA’s Orion Moon ship and even flies twin satellites that make artificial solar eclipses!',
    pro: 'European Space Agency. Major efforts include the European Service Module powering Orion on Artemis II, ISS partnership, and Proba-3, a twin-spacecraft formation-flying solar coronagraph mission.'
  },
  {
    title: 'CNSA (China)',
    category: 'Space Agency',
    keywords: ['cnsa', 'china', 'tiangong'],
    kid: 'CNSA is China’s space agency, running the Tiangong space station where astronauts live and do science experiments above Earth!',
    pro: 'China National Space Administration / China Manned Space program, operating the modular Tiangong space station in low Earth orbit while advancing crewed lunar exploration.'
  },
  {
    title: 'Light-Year',
    category: 'Science Term',
    keywords: ['light-year', 'light year', 'speed of light', 'distance in space'],
    kid: 'A light-year is how far a beam of light zooms in one whole year—about 9.5 trillion kilometers! Even though it has "year" in the name, it measures distance, not time.',
    pro: 'Astronomical unit of distance equal to the distance light travels in vacuum in one Julian year (~9.461 trillion km, or ~63,241 AU).'
  },
  {
    title: 'Asteroid & Comet',
    category: 'Small Body',
    keywords: ['asteroid', 'comet', 'meteor', 'meteorite', 'neo'],
    kid: 'Asteroids are space rocks, while comets are giant dirty snowballs that sprout glowing tails when they swing close to the Sun!',
    pro: 'Asteroids are mostly rocky/metallic remnants concentrated in the main belt and near-Earth populations; comets contain volatile ices that sublimate near the Sun to form a coma and ion/dust tails.'
  },
  {
    title: 'Supernova',
    category: 'Stellar Event',
    keywords: ['supernova', 'star explosion', 'neutron star', 'pulsar'],
    kid: 'When a giant star runs out of fuel, it explodes in a blinding flash called a supernova—scattering the ingredients that build new planets and even us!',
    pro: 'Catastrophic stellar explosion triggered either by core collapse in a massive star (leaving a neutron star or black hole) or runaway fusion on an accreting white dwarf (Type Ia).'
  },
  {
    title: 'Solar Flare & Space Weather',
    category: 'Space Weather',
    keywords: ['solar flare', 'cme', 'coronal mass ejection', 'aurora', 'space weather', 'geomagnetic'],
    kid: 'When the Sun sneezes out bursts of energy and glowing particles, Earth’s magnetic shield catches them and paints colorful dancing auroras near the poles!',
    pro: 'Solar flares release sudden electromagnetic radiation, while coronal mass ejections (CMEs) launch magnetized plasma clouds that can trigger geomagnetic storms, auroras, and satellite or radio disruptions.'
  },
  {
    title: 'Gravity & Orbit',
    category: 'Physics',
    keywords: ['gravity', 'orbit', 'zero gravity', 'microgravity', 'escape velocity'],
    kid: 'Orbiting is like throwing a ball sideways so fast that as gravity pulls it down, Earth curves away beneath it—so it keeps falling around Earth forever!',
    pro: 'An orbit is a curved free-fall trajectory balancing tangential velocity against gravitational acceleration. Microgravity on stations like the ISS arises from continuous free fall, not absence of gravity.'
  }
];

function normalizeText(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findKnowledgeMatches(query, maxResults = 3) {
  const q = normalizeText(query);
  if (!q) return [];
  const words = new Set(q.split(' ').filter((w) => w.length > 2));

  const scored = KNOWLEDGE_ENTRIES.map((entry) => {
    let score = 0;
    const titleNorm = normalizeText(entry.title);
    if (q.includes(titleNorm)) score += 10;

    for (const kw of entry.keywords) {
      const kNorm = normalizeText(kw);
      if (!kNorm) continue;
      if (kNorm.includes(' ') || kNorm.includes('-')) {
        if (q.includes(kNorm)) score += 8;
      } else {
        const re = new RegExp(`\\b${kNorm}\\b`, 'i');
        if (re.test(q)) score += 6;
        else if (words.has(kNorm)) score += 3;
      }
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults).map((item) => item.entry);
}

function getKnowledgeReply(query, mode = 'kid') {
  const matches = findKnowledgeMatches(query, 1);
  if (!matches.length) return null;
  const best = matches[0];
  return mode === 'pro' ? best.pro : best.kid;
}

function formatKnowledgeContext(query, mode = 'kid') {
  const matches = findKnowledgeMatches(query, 3);
  if (!matches.length) return '';
  return matches
    .map((m) => `- ${m.title} (${m.category}): ${mode === 'pro' ? m.pro : m.kid}`)
    .join('\n');
}

module.exports = {
  KNOWLEDGE_ENTRIES,
  findKnowledgeMatches,
  getKnowledgeReply,
  formatKnowledgeContext
};