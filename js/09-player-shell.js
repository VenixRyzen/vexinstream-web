function openAnime(anime, ep = 1) {
  setWatchingMode(true);
  currentAnime = anime;
  currentEpisode = ep;
  anilistSyncedThisEp = xpAwardedThisEp = false;
  syncOptimizerUI();
  const sec = $("player-section");
  sec.style.display = "block";
  sec.scrollIntoView({ behavior: "smooth", block: "start" });
  $("now-playing-title").textContent = getDisplayTitle(anime);
  $("anilist-sync-toast").textContent = "";
  $("anime-synopsis").textContent = (anime.description || "No synopsis available.").replace(/<[^>]+>/g, "");
  renderServerButtons();
  renderEpisodeButtons();
  updateWatchlistButton();
  if ((preferDirectHls || networkMode === "ultralow") && API_SERVERS.length) {
    const apiIdx = audioPreference === "DUB"
      ? Math.max(0, API_SERVERS.findIndex((s) => s.lang === "dub"))
      : 0;
    return loadApiServer(apiIdx);
  }
  const dubIdx = audioPreference === "DUB" ? EMBED_SERVERS.findIndex((s) => s.lang === "dub") : -1;
  loadEmbedServer(dubIdx !== -1 ? dubIdx : 0);
}

function closePlayer() {
  setWatchingMode(false);
  ++apiLoadSeq;
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
    activeApiAbortCtrl = null;
  }
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  $("video-frame").src = "about:blank";
  $("player-section").style.display = "none";
  currentAnime = null;
  updatePageMetadata(null);
}

// Which server pills to show. Independent of `audioPreference`, which picks
// the default server; this only filters what is listed.
let preferredServerLang = localStorage.getItem("vexin_server_lang") || "sub";
let showAllServers = false;

function applyServerCollapse() {
  const collapsed = !showAllServers;
  ["embed-server-bar", "api-server-bar"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("server-list-collapsed", collapsed);
  });
  const btn = $("toggle-all-servers-btn");
  if (btn) btn.textContent = showAllServers ? "− Compact Servers" : "+ More Servers";
}

function setPreferredServerLang(lang) {
  preferredServerLang = lang;
  localStorage.setItem("vexin_server_lang", lang);
  document.querySelectorAll("#server-audio-pills .audio-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.serverAudio === lang);
  });
  renderServerButtons();
}

function toggleShowAllServers() {
  showAllServers = !showAllServers;
  applyServerCollapse();
}

function renderServerButtons() {
  const langOk = (s) => preferredServerLang === "all" || (s.lang || "sub") === preferredServerLang;
  const embBar = $("embed-server-bar");
  const apiBar = $("api-server-bar");
  embBar.innerHTML = "";
  apiBar.innerHTML = "";
  // Everything past the first five pills hides behind "+ More Servers".
  let shown = 0;
  EMBED_SERVERS.forEach((s, i) => {
    if (!langOk(s)) return;
    const b = document.createElement("button");
    b.className = "srv-btn"
      + (currentServerType === "embed" && currentServerIndex === i ? " active" : "")
      + (shown >= 5 ? " srv-extra" : "");
    shown++;
    b.innerHTML = `${escapeHtml(s.name)} <span class="shield-dot">${isServerSandboxed(s.key) ? "🛡️" : "▶️"}</span>`;
    b.onclick = () => loadEmbedServer(i);
    embBar.appendChild(b);
  });
  const avail = currentAnime ? (anivexaAvailability[currentAnime.id] || {}) : {};
  shown = 0;
  API_SERVERS.forEach((s, i) => {
    if (!langOk(s)) return;
    const b = document.createElement("button");
    b.className = "srv-btn"
      + (currentServerType === "api" && currentServerIndex === i ? " active" : "")
      + (shown >= 5 ? " srv-extra" : "");
    shown++;
    const status = avail[s.provider];
    const dot = status === true ? " 🟢" : (status === false ? " ⚪" : "");
    b.textContent = s.name + dot;
    b.onclick = () => loadApiServer(i);
    apiBar.appendChild(b);
  });
  applyServerCollapse();
}

