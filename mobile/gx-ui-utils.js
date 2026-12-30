(() => {
  const esc = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const safeHttps = (raw) => {
    try {
      const u = new URL(String(raw || '').trim());
      return u.protocol === 'https:' ? u.toString() : '';
    } catch {
      return '';
    }
  };

  function formatCountdownStatus(netIso, statusAbbrev = '', nowMs = Date.now()) {
    if (!netIso) return { label: 'Schedule unconfirmed', state: 'tbd' };
    const targetMs = Date.parse(netIso);
    if (!Number.isFinite(targetMs)) return { label: 'Schedule unconfirmed', state: 'tbd' };
    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) {
      const ab = String(statusAbbrev || '').toUpperCase();
      if (ab === 'SUCCESS') return { label: 'Launched', state: 'done' };
      if (ab === 'IN FLIGHT') return { label: 'In flight', state: 'live' };
      return { label: 'Window passed — awaiting confirmation', state: 'unconfirmed' };
    }
    const totalSec = Math.floor(diffMs / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return {
      label: d > 0 ? `T-${d}d ${pad(h)}:${pad(m)}:${pad(s)}` : `T-${pad(h)}:${pad(m)}:${pad(s)}`,
      state: 'upcoming'
    };
  }

  function bindDialogA11y(modalEl, closeFn) {
    if (!modalEl) return () => {};
    let lastFocus = null;
    const focusableSel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeFn();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...modalEl.querySelectorAll(focusableSel)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    return {
      open() {
        lastFocus = document.activeElement;
        modalEl.addEventListener('keydown', onKeyDown);
        const first = modalEl.querySelector(focusableSel);
        if (first) first.focus();
      },
      close() {
        modalEl.removeEventListener('keydown', onKeyDown);
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      }
    };
  }

  function createTopicRequestGuard() {
    let activeController = null;
    let currentId = 0;
    return {
      begin() {
        if (activeController) activeController.abort();
        activeController = new AbortController();
        currentId += 1;
        return { id: currentId, signal: activeController.signal };
      },
      isLatest(id) {
        return id === currentId;
      },
      cancel() {
        currentId += 1;
        if (activeController) activeController.abort();
        activeController = null;
      }
    };
  }

  function stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function renderSourceBadge(status, source) {
    const allowed = ['live', 'cached', 'stale', 'simulated', 'unavailable'];
    const st = allowed.includes(status) ? status : 'unavailable';
    return `<span class="gx-badge gx-badge-${st}" title="Source: ${esc(source || 'unknown')}">${esc(st.toUpperCase())}</span>`;
  }

  const QUALITY_PRESETS = {
    low: { maxPixelRatio: 1, bloom: false, starCount: 1500, targetFps: 30 },
    medium: { maxPixelRatio: 1.5, bloom: true, starCount: 4000, targetFps: 45 },
    high: { maxPixelRatio: 2, bloom: true, starCount: 8000, targetFps: 60 }
  };

  function applyQualityPreset(name, { renderer, composer, width, height } = {}) {
    const preset = QUALITY_PRESETS[name] || QUALITY_PRESETS.medium;
    const dpr = Math.min(window.devicePixelRatio || 1, preset.maxPixelRatio);
    if (renderer && typeof renderer.setPixelRatio === 'function') {
      renderer.setPixelRatio(dpr);
      if (width && height) renderer.setSize(width, height, false);
    }
    if (composer && typeof composer.setPixelRatio === 'function') {
      composer.setPixelRatio(dpr);
      if (width && height) composer.setSize(width, height);
    }
    return preset;
  }

  window.GalaxyX = {
    escapeHtml: esc,
    safeHttpsUrl: safeHttps,
    formatCountdownStatus,
    bindDialogA11y,
    createTopicRequestGuard,
    stopSpeech,
    renderSourceBadge,
    QUALITY_PRESETS,
    applyQualityPreset
  };
})();