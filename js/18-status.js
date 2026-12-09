async function runLiveStatusChecks() {
  const container = $("status-groups-container");
  if (!container) return;

  const coreTargets = [
    { group: "VexinStream Core", id: "web", name: "VexinStream Web", url: "./catalog.json", method: "HEAD" },
    { group: "VexinStream Core", id: "anilist", name: "AniList GraphQL", url: ANILIST_API, method: "POST", body: '{"query":"{ Page(perPage:1){ media(type:ANIME){ id } } }"}' },
    { group: "VexinStream Core", id: "jikan", name: "Jikan Metadata Fallback", url: "https://api.jikan.moe/v4/anime/21", method: "GET" },
    // /map/<id> is the cheapest endpoint that proves the API and its mapping
    // database answer; the site root only proves the HTML shell was served.
    { group: "VexinStream Core", id: "anivexa", name: "Anivexa API", url: `${ANIVEXA_API_URL}/map/21`, method: "GET", probeKey: "anivexa-map" },
    { group: "VexinStream Core", id: "cfproxy", name: "Cloudflare Referer Proxy", url: getActiveHlsProxy() || "https://referercloudflarevexin.venix-ryzen.workers.dev", method: "GET" }
  ];

  // Every Direct HLS provider row shares one /map/21 probe. Probing each provider
  // through /watch/<provider>/... asked the API to scrape a provider per row on
  // every tick, which is the load that was answering 500/502 on Render.
  const seenProviders = new Set();
  const hlsTargets = [];
  for (const srv of (typeof API_SERVERS !== "undefined" ? API_SERVERS : [])) {
    const prov = String(srv?.provider || "").trim().toLowerCase();
    if (!prov || prov === "auto" || seenProviders.has(prov)) continue;
    seenProviders.add(prov);
    const cleanName = String(srv.name || prov).replace(/\s*•\s*(Sub|Dub)\)/i, ")").trim();
    hlsTargets.push({
      group: "Direct HLS / Anivexa Providers",
      id: `hls-${prov}`,
      name: cleanName,
      url: `${ANIVEXA_API_URL}/map/21`,
      method: "GET",
      probeKey: "anivexa-map"
    });
  }

  // Probe each Embed server origin from catalog.json (deduplicated per origin so Sub/Dub share one ping)
  const embedTargets = [];
  for (const srv of (typeof EMBED_SERVERS !== "undefined" ? EMBED_SERVERS : [])) {
    const rawTpl = String(srv?.template || "").trim();
    let probeUrl = rawTpl;
    let originKey = srv.key;
    try {
      const sampleUrl = rawTpl
        .replace(/\{id\}/g, "21")
        .replace(/\{idMal\}/g, "21")
        .replace(/\{ep\}/g, "1")
        .replace(/\{accent\}/g, "7c5cff");
      const u = new URL(sampleUrl);
      probeUrl = `${u.origin}/`;
      originKey = `embed-origin:${u.origin}`;
    } catch {}
    embedTargets.push({
      group: "Embed Player Servers",
      id: `embed-${srv.key}`,
      name: srv.name || srv.key,
      url: probeUrl,
      method: "GET",
      noCors: true,
      probeKey: originKey
    });
  }

  const allTargets = [...coreTargets, ...hlsTargets, ...embedTargets];
  const hist = readStoredJson(localStorage, "vexin_status_history", {}, "object");
  const stateMap = {};
  for (const t of allTargets) {
    const slots = Array.isArray(hist[t.id]) ? hist[t.id] : Array(24).fill("up");
    stateMap[t.id] = { ...t, ms: null, state: "checking", slots };
  }

  const paintStatus = () => {
    const list = Object.values(stateMap);
    const done = list.filter((r) => r.state !== "checking");
    const anyDown = done.some((r) => r.state === "down");
    if ($("status-overall-icon")) {
      $("status-overall-icon").className = `status-badge-circle ${anyDown ? "warn" : "ok"}`;
      $("status-overall-icon").textContent = done.length < list.length ? "…" : (anyDown ? "!" : "✓");
    }
    if ($("status-overall-title")) {
      $("status-overall-title").textContent = done.length < list.length
        ? `Checking ${list.length} services & servers (${done.length}/${list.length})...`
        : (anyDown ? "Some upstream servers degraded" : `All ${list.length} services & servers online`);
    }
    if ($("status-overall-time")) $("status-overall-time").textContent = `Last updated on ${new Date().toLocaleString()}`;

    const groups = [...new Set(list.map((r) => r.group))];
    container.innerHTML = groups.map((g) => {
      const rows = list.filter((r) => r.group === g);
      const upCount = rows.filter((r) => r.state === "up" || r.state === "slow").length;
      const checkingCount = rows.filter((r) => r.state === "checking").length;
      const groupStatusLabel = checkingCount > 0
        ? `● Checking (${rows.length - checkingCount}/${rows.length})`
        : `● ${upCount}/${rows.length} Online`;
      const groupColor = checkingCount > 0 ? "#f59e0b" : (upCount === rows.length ? "#10b981" : "#f59e0b");

      return `<div class="status-group-card">
        <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;">
          <strong>${escapeHtml(g)}</strong>
          <span style="color:${groupColor};font-size:0.82rem;font-weight:700;">${groupStatusLabel}</span>
        </div>
        ${rows.map((r) => {
          const upPct = Math.round((r.slots.filter((s) => s !== "down").length / r.slots.length) * 100);
          const dot = r.state === "checking" ? "🟡" : r.state === "down" ? "🔴" : (r.state === "slow" ? "🟠" : "🟢");
          const statusText = r.state === "checking" ? "checking" : (r.state === "down" ? "DOWN" : (r.state === "slow" ? "SLOW" : "UP"));
          const msLabel = r.ms == null ? "pinging..." : `${statusText} • ${r.ms} ms`;
          return `<div class="status-service-row">
            <div class="status-service-top">
              <span>${dot} <strong>${escapeHtml(r.name)}</strong> <span style="color:#64748b;font-size:0.78rem;">${msLabel}</span></span>
              <span style="color:${upPct >= 80 ? "#10b981" : "#f59e0b"};font-size:0.78rem;font-weight:700;">${upPct}% uptime</span>
            </div>
            <div class="status-bars">${r.slots.map((s) => `<span class="status-bar-slot ${s}"></span>`).join("")}</div>
          </div>`;
        }).join("")}
      </div>`;
    }).join("");
  };

  paintStatus();

  const uniqueProbes = [];
  const probeGroups = new Map();
  for (const t of allTargets) {
    const key = t.probeKey || t.id;
    if (!probeGroups.has(key)) {
      probeGroups.set(key, []);
      uniqueProbes.push({ key, sample: t });
    }
    probeGroups.get(key).push(t);
  }

  let cursor = 0;
  const workerCount = 4;
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (cursor < uniqueProbes.length) {
      const item = uniqueProbes[cursor++];
      const t = item.sample;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const t0 = performance.now();
      let state = "up";
      try {
        const res = await fetch(t.url, {
          method: t.method || "GET",
          mode: t.noCors ? "no-cors" : "cors",
          cache: "no-store",
          headers: t.method === "POST" ? { "Content-Type": "application/json" } : undefined,
          body: t.body,
          signal: ctrl.signal
        });
        if (!t.noCors && !res.ok) {
          const ct = (res.headers.get("content-type") || "").toLowerCase();
          if (!(t.acceptJson404 && res.status === 404 && ct.includes("application/json"))) {
            state = "down";
          }
        }
      } catch {
        state = "down";
      } finally {
        clearTimeout(timer);
      }
      const ms = Math.max(12, Math.round(performance.now() - t0));
      if (state === "up" && ms > 2500) state = "slow";

      for (const target of probeGroups.get(item.key)) {
        const arr = Array.isArray(hist[target.id]) ? hist[target.id] : Array(23).fill("up");
        arr.push(state);
        hist[target.id] = arr.slice(-24);
        stateMap[target.id] = { ...target, ms, state, slots: hist[target.id] };
      }
      paintStatus();
    }
  }));

  try { localStorage.setItem("vexin_status_history", JSON.stringify(hist)); } catch {}
}

/* Warm background status pinger. Keeps `vexin_status_history` current so the
   Status view paints real data on open instead of starting from scratch. Idle
   or backgrounded tabs never ping. */
let _statusCheckRunning = false;
let _statusHeartbeatArmed = false;
function armStatusHeartbeat() {
  if (_statusHeartbeatArmed) return;
  _statusHeartbeatArmed = true;
  const tick = () => {
    if (document.visibilityState !== "visible" || _statusCheckRunning) return;
    _statusCheckRunning = true;
    runLiveStatusChecks()
      .catch(() => {})
      .finally(() => { _statusCheckRunning = false; });
  };
  const first = () => setTimeout(tick, 1800);
  if (document.readyState === "complete") first();
  else window.addEventListener("load", first, { once: true });
  setInterval(tick, 60000);
}

/* --------------------------------------------------------------------------
   Anime news feed — release notes render instantly, then an AniList seasonal
   feed fills in (single request, so it is never rate-limited like sequential
   Jikan calls).
   -------------------------------------------------------------------------- */
