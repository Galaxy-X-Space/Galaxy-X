 require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

function getInlineScriptHashes() {
  const candidates = [
    path.join(__dirname, 'public', 'index.html'),
    path.join(__dirname, 'public', 'sky.html'),
    path.join(__dirname, 'public', 'earth.html'),
    path.join(__dirname, 'mobile', 'index.html'),
    path.join(__dirname, 'mobile', 'sky.html'),
    path.join(__dirname, 'mobile', 'earth.html')
  ];
  const hashes = new Set();
  const inlineScriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

  for (const filePath of candidates) {
    try {
      const html = fs.readFileSync(filePath, 'utf8');
      let match;
      while ((match = inlineScriptRe.exec(html)) !== null) {
        const content = match[1];
        if (!content) continue;
        const normalized = content.replace(/\r\n/g, '\n');
        const digest = crypto.createHash('sha256').update(normalized, 'utf8').digest('base64');
        hashes.add(`'sha256-${digest}'`);
      }
    } catch {
      // Skip missing HTML files
    }
  }
  return Array.from(hashes);
}

const inlineScriptHashes = getInlineScriptHashes();
const { getKnowledgeReply, formatKnowledgeContext } = require('./ai-knowledge');
const { GoogleGenAI } = require('@google/genai');

let cachedGenAiClient = null;
let cachedGenAiKey = '';
function getGenAiClient(apiKey) {
  if (!cachedGenAiClient || cachedGenAiKey !== apiKey) {
    cachedGenAiClient = new GoogleGenAI({ apiKey });
    cachedGenAiKey = apiKey;
  }
  return cachedGenAiClient;
}

const {
  apiEnvelope,
  createTimedCache,
  fetchJsonWithRetry,
  parseApodResponse,
  parseIssResponse,
  parseLaunchesResponse
} = require('./api-core');

const app = express();
app.use(express.json({ limit: '16kb' }));
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);

const ALLOWED_ORIGINS = new Set(
  [
    'https://galaxy-x-8unm.onrender.com',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    ...(process.env.ALLOWED_ORIGINS || '').split(',')
  ]
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
);

function isLocalLanOrigin(origin) {
  if (process.env.NODE_ENV === 'production') return false;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    return false;
  } catch {
    return false;
  }
}

app.use(
  helmet({
    contentSecurityPolicy: {
      reportOnly: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          'https://cdn.jsdelivr.net',
          'https://unpkg.com',
          'blob:',
          ...inlineScriptHashes
        ],
        workerSrc: ["'self'", 'blob:'],
        childSrc: ["'self'", 'blob:'],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
          'https://unpkg.com'
        ],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: [
          "'self'",
          'https://cdn.jsdelivr.net',
          'https://unpkg.com',
          'https://server.arcgisonline.com',
          'https://s3.amazonaws.com',
          'https://tile.openstreetmap.org',
          'https://nominatim.openstreetmap.org',
          'https://tiles.openfreemap.org',
          'https://api.wheretheiss.at',
          'https://images-api.nasa.gov',
          'https://science.nasa.gov',
          'https://ll.thespacedevs.com',
          'https://lldev.thespacedevs.com'
        ],
        frameSrc: ["'self'", 'https://www.youtube-nocookie.com', 'https://www.youtube.com'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
      }
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  })
);

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? origin.replace(/\/+$/, '') : '';
      if (!origin || ALLOWED_ORIGINS.has(normalized) || isLocalLanOrigin(normalized)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST']
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600
});
app.use('/api/', limiter);

const publicDir = path.join(__dirname, 'public');
const mobileDir = path.join(__dirname, 'mobile');
const publicStatic = express.static(publicDir);
const mobileStatic = express.static(mobileDir);
const vendorStatic = express.static(path.join(publicDir, 'vendor'));

function isMobileRequest(req) {
  const ua = String(req.headers['user-agent'] || '');
  return /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

// Shared vendor bundle + direct preview links for any screen: /mobile and /pc
app.use('/vendor', vendorStatic);
app.use('/mobile', mobileStatic);
app.use('/pc', publicStatic);

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.vary('User-Agent');
  return isMobileRequest(req)
    ? mobileStatic(req, res, next)
    : publicStatic(req, res, next);
});

