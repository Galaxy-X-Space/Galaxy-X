(() => {
  if (document.getElementById('gx-live-video-box')) return;

  const FEEDS = [
    { id: '1NnJYU17ulc', label: 'NASA ISS HD', badge: 'LIVE 24/7', note: 'Official NASA Harmony module external camera' },
    { id: '-7rurBIgjgw', label: 'NASA ISS Cam', badge: 'LIVE 24/7', note: 'Official NASA inside & Earth-view stream' },
    { id: 'fO9e9jnhYK8', label: 'Sen 4K Earth', badge: 'LIVE 24/7', note: 'SpaceTV-1 4K Earth view from the ISS' },
    { id: '0ZozwjqRTt4', label: 'Spacewalk 102', badge: 'REPLAY', note: 'NASA U.S. Spacewalk 102 (Dec 24, 2026)' },
    { id: 'Mx-Z-yyhORk', label: 'SpaceX Starship', badge: 'REPLAY', note: 'Starship Flight 16 launch & catch attempt' },
    { id: '6d5lKS8qVe4', label: 'ISRO GSLV-F17', badge: 'REPLAY', note: 'ISRO GSLV-F17 / EOS-05 launch (Sriharikota)' },
    { id: 'v2BspU8V0sE', label: 'ESA Artemis II', badge: 'REPLAY', note: 'ESA highlight: Artemis II journey to the Moon' }
  ];

  const css = document.createElement('style');
  css.textContent = `
    #gx-live-video-box{box-sizing:border-box;width:100%;margin-top:14px;padding:12px;border-radius:14px;background:rgba(6,13,28,.9);border:1px solid rgba(56,189,248,.35);font-family:system-ui,-apple-system,sans-serif;color:#e2e8f0}
    .gx-lv-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
    .gx-lv-title{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:800;letter-spacing:.05em;color:#f8fafc}
    .gx-lv-dot{width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444}
    .gx-lv-badge{font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:#dc2626;color:#fff}
    .gx-lv-badge.replay{background:#334155}
    .gx-lv-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
    .gx-lv-tabs button{border:1px solid rgba(125,211,252,.28);background:#0f172a;color:#cbd5e1;border-radius:8px;padding:5px 9px;font:600 11px system-ui;cursor:pointer}
    .gx-lv-tabs button.active{background:#0284c7;border-color:#38bdf8;color:#fff}
    .gx-lv-frame{position:relative;width:100%;aspect-ratio:16/9;background:#020617;border-radius:10px;overflow:hidden;border:1px solid rgba(56,189,248,.2)}
    .gx-lv-frame iframe{width:100%;height:100%;border:0;display:block}
    .gx-lv-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:11px;color:#94a3b8}
    .gx-lv-bar a{color:#7dd3fc;text-decoration:none;font-weight:600}
    .gx-lv-custom{display:flex;gap:6px;margin-top:8px}
    .gx-lv-custom input{flex:1;min-width:0;background:#0f172a;border:1px solid #334155;color:#fff;border-radius:8px;padding:6px 9px;font-size:11.5px;outline:none}
    .gx-lv-custom button{border:none;background:#0284c7;color:#fff;border-radius:8px;padding:0 12px;font:700 11px system-ui;cursor:pointer}
  `;
  document.head.appendChild(css);

  function extractVideoId(raw) {
    const text = String(raw || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
    try {
      const u = new URL(text);
      const host = u.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = u.pathname.slice(1).split('/')[0];
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
      }
      if (host === 'youtube.com' || host === 'm.youtube.com') {
        const v = u.searchParams.get('v');
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const m = u.pathname.match(/^\/(?:live|embed|shorts)\/([A-Za-z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch {}
    return '';
  }

  const box = document.createElement('section');
  box.id = 'gx-live-video-box';
  box.setAttribute('aria-label', 'Live Space Video Player');

  const head = document.createElement('div');
  head.className = 'gx-lv-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'gx-lv-title';
  const dot = document.createElement('span');
  dot.className = 'gx-lv-dot';
  const titleText = document.createElement('span');
  titleText.textContent = 'LIVE SPACE VIDEO PLAYER';
  titleWrap.append(dot, titleText);
  const badge = document.createElement('span');
  badge.className = 'gx-lv-badge';
  head.append(titleWrap, badge);

  const tabs = document.createElement('div');
  tabs.className = 'gx-lv-tabs';

  const frameWrap = document.createElement('div');
  frameWrap.className = 'gx-lv-frame';
  const iframe = document.createElement('iframe');
  iframe.title = 'Galaxy X Live Space Stream';
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  frameWrap.appendChild(iframe);

  const bar = document.createElement('div');
  bar.className = 'gx-lv-bar';
  const noteEl = document.createElement('span');
  const openLink = document.createElement('a');
  openLink.target = '_blank';
  openLink.rel = 'noopener noreferrer';
  openLink.textContent = 'Open on YouTube ↗';
  bar.append(noteEl, openLink);

  const form = document.createElement('form');
  form.className = 'gx-lv-custom';
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Paste any YouTube live link or 11-char ID...';
  const playBtn = document.createElement('button');
  playBtn.type = 'submit';
  playBtn.textContent = 'Play';
  form.append(input, playBtn);

  box.append(head, tabs, frameWrap, bar, form);

  function loadFeed(feed, activeBtn) {
    tabs.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
    const isReplay = feed.badge === 'REPLAY';
    badge.textContent = feed.badge;
    badge.classList.toggle('replay', isReplay);
    dot.style.background = isReplay ? '#64748b' : '#ef4444';
    dot.style.boxShadow = isReplay ? 'none' : '0 0 8px #ef4444';
    noteEl.textContent = feed.note;
    openLink.href = `https://www.youtube.com/watch?v=${feed.id}`;
    iframe.src = `https://www.youtube-nocookie.com/embed/${feed.id}?autoplay=1&mute=1&rel=0&playsinline=1`;
  }

  FEEDS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = f.label;
    b.addEventListener('click', () => loadFeed(f, b));
    tabs.appendChild(b);
    if (i === 0) loadFeed(f, b);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = extractVideoId(input.value);
    if (!id) {
      noteEl.textContent = 'Please paste a valid YouTube video or live URL.';
      return;
    }
    input.value = '';
    loadFeed({ id, label: 'Custom', badge: 'CUSTOM', note: 'Playing custom YouTube stream' }, null);
  });

  function mountPlayer() {
    const nodes = document.querySelectorAll('h1, h2, h3, h4, h5, div, p, span');
    let target = null;
    for (const el of nodes) {
      if (el.children.length === 0 && el.textContent.trim() === 'Live Space Video Feeds') {
        target = el.closest('section, article, [class*="card" i]') || el.parentElement;
        break;
      }
    }
    if (target) {
      target.appendChild(box);
    } else {
      (document.querySelector('main') || document.body).appendChild(box);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPlayer);
  } else {
    mountPlayer();
  }
})();