const getReleasedEpisodeCount = (a) => a.nextAiringEpisode?.episode > 1 ? a.nextAiringEpisode.episode - 1 : (a.episodes > 0 ? a.episodes : 24);

function renderEpisodeButtons() {
  const g = $("episode-grid");
  g.innerHTML = "";
  const total = getReleasedEpisodeCount(currentAnime);
  const maxW = watchHistory.find((h) => h?.id === currentAnime.id)?.ep || 0;
  for (let ep = 1; ep <= total; ep++) {
    const b = document.createElement("button");
    b.className = "ep-btn" + (ep === currentEpisode ? " active" : (ep <= maxW ? " watched" : ""));
    b.textContent = ep;
    b.onclick = () => selectEpisode(ep);
    g.appendChild(b);
  }
}

function jumpToEpisode() {
  const v = parseInt($("ep-jump-input").value, 10);
  if (v >= 1 && currentAnime) {
    selectEpisode(Math.min(v, getReleasedEpisodeCount(currentAnime)));
    $("ep-jump-input").value = "";
  }
}

function selectEpisode(ep, markPrev = false) {
  if (markPrev && currentAnime && ep > currentEpisode) awardWatchXp(currentAnime, currentEpisode);
  currentEpisode = ep;
  anilistSyncedThisEp = xpAwardedThisEp = false;
  $("anilist-sync-toast").textContent = "";
  renderEpisodeButtons();
  currentServerType === "embed" ? loadEmbedServer(currentServerIndex) : loadApiServer(currentServerIndex);
}

function changeEpisode(d, markCur = false) {
  const n = currentEpisode + d;
  if (n >= 1 && n <= getReleasedEpisodeCount(currentAnime)) selectEpisode(n, markCur && d > 0);
}

function mountEmbedIframe(url, sandboxEnabled, labelText) {
  clearTimeout(embedWatchdogTimer);
  const nf = document.createElement("iframe");
  nf.id = "video-frame";
  // Wildcard origins so autoplay/fullscreen survive a redirect to a mirror or
  // nested video host. `allow` supersedes the legacy allowfullscreen attribute,
  // so that attribute is omitted to avoid the precedence warning.
  nf.allow = "autoplay *; encrypted-media *; fullscreen *; picture-in-picture *; screen-wake-lock *";
  nf.referrerPolicy = "origin";
  nf.style.display = "block";
  // NOTE: "allow-encrypted-media" is only valid inside allow="…", not sandbox="…".
  if (sandboxEnabled) nf.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-presentation");
  let loaded = false;
  nf.onload = () => {
    loaded = true;
    clearTimeout(embedWatchdogTimer);
  };
  nf.src = url;
  $("video-frame").replaceWith(nf);
  embedWatchdogTimer = setTimeout(() => {
    if (!loaded && currentAnime) {
      $("shield-notice-text").innerHTML = `<strong>⏳ ${escapeHtml(labelText)} is taking a while:</strong> Tap <strong>⚡ Next Server</strong> or pick another source below.`;
    }
  }, 10000);
}

function loadEmbedServer(idx) {
  ++apiLoadSeq;
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
    activeApiAbortCtrl = null;
  }
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  currentServerType = "embed";
  currentServerIndex = idx;
  renderServerButtons();
  const srv = EMBED_SERVERS[idx];
  const url = srv.url(currentAnime.id, currentEpisode, currentAnime.idMal);
  const sb = isServerSandboxed(srv.key);
  $("hls-status").style.display = $("hls-video").style.display = $("hls-hotkey-bar").style.display = "none";
  updateAdShieldUI(srv);
  updateStreamTechBadge();
  mountEmbedIframe(url, sb, srv.name);
  $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);
  saveWatchHistory(currentAnime, currentEpisode);
  logDebug(`Loaded embed [${srv.name}] sandbox=${sb}: ${url}`);
}
const switchToPrimaryServer = () => loadEmbedServer(0);