app.get('/api/health', (req, res) => {
  res.json(
    apiEnvelope({
      status: 'live',
      source: 'galaxy-x-server',
      isLive: true,
      updatedAt: new Date().toISOString(),
      data: {
        uptimeSeconds: Math.round(process.uptime()),
        aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
        nasaKeyConfigured: Boolean((process.env.NASA_API_KEY || '').trim())
      }
    })
  );
});

// 1. NASA Astronomy Picture of the Day (APOD)
const apodCache = createTimedCache(60 * 60 * 1000, 24 * 60 * 60 * 1000);

app.get('/api/apod', async (req, res) => {
  const fresh = apodCache.getFresh();
  if (fresh) {
    return res.json({
      ...fresh.value,
      ...apiEnvelope({
        status: 'cached',
        source: 'science.nasa.gov',
        isLive: false,
        updatedAt: fresh.updatedAt,
        data: fresh.value
      })
    });
  }

  try {
    const raw = await fetchJsonWithRetry(
      'https://science.nasa.gov/wp-json/wp/v2/apod-basic?page=1&per_page=5',
      { headers: { Accept: 'application/json', 'User-Agent': 'GalaxyX/1.0' } },
      { timeoutMs: 12000, retries: 1 }
    );
    const parsed = parseApodResponse(raw);
    if (!parsed) throw new Error('No image entry in APOD response');

    const updatedAt = new Date().toISOString();
    apodCache.set(parsed, updatedAt);
    return res.json({
      ...parsed,
      ...apiEnvelope({
        status: 'live',
        source: 'science.nasa.gov',
        isLive: true,
        updatedAt,
        data: parsed
      })
    });
  } catch (err) {
    const stale = apodCache.getStale();
    if (stale) {
      return res.json({
        ...stale.value,
        ...apiEnvelope({
          status: 'stale',
          source: 'science.nasa.gov-cache',
          isLive: false,
          updatedAt: stale.updatedAt,
          data: stale.value,
          error: 'NASA APOD temporarily unreachable; showing last verified photo.'
        })
      });
    }
    return res.status(503).json(
      apiEnvelope({
        status: 'unavailable',
        source: 'science.nasa.gov',
        isLive: false,
        updatedAt: null,
        data: null,
        error: `NASA APOD unavailable (${err.message}).`
      })
    );
  }
});

// 2. Global Upcoming Rocket Launches (All Countries)
const launchesCache = createTimedCache(10 * 60 * 1000, 2 * 60 * 60 * 1000);

function toDashboardLaunches(items) {
  return items.map((item) => {
    const parts = String(item.name || '').split('|');
    const vehicleName = parts.length > 1 ? parts[0].trim() : 'TBD';
    const missionName = parts.length > 1 ? parts.slice(1).join('|').trim() : item.name;
    return {
      id: item.id,
      name: missionName || item.name,
      provider: { name: item.agency || 'Unknown agency' },
      vehicle: { name: vehicleName },
      pad: { location: { name: item.location || item.pad || 'Location unconfirmed' } },
      t0: item.net,
      status: item.statusName,
      statusAbbrev: item.statusAbbrev,
      image: item.image,
      webcastUrl: item.webcastUrl
    };
  });
}

