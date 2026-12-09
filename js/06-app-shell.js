function logDebug(msg) {
  const el = $("debug-console");
  if (!el) return;
  const d = document.createElement("div");
  d.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  el.appendChild(d);
  el.scrollTop = el.scrollHeight;
}

function toggleConsole() {
  const d = $("console-drawer");
  d.style.display = d.style.display === "block" ? "none" : "block";
}

async function detectBrowserEnvironment() {
  try {
    if (navigator.brave?.isBrave) isBraveBrowser = await navigator.brave.isBrave();
  } catch {}
  if ($("brave-badge")) $("brave-badge").style.display = isBraveBrowser ? "inline-block" : "none";
}

const isIosSafari = () => (
  (/iPad|iPhone|iPod/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) &&
  !(window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true)
);

function initMaturityPrompt() {
  if (!localStorage.getItem("vexin_maturity_chosen")) $("maturity-banner").style.display = "block";
  updateMaturityUI();
}

function chooseInitialMaturity(m) {
  localStorage.setItem("vexin_maturity_chosen", "1");
  $("maturity-banner").style.display = "none";
  updateMaturitySetting(m);
}

function updateMaturitySetting(m) {
  maturityMode = m;
  localStorage.setItem("vexin_maturity", m);
  localStorage.setItem("vexin_maturity_chosen", "1");
  updateMaturityUI();
  buildGenrePills();
  refreshCurrentCatalog();
  loadSidebarTrending(currentSidebarTab);
}

function updateMaturityUI() {
  if ($("setting-maturity")) $("setting-maturity").value = maturityMode;
  const p = $("maturity-pill-btn");
  if (!p) return;
  p.textContent = maturityMode === "SFW" ? "🛡️ SFW" : (maturityMode === "STANDARD" ? "🎭 Standard" : "🔞 18+");
}

const filterAnimeByMaturity = (list) => (Array.isArray(list) ? list : []).filter(
  (a) => a?.id && !(a.genres || []).includes("Hentai") && (maturityMode === "MATURE" || (!a.isAdult && (maturityMode !== "SFW" || !(a.genres || []).includes("Ecchi"))))
);

function applySavedAppearance() {
  document.documentElement.setAttribute("data-theme", themeMode);
  document.documentElement.setAttribute("data-accent", accentColor);
  updateAppearanceUI();
}

function toggleTheme() {
  themeMode = themeMode === "dark" ? "light" : "dark";
  localStorage.setItem("vexin_theme", themeMode);
  document.documentElement.setAttribute("data-theme", themeMode);
  updateAppearanceUI();
}

function setAccent(c) {
  accentColor = c;
  localStorage.setItem("vexin_accent", c);
  document.documentElement.setAttribute("data-accent", c);
  if ($("meta-theme-color") && ACCENT_HEX[c]) $("meta-theme-color").setAttribute("content", "#" + ACCENT_HEX[c]);
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed" && /^vidlink/.test(EMBED_SERVERS[currentServerIndex].key)) {
    loadEmbedServer(currentServerIndex);
  }
}

function updateTitleLang(l) {
  titleLang = l;
  localStorage.setItem("vexin_title_lang", l);
  updateAppearanceUI();
  renderContinueWatching();
  if (currentAnime) $("now-playing-title").textContent = getDisplayTitle(currentAnime);
  if (heroSlides.length) renderHeroSlide(heroSlideIndex);
  if (currentTab === "SCHEDULE") loadScheduleByDate($("schedule-date-picker").value);
  else if (currentTab !== "LEADERBOARD") refreshCurrentCatalog();
  loadSidebarTrending(currentSidebarTab);
}

function togglePreferDirectHls() {
  preferDirectHls = !preferDirectHls;
  localStorage.setItem("vexin_prefer_hls", String(preferDirectHls));
  updateAppearanceUI();
  pushToast(preferDirectHls
    ? "⚡ <strong>Ad-Free Direct HLS First:</strong> Episodes will start in native ad-free HLS automatically."
    : "▶️ <strong>Embed Player First:</strong> Episodes will open in MegaPlay embed first.");
}

function toggleAutoNext() {
  autoNextEnabled = !autoNextEnabled;
  localStorage.setItem("vexin_autonext", String(autoNextEnabled));
  updateAppearanceUI();
}

