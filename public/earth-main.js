 (() => {
  const toastEl = document.getElementById("geToast");
  let toastTimer = null;
  function showToast(msg, isError = false, ms = 3200) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.toggle("error", Boolean(isError));
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    if (ms > 0) {
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
    }
  }

  // 1. Smart Starfield Backdrop (auto-pauses when zoomed near ground to keep 60 FPS!)
  const starCanvas = document.getElementById("earthStarBg");
  let starVisible = true;
  let starRafId = null;
  let stars = [];
  const sCtx = starCanvas ? starCanvas.getContext("2d") : null;

  function initStars() {
    if (!starCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = Math.floor(window.innerWidth * dpr);
    starCanvas.height = Math.floor(window.innerHeight * dpr);
    stars = [];
    const count = window.innerWidth < 768 ? 190 : 380;
    const colors = ["#ffffff", "#dbeafe", "#fef3c7", "#bae6fd"];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * starCanvas.width,
        y: Math.random() * starCanvas.height,
        r: (0.45 + Math.pow(Math.random(), 2.8) * 1.45) * dpr,
        a: 0.35 + Math.random() * 0.65,
        sp: 0.4 + Math.random() * 1.4,
        ph: Math.random() * Math.PI * 2,
        c: colors[i % colors.length]
      });
    }
  }

  let lastStarDraw = 0;
  function drawStars(now) {
    if (!starVisible || !sCtx) {
      starRafId = null;
      return;
    }
    starRafId = requestAnimationFrame(drawStars);
    if (now - lastStarDraw < 65) return;
    lastStarDraw = now;
    sCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    const t = now * 0.001;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      sCtx.globalAlpha = s.a * (0.72 + 0.28 * Math.sin(t * s.sp + s.ph));
      sCtx.fillStyle = s.c;
      sCtx.beginPath();
      sCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      sCtx.fill();
    }
    sCtx.globalAlpha = 1;
  }

  function setStarfieldActive(on) {
    if (!starCanvas) return;
    starVisible = Boolean(on);
    starCanvas.style.opacity = starVisible ? "1" : "0";
    if (starVisible && !starRafId) {
      starRafId = requestAnimationFrame(drawStars);
    }
  }

  if (starCanvas) {
    initStars();
    window.addEventListener("resize", initStars);
    setStarfieldActive(true);
  }

  // 2. Verify MapLibre GL JS loaded cleanly
  if (typeof window.maplibregl === "undefined") {
    showToast("3D Earth engine blocked. Update server.js CSP and refresh.", true, 0);
    return;
  }

  const isPhone = window.innerWidth < 768;

  // 3. Google Earth Style Deep-3D Satellite + Relief Hillshade + Atmospheric Fog Style
  const earthStyle = {
    version: 8,
    projection: { type: "globe" },
    light: {
      anchor: "map",
      color: "#fff8eb",
      intensity: 0.55,
      position: [1.5, 135, 58]
    },
    sky: {
      "sky-color": ["interpolate", ["linear"], ["zoom"], 0, "#020714", 6, "#0c356a", 11, "#3b82c4"],
      "sky-horizon-blend": 0.55,
      "horizon-color": ["interpolate", ["linear"], ["zoom"], 0, "#38bdf8", 7, "#93c5fd", 12, "#dbeafe"],
      "horizon-fog-blend": 0.72,
      "fog-color": "#9dc8ed",
      "fog-ground-blend": 0.52,
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5.5, 1, 8.5, 0]
    },
    sources: {
      esriSatellite: {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 19,
        attribution: "Imagery © Esri, Maxar, Earthstar Geographics"
      },
      esriLabels: {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 19
      },
      esriRoads: {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 19
      },
      osmStreets: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: 19,
        attribution: "© OpenStreetMap contributors"
      },
      terrainDem: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        tileSize: 256,
        encoding: "terrarium",
        maxzoom: 14
      },
      hillshadeDem: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        tileSize: 256,
        encoding: "terrarium",
        maxzoom: 14
      }
    },
    layers: [
      {
        id: "layer-satellite",
        type: "raster",
        source: "esriSatellite",
        layout: { visibility: "visible" },
        paint: {
          "raster-fade-duration": 150,
          "raster-contrast": 0.09,
          "raster-saturation": 0.14,
          "raster-brightness-min": 0.02
        }
      },
      {
        id: "layer-hillshade",
        type: "hillshade",
        source: "hillshadeDem",
        layout: { visibility: "visible" },
        paint: {
          "hillshade-exaggeration": 0.42,
          "hillshade-shadow-color": "#061224",
          "hillshade-highlight-color": "#fff4d6",
          "hillshade-accent-color": "#0d223f",
          "hillshade-illumination-direction": 315
        }
      },
      {
        id: "layer-streets",
        type: "raster",
        source: "osmStreets",
        layout: { visibility: "none" }
      },
      {
        id: "layer-roads",
        type: "raster",
        source: "esriRoads",
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.80 }
      },
      {
        id: "layer-labels",
        type: "raster",
        source: "esriLabels",
        layout: { visibility: "visible" },
        paint: { "raster-opacity": 0.96 }
      }
    ]
  };

  const map = new maplibregl.Map({
    container: "earthMap",
    style: earthStyle,
    center: [78.96, 22.0],
    zoom: isPhone ? 1.45 : 2.15,
    pitch: 0,
    bearing: 0,
    maxPitch: 85,
    fadeDuration: 140,
    maxTileCacheSize: isPhone ? 75 : 140,
    antialias: true,
    attributionControl: { compact: true }
  });

  // State Flags
  let buildingsOn = true;
  let buildingsLoaded = false;
  let terrainOn = true;
  let shadingOn = true;
  let globeOn = true;
  let labelsOn = true;
  let roadsOn = false;
  let issTrackOn = true;
  let orbitMode = false;
  let orbitRafId = null;
  let measureMode = false;
  let measurePoints = [];
  let searchPin = null;
  let gpsMarker = null;
  let gpsWatchId = null;
  let gpsLocating = false;

  // Live ISS State
  let issLat = 22.0;
  let issLon = 78.0;
  let issLive = false;
  let issAscending = true;
  let lastIssLat = issLat;
  let issMarker = null;

  const elCoord = document.getElementById("geCoordText");
  const elAlt = document.getElementById("geAltText");
  const elIssMini = document.getElementById("geIssMini");
  const compassSvg = document.getElementById("geCompassSvg");
  const btnToggle3D = document.getElementById("btnToggle3D");
  const btnOrbit360 = document.getElementById("btnOrbit360");
  const btnMyLoc = document.getElementById("btnMyLoc");

  // ---- Smooth HUD Update + Auto Starfield Pause ----
  let hudScheduled = false;
  function updateStatusHUD() {
    hudScheduled = false;
    const c = map.getCenter();
    const z = map.getZoom();
    const b = map.getBearing();
    const p = map.getPitch();

    setStarfieldActive(z < 5.6);

    if (elCoord) {
      elCoord.textContent = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"}, ${Math.abs(c.lng).toFixed(2)}°${c.lng >= 0 ? "E" : "W"}`;
    }
    if (elAlt) {
      const altKm = 40075 / Math.pow(2, z + 1.15);
      elAlt.textContent = altKm >= 10
        ? `Alt: ${Math.round(altKm).toLocaleString()} km`
        : `Alt: ${Math.max(40, Math.round(altKm * 1000)).toLocaleString()} m`;
    }
    if (compassSvg) {
      compassSvg.style.transform = `rotate(${-b}deg)`;
    }
    if (btnToggle3D) {
      const is3D = p >= 25;
      btnToggle3D.textContent = is3D ? "2D" : "3D";
      btnToggle3D.classList.toggle("active", is3D);
    }
  }

  function scheduleHUD() {
    if (!hudScheduled) {
      hudScheduled = true;
      requestAnimationFrame(updateStatusHUD);
    }
  }

  map.on("move", scheduleHUD);
  map.on("zoom", scheduleHUD);
  map.on("pitch", scheduleHUD);
  map.on("rotate", scheduleHUD);

  // ---- 360° Cinematic Orbit & Space Spin Engine (Zero Idle rAF!) ----
  let lastOrbitT = 0;
  function stopOrbit() {
    orbitMode = false;
    btnOrbit360?.classList.remove("active");
    if (orbitRafId) {
      cancelAnimationFrame(orbitRafId);
      orbitRafId = null;
    }
  }

  function orbitTick(now) {
    if (!orbitMode) {
      orbitRafId = null;
      return;
    }
    orbitRafId = requestAnimationFrame(orbitTick);
    const dt = Math.min(0.05, (now - lastOrbitT) / 1000 || 0.016);
    lastOrbitT = now;

    if (map.getZoom() < 5.0) {
      const c = map.getCenter();
      map.jumpTo({ center: [c.lng + dt * 7.5, c.lat] });
    } else {
      map.rotateTo(map.getBearing() + dt * 14.0, { duration: 0 });
    }
  }

  function startOrbit() {
    orbitMode = true;
    btnOrbit360?.classList.add("active");
    if (map.getZoom() >= 5.0 && map.getPitch() < 42) {
      map.easeTo({ pitch: 60, duration: 900 });
    }
    lastOrbitT = performance.now();
    if (!orbitRafId) orbitRafId = requestAnimationFrame(orbitTick);
  }

  btnOrbit360?.addEventListener("click", () => {
    if (orbitMode) stopOrbit();
    else startOrbit();
  });
  map.on("mousedown", stopOrbit);
  map.on("touchstart", stopOrbit);

  // ---- Build Live ISS Track GeoJSON ----
  function buildIssTrackGeoJSON(latDeg, lonDeg, ascending) {
    const inc = 51.6;
    const clamped = Math.max(-inc, Math.min(inc, latDeg));
    let phase = Math.asin(clamped / inc);
    if (!ascending) phase = Math.PI - phase;

    const segments = [[]];
    let prevLon = null;
    for (let m = -42; m <= 50; m += 1.5) {
      const omega = (m / 92.68) * Math.PI * 2;
      const pLat = inc * Math.sin(phase + omega);
      let pLon = lonDeg + m * 3.63;
      pLon = ((((pLon + 180) % 360) + 360) % 360) - 180;
      if (prevLon !== null && Math.abs(pLon - prevLon) > 180) segments.push([]);
      segments[segments.length - 1].push([pLon, pLat]);
      prevLon = pLon;
    }

    return {
      type: "FeatureCollection",
      features: segments.filter((s) => s.length >= 2).map((coords) => ({
        type: "Feature",
        geometry: { type: "LineString", coordinates: coords }
      }))
    };
  }

  // ---- Distance Ruler Helpers ----
  function haversineKm(a, b) {
    const R = 6371.0088;
    const toR = Math.PI / 180;
    const dLat = (b[1] - a[1]) * toR;
    const dLon = (b[0] - a[0]) * toR;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * toR) * Math.cos(b[1] * toR) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function updateMeasureLayer() {
    const src = map.getSource("measure-src");
    if (!src) return;
    const feats = [];
    if (measurePoints.length >= 2) {
      feats.push({ type: "Feature", geometry: { type: "LineString", coordinates: measurePoints } });
    }
    measurePoints.forEach((pt) => {
      feats.push({ type: "Feature", geometry: { type: "Point", coordinates: pt } });
    });
    src.setData({ type: "FeatureCollection", features: feats });

    const outEl = document.getElementById("geMeasureVal");
    if (!outEl) return;
    if (measurePoints.length === 0) outEl.textContent = "Tap Earth to place start point";
    else if (measurePoints.length === 1) outEl.textContent = "Tap second point to measure";
    else {
      let totalKm = 0;
      for (let i = 1; i < measurePoints.length; i++) totalKm += haversineKm(measurePoints[i - 1], measurePoints[i]);
      const mi = totalKm * 0.621371;
      outEl.textContent = totalKm < 1
        ? `${Math.round(totalKm * 1000)} m (${Math.round(mi * 5280)} ft)`
        : `${totalKm.toFixed(2)} km (${mi.toFixed(2)} mi)`;
    }
  }

  // ---- Map Load: 3D Mountains + Real 3D Extruded City Buildings + ISS + Ruler ----
  map.on("load", () => {
    try {
      map.setTerrain({ source: "terrainDem", exaggeration: 1.75 });
    } catch {}

    // Add real 3D Extruded Buildings (OpenFreeMap vector tiles — 100% free, zero API key!)
    try {
      map.addSource("openfreemap-buildings", {
        type: "vector",
        url: "https://tiles.openfreemap.org/planet"
      });
      map.addLayer(
        {
          id: "layer-3d-buildings",
          source: "openfreemap-buildings",
          "source-layer": "building",
          type: "fill-extrusion",
          minzoom: 14.2,
          filter: ["!=", ["get", "hide_3d"], true],
          layout: { visibility: buildingsOn ? "visible" : "none" },
          paint: {
            "fill-extrusion-color": [
              "interpolate", ["linear"], ["coalesce", ["get", "render_height"], 10],
              0,   "#d4cfc7",
              35,  "#b8c4d4",
              100, "#7ea6d6",
              240, "#4f86c6",
              450, "#93c5fd"
            ],
            "fill-extrusion-height": [
              "interpolate", ["linear"], ["zoom"],
              14.2, 0,
              15.1, ["coalesce", ["get", "render_height"], 10]
            ],
            "fill-extrusion-base": [
              "interpolate", ["linear"], ["zoom"],
              14.2, 0,
              15.1, ["coalesce", ["get", "render_min_height"], 0]
            ],
            "fill-extrusion-opacity": 0.86,
            "fill-extrusion-vertical-gradient": true
          }
        },
        "layer-labels"
      );
      buildingsLoaded = true;
    } catch {}

    // Live ISS Orbital Ground Track
    map.addSource("iss-track-src", {
      type: "geojson",
      data: buildIssTrackGeoJSON(issLat, issLon, issAscending)
    });
    map.addLayer({
      id: "iss-track-line",
      type: "line",
      source: "iss-track-src",
      paint: {
        "line-color": "#34d399",
        "line-width": 2.2,
        "line-opacity": 0.85,
        "line-dasharray": [2, 1.5]
      }
    });

    // Ruler Measurement Source
    map.addSource("measure-src", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] }
    });
    map.addLayer({
      id: "measure-line",
      type: "line",
      source: "measure-src",
      filter: ["==", "$type", "LineString"],
      paint: { "line-color": "#fbbf24", "line-width": 3 }
    });
    map.addLayer({
      id: "measure-pts",
      type: "circle",
      source: "measure-src",
      filter: ["==", "$type", "Point"],
      paint: {
        "circle-radius": 5.5,
        "circle-color": "#ffffff",
        "circle-stroke-color": "#f59e0b",
        "circle-stroke-width": 2.5
      }
    });

    // Live ISS Marker
    const issEl = document.createElement("div");
    issEl.className = "ge-iss-marker";
    issEl.title = "International Space Station (Live)";
    issEl.addEventListener("click", () => {
      stopOrbit();
      map.flyTo({ center: [issLon, issLat], zoom: 4.8, pitch: 48, duration: 1800 });
    });
    issMarker = new maplibregl.Marker({ element: issEl })
      .setLngLat([issLon, issLat])
      .addTo(map);

    updateStatusHUD();
    pollISS();
  });

  // ---- Poll Live ISS Telemetry (/api/iss every 5s) ----
  async function pollISS() {
    try {
      const res = await fetch("/api/iss", { cache: "no-store" });
      if (!res.ok) throw new Error("ISS offline");
      const j = await res.json();
      const lat = Number(j.latitude ?? j.lat ?? j.iss_position?.latitude);
      const lon = Number(j.longitude ?? j.lon ?? j.iss_position?.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        issAscending = lat >= lastIssLat;
        lastIssLat = lat;
        issLat = lat;
        issLon = lon;
        issLive = true;
        if (issMarker) issMarker.setLngLat([issLon, issLat]);
        const trk = map.getSource("iss-track-src");
        if (trk) trk.setData(buildIssTrackGeoJSON(issLat, issLon, issAscending));
        if (elIssMini) {
          elIssMini.textContent = `ISS: ${Math.abs(issLat).toFixed(1)}°${issLat >= 0 ? "N" : "S"}, ${Math.abs(issLon).toFixed(1)}°${issLon >= 0 ? "E" : "W"}`;
        }
      }
    } catch {
      issLive = false;
      if (elIssMini) elIssMini.textContent = "ISS: Offline";
    }
  }
  setInterval(pollISS, 5000);

  // ---- ULTRA-FAST 2-STAGE SMART GPS (Instant Fix + High-Accuracy Refinement!) ----
  const GPS_CACHE_KEY = "galaxy-x-last-gps-v1";

  function placeGpsMarker(lon, lat) {
    if (!gpsMarker) {
      const dot = document.createElement("div");
      dot.className = "ge-gps-dot";
      gpsMarker = new maplibregl.Marker({ element: dot }).setLngLat([lon, lat]).addTo(map);
    } else {
      gpsMarker.setLngLat([lon, lat]);
    }
  }

  function flyToUserGps(lon, lat, zoom = 16.0, fast = false) {
    stopOrbit();
    placeGpsMarker(lon, lat);
    map.flyTo({
      center: [lon, lat],
      zoom,
      pitch: 58,
      bearing: 0,
      duration: fast ? 1400 : 1900,
      essential: true
    });
  }

  function stopGpsWatch() {
    if (gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchId);
      gpsWatchId = null;
    }
    gpsLocating = false;
    btnMyLoc?.classList.remove("locating");
  }

  btnMyLoc?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showToast("GPS is not supported in this browser.", true);
      return;
    }
    stopOrbit();
    hidePlaceCard();
    btnMyLoc.classList.add("locating");
    gpsLocating = true;

    // Stage 0 (0 ms): Instantly show cached last location if available while refreshing live fix
    let flewOnce = false;
    try {
      const saved = JSON.parse(localStorage.getItem(GPS_CACHE_KEY) || "null");
      if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lon) && (Date.now() - saved.ts) < 600000) {
        flyToUserGps(saved.lon, saved.lat, 15.8, true);
        flewOnce = true;
      }
    } catch {}

    showToast("Locating your position…", false, 2200);

    // Stage 1 (< 1s): Fast Network/Wi-Fi coarse fix for instant fly-in!
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        try {
          localStorage.setItem(GPS_CACHE_KEY, JSON.stringify({ lat: latitude, lon: longitude, ts: Date.now() }));
        } catch {}
        flyToUserGps(longitude, latitude, accuracy && accuracy < 80 ? 16.4 : 15.4, true);
        flewOnce = true;
        showToast(accuracy ? `Locked (±${Math.round(accuracy)} m)` : "Location locked", false, 2200);
      },
      () => {},
      { enableHighAccuracy: false, maximumAge: 120000, timeout: 4000 }
    );

    // Stage 2 (Background): High-accuracy GPS satellite refinement without blocking!
    if (gpsWatchId !== null) navigator.geolocation.clearWatch(gpsWatchId);
    const watchStart = Date.now();
    gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        try {
          localStorage.setItem(GPS_CACHE_KEY, JSON.stringify({ lat: latitude, lon: longitude, ts: Date.now() }));
        } catch {}
        placeGpsMarker(longitude, latitude);
        if (!flewOnce) {
          flyToUserGps(longitude, latitude, 16.4, false);
          flewOnce = true;
        } else {
          map.easeTo({ center: [longitude, latitude], duration: 700 });
        }
        if ((accuracy && accuracy <= 25) || (Date.now() - watchStart) > 9000) {
          stopGpsWatch();
          showToast(`GPS locked (±${Math.round(accuracy || 15)} m)`, false, 2000);
        }
      },
      (err) => {
        if (!flewOnce) {
          stopGpsWatch();
          showToast(
            err.code === 1
              ? "GPS permission denied. Allow Location in browser settings."
              : "Could not get GPS lock. Move near open sky and tap again.",
            true,
            4000
          );
        } else {
          stopGpsWatch();
        }
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 14000 }
    );
  });

  // ---- Place Search (Nominatim Geocoder) ----
  const searchForm = document.getElementById("geSearchForm");
  const searchInput = document.getElementById("geSearchInput");
  const searchClear = document.getElementById("geSearchClear");
  const searchResults = document.getElementById("geSearchResults");
  let searchTimer = null;

  function flyToSearchResult(item) {
    const lon = parseFloat(item.lon);
    const lat = parseFloat(item.lat);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    stopOrbit();
    hidePlaceCard();
    searchResults.classList.remove("open");
    searchInput.blur();

    if (searchPin) searchPin.remove();
    searchPin = new maplibregl.Marker({ color: "#ef4444" })
      .setLngLat([lon, lat])
      .addTo(map);

    const tp = String(item.type || "");
    const cls = String(item.class || "");
    let z = 15.6;
    if (tp === "country") z = 4.6;
    else if (tp === "state" || tp === "administrative") z = 7.6;
    else if (tp === "city" || tp === "town") z = 12.6;
    else if (cls === "natural" || tp === "peak") z = 13.0;

    map.flyTo({
      center: [lon, lat],
      zoom: z,
      pitch: z >= 10 ? 62 : 25,
      bearing: -15,
      duration: 2100,
      essential: true
    });
  }

  async function runPlaceSearch(q) {
    const query = q.trim();
    if (query.length < 2) {
      searchResults.classList.remove("open");
      return;
    }
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=0&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("Search failed");
      const items = await res.json();
      searchResults.textContent = "";
      if (!Array.isArray(items) || items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "ge-result-item";
        empty.textContent = "No places found. Try a city, mountain, or landmark.";
        searchResults.appendChild(empty);
        searchResults.classList.add("open");
        return;
      }
      items.forEach((it) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ge-result-item";
        const parts = String(it.display_name || "").split(",");
        const title = document.createElement("strong");
        title.textContent = parts[0] || query;
        const sub = document.createElement("span");
        sub.textContent = parts.slice(1, 4).join(",").trim();
        btn.append(title, sub);
        btn.addEventListener("click", () => {
          searchInput.value = parts[0] || query;
          flyToSearchResult(it);
        });
        searchResults.appendChild(btn);
      });
      searchResults.classList.add("open");
    } catch {
      searchResults.classList.remove("open");
    }
  }

  searchInput?.addEventListener("input", () => {
    const hasVal = searchInput.value.trim().length > 0;
    searchClear?.classList.toggle("show", hasVal);
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runPlaceSearch(searchInput.value), 320);
  });
  searchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runPlaceSearch(searchInput.value);
  });
  searchClear?.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.classList.remove("show");
    searchResults.classList.remove("open");
    if (searchPin) { searchPin.remove(); searchPin = null; }
  });
  document.addEventListener("click", (e) => {
    if (!searchForm?.contains(e.target)) searchResults?.classList.remove("open");
  });

  // ---- Google Earth 3D Wonders & Discovery Card (Mobile Attraction!) ----
  const WONDERS = [
    { key: "everest",    kicker: "HIMALAYAS · 8,849 m",    title: "Mount Everest 3D",        desc: "Earth's highest peak rendered with real 3D elevation relief and glacial valleys.",                  center: [86.9250, 27.9881], zoom: 12.8, pitch: 74, bearing: -35 },
    { key: "dubai",      kicker: "UAE · 828 m TOWER",      title: "Burj Khalifa & Dubai 3D", desc: "Real 3D extruded skyscrapers rising from Downtown Dubai along Sheikh Zayed Road.",               center: [55.2744, 25.1972], zoom: 15.6, pitch: 66, bearing: -28 },
    { key: "nyc",        kicker: "USA · 3D SKYLINE",       title: "Manhattan 3D Skyline",    desc: "Explore hundreds of real-height 3D extruded towers across Midtown and Lower Manhattan.",         center: [-74.0110, 40.7080], zoom: 15.5, pitch: 65, bearing: 26 },
    { key: "paris",      kicker: "FRANCE · 3D CITY",       title: "Eiffel Tower & Paris 3D", desc: "Classic Haussmann 3D city blocks curving along the River Seine and Champ de Mars.",              center: [2.2945, 48.8584],  zoom: 15.8, pitch: 64, bearing: 38 },
    { key: "taj",        kicker: "INDIA · AGRA",           title: "Taj Mahal",               desc: "The iconic ivory-white marble mausoleum on the southern bank of the Yamuna River.",              center: [78.0421, 27.1751], zoom: 16.8, pitch: 62, bearing: 18 },
    { key: "canyon",     kicker: "ARIZONA · 3D TERRAIN",   title: "Grand Canyon 3D",         desc: "A 1.8 km deep carved gorge glowing with dramatic 3D terrain shadows and ridges.",                 center: [-112.1129, 36.1069], zoom: 12.7, pitch: 72, bearing: 42 },
    { key: "matterhorn", kicker: "SWISS ALPS · 4,478 m",   title: "Matterhorn 3D Peak",      desc: "Europe's sharpest pyramidal Alpine peak jutting dramatically in full 3D relief.",                center: [7.6586, 45.9763],  zoom: 13.0, pitch: 74, bearing: -22 },
    { key: "tokyo",      kicker: "JAPAN · 3D METROPOLIS",  title: "Tokyo Skyline 3D",        desc: "Dense 3D urban architecture stretching around Tokyo Tower and Tokyo Bay.",                       center: [139.7454, 35.6586], zoom: 15.6, pitch: 64, bearing: -20 },
    { key: "pyramids",   kicker: "EGYPT · GIZA PLATEAU",   title: "Great Pyramids of Giza",  desc: "Ancient 4,500-year-old limestone monuments standing right on the edge of Cairo.",                center: [31.1342, 29.9792], zoom: 15.8, pitch: 60, bearing: -30 },
    { key: "statue",     kicker: "GUJARAT · 182 m",        title: "Statue of Unity",         desc: "The world's tallest statue overlooking the Narmada River and Sardar Sarovar Dam.",               center: [73.7191, 21.8380], zoom: 15.2, pitch: 62, bearing: 35 }
  ];

  const placeCard = document.getElementById("gePlaceCard");
  const pcKicker = document.getElementById("gePlaceKicker");
  const pcTitle = document.getElementById("gePlaceTitle");
  const pcDesc = document.getElementById("gePlaceDesc");
  let wonderIdx = -1;

  function showPlaceCard(w) {
    if (!placeCard) return;
    if (pcKicker) pcKicker.textContent = w.kicker;
    if (pcTitle) pcTitle.textContent = w.title;
    if (pcDesc) pcDesc.textContent = w.desc;
    layersSheet?.classList.remove("open");
    placeCard.classList.add("open");
  }
  function hidePlaceCard() {
    placeCard?.classList.remove("open");
  }

  function flyToWonder(w, autoOrbitAfter = false) {
    stopOrbit();
    map.flyTo({
      center: w.center,
      zoom: w.zoom,
      pitch: w.pitch,
      bearing: w.bearing,
      duration: 2200,
      essential: true
    });
    showPlaceCard(w);
    if (autoOrbitAfter) {
      map.once("moveend", () => {
        if (placeCard?.classList.contains("open")) startOrbit();
      });
    }
  }

  function flyNextWonder() {
    wonderIdx = (wonderIdx + 1) % WONDERS.length;
    flyToWonder(WONDERS[wonderIdx], true);
  }

  document.getElementById("btnLucky")?.addEventListener("click", flyNextWonder);
  document.getElementById("btnCardNext")?.addEventListener("click", flyNextWonder);
  document.getElementById("btnCloseCard")?.addEventListener("click", () => {
    hidePlaceCard();
    stopOrbit();
  });
  document.getElementById("btnCardOrbit")?.addEventListener("click", () => {
    if (orbitMode) stopOrbit();
    else startOrbit();
  });

  // ---- Right Floating Tools: 3D Tilt, Compass, Measure, Layers ----
  btnToggle3D?.addEventListener("click", () => {
    const nextPitch = map.getPitch() >= 25 ? 0 : 62;
    map.easeTo({ pitch: nextPitch, duration: 700 });
  });

  document.getElementById("btnCompass")?.addEventListener("click", () => {
    stopOrbit();
    map.easeTo({ bearing: 0, pitch: 0, duration: 650 });
  });

  const measureBar = document.getElementById("geMeasureBar");
  const btnMeasure = document.getElementById("btnMeasure");
  function setMeasureMode(on) {
    measureMode = Boolean(on);
    if (measureMode) hidePlaceCard();
    btnMeasure?.classList.toggle("active", measureMode);
    measureBar?.classList.toggle("open", measureMode);
    map.getCanvas().style.cursor = measureMode ? "crosshair" : "";
    updateMeasureLayer();
  }
  btnMeasure?.addEventListener("click", () => setMeasureMode(!measureMode));
  document.getElementById("btnMeasureDone")?.addEventListener("click", () => setMeasureMode(false));
  document.getElementById("btnMeasureUndo")?.addEventListener("click", () => {
    measurePoints.pop();
    updateMeasureLayer();
  });
  document.getElementById("btnMeasureClear")?.addEventListener("click", () => {
    measurePoints = [];
    updateMeasureLayer();
  });
  map.on("click", (e) => {
    if (!measureMode) return;
    measurePoints.push([e.lngLat.lng, e.lngLat.lat]);
    updateMeasureLayer();
  });

  // Layers Sheet & Basemap Controls
  const layersSheet = document.getElementById("geLayersSheet");
  const togLabels = document.getElementById("togLabels");
  const togRoads = document.getElementById("togRoads");

  document.getElementById("btnLayers")?.addEventListener("click", () => {
    hidePlaceCard();
    layersSheet?.classList.toggle("open");
  });
  document.getElementById("btnCloseLayers")?.addEventListener("click", () => layersSheet?.classList.remove("open"));

  document.querySelectorAll(".ge-style-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".ge-style-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const mode = card.dataset.basemap;
      if (mode === "hybrid") {
        map.setLayoutProperty("layer-satellite", "visibility", "visible");
        map.setLayoutProperty("layer-streets", "visibility", "none");
        labelsOn = true;
        map.setLayoutProperty("layer-labels", "visibility", "visible");
        togLabels?.classList.add("active");
      } else if (mode === "clean") {
        map.setLayoutProperty("layer-satellite", "visibility", "visible");
        map.setLayoutProperty("layer-streets", "visibility", "none");
        labelsOn = false;
        roadsOn = false;
        map.setLayoutProperty("layer-labels", "visibility", "none");
        map.setLayoutProperty("layer-roads", "visibility", "none");
        togLabels?.classList.remove("active");
        togRoads?.classList.remove("active");
      } else if (mode === "streets") {
        map.setLayoutProperty("layer-satellite", "visibility", "none");
        map.setLayoutProperty("layer-streets", "visibility", "visible");
        map.setLayoutProperty("layer-labels", "visibility", "none");
        map.setLayoutProperty("layer-roads", "visibility", "none");
      }
    });
  });

  document.getElementById("togBuildings")?.addEventListener("click", (e) => {
    buildingsOn = !buildingsOn;
    e.currentTarget.classList.toggle("active", buildingsOn);
    if (buildingsLoaded && map.getLayer("layer-3d-buildings")) {
      map.setLayoutProperty("layer-3d-buildings", "visibility", buildingsOn ? "visible" : "none");
    }
  });

  document.getElementById("togTerrain")?.addEventListener("click", (e) => {
    terrainOn = !terrainOn;
    e.currentTarget.classList.toggle("active", terrainOn);
    map.setTerrain(terrainOn ? { source: "terrainDem", exaggeration: 1.75 } : null);
  });

  document.getElementById("togShading")?.addEventListener("click", (e) => {
    shadingOn = !shadingOn;
    e.currentTarget.classList.toggle("active", shadingOn);
    map.setLayoutProperty("layer-hillshade", "visibility", shadingOn ? "visible" : "none");
  });

  document.getElementById("togGlobe")?.addEventListener("click", (e) => {
    globeOn = !globeOn;
    e.currentTarget.classList.toggle("active", globeOn);
    map.setProjection({ type: globeOn ? "globe" : "mercator" });
  });

  togLabels?.addEventListener("click", () => {
    labelsOn = !labelsOn;
    togLabels.classList.toggle("active", labelsOn);
    map.setLayoutProperty("layer-labels", "visibility", labelsOn ? "visible" : "none");
  });

  togRoads?.addEventListener("click", () => {
    roadsOn = !roadsOn;
    togRoads.classList.toggle("active", roadsOn);
    map.setLayoutProperty("layer-roads", "visibility", roadsOn ? "visible" : "none");
  });

  document.getElementById("togIss")?.addEventListener("click", (e) => {
    issTrackOn = !issTrackOn;
    e.currentTarget.classList.toggle("active", issTrackOn);
    map.setLayoutProperty("iss-track-line", "visibility", issTrackOn ? "visible" : "none");
    if (issMarker) issMarker.getElement().style.display = issTrackOn ? "flex" : "none";
  });

  // ---- Bottom Voyager Quick-Fly Strip ----
  const pills = document.querySelectorAll(".ge-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const key = pill.dataset.fly;
      if (key === "space") {
        hidePlaceCard();
        stopOrbit();
        map.flyTo({ center: [78.96, 22.0], zoom: isPhone ? 1.45 : 2.15, pitch: 0, bearing: 0, duration: 2000 });
        return;
      }
      if (key === "india") {
        hidePlaceCard();
        stopOrbit();
        map.flyTo({ center: [78.96, 22.5], zoom: isPhone ? 4.3 : 5.0, pitch: 22, bearing: 0, duration: 1900 });
        return;
      }
      if (key === "iss") {
        hidePlaceCard();
        stopOrbit();
        map.flyTo({ center: [issLon, issLat], zoom: 4.6, pitch: 44, bearing: 0, duration: 2000 });
        return;
      }
      const w = WONDERS.find((item) => item.key === key);
      if (w) {
        wonderIdx = WONDERS.indexOf(w);
        flyToWonder(w, false);
      }
    });
  });
})();