app.get('/api/launches', async (req, res) => {
  const fresh = launchesCache.getFresh();
  if (fresh) {
    return res.json({
      result: fresh.value.dashboardLaunches,
      ...apiEnvelope({
        status: 'cached',
        source: fresh.value.source,
        isLive: false,
        updatedAt: fresh.updatedAt,
        data: fresh.value.launches
      })
    });
  }

  const base = (process.env.LAUNCH_API_BASE || 'https://ll.thespacedevs.com').replace(/\/+$/, '');
  const sourceLabel = base.includes('lldev') ? 'lldev.thespacedevs.com' : 'll.thespacedevs.com';

  try {
    const raw = await fetchJsonWithRetry(
      `${base}/2.3.0/launches/upcoming/?limit=10&mode=normal&ordering=net`,
      { headers: { Accept: 'application/json', 'User-Agent': 'GalaxyX/1.0' } },
      { timeoutMs: 12000, retries: 1 }
    );
    const launches = parseLaunchesResponse(raw);
    const dashboardLaunches = toDashboardLaunches(launches);
    const updatedAt = new Date().toISOString();
    launchesCache.set({ launches, dashboardLaunches, source: sourceLabel }, updatedAt);
    return res.json({
      result: dashboardLaunches,
      ...apiEnvelope({
        status: 'live',
        source: sourceLabel,
        isLive: true,
        updatedAt,
        data: launches
      })
    });
  } catch (err) {
    const stale = launchesCache.getStale();
    if (stale) {
      return res.json({
        result: stale.value.dashboardLaunches,
        ...apiEnvelope({
          status: 'stale',
          source: `${sourceLabel}-cache`,
          isLive: false,
          updatedAt: stale.updatedAt,
          data: stale.value.launches,
          error: 'Launch feed temporarily unavailable; showing last verified schedule.'
        })
      });
    }
    return res.status(503).json({
      result: [],
      ...apiEnvelope({
        status: 'unavailable',
        source: sourceLabel,
        isLive: false,
        updatedAt: null,
        data: [],
        error: `Upcoming launch feed unavailable (${err.message}).`
      })
    });
  }
});

// 3. Live International Space Station (ISS) Tracker
// 10s fresh cache + 30m stale fallback + single-flight deduplication to avoid upstream throttling
const issCache = createTimedCache(10 * 1000, 30 * 60 * 1000);
let issInFlight = null;

function toDashboardIss(d) {
  return {
    latitude: d.latitude.toFixed(4),
    longitude: d.longitude.toFixed(4),
    altitude: d.altitude.toFixed(1),
    velocity: d.velocity.toFixed(0),
    visibility: d.visibility
  };
}

async function fetchLiveIssPayload() {
  if (issInFlight) return issInFlight;
  issInFlight = (async () => {
    const raw = await fetchJsonWithRetry(
      'https://api.wheretheiss.at/v1/satellites/25544',
      { headers: { Accept: 'application/json', 'User-Agent': 'GalaxyX/1.0' } },
      { timeoutMs: 10000, retries: 2, retryDelayMs: 700 }
    );
    const envelope = parseIssResponse(raw);
    if (!envelope) throw new Error('Invalid ISS telemetry payload');

    const payload = {
      ...toDashboardIss(envelope.data),
      ...envelope
    };
    issCache.set(payload, envelope.updatedAt);
    return payload;
  })();

  try {
    return await issInFlight;
  } finally {
    issInFlight = null;
  }
}

app.get('/api/iss', async (req, res) => {
  const fresh = issCache.getFresh();
  if (fresh) return res.json(fresh.value);

  try {
    const payload = await fetchLiveIssPayload();
    return res.json(payload);
  } catch (err) {
    const stale = issCache.getStale();
    if (stale) {
      return res.json({
        ...toDashboardIss(stale.value.data),
        ...apiEnvelope({
          status: 'stale',
          source: 'wheretheiss.at-cache',
          isLive: false,
          updatedAt: stale.updatedAt,
          data: stale.value.data,
          error: 'ISS telemetry temporarily unreachable; showing last verified reading.'
        })
      });
    }
    return res.status(503).json(
      apiEnvelope({
        status: 'unavailable',
        source: 'wheretheiss.at',
        isLive: false,
        updatedAt: null,
        data: null,
        error: `ISS telemetry unavailable (${err.message}).`
      })
    );
  }
});

// 4. James Webb Space Telescope (JWST) API with 30-min Cache
let jwstCache = { data: null, timestamp: 0 };
const JWST_CACHE_DURATION = 30 * 60 * 1000;

