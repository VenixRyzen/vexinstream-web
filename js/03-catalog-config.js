async function loadCatalogConfig() {
  try {
    const r = await fetch("./catalog.json", { cache: "no-cache" });
    if (r.ok) {
      const p = await r.json();
      if (p?.cosmetics) CATALOG = p;
    }
  } catch {}
  XP_PER_EPISODE = CATALOG.xpPerEpisode || 50;
  ACCENT_HEX = CATALOG.accentHex || DEFAULT_CATALOG.accentHex;
  COSMETICS_CATALOG = CATALOG.cosmetics || DEFAULT_CATALOG.cosmetics;
  EMBED_SERVERS = (CATALOG.embedServers || DEFAULT_CATALOG.embedServers).map((s) => ({
    ...s,
    lang: s.lang || "sub",
    defaultSandbox: Boolean(s.defaultSandbox),
    url: (id, ep, idMal) => s.template
      .replace(/\{id\}/g, encodeURIComponent(id))
      .replace(/\{idMal\}/g, encodeURIComponent(idMal || id))
      .replace(/\{ep\}/g, encodeURIComponent(ep))
      .replace(/\{accent\}/g, encodeURIComponent(ACCENT_HEX[accentColor] || "7c5cff"))
  }));
  const validApi = (CATALOG.apiServers || []).filter((s) => VALID_ANIVEXA_PROVIDERS.has(String(s.provider || "").toLowerCase()));
  API_SERVERS = (validApi.length ? validApi : DEFAULT_CATALOG.apiServers).map((s) => ({
    ...s,
    provider: String(s.provider).toLowerCase(),
    lang: s.lang || "sub"
  }));
}

function syncOptimizerUI() {
  if ($("net-mode-select")) $("net-mode-select").value = networkMode;
  if ($("quality-select")) $("quality-select").value = preferredQuality;
  if ($("codec-select")) $("codec-select").value = preferredCodec;
  if ($("playback-speed-select")) $("playback-speed-select").value = String(playbackSpeed);
  updateStreamTechBadge();
}

function setNetworkMode(mode) {
  networkMode = mode;
  localStorage.setItem("vexin_net_mode", mode);
  const map = { ultralow: "240", balanced: "480", max: "1080" };
  if (map[mode]) {
    preferredQuality = map[mode];
    localStorage.setItem("vexin_quality", map[mode]);
    if ($("quality-select")) $("quality-select").value = map[mode];
  }
  if (mode === "ultralow") {
    pushToast("📶 <strong>Ultra-Low Internet Mode:</strong> Capped at 240p with fast-start buffers.");
    if (currentAnime && currentServerType === "embed" && API_SERVERS.length) return loadApiServer(0);
  }
  applyHlsQualityAndCodec();
  updateStreamTechBadge();
}

function setStreamQuality(q) {
  preferredQuality = q;
  localStorage.setItem("vexin_quality", q);
  if (q === "144" || q === "240") {
    networkMode = "ultralow";
    localStorage.setItem("vexin_net_mode", "ultralow");
    if ($("net-mode-select")) $("net-mode-select").value = "ultralow";
  }
  applyHlsQualityAndCodec();
  updateStreamTechBadge();
  if (currentAnime && currentServerType === "embed" && ["144", "240", "360"].includes(q)) {
    pushToast(`🎞️ <strong>${q}p Data Saver selected:</strong> Switch to a <em>Direct HLS</em> server below for strict resolution locking.`);
  }
}

function setStreamCodec(codec) {
  preferredCodec = codec;
  localStorage.setItem("vexin_codec", codec);
  if (codec !== "auto" && !supportedCodecs[codec]) {
    pushToast(`⚠️ Browser/GPU reports limited hardware support for <strong>${codec.toUpperCase()}</strong>; will auto-fallback if unavailable.`);
  }
  applyHlsQualityAndCodec();
  updateStreamTechBadge();
}

function setPlaybackSpeed(val) {
  playbackSpeed = Math.min(2.5, Math.max(0.25, parseFloat(val) || 1));
  localStorage.setItem("vexin_speed", String(playbackSpeed));
  if ($("playback-speed-select")) $("playback-speed-select").value = String(playbackSpeed);
  if ($("hls-video")) $("hls-video").playbackRate = playbackSpeed;
  updateStreamTechBadge();
}