function updateAppearanceUI() {
  if ($("setting-theme-btn")) $("setting-theme-btn").textContent = themeMode === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode";
  if ($("setting-title-lang")) $("setting-title-lang").value = titleLang;
  $("lang-en-btn")?.classList.toggle("active", titleLang === "ENGLISH");
  $("lang-jp-btn")?.classList.toggle("active", titleLang === "ROMAJI");
  const t = autoNextEnabled ? "ON" : "OFF";
  if ($("autonext-btn")) $("autonext-btn").textContent = `⏭ Auto-Next: ${t}`;
  if ($("setting-autonext-btn")) $("setting-autonext-btn").textContent = t;
  if ($("setting-prefer-hls-btn")) $("setting-prefer-hls-btn").textContent = preferDirectHls ? "ON" : "OFF";
  document.querySelectorAll("#accent-swatches .swatch").forEach((s) => s.classList.toggle("active", s.dataset.color === accentColor));
  if ($("sandbox-memory-count")) {
    const n = Object.keys(sandboxPrefs).length;
    $("sandbox-memory-count").textContent = n ? `${n} custom server rule(s) saved in memory` : "Using fast unlocked player defaults";
  }
}

const openSettingsModal = () => {
  updateAppearanceUI();
  updateMaturityUI();
  $("settings-modal").style.display = "flex";
};
const closeSettingsModal = () => { $("settings-modal").style.display = "none"; };

function getDisplayTitle(a) {
  if (!a?.title) return "Unknown Title";
  if (typeof a.title === "string") return a.title;
  if (titleLang === "ROMAJI") return a.title.romaji || a.title.english || a.title.native || "Unknown Title";
  const syn = (a.synonyms || []).find((s) => /^[A-Za-z0-9\s:'"!?.,&\-()]+$/.test(s) && s.length > 2 && s.length < 75);
  return a.title.english || syn || a.title.romaji || a.title.native || "Unknown Title";
}

function getSecondaryTitle(a) {
  if (!a?.title || typeof a.title === "string") return "";
  const p = getDisplayTitle(a);
  const alt = titleLang === "ROMAJI" ? a.title.english : a.title.romaji;
  return alt && alt !== p ? alt : "";
}

function updatePageMetadata(anime, ep) {
  const defT = "VexinStream — Watch Anime Free | by VenixRyzen";
  const defD = "Stream trending, airing, and classic anime free in HD with multi-source servers, Ad-Shield protection, and AniList sync. Created by VenixRyzen.";
  const defI = "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg";
  // `ep` is optional: the Details view names a series, not an episode. Only a
  // real positive number earns the "Episode N" title and the ?ep= parameter —
  // otherwise the old code emitted "Episode undefined" and ?ep=undefined.
  const epNum = Number(ep);
  const hasEp = Number.isFinite(epNum) && epNum > 0;
  const t = anime
    ? (hasEp ? `Watch ${getDisplayTitle(anime)} Episode ${epNum} — VexinStream` : `Watch ${getDisplayTitle(anime)} — VexinStream`)
    : defT;
  const d = anime ? (anime.description || defD).replace(/<[^>]+>/g, "").slice(0, 180) : defD;
  const img = anime ? (anime.bannerImage || getCoverImage(anime) || defI) : defI;
  document.title = t;
  [
    ["og-title", t], ["og-description", d], ["og-image", img],
    ["twitter-title", t], ["twitter-description", d], ["twitter-image", img]
  ].forEach(([id, v]) => $(id)?.setAttribute("content", v));
  if (anime) {
    const u = new URL(window.location.href);
    u.searchParams.set("anime", anime.id);
    if (hasEp) u.searchParams.set("ep", epNum);
    window.history.replaceState({}, "", u.toString());
  }
}

async function checkDeepLinkOnLoad() {
  const p = new URLSearchParams(window.location.search);
  if (p.get("user")) viewPublicProfile(p.get("user"));
  const animeId = parseInt(p.get("anime"), 10);
  if (!animeId) return;
  try {
    const data = await fetchAniList(`query($id:Int){Media(id:$id,type:ANIME){${MEDIA_FIELDS}}}`, { id: animeId });
    if (data?.Media) openAnime(data.Media, parseInt(p.get("ep"), 10) || 1);
  } catch {}
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $("header-install-btn").style.display = "inline-flex";
  $("settings-install-row").style.display = "flex";
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  $("header-install-btn").style.display = "none";
  $("settings-install-row").style.display = "none";
});

async function triggerInstallPWA() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") deferredInstallPrompt = null;
  } else if (isIosSafari()) {
    $("ios-install-modal").style.display = "flex";
  }
}
const closeIosModal = () => { $("ios-install-modal").style.display = "none"; };