app.get('/api/jwst', async (req, res) => {
  const apiKey = process.env.JWST_API_KEY;
  if (!apiKey) {
    return res.json({
      source: 'Fallback (Add JWST_API_KEY in .env or Render)',
      body: []
    });
  }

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

// 5. Rate-limited AI Q&A route (keeps API key strictly server-side in .env / Render)
const askHits = new Map();
app.post('/api/ask', async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'local';
  const now = Date.now();
  if (askHits.size > 500) {
    for (const [k, times] of askHits) {
      if (!times.some((t) => now - t < 60000)) askHits.delete(k);
    }
  }
  const recent = (askHits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 12) {
    return res.status(429).json({ error: 'Slow down a bit—try again in a minute.' });
  }
  recent.push(now);
  askHits.set(ip, recent);

  const objectName = String(req.body?.object || 'Space').slice(0, 80);
  const objectType = String(req.body?.type || 'Object').slice(0, 80);
  const question = String(req.body?.question || '').trim().slice(0, 240);
  if (!question) {
    return res.status(400).json({ error: 'Please enter a question.' });
  }

  const rawMode = String(req.body?.mode || 'kid').toLowerCase();
  const mode = rawMode === 'pro' ? 'pro' : rawMode === 'student' ? 'student' : 'kid';
  const localReply = getKnowledgeReply(question, mode);
  const knowledgeContext = formatKnowledgeContext(`${question} ${objectName}`, mode);

  const key = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  if (!key) {
    if (localReply) {
      return res.json({ answer: localReply, source: 'knowledge' });
    }
    return res.status(503).json({
      error: 'Set GEMINI_API_KEY in Render Environment.'
    });
  }

  try {
    const styleGuide =
      mode === 'pro'
        ? 'Answer in 3-5 clear, technically precise sentences. Today is late December 2026; use past tense for completed 2026 missions such as Artemis II.'
        : mode === 'student'
          ? 'Answer in 3-5 clear high-school level sentences explaining the key physics or engineering. Today is late December 2026; use past tense for completed 2026 missions such as Artemis II.'
          : 'Answer in 3-4 simple, accurate, kid-friendly sentences. Today is late December 2026; use past tense for completed 2026 missions such as Artemis II.';
    const contextBlock = knowledgeContext
      ? `\nVerified Galaxy X reference notes:\n${knowledgeContext}\n`
      : '';
    const ai = getGenAiClient(key);
    const interaction = await ai.interactions.create(
      {
        model,
        system_instruction: `${styleGuide}${contextBlock}`,
        input: `Topic: ${objectName} (${objectType})\nQuestion: ${question}`,
        store: false
      },
      { timeout_ms: 30000 }
    );

    const hasErrors = Array.isArray(interaction?.errors) && interaction.errors.length > 0;
    if (hasErrors || (interaction?.status && interaction.status !== 'completed')) {
      console.error('Gemini interaction status:', interaction?.status, model, interaction?.errors);
      if (localReply) {
        return res.json({ answer: localReply, source: 'knowledge' });
      }
      return res.status(502).json({
        error: `AI service returned status ${interaction?.status || 'error'}. Check Render GEMINI_MODEL and GEMINI_API_KEY.`
      });
    }

    const answer = typeof interaction?.output_text === 'string'
      ? interaction.output_text.trim()
      : '';

    if (!answer) {
      if (localReply) {
        return res.json({ answer: localReply, source: 'knowledge' });
      }
      return res.status(502).json({ error: 'Empty AI response. Try again.' });
    }

    return res.json({ answer, source: 'gemini' });
  } catch (err) {
    const status = Number(err?.status || err?.statusCode || 0);
    console.error('Gemini request failed:', status || err?.name, model, err?.message);
    if (localReply) {
      return res.json({ answer: localReply, source: 'knowledge' });
    }
    const isTimeout =
      err?.name === 'TimeoutError' ||
      err?.name === 'AbortError' ||
      /timeout|timed out|aborted/i.test(String(err?.message || ''));
    return res.status(isTimeout ? 504 : 502).json({
      error: isTimeout
        ? 'AI took too long to reply (30s). Please try again.'
        : 'Could not reach AI service right now.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Galaxy X Mission Control running at http://localhost:${PORT}`);
});