function applyHlsQualityAndCodec() {
  if (!hlsInstance?.levels?.length) return;
  const lvls = hlsInstance.levels;
  let idxList = lvls.map((_, i) => i);
  if (preferredCodec !== "auto") {
    const tokens = {
      av01: ["av01", "av1"],
      hvc1: ["hvc1", "hev1", "hevc"],
      vp09: ["vp09", "vp9"],
      avc1: ["avc1", "avc"]
    }[preferredCodec] || [];
    const m = idxList.filter((i) => tokens.some((t) => (lvls[i].videoCodec || lvls[i].codecs || "").toLowerCase().includes(t)));
    if (m.length) idxList = m;
  }
  if (preferredQuality === "auto") {
    hlsInstance.autoLevelCapping = networkMode === "ultralow"
      ? idxList.reduce((b, i) => (lvls[i].height || 9999) < (lvls[b].height || 9999) ? i : b, idxList[0])
      : -1;
    hlsInstance.currentLevel = -1;
    return;
  }
  const target = parseInt(preferredQuality, 10);
  const best = idxList.reduce((b, i) => Math.abs((lvls[i].height || 0) - target) < Math.abs((lvls[b].height || 0) - target) ? i : b, idxList[0]);
  hlsInstance.autoLevelCapping = best;
  hlsInstance.nextLevel = best;
}

function populateDynamicHlsQualityOptions() {
  const qSel = $("quality-select");
  if (!qSel) return;
  const heights = new Set((hlsInstance?.levels || []).map((l) => l.height).filter(Boolean));
  const opts = [
    ["auto", "Auto (Adaptive)"],
    ["1080", "1080p Full HD"],
    ["720", "720p HD"],
    ["480", "480p SD"],
    ["360", "360p Data Saver"],
    ["240", "240p Low Data"],
    ["144", "144p Ultra-Low"]
  ];
  qSel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}${v !== "auto" && heights.has(+v) ? " ✓" : ""}</option>`).join("");
  qSel.value = preferredQuality;
}

function updateStreamTechBadge() {
  const b = $("stream-tech-badge");
  if (!b) return;
  const codec = preferredCodec === "auto" ? (supportedCodecs.av01 ? "AV1-Ready" : "H.264") : preferredCodec.toUpperCase();
  const h = hlsInstance?.currentLevel >= 0 ? hlsInstance.levels[hlsInstance.currentLevel]?.height : null;
  const res = h ? `${h}p` : (preferredQuality === "auto" ? "Auto" : `${preferredQuality}p`);
  const mode = networkMode === "ultralow" ? "2G/3G Saver" : (networkMode === "balanced" ? "480p Cap" : "ABR");
  b.textContent = `${mode} • ${res} • ${codec} • ${playbackSpeed}x`;
}

function cycleNextServer() {
  if (!currentAnime) return;
  // Language-locked: cycling servers must never silently swap a Sub stream for
  // a Dub one (or the reverse). Walk forward within the current audio language,
  // then wrap into the same language of the other source type, then wrap the
  // current list itself.
  const isApi = currentServerType === "api";
  const list = isApi ? API_SERVERS : EMBED_SERVERS;
  const other = isApi ? EMBED_SERVERS : API_SERVERS;
  const lang = list[currentServerIndex]?.lang || "sub";
  const load = (api, i) => (api ? loadApiServer(i) : loadEmbedServer(i));

  // Auto HLS has already raced the providers and lost. Walking the Anivexa list
  // from here means one failed provider after another, so jump straight to the
  // same-language MegaPlay embed instead.
  if (isApi && list[currentServerIndex]?.provider === "auto") {
    const embIdx = other.findIndex((s) => s.lang === lang && /^megaplay/.test(s.key));
    if (embIdx !== -1) return load(false, embIdx);
  }

  for (let i = currentServerIndex + 1; i < list.length; i++) {
    if (list[i].lang === lang) return load(isApi, i);
  }
  const otherIdx = other.findIndex((s) => s.lang === lang);
  if (otherIdx !== -1) return load(!isApi, otherIdx);
  if (other.length) return load(!isApi, 0);
  const wrapIdx = list.findIndex((s) => s.lang === lang);
  if (wrapIdx !== -1) return load(isApi, wrapIdx);
}

