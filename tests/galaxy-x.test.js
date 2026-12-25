const test = require('node:test');
const assert = require('node:assert/strict');
const {
  apiEnvelope,
  escapeHtml,
  safeHttpsUrl,
  cleanText,
  parseApodResponse,
  parseIssResponse,
  parseLaunchesResponse
} = require('../api-core');
const knowledge = require('../ai-knowledge');

test('apiEnvelope never marks cached, stale, simulated, or unavailable as live', () => {
  for (const status of ['cached', 'stale', 'simulated', 'unavailable']) {
    const res = apiEnvelope({ status, isLive: true, source: 'test', data: {} });
    assert.equal(res.isLive, false);
  }
  const sim = apiEnvelope({ status: 'live', simulated: true, isLive: true, source: 'sim' });
  assert.equal(sim.isLive, false);
  assert.equal(sim.simulated, true);

  const live = apiEnvelope({ status: 'live', isLive: true, source: 'nasa', updatedAt: '2026-12-25T00:00:00Z' });
  assert.equal(live.isLive, true);
  assert.equal(live.simulated, false);
});

test('escapeHtml neutralizes tags and attribute quotes', () => {
  const out = escapeHtml(`<img src=x onerror="alert('xss')">`);
  assert.equal(out.includes('<'), false);
  assert.equal(out.includes('"'), false);
  assert.equal(out.includes("'"), false);
});

test('safeHttpsUrl allows only https URLs', () => {
  assert.equal(safeHttpsUrl('https://science.nasa.gov/apod/'), 'https://science.nasa.gov/apod/');
  assert.equal(safeHttpsUrl('http://example.com'), null);
  assert.equal(safeHttpsUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpsUrl('not-a-url'), null);
});

test('cleanText strips HTML tags and Explanation prefix', () => {
  const out = cleanText('Explanation: <a href="https://x.com">Hello</a> &amp; <b>world</b>');
  assert.equal(out, 'Hello & world');
});

test('parseApodResponse skips videos and uses hdurl instead of page url', () => {
  const parsed = parseApodResponse([
    { media_type: 'video', url: 'https://youtube.com/watch?v=abc', hdurl: '' },
    {
      date: '2026-12-25',
      media_type: 'image',
      title: '<b>M31</b>',
      explanation: 'Explanation: Andromeda <a href="#">spiral</a>.',
      url: 'https://science.nasa.gov/image-article/apod-m31/',
      hdurl: 'https://assets.science.nasa.gov/dynamicimage/m31.jpg',
      permalink: 'https://science.nasa.gov/image-article/apod-m31/'
    }
  ]);
  assert.ok(parsed);
  assert.equal(parsed.title, 'M31');
  assert.equal(parsed.explanation, 'Andromeda spiral.');
  assert.equal(parsed.url, 'https://assets.science.nasa.gov/dynamicimage/m31.jpg');
});

test('parseIssResponse marks old timestamps as stale and rejects bad payloads', () => {
  assert.equal(parseIssResponse({ latitude: 'bad' }), null);

  const nowMs = Date.UTC(2026, 11, 25, 12, 0, 0);
  const fresh = parseIssResponse(
    { id: 25544, latitude: 12.34, longitude: 56.78, altitude: 420.1, velocity: 27580.4, timestamp: nowMs / 1000 - 15 },
    { nowMs }
  );
  assert.equal(fresh.status, 'live');
  assert.equal(fresh.isLive, true);

  const stale = parseIssResponse(
    { id: 25544, latitude: 12.34, longitude: 56.78, altitude: 420.1, velocity: 27580.4, timestamp: nowMs / 1000 - 300 },
    { nowMs }
  );
  assert.equal(stale.status, 'stale');
  assert.equal(stale.isLive, false);
});

test('parseLaunchesResponse returns empty list without fabricating launches', () => {
  assert.deepEqual(parseLaunchesResponse({ results: [] }), []);
  const out = parseLaunchesResponse({
    results: [
      {
        id: 'l-1',
        name: 'Falcon 9 | Test',
        net: '2027-01-10T12:00:00Z',
        status: { name: 'Go for Launch', abbrev: 'Go' },
        launch_service_provider: { name: 'SpaceX' },
        image: { image_url: 'https://images.example.com/f9.jpg' },
        vidURLs: [{ url: 'javascript:alert(1)' }, { url: 'https://youtube.com/watch?v=12345678901' }]
      }
    ]
  });
  assert.equal(out.length, 1);
  assert.equal(out[0].image, 'https://images.example.com/f9.jpg');
  assert.equal(out[0].webcastUrl, 'https://youtube.com/watch?v=12345678901');
});

test('ai-knowledge matches Artemis II in both kid and pro modes', () => {
  assert.ok(knowledge.KNOWLEDGE_ENTRIES.length >= 20);
  const kid = knowledge.getKnowledgeReply('What is Artemis II?', 'kid');
  const pro = knowledge.getKnowledgeReply('What is Artemis II?', 'pro');
  assert.ok(kid && kid.toLowerCase().includes('artemis'));
  assert.ok(pro && pro.toLowerCase().includes('integrity'));
  assert.equal(knowledge.getKnowledgeReply('zzzznonexistentterm', 'kid'), null);
});