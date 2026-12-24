 require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120
});
app.use('/api/', limiter);

app.use(express.static(path.join(__dirname, 'public')));

// 1. NASA Astronomy Picture of the Day (APOD)
app.get('/api/apod', async (req, res) => {
  const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
  try {
    const response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${apiKey}`);
    if (!response.ok) throw new Error('NASA API rate-limited');
    const data = await response.json();
    res.json({ ...data, source: 'NASA Live API' });
  } catch (err) {
    res.json({
      title: 'Earthrise (Standby View)',
      date: '1968-12-24',
      explanation: 'Apollo 8 astronaut Bill Anders photographed Earth rising over the lunar horizon. Galaxy X is showing this standby image because NASA\'s DEMO_KEY is temporarily rate-limited.',
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/NASA-Apollo8-Dec24-Earthrise.jpg',
      media_type: 'image',
      source: 'Standby'
    });
  }
});

// 2. Global Upcoming Rocket Launches (All Countries)
app.get('/api/launches', async (req, res) => {
  try {
    const response = await fetch('https://fdo.rocketlaunch.live/json/launches/next/6');
    if (!response.ok) throw new Error('Launch API unreachable');
    const data = await response.json();
    res.json({ source: 'RocketLaunch.Live', result: data.result || [] });
  } catch (err) {
    const now = Date.now();
    res.json({
      source: 'Mission Control Fallback',
      result: [
        {
          name: 'PSLV-C60 / SpaDeX Mission',
          provider: { name: 'ISRO' },
          vehicle: { name: 'PSLV-DL' },
          pad: { location: { name: 'Satish Dhawan Space Centre', country: 'India' } },
          t0: new Date(now + 1000 * 60 * 60 * 14).toISOString()
        },
        {
          name: 'Starlink Group Orbital Launch',
          provider: { name: 'SpaceX' },
          vehicle: { name: 'Falcon 9 Block 5' },
          pad: { location: { name: 'Cape Canaveral, Florida', country: 'USA' } },
          t0: new Date(now + 1000 * 60 * 60 * 28).toISOString()
        },
        {
          name: 'Artemis Support Payload Test',
          provider: { name: 'NASA' },
          vehicle: { name: 'SLS / Orion' },
          pad: { location: { name: 'Kennedy Space Center', country: 'USA' } },
          t0: new Date(now + 1000 * 60 * 60 * 52).toISOString()
        },
        {
          name: 'Ariane 6 Commercial Flight',
          provider: { name: 'ESA' },
          vehicle: { name: 'Ariane 62' },
          pad: { location: { name: 'Guiana Space Centre', country: 'French Guiana' } },
          t0: new Date(now + 1000 * 60 * 60 * 75).toISOString()
        },
        {
          name: 'H3-24S Earth Observation',
          provider: { name: 'JAXA' },
          vehicle: { name: 'H3' },
          pad: { location: { name: 'Tanegashima Space Center', country: 'Japan' } },
          t0: new Date(now + 1000 * 60 * 60 * 96).toISOString()
        },
        {
          name: 'Long March 5B Orbital Cargo',
          provider: { name: 'CNSA' },
          vehicle: { name: 'Long March 5B' },
          pad: { location: { name: 'Wenchang Space Launch Site', country: 'China' } },
          t0: new Date(now + 1000 * 60 * 60 * 118).toISOString()
        }
      ]
    });
  }
});

// 3. Live International Space Station (ISS) Tracker
app.get('/api/iss', async (req, res) => {
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
    if (!response.ok) throw new Error('ISS API unreachable');
    const data = await response.json();
    res.json({
      latitude: data.latitude.toFixed(4),
      longitude: data.longitude.toFixed(4),
      altitude: data.altitude.toFixed(1),
      velocity: data.velocity.toFixed(0),
      visibility: data.visibility,
      source: 'Live Telemetry'
    });
  } catch (err) {
    const t = Date.now() / 10000;
    res.json({
      latitude: (Math.sin(t) * 51.6).toFixed(4),
      longitude: (((t * 20) % 360) - 180).toFixed(4),
      altitude: '420.3',
      velocity: '27580',
      visibility: 'daylight',
      source: 'Simulated Orbit'
    });
  }
});
// 2. James Webb Space Telescope (JWST) API with 30-min Cache
let jwstCache = { data: null, timestamp: 0 };
const JWST_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

app.get('/api/jwst', async (req, res) => {
  const apiKey = process.env.JWST_API_KEY;
  if (!apiKey) {
    return res.json({
      source: 'Fallback (Add JWST_API_KEY in .env or Render)',
      body: []
    });
  }

  // Return cached data if less than 30 minutes old
  if (jwstCache.data && Date.now() - jwstCache.timestamp < JWST_CACHE_DURATION) {
    return res.json({ ...jwstCache.data, cached: true });
  }

  try {
    const response = await fetch('https://api.jwstapi.com/program/id/2734?page=1&perPage=10', {
      headers: { 'X-API-KEY': apiKey }
    });
    if (!response.ok) throw new Error('JWST API error: ' + response.status);
    const data = await response.json();
    jwstCache = { data, timestamp: Date.now() };
    res.json({ ...data, cached: false });
  } catch (err) {
    res.status(500).json({ error: err.message, body: [] });
  }
});
app.listen(PORT, () => {
  console.log(`Galaxy X Mission Control running at http://localhost:${PORT}`);
});