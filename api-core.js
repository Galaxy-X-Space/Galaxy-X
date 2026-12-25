const ALLOWED_STATUSES = new Set([
  'live',
  'cached',
  'stale',
  'unavailable',
  'simulated'
]);

function apiEnvelope({
  status = 'unavailable',
  source = 'unknown',
  isLive = false,
  simulated = false,
  updatedAt = null,
  data = null,
  error = null
} = {}) {
  const normalizedStatus = ALLOWED_STATUSES.has(status) ? status : 'unavailable';
  const isSimulated = Boolean(simulated || normalizedStatus === 'simulated');
  const envelope = {
    status: normalizedStatus,
    source: String(source || 'unknown'),
    isLive: Boolean(isLive && normalizedStatus === 'live' && !isSimulated),
    simulated: isSimulated,
    updatedAt: updatedAt || null,
    data
  };
  if (error) envelope.error = String(error);
  return envelope;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpsUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function cleanText(raw) {
  return String(raw ?? '')
    .replace(/^\s*Explanation:\s*/i, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

function createTimedCache(ttlMs, maxStaleMs = ttlMs * 6) {
  let entry = null;
  return {
    getFresh(now = Date.now()) {
      if (!entry) return null;
      return now - entry.savedAtMs < ttlMs ? entry : null;
    },
    getStale(now = Date.now()) {
      if (!entry) return null;
      return now - entry.savedAtMs < maxStaleMs ? entry : null;
    },
    set(value, updatedAt = new Date().toISOString(), now = Date.now()) {
      entry = { value, updatedAt, savedAtMs: now };
      return entry;
    },
    clear() {
      entry = null;
    }
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry(
  url,
  options = {},
  { timeoutMs = 10000, retries = 1, retryDelayMs = 500 } = {}
) {
  let lastError = null;
  const maxAttempts = Math.max(1, 1 + retries);

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!response.ok) {
        const err = new Error(`Upstream HTTP ${response.status}`);
        err.statusCode = response.status;
        const retryable = response.status === 429 || response.status >= 500;
        if (!retryable || attempt === maxAttempts) throw err;
        lastError = err;
        await sleep(retryDelayMs * attempt);
        continue;
      }

      return await response.json();
    } catch (err) {
      lastError = err;
      const nonRetryableHttp =
        err && typeof err.statusCode === 'number' && err.statusCode < 500 && err.statusCode !== 429;
      if (nonRetryableHttp || attempt === maxAttempts) throw err;
      await sleep(retryDelayMs * attempt);
    }
  }

  throw lastError || new Error('Request failed');
}

function parseApodResponse(rawList) {
  const items = Array.isArray(rawList) ? rawList : [rawList];
  const picked = items.find((item) => {
    if (!item || item.media_type !== 'image') return false;
    const imgUrl = safeHttpsUrl(item.hdurl);
    return Boolean(imgUrl && !imgUrl.toLowerCase().includes('nasa-logo'));
  });

  if (!picked) return null;

  const hdurl = safeHttpsUrl(picked.hdurl);
  return {
    date: String(picked.date || new Date().toISOString().slice(0, 10)),
    title: cleanText(picked.title) || 'NASA Space Photo',
    explanation: cleanText(picked.explanation),
    copyright: cleanText(picked.copyright || picked.credit) || 'NASA',
    alt: cleanText(picked.alt) || cleanText(picked.title) || 'NASA Astronomy Picture of the Day',
    media_type: 'image',
    url: hdurl,
    hdurl,
    page_url: safeHttpsUrl(picked.permalink || picked.url) || 'https://science.nasa.gov/apod/'
  };
}

function parseIssResponse(raw, { nowMs = Date.now(), maxAgeMs = 120000 } = {}) {
  const lat = Number(raw?.latitude);
  const lon = Number(raw?.longitude);
  const alt = Number(raw?.altitude);
  const vel = Number(raw?.velocity);
  const unixSec = Number(raw?.timestamp);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    !Number.isFinite(alt) ||
    !Number.isFinite(vel) ||
    !Number.isFinite(unixSec) ||
    unixSec <= 0
  ) {
    return null;
  }

  const tsMs = unixSec * 1000;
  const ageMs = nowMs - tsMs;
  const isFresh = ageMs <= maxAgeMs;
  const updatedAt = new Date(tsMs).toISOString();

  return apiEnvelope({
    status: isFresh ? 'live' : 'stale',
    source: 'wheretheiss.at',
    isLive: isFresh,
    simulated: false,
    updatedAt,
    data: {
      name: 'ISS',
      id: Number(raw.id) || 25544,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4)),
      altitude: Number(alt.toFixed(2)),
      velocity: Number(vel.toFixed(1)),
      visibility: cleanText(raw.visibility) || 'unknown',
      footprint: Number.isFinite(Number(raw.footprint)) ? Number(Number(raw.footprint).toFixed(1)) : null,
      units: 'kilometers',
      ageSeconds: Math.max(0, Math.round(ageMs / 1000))
    }
  });
}

function parseLaunchesResponse(raw) {
  const list = Array.isArray(raw?.results) ? raw.results : [];
  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rawImage = typeof item.image === 'string' ? item.image : item.image?.image_url;
      const rawVideos = Array.isArray(item.vidURLs)
        ? item.vidURLs
        : Array.isArray(item.vid_urls)
          ? item.vid_urls
          : [];
      const firstVideo = rawVideos
        .map((v) => safeHttpsUrl(typeof v === 'string' ? v : v?.url))
        .find(Boolean) || null;

      return {
        id: String(item.id || ''),
        name: cleanText(item.name) || 'Unnamed Launch',
        net: typeof item.net === 'string' ? item.net : null,
        statusName: cleanText(item.status?.name) || 'Status unconfirmed',
        statusAbbrev: cleanText(item.status?.abbrev) || 'TBD',
        agency: cleanText(item.launch_service_provider?.name) || 'Unknown agency',
        pad: cleanText(item.pad?.name) || null,
        location: cleanText(item.pad?.location?.name) || null,
        image: safeHttpsUrl(rawImage),
        webcastUrl: firstVideo
      };
    })
    .filter(Boolean);
}

module.exports = {
  apiEnvelope,
  escapeHtml,
  safeHttpsUrl,
  cleanText,
  createTimedCache,
  fetchJsonWithRetry,
  parseApodResponse,
  parseIssResponse,
  parseLaunchesResponse
};