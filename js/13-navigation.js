document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) || currentServerType !== "api" || !currentAnime) return;
  const v = $("hls-video");
  if (!v || v.style.display === "none") return;
  if (e.code === "Space") { e.preventDefault(); v.paused ? v.play() : v.pause(); }
  else if (e.key === "f" || e.key === "F") { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen() : $("player-wrapper").requestFullscreen().catch(() => {}); }
  else if (e.key === "m" || e.key === "M") { e.preventDefault(); v.muted = !v.muted; }
  else if (e.key === "n" || e.key === "N") { e.preventDefault(); changeEpisode(1, true); }
  else if (e.key === "]") { e.preventDefault(); setPlaybackSpeed(Math.min(2, +(playbackSpeed + 0.25).toFixed(2))); }
  else if (e.key === "[") { e.preventDefault(); setPlaybackSpeed(Math.max(0.5, +(playbackSpeed - 0.25).toFixed(2))); }
});

const formatSeconds = (s) => `${Math.floor(Math.max(0, Math.floor(s || 0)) / 60)}:${String(Math.max(0, Math.floor(s || 0)) % 60).padStart(2, "0")}`;

function saveWatchHistory(a, ep, ts = 0, dur = 0) {
  if (!a?.id) return;
  const ex = watchHistory.find((h) => h?.id === a.id);
  watchHistory = [
    {
      ...a,
      ep,
      timestamp: ts > 0 ? ts : (ex?.ep === ep ? ex.timestamp : 0),
      duration: dur > 0 ? dur : (ex?.ep === ep ? ex.duration : 0),
      updatedAt: Date.now()
    },
    ...watchHistory.filter((h) => h?.id !== a.id)
  ].slice(0, 20);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function removeHistoryItem(e, id) {
  e.stopPropagation();
  watchHistory = watchHistory.filter((h) => h?.id !== id);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function renderContinueWatching() {
  const sec = $("continue-section");
  const strip = $("continue-strip");
  const items = filterAnimeByMaturity(watchHistory);
  if (!sec || !strip) return;
  if (!items.length) {
    sec.style.display = "none";
    return;
  }
  sec.style.display = "block";
  strip.innerHTML = "";
  items.forEach((it) => {
    const pct = it.duration > 0 ? Math.min(100, Math.round((it.timestamp / it.duration) * 100)) : 0;
    const c = document.createElement("div");
    c.className = "cw-card";
    c.innerHTML = [
      `<button class="cw-remove" title="Remove" onclick="removeHistoryItem(event,${it.id})">✕</button>`,
      `<img src="${escapeHtml(getCoverImage(it))}" alt="" loading="lazy"/>`,
      `<div class="cw-info"><div class="cw-title">${escapeHtml(getDisplayTitle(it))}</div>`,
      `<div class="cw-ep">Episode ${it.ep || 1}</div>`,
      `<div class="cw-time">${it.timestamp > 5 && it.duration > 0 ? `${formatSeconds(it.timestamp)} / ${formatSeconds(it.duration)}` : "Resume episode"}</div>`,
      `<div class="cw-progress-track"><div class="cw-progress-fill" style="width:${pct}%"></div></div></div>`
    ].join("");
    c.onclick = () => openAnime(it, it.ep || 1);
    strip.appendChild(c);
  });
}

function clearHistory() {
  watchHistory = [];
  localStorage.removeItem("vexin_history");
  renderContinueWatching();
}

function toggleWatchlist() {
  if (!currentAnime) return;
  const ex = watchlist.some((x) => x?.id === currentAnime.id);
  watchlist = ex ? watchlist.filter((x) => x?.id !== currentAnime.id) : [currentAnime, ...watchlist];
  localStorage.setItem("vexin_watchlist", JSON.stringify(watchlist));
  updateWatchlistButton();
  if (currentTab === "WATCHLIST") renderWatchlist();
}

const updateWatchlistButton = () => {
  if (currentAnime) $("watchlist-toggle-btn").textContent = watchlist.some((x) => x?.id === currentAnime.id) ? "✓ In My List" : "+ My List";
};

function renderWatchlist() {
  $("section-title").textContent = "My Saved List";
  $("hero-banner").style.display = "none";
  renderGrid(filterAnimeByMaturity(watchlist));
}

const setActiveNavTab = (tab) => document.querySelectorAll(".tab-btn, .rail-btn[data-tab], .mb-btn[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));

function showCatalogView() {
  $("schedule-section").style.display = $("leaderboard-section").style.display = "none";
  $("content-layout").style.display = "grid";
  renderContinueWatching();
}

function switchTab(tab) {
  setWatchingMode(false);
  // The left rail uses lowercase data-tab values; normalise them to the app's
  // tab names so both the rail and the header/mobile nav drive the same state.
  const raw = String(tab || "").toLowerCase();
  const TAB_MAP = {
    home: "TRENDING", trending: "TRENDING", search: "SEARCH", schedule: "SCHEDULE",
    leaderboard: "LEADERBOARD", watchlist: "WATCHLIST", airing: "AIRING",
    popular: "POPULAR", movies: "MOVIES", news: "NEWS", status: "STATUS", details: "DETAILS",
    guides: "GUIDES", settings: "SETTINGS"
  };
  const RAIL_KEY = {
    TRENDING: "home", SEARCH: "search", SCHEDULE: "schedule", LEADERBOARD: "leaderboard",
    WATCHLIST: "watchlist", NEWS: "news", STATUS: "status", DETAILS: "details",
    GUIDES: "guides", SETTINGS: "settings"
  };
  currentTab = TAB_MAP[raw] || String(tab || "").toUpperCase();
  setActiveNavTab(currentTab);
  const railKey = RAIL_KEY[currentTab] || raw;
  document.querySelectorAll(".side-rail .rail-item[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === railKey));

  const content = $("content-layout");
  const schedule = $("schedule-section");
  const board = $("leaderboard-section");
  const hero = $("hero-banner");
  const details = $("view-details");
  const news = $("view-news");
  const status = $("view-status");
  const guides = $("view-guides");
  const settingsView = $("view-settings");
  const hidePanel = (el) => { if (el) el.hidden = true; };

  if (currentTab === "NEWS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(status); hidePanel(guides); hidePanel(settingsView);
    if (news) news.hidden = false;
    return loadAnimeNewsFeed();
  }
  if (currentTab === "STATUS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(guides); hidePanel(settingsView);
    if (status) status.hidden = false;
    return runLiveStatusChecks();
  }
  if (currentTab === "DETAILS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(settingsView);
    if (details) details.hidden = false;
    return;
  }
  if (currentTab === "GUIDES") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(settingsView);
    if (guides) guides.hidden = false;
    if (typeof renderGuidesView === "function") renderGuidesView();
    return;
  }
  if (currentTab === "SETTINGS") {
    content.style.display = schedule.style.display = board.style.display = "none";
    hero.style.display = "none";
    hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(guides);
    if (settingsView) settingsView.hidden = false;
    if (typeof renderSettingsView === "function") renderSettingsView();
    return;
  }

  hidePanel(details); hidePanel(news); hidePanel(status); hidePanel(guides); hidePanel(settingsView);

  // "SEARCH" is not a catalog feed — the rail's Search item focuses the header
  // input instead (loadCatalog("SEARCH") would silently render a popularity list).
  if (currentTab === "SEARCH") {
    showCatalogView();
    const inp = $("search-input");
    if (inp) { inp.focus(); inp.select?.(); }
    return;
  }

  if (currentTab === "SCHEDULE") {
    hero.style.display = content.style.display = board.style.display = "none";
    schedule.style.display = "block";
    // The week timeline mounts into #schedule-container and hides the legacy
    // Prev/Today/Next toolbar itself; without it, keep the legacy schedule.
    if (typeof renderFastReanimeSchedule === "function" && $("schedule-container")) {
      return renderFastReanimeSchedule();
    }
    return setScheduleToday();
  }
  if (currentTab === "LEADERBOARD") {
    hero.style.display = content.style.display = schedule.style.display = "none";
    board.style.display = "block";
    return loadLeaderboard();
  }
  showCatalogView();
  currentTab === "WATCHLIST" ? renderWatchlist() : loadCatalog(currentTab);
}

function resetHome() {
  $("search-input").value = "";
  currentSearchTerm = "";
  closePlayer();
  switchTab("TRENDING");
}

