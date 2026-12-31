 (() => {
  const noticeEl = document.getElementById("geNotice");
  function showNotice(msg) {
    if (!noticeEl) return;
    noticeEl.textContent = msg;
    noticeEl.classList.add("show");
  }

  // 1. Twinkling Deep-Space Starfield behind the transparent 3D Globe
  const starCanvas = document.getElementById("earthStarBg");
  if (starCanvas) {
    const sCtx = starCanvas.getContext("2d");
    let stars = [];
    function initStars() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      starCanvas.width = Math.floor(window.innerWidth * dpr);
      starCanvas.height = Math.floor(window.innerHeight * dpr);
      stars = [];
      const count = window.innerWidth < 768 ? 220 : 420;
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
    initStars();
    window.addEventListener("resize", initStars);

    let lastStarDraw = 0;
    function drawStars(now) {
      requestAnimationFrame(drawStars);
      if (now - lastStarDraw < 55) return; // lightweight ~18fps twinkle
      lastStarDraw = now;
      sCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
      const t = now * 0.001;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        sCtx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * s.sp + s.ph));
        sCtx.fillStyle = s.c;
        sCtx.beginPath();
        sCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        sCtx.fill();
      }
      sCtx.globalAlpha = 1;
    }
    requestAnimationFrame(drawStars);
  }

  // 2. Verify MapLibre GL JS loaded cleanly (catches offline or server.js CSP block!)
  if (typeof window.maplibregl === "undefined") {
    showNotice("3D Satellite Engine could not load. Please update Helmet CSP in server.js to allow https://unpkg.com and blob: workers, then hard-refresh.");
    return;
  }

  const isPhone = window.innerWidth < 768;

  // Real High-Resolution Satellite + Labels + Roads + Street Map + AWS 3D Terrain Style
  const earthStyle = {
    version: 8,
    projection: { type: "globe" },
    sky: {
      "sky-color": "#020612",
      "horizon-color": "#38bdf8",
      "sky-horizon-blend": 0.45,
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0]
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
      }
    },
    layers: [
      {
        id: "layer-satellite",
        type: "raster",
        source: "esriSatellite",
        layout: { visibility: "visible" },
        paint: { "raster-fade-duration": 200 }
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
        paint: { "raster-opacity": 0.82 }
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
    center: [78.96, 22.0], // Centered over India & Eurasia in full 3D space view
    zoom: isPhone ? 1.35 : 2.15,
    pitch: 0,
    bearing: 0,
    maxPitch: 85,
    antialias: true,
    attributionControl: { compact: true }
  });

  // State flags
  let terrainOn = true;
  let globeOn = true;
  let labelsOn = true;
  let roadsOn = false;
  let issTrackOn = true;
  let autoSpin = false;
  let measureMode = false;
  let measurePoints = [];
  let searchPin = null;
  let userPin = null;

  // Live ISS State
  let issLat = 22.0;
  let issLon = 78.0;
  let issAlt = 408;
  let issLive = false;
  let issAscending = true;
  let lastIssLat = issLat;
  let issMarker = null;

  const elCoord = document.getElementById("geCoordText");
  const elAlt = document.getElementById("geAltText");
  const elIssMini = document.getElementById("geIssMini");
  const compassSvg = document.getElementById("geCompassSvg");
  const btnToggle3D = document.getElementById("btnToggle3D");

  // Update Google Earth live coordinates, camera altitude & compass needle
  function updateStatusHUD() {
    const c = map.getCenter();
    const z = map.getZoom();
    const b = map.getBearing();
    const p = map.getPitch();

    if (elCoord) {
      const latS = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"}`;
      const lonS = `${Math.abs(c.lng).toFixed(2)}°${c.lng >= 0 ? "E" : "W"}`;
      elCoord.textContent = `${latS}, ${lonS}`;
    }
    if (elAlt) {
      // Approximate camera altitude in km from Web Mercator zoom
      const altKm = 40075 / Math.pow(2, z + 1.15);
      elAlt.textContent = altKm >= 10
        ? `Alt: ${Math.round(altKm).toLocaleString()} km`
        : `Alt: ${Math.max(50, Math.round(altKm * 1000)).toLocaleString()} m`;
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

  map.on("move", updateStatusHUD);
  map.on("zoom", updateStatusHUD);
  map.on("pitch", updateStatusHUD);
  map.on("rotate", updateStatusHUD);

  // Build curved 92-minute ISS sinusoidal ground track GeoJSON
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
      if (prevLon !== null && Math.abs(pLon - prevLon) > 180) {
        segments.push([]);
      }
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

  // Haversine distance in km for the Google Earth Ruler tool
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
      feats.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: measurePoints }
      });
    }
    measurePoints.forEach((pt) => {
      feats.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: pt }
      });
    });
    src.setData({ type: "FeatureCollection", features: feats });

    const outEl = document.getElementById("geMeasureVal");
    if (!outEl) return;
    if (measurePoints.length === 0) {
      outEl.textContent = "Tap Earth to place start point";
    } else if (measurePoints.length === 1) {
      outEl.textContent = "Tap second point to measure";
    } else {
      let totalKm = 0;
      for (let i = 1; i < measurePoints.length; i++) {
        totalKm += haversineKm(measurePoints[i - 1], measurePoints[i]);
      }
      const mi = totalKm * 0.621371;
      outEl.textContent = totalKm < 1
        ? `${Math.round(totalKm * 1000)} m (${Math.round(mi * 5280)} ft)`
        : `${totalKm.toFixed(2)} km (${mi.toFixed(2)} mi)`;
    }
  }

  map.on("load", () => {
    // Enable real 3D Mountain Terrain elevation
    try {
      map.setTerrain({ source: "terrainDem", exaggeration: 1.5 });
    } catch {}

    // Add Live ISS Ground Track Source & Glowing Line Layer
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
        "line-width": 2.4,
        "line-opacity": 0.85,
        "line-dasharray": [2, 1.5]
      }
    });

    // Add Google Earth Ruler Measurement Source & Layers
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

    // Create Pulsing Live ISS Marker on the 3D Globe
    const issEl = document.createElement("div");
    issEl.className = "ge-iss-marker";
    issEl.title = "International Space Station (Live)";
    issEl.addEventListener("click", () => {
      map.flyTo({ center: [issLon, issLat], zoom: 4.5, pitch: 45, duration: 1800 });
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
        issAlt = Number.isFinite(Number(j.altitude)) ? Math.round(Number(j.altitude)) : 408;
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

  // ---- Google Earth Search Any Place on Earth (Nominatim Geocoder) ----
  const searchForm = document.getElementById("geSearchForm");
  const searchInput = document.getElementById("geSearchInput");
  const searchClear = document.getElementById("geSearchClear");
  const searchResults = document.getElementById("geSearchResults");
  let searchTimer = null;

  function flyToSearchResult(item) {
    const lon = parseFloat(item.lon);
    const lat = parseFloat(item.lat);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    autoSpin = false;
    document.getElementById("btnSpin")?.classList.remove("active");
    searchResults.classList.remove("open");
    searchInput.blur();

    if (searchPin) searchPin.remove();
    searchPin = new maplibregl.Marker({ color: "#ef4444" })
      .setLngLat([lon, lat])
      .addTo(map);

    // Choose smart zoom based on place type (country vs city vs landmark/street)
    const cls = String(item.class || "");
    const tp = String(item.type || "");
    let z = 14.5;
    if (tp === "country") z = 4.6;
    else if (tp === "state" || tp === "administrative") z = 7.5;
    else if (tp === "city" || tp === "town") z = 11.8;
    else if (cls === "natural" || tp === "peak") z = 12.5;

    map.flyTo({
      center: [lon, lat],
      zoom: z,
      pitch: z >= 10 ? 58 : 25,
      bearing: 0,
      duration: 2400,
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
    searchTimer = setTimeout(() => runPlaceSearch(searchInput.value), 360);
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

  // ---- Right Floating Tool Stack Controls ----
  btnToggle3D?.addEventListener("click", () => {
    const nextPitch = map.getPitch() >= 25 ? 0 : 60;
    map.easeTo({ pitch: nextPitch, duration: 750 });
  });

  document.getElementById("btnCompass")?.addEventListener("click", () => {
    map.easeTo({ bearing: 0, pitch: 0, duration: 700 });
  });

  document.getElementById("btnMyLoc")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showNotice("GPS location is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        autoSpin = false;
        document.getElementById("btnSpin")?.classList.remove("active");
        if (userPin) userPin.remove();
        userPin = new maplibregl.Marker({ color: "#38bdf8" })
          .setLngLat([longitude, latitude])
          .addTo(map);
        map.flyTo({ center: [longitude, latitude], zoom: 15.2, pitch: 55, duration: 2400 });
      },
      () => {
        showNotice("Location permission denied. Enable GPS to fly to your live location.");
        setTimeout(() => noticeEl?.classList.remove("show"), 4000);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  // Distance Ruler Tool
  const measureBar = document.getElementById("geMeasureBar");
  const btnMeasure = document.getElementById("btnMeasure");
  function setMeasureMode(on) {
    measureMode = Boolean(on);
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

  // Auto-Rotate Globe from Space
  const btnSpin = document.getElementById("btnSpin");
  btnSpin?.addEventListener("click", () => {
    autoSpin = !autoSpin;
    btnSpin.classList.toggle("active", autoSpin);
  });
  map.on("mousedown", () => { autoSpin = false; btnSpin?.classList.remove("active"); });
  map.on("touchstart", () => { autoSpin = false; btnSpin?.classList.remove("active"); });

  function spinStep() {
    requestAnimationFrame(spinStep);
    if (autoSpin && map.getZoom() < 5.5) {
      const c = map.getCenter();
      map.jumpTo({ center: [c.lng + 0.14, c.lat] });
    }
  }
  requestAnimationFrame(spinStep);

  // ---- Layers Sheet & Basemap Switcher ----
  const layersSheet = document.getElementById("geLayersSheet");
  const camDrawer = document.getElementById("geCamDrawer");
  const camIframe = document.getElementById("geCamIframe");

  document.getElementById("btnLayers")?.addEventListener("click", () => {
    camDrawer?.classList.remove("open");
    if (camIframe) camIframe.src = "";
    layersSheet?.classList.toggle("open");
  });
  document.getElementById("btnCloseLayers")?.addEventListener("click", () => layersSheet?.classList.remove("open"));

  // Live ISS Camera Drawer
  let activeVid = "1NnJYU17ulc";
  function openLiveCam(vid) {
    activeVid = vid || activeVid;
    if (camIframe) {
      camIframe.src = `https://www.youtube-nocookie.com/embed/${activeVid}?autoplay=1&mute=1&rel=0&playsinline=1`;
    }
  }
  document.getElementById("btnLiveCam")?.addEventListener("click", () => {
    layersSheet?.classList.remove("open");
    const open = camDrawer?.classList.toggle("open");
    if (open) openLiveCam(activeVid);
    else if (camIframe) camIframe.src = "";
  });
  document.getElementById("btnCloseCam")?.addEventListener("click", () => {
    camDrawer?.classList.remove("open");
    if (camIframe) camIframe.src = "";
  });
  document.querySelectorAll(".ge-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".ge-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      openLiveCam(tab.dataset.vid);
    });
  });

  // Basemap Switcher (Hybrid / Clean Satellite / Street Map)
  const togLabels = document.getElementById("togLabels");
  const togRoads = document.getElementById("togRoads");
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

  document.getElementById("togTerrain")?.addEventListener("click", (e) => {
    terrainOn = !terrainOn;
    e.currentTarget.classList.toggle("active", terrainOn);
    map.setTerrain(terrainOn ? { source: "terrainDem", exaggeration: 1.5 } : null);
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

  // ---- Bottom Voyager Quick-Fly Presets ----
  const FLY_PRESETS = {
    space:    { center: [78.96, 22.0],  zoom: isPhone ? 1.35 : 2.15, pitch: 0,  bearing: 0 },
    india:    { center: [78.96, 22.5],  zoom: isPhone ? 4.2 : 5.0,   pitch: 15, bearing: 0 },
    everest:  { center: [86.925, 27.988], zoom: 12.6, pitch: 72, bearing: -32 },
    taj:      { center: [78.0421, 27.1751], zoom: 16.5, pitch: 60, bearing: 20 },
    canyon:   { center: [-112.1129, 36.1069], zoom: 12.4, pitch: 68, bearing: 45 },
    dubai:    { center: [55.2744, 25.1972], zoom: 14.2, pitch: 62, bearing: -25 },
    pyramids: { center: [31.1342, 29.9792], zoom: 15.6, pitch: 58, bearing: -30 },
    paris:    { center: [2.2945, 48.8584], zoom: 15.4, pitch: 60, bearing: 35 },
    nyc:      { center: [-74.0445, 40.6892], zoom: 14.5, pitch: 62, bearing: 20 }
  };

  const pills = document.querySelectorAll(".ge-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      autoSpin = false;
      btnSpin?.classList.remove("active");
      const key = pill.dataset.fly;
      if (key === "iss") {
        map.flyTo({ center: [issLon, issLat], zoom: 4.4, pitch: 40, bearing: 0, duration: 2200 });
        return;
      }
      const cfg = FLY_PRESETS[key];
      if (cfg) {
        map.flyTo({ ...cfg, duration: 2400, essential: true });
      }
    });
  });
})();
