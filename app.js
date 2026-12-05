/* ==========================================================================
   VexinStream v8.1 — Modular Application Logic (app.js)
   Created by VenixRyzen | Zero-Build Vanilla JS
   ========================================================================== */

const ANILIST_API = "https://graphql.anilist.co";
const ANIVEXA_API_URL = "https://anivexa-api.onrender.com";
const ANILIST_CLIENT_ID = localStorage.getItem("vexin_anilist_client_id") || "";

const SUPABASE_URL = "https://vcluslrajxsgwkporcqq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_rw52jeNwyNvzLkb-zVXBLQ_NYENSgWS";

const DEV_SECRET_CODE = "venixdev";

// Inline fallback in case index.html is opened directly via file:// protocol
const FALLBACK_CATALOG = {
  version: "8.1",
  xpPerEpisode: 50,
  baseGenres: [
    "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror",
    "Mecha", "Music", "Mystery", "Psychological", "Romance", "Sci-Fi",
    "Slice of Life", "Sports", "Supernatural", "Thriller"
  ],
  accentHex: {
    purple: "7c5cff",
    cyan: "06b6d4",
    crimson: "ef4444",
    emerald: "10b981",
    amber: "f59e0b",
    pink: "ec4899"
  },
  embedServers: [
    { key: "vidnest-sub",      name: "Vidnest (Sub)",         lang: "sub", defaultSandbox: true,  template: "https://vidnest.fun/anime/{id}/{ep}/sub" },
    { key: "vidnest-dub",      name: "Vidnest (Dub)",         lang: "dub", defaultSandbox: true,  template: "https://vidnest.fun/anime/{id}/{ep}/dub" },
    { key: "vidlink-sub",      name: "VidLink Pro (Sub)",     lang: "sub", defaultSandbox: false, template: "https://vidlink.pro/anime/{idMal}/{ep}/sub?primaryColor={accent}&fallback=true" },
    { key: "vidlink-dub",      name: "VidLink Pro (Dub)",     lang: "dub", defaultSandbox: false, template: "https://vidlink.pro/anime/{idMal}/{ep}/dub?primaryColor={accent}&fallback=true" },
    { key: "autoembed-sub",    name: "AutoEmbed (Sub)",       lang: "sub", defaultSandbox: false, template: "https://player.autoembed.cc/embed/anime/{idMal}/{ep}" },
    { key: "vidsrc-cc-sub",    name: "VidSrc CC (Sub)",       lang: "sub", defaultSandbox: false, template: "https://vidsrc.cc/v2/embed/anime/ani{id}/{ep}/sub" },
    { key: "vidsrc-cc-dub",    name: "VidSrc CC (Dub)",       lang: "dub", defaultSandbox: false, template: "https://vidsrc.cc/v2/embed/anime/ani{id}/{ep}/dub" },
    { key: "megaplay-mal-sub", name: "MegaPlay (Sub)",        lang: "sub", defaultSandbox: false, template: "https://megaplay.buzz/stream/mal/{idMal}/{ep}/sub" },
    { key: "megaplay-mal-dub", name: "MegaPlay (Dub)",        lang: "dub", defaultSandbox: false, template: "https://megaplay.buzz/stream/mal/{idMal}/{ep}/dub" },
    { key: "vidnest-pahe-sub", name: "AnimePahe Embed (Sub)", lang: "sub", defaultSandbox: true,  template: "https://vidnest.fun/animepahe/{id}/{ep}/sub" },
    { key: "vidnest-pahe-dub", name: "AnimePahe Embed (Dub)", lang: "dub", defaultSandbox: true,  template: "https://vidnest.fun/animepahe/{id}/{ep}/dub" },
    { key: "rivestream-sub",   name: "RiveStream (Sub)",      lang: "sub", defaultSandbox: false, template: "https://rivestream.org/embed?type=anime&id={id}&episode={ep}" },
    { key: "2embed-anime-sub", name: "2Embed Anime (Sub)",    lang: "sub", defaultSandbox: false, template: "https://www.2embed.cc/embedanime/{idMal}-episode-{ep}" },
    { key: "zoko-sub",         name: "ZokoAnime (Sub)",       lang: "sub", defaultSandbox: true,  template: "https://zokoanime.video/stream/ani/{id}/{ep}/sub" },
    { key: "zoko-dub",         name: "ZokoAnime (Dub)",       lang: "dub", defaultSandbox: true,  template: "https://zokoanime.video/stream/ani/{id}/{ep}/dub" },
    { key: "videasy-sub",      name: "Videasy Backup (Sub)",  lang: "sub", defaultSandbox: true,  template: "https://player.videasy.net/anime/{id}/{ep}?color={accent}&overlay=true" },
    { key: "videasy-dub",      name: "Videasy Backup (Dub)",  lang: "dub", defaultSandbox: true,  template: "https://player.videasy.net/anime/{id}/{ep}?dub=true&color={accent}&overlay=true" }
  ],
  apiServers: [
    { key: "anizone-sub",   name: "AniZone (HLS • Low Data)", provider: "anizone",   lang: "sub" },
    { key: "animepahe-sub", name: "AnimePahe (HLS • Fast)",   provider: "animepahe", lang: "sub" },
    { key: "anikoto-sub",   name: "Anikoto (Sub)",            provider: "anikoto",   lang: "sub" },
    { key: "anikoto-dub",   name: "Anikoto (Dub)",            provider: "anikoto",   lang: "dub" },
    { key: "anineko-sub",   name: "AniNeko (HLS)",            provider: "anineko",   lang: "sub" },
    { key: "reanime-sub",   name: "Re:ANIME (Sub)",           provider: "reanime",   lang: "sub" },
    { key: "allmanga-sub",  name: "AllManga (HLS)",           provider: "allmanga",  lang: "sub" },
    { key: "animegg-sub",   name: "AnimeGG (Sub)",            provider: "animegg",   lang: "sub" }
  ],
  cosmetics: {
    titles: [
      { id: "newcomer",        label: "Newcomer",        icon: "🌱", requiredLevel: 1 },
      { id: "sub-enjoyer",     label: "Sub Enjoyer",     icon: "📺", requiredLevel: 2 },
      { id: "binge-watcher",   label: "Binge Watcher",   icon: "🍿", requiredLevel: 4 },
      { id: "night-owl",       label: "Night Owl",       icon: "🌙", requiredLevel: 6 },
      { id: "sakuga-hunter",   label: "Sakuga Hunter",   icon: "✨", requiredLevel: 9 },
      { id: "vexin-vanguard",  label: "Vexin Vanguard",  icon: "🛡️", requiredLevel: 12 },
      { id: "anime-archivist", label: "Anime Archivist", icon: "📚", requiredLevel: 16 },
      { id: "venix-elite",     label: "Venix Elite",     icon: "👑", requiredLevel: 20 }
    ],
    nameColors: [
      { id: "default",          label: "Default",          css: "nc-default",          requiredLevel: 1 },
      { id: "cyber-cyan",       label: "Cyber Cyan",       css: "nc-cyber-cyan",       requiredLevel: 2 },
      { id: "sakura-pink",      label: "Sakura Pink",      css: "nc-sakura-pink",      requiredLevel: 3 },
      { id: "emerald-mint",     label: "Emerald Mint",     css: "nc-emerald-mint",     requiredLevel: 5 },
      { id: "royal-gold",       label: "Royal Gold",       css: "nc-royal-gold",       requiredLevel: 7 },
      { id: "sunset-gradient",  label: "Sunset Gradient",  css: "nc-sunset-gradient",  requiredLevel: 10 },
      { id: "nebula-gradient",  label: "Nebula Gradient",  css: "nc-nebula-gradient",  requiredLevel: 13 },
      { id: "prismatic-rgb",    label: "Prismatic RGB",    css: "nc-prismatic-rgb",    requiredLevel: 18 }
    ],
    nameEffects: [
      { id: "none",            label: "None",            css: "",                     requiredLevel: 1 },
      { id: "soft-glow",       label: "Soft Glow",       css: "ne-soft-glow",         requiredLevel: 6 },
      { id: "neon-pulse",      label: "Neon Pulse",      css: "ne-neon-pulse",        requiredLevel: 11 },
      { id: "shimmer-sweep",   label: "Shimmer Sweep",   css: "ne-shimmer-sweep",     requiredLevel: 15 },
      { id: "chromatic-wave",  label: "Chromatic Wave",  css: "ne-chromatic-wave",    requiredLevel: 20 }
    ],
    avatarFrames: [
      { id: "none",            label: "None",            css: "",                     requiredLevel: 1 },
      { id: "accent-ring",     label: "Accent Ring",     css: "af-accent-ring",       requiredLevel: 3 },
      { id: "gold-crest",      label: "Gold Crest",      css: "af-gold-crest",        requiredLevel: 8 },
      { id: "cyber-pulse",     label: "Cyber Pulse",     css: "af-cyber-pulse",       requiredLevel: 14 },
      { id: "legendary-aura",  label: "Legendary Aura",  css: "af-legendary-aura",    requiredLevel: 20 }
    ],
    banners: [
      { id: "sunset-drift",    label: "Sunset Drift",    css: "pbn-sunset-drift",     requiredLevel: 1 },
      { id: "sakura-night",    label: "Sakura Night",    css: "pbn-sakura-night",     requiredLevel: 4 },
      { id: "neon-city",       label: "Neon City",        css: "pbn-neon-city",        requiredLevel: 8 },
      { id: "aurora-sky",      label: "Aurora Sky",      css: "pbn-aurora-sky",       requiredLevel: 12 },
      { id: "starlight-void",  label: "Starlight Void",  css: "pbn-starlight-void",   requiredLevel: 17 }
    ]
  }
};

let CATALOG = FALLBACK_CATALOG;
let XP_PER_EPISODE = FALLBACK_CATALOG.xpPerEpisode;
let ACCENT_HEX = FALLBACK_CATALOG.accentHex;
let COSMETICS_CATALOG = FALLBACK_CATALOG.cosmetics;
let EMBED_SERVERS = [];
let API_SERVERS = [];

// ==========================================================================
// Application State
// ==========================================================================
let currentTab = "TRENDING";
let currentSearchTerm = "";
let selectedGenres = new Set();
let selectedYear = "";
let selectedFormat = "";
let selectedStatus = "";
let audioPreference = "ALL"; // "ALL" | "SUB" | "DUB"

let currentAnime = null;
let currentEpisode = 1;
let currentServerType = "embed";
let currentServerIndex = 0;
let hlsInstance = null;
let activeStreamUrl = "";
let anilistSyncedThisEp = false;
let xpAwardedThisEp = false;
let activeScheduleDate = new Date();
let isBraveBrowser = false;
let embedWatchdogTimer = null;

// Stream Quality, Network Optimization, Codec & Playback Speed State
let networkMode = localStorage.getItem("vexin_net_mode") || "auto"; // "auto" | "ultralow" | "balanced" | "max"
let preferredQuality = localStorage.getItem("vexin_quality") || "auto"; // "auto" | "1080" | "720" | "480" | "360" | "240" | "144"
let preferredCodec = localStorage.getItem("vexin_codec") || "auto"; // "auto" | "av01" | "hvc1" | "vp09" | "avc1"
let playbackSpeed = parseFloat(localStorage.getItem("vexin_speed") || "1") || 1;
let supportedCodecs = { av01: false, hvc1: false, vp09: false, avc1: true };

// Hero Spotlight Carousel State
let heroSlides = [];
let heroSlideIndex = 0;
let heroAutoTimer = null;

// Supabase Auth, Profile & Cosmetics State
let supabaseClient = null;
let supabaseUser = null;
let supabaseProfile = null;
let authModalTab = "signin";
let profileCosmeticTab = "titles";
const xpSessionAwarded = new Set();
let leaderboardCache = [];
let lbSearchTimer = null;

// Preferences (persisted in localStorage)
let titleLang = localStorage.getItem("vexin_title_lang") || "ENGLISH";
let themeMode = localStorage.getItem("vexin_theme") || "dark";
let accentColor = localStorage.getItem("vexin_accent") || "purple";
let autoNextEnabled = localStorage.getItem("vexin_autonext") !== "false";
let maturityMode = localStorage.getItem("vexin_maturity") || "SFW";
let sandboxPrefs = JSON.parse(localStorage.getItem("vexin_sandbox_prefs") || "{}");

let deferredInstallPrompt = null;
let watchlist = JSON.parse(localStorage.getItem("vexin_watchlist") || "[]");
let watchHistory = JSON.parse(localStorage.getItem("vexin_history") || "[]");
let anilistToken = localStorage.getItem("vexin_anilist_token") || "";
let anilistUser = JSON.parse(localStorage.getItem("vexin_anilist_user") || "null");

// ==========================================================================
// Safe Image, Fetch Timeout & Pre-Warm Helpers
// ==========================================================================
function getCoverImage(anime) {
  if (!anime) return "";
  if (anime.coverImage && typeof anime.coverImage === "object") {
    return (
      anime.coverImage.large ||
      anime.coverImage.extraLarge ||
      anime.coverImage.medium ||
      anime.bannerImage ||
      ""
    );
  }
  if (typeof anime.coverImage === "string") return anime.coverImage;
  return anime.image || anime.bannerImage || "";
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    if (err.name === "AbortError") {
      throw new Error(`Request timed out (${Math.round(timeoutMs / 1000)}s)`);
    }
    throw err;
  }
}

function prewarmApiServer() {
  try {
    fetch(`${ANIVEXA_API_URL}/`, { mode: "no-cors", cache: "no-store" }).catch(() => {});
  } catch (_) {}
}

function detectSupportedCodecs() {
  const test = (mime) => {
    try {
      if (window.MediaSource && typeof MediaSource.isTypeSupported === "function") {
        if (MediaSource.isTypeSupported(mime)) return true;
      }
      const v = document.createElement("video");
      return Boolean(v.canPlayType && v.canPlayType(mime));
    } catch (_) {
      return false;
    }
  };
  supportedCodecs = {
    av01: test('video/mp4; codecs="av01.0.04M.08"'),
    hvc1: test('video/mp4; codecs="hvc1.1.6.L93.B0"') || test('video/mp4; codecs="hev1.1.6.L93.B0"'),
    vp09: test('video/webm; codecs="vp09.00.10.08"'),
    avc1: test('video/mp4; codecs="avc1.42E01E"')
  };
}

// ==========================================================================
// Catalog Loader & Server Builder
// ==========================================================================
async function loadCatalogConfig() {
  try {
    const res = await fetch("./catalog.json", { cache: "no-cache" });
    if (res.ok) {
      const parsed = await res.json();
      if (parsed && parsed.cosmetics) {
        CATALOG = parsed;
      }
    }
  } catch (err) {
    // Fallback automatically used when opened via file://
  }

  XP_PER_EPISODE = CATALOG.xpPerEpisode || 50;
  ACCENT_HEX = CATALOG.accentHex || FALLBACK_CATALOG.accentHex;
  COSMETICS_CATALOG = CATALOG.cosmetics || FALLBACK_CATALOG.cosmetics;

  const rawEmbeds = (CATALOG.embedServers && CATALOG.embedServers.length >= 12)
    ? CATALOG.embedServers
    : FALLBACK_CATALOG.embedServers;

  EMBED_SERVERS = rawEmbeds.map((srv) => ({
    key: srv.key,
    name: srv.name,
    lang: srv.lang || "sub",
    defaultSandbox: srv.defaultSandbox !== false,
    url: (id, ep, idMal) => {
      const mal = idMal || id;
      const accent = ACCENT_HEX[accentColor] || "7c5cff";
      return srv.template
        .replace(/\{id\}/g, encodeURIComponent(id))
        .replace(/\{idMal\}/g, encodeURIComponent(mal))
        .replace(/\{ep\}/g, encodeURIComponent(ep))
        .replace(/\{accent\}/g, encodeURIComponent(accent));
    }
  }));

  const rawApis = (CATALOG.apiServers && CATALOG.apiServers.length >= 6)
    ? CATALOG.apiServers
    : FALLBACK_CATALOG.apiServers;

  API_SERVERS = rawApis.map((srv) => ({
    key: srv.key,
    name: srv.name,
    provider: srv.provider,
    lang: srv.lang || "sub"
  }));
}

// ==========================================================================
// Dynamic UI Mounting (Stream Quality/Codec/Speed Bar + Public Profile Modal)
// ==========================================================================
function ensureEnhancedPlayerControls() {
  const controls = document.querySelector("#player-section .player-controls");
  if (!controls || document.getElementById("stream-optimizer-bar")) return;

  const bar = document.createElement("div");
  bar.id = "stream-optimizer-bar";
  bar.className = "stream-optimizer-bar";
  bar.innerHTML = `
    <div class="opt-group">
      <label for="net-mode-select">📶 Connection</label>
      <select id="net-mode-select" onchange="setNetworkMode(this.value)">
        <option value="auto">Auto (Fast Start ABR)</option>
        <option value="ultralow">Ultra-Low Internet (2G/3G Data Saver)</option>
        <option value="balanced">Balanced (480p Cap)</option>
        <option value="max">Max Quality (1080p+)</option>
      </select>
    </div>

    <div class="opt-group">
      <label for="quality-select">🎞️ Quality</label>
      <select id="quality-select" onchange="setStreamQuality(this.value)">
        <option value="auto">Auto (Adaptive)</option>
        <option value="1080">1080p Full HD</option>
        <option value="720">720p HD</option>
        <option value="480">480p SD</option>
        <option value="360">360p Data Saver</option>
        <option value="240">240p Low Data</option>
        <option value="144">144p Ultra-Low</option>
      </select>
    </div>

    <div class="opt-group">
      <label for="codec-select">🧬 Codec</label>
      <select id="codec-select" onchange="setStreamCodec(this.value)">
        <option value="auto">Auto Codec</option>
        <option value="av01">AV1 (Ultra-Low Bandwidth)</option>
        <option value="hvc1">HEVC / H.265 (High Efficiency)</option>
        <option value="vp09">VP9 (Web HD)</option>
        <option value="avc1">H.264 / AVC (Universal)</option>
      </select>
    </div>

    <div class="opt-group">
      <label for="playback-speed-select">⏩ Speed</label>
      <select id="playback-speed-select" onchange="setPlaybackSpeed(this.value)">
        <option value="0.5">0.5x</option>
        <option value="0.75">0.75x</option>
        <option value="1" selected>1.0x (Normal)</option>
        <option value="1.25">1.25x</option>
        <option value="1.5">1.5x</option>
        <option value="1.75">1.75x</option>
        <option value="2">2.0x</option>
      </select>
    </div>

    <div class="opt-status-row">
      <span id="stream-tech-badge" class="tech-pill">Ready</span>
      <button type="button" class="secondary opt-next-srv-btn" onclick="cycleNextServer()" title="Switch to next server if loading stalls">⚡ Next Server</button>
    </div>
  `;

  const shieldNotice = controls.querySelector(".shield-notice");
  if (shieldNotice) {
    shieldNotice.insertAdjacentElement("afterend", bar);
  } else {
    controls.prepend(bar);
  }

  // Sync saved preferences into dropdowns
  document.getElementById("net-mode-select").value = networkMode;
  document.getElementById("quality-select").value = preferredQuality;
  document.getElementById("codec-select").value = preferredCodec;
  document.getElementById("playback-speed-select").value = String(playbackSpeed);
  updateStreamTechBadge();
}

function ensurePublicProfileModal() {
  if (document.getElementById("public-profile-modal")) return;

  const modalWrap = document.createElement("div");
  modalWrap.id = "public-profile-modal";
  modalWrap.className = "modal-backdrop";
  modalWrap.onclick = (e) => {
    if (e.target === modalWrap) closePublicProfileModal();
  };
  modalWrap.innerHTML = `
    <div class="modal modal-profile" onclick="event.stopPropagation()">
      <div class="profile-modal-head">
        <h3 id="pub-profile-heading">👤 Viewer Profile</h3>
        <button type="button" class="secondary icon-btn" onclick="closePublicProfileModal()" title="Close">✕</button>
      </div>
      <div class="profile-modal-body" id="public-profile-body">
        <div class="loader">Loading profile...</div>
      </div>
    </div>
  `;
  document.body.appendChild(modalWrap);
}

function ensureLeaderboardSearchUI() {
  const toolbar = document.querySelector("#leaderboard-section .lb-toolbar");
  if (!toolbar || document.getElementById("lb-player-search-wrap")) return;

  const searchWrap = document.createElement("div");
  searchWrap.id = "lb-player-search-wrap";
  searchWrap.className = "lb-search-wrap";
  searchWrap.innerHTML = `
    <input
      type="text"
      id="lb-player-search-input"
      placeholder="🔍 Find player by name..."
      oninput="handleLeaderboardPlayerSearch(this.value)"
    />
  `;
  toolbar.appendChild(searchWrap);
}

// ==========================================================================
// Stream Optimizer Controls (Network Mode, 144p–1080p, AV1/HEVC/H.264, Speed)
// ==========================================================================
function setNetworkMode(mode) {
  networkMode = mode;
  localStorage.setItem("vexin_net_mode", mode);

  if (mode === "ultralow") {
    preferredQuality = "240";
    localStorage.setItem("vexin_quality", "240");
    const qSel = document.getElementById("quality-select");
    if (qSel) qSel.value = "240";
    pushToast("📶 <strong>Ultra-Low Internet Mode:</strong> Capped at 240p with fast-start tiny buffers.");
    // Switch to Direct HLS provider automatically if currently on heavy embed
    if (currentAnime && currentServerType === "embed" && API_SERVERS.length > 0) {
      loadApiServer(0);
      return;
    }
  } else if (mode === "balanced") {
    preferredQuality = "480";
    localStorage.setItem("vexin_quality", "480");
    const qSel = document.getElementById("quality-select");
    if (qSel) qSel.value = "480";
  } else if (mode === "max") {
    preferredQuality = "1080";
    localStorage.setItem("vexin_quality", "1080");
    const qSel = document.getElementById("quality-select");
    if (qSel) qSel.value = "1080";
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
    const nSel = document.getElementById("net-mode-select");
    if (nSel) nSel.value = "ultralow";
  }

  applyHlsQualityAndCodec();
  updateStreamTechBadge();

  if (currentAnime && currentServerType === "embed" && (q === "144" || q === "240" || q === "360")) {
    pushToast(`🎞️ <strong>${q}p Data Saver selected:</strong> Switch to a <em>Direct HLS</em> server below for strict resolution locking.`);
  }
}

function setStreamCodec(codec) {
  preferredCodec = codec;
  localStorage.setItem("vexin_codec", codec);

  if (codec !== "auto" && !supportedCodecs[codec]) {
    pushToast(`⚠️ Your browser/GPU reports limited hardware support for <strong>${codec.toUpperCase()}</strong>; will auto-fallback if unavailable.`);
  }

  applyHlsQualityAndCodec();
  updateStreamTechBadge();
}

function setPlaybackSpeed(speedVal) {
  const spd = Math.min(2.5, Math.max(0.25, parseFloat(speedVal) || 1));
  playbackSpeed = spd;
  localStorage.setItem("vexin_speed", String(spd));

  const sel = document.getElementById("playback-speed-select");
  if (sel) sel.value = String(spd);

  const video = document.getElementById("hls-video");
  if (video) {
    video.playbackRate = spd;
  }
  updateStreamTechBadge();
}

function applyHlsQualityAndCodec() {
  if (!hlsInstance || !Array.isArray(hlsInstance.levels) || hlsInstance.levels.length === 0) return;

  const levels = hlsInstance.levels;
  let candidateIndices = levels.map((_, i) => i);

  // Filter by preferred codec if manifest exposes multi-codec renditions
  if (preferredCodec !== "auto") {
    const codecMatches = candidateIndices.filter((i) => {
      const vc = (levels[i].videoCodec || levels[i].codecs || "").toLowerCase();
      if (preferredCodec === "av01") return vc.includes("av01") || vc.includes("av1");
      if (preferredCodec === "hvc1") return vc.includes("hvc1") || vc.includes("hev1") || vc.includes("hevc");
      if (preferredCodec === "vp09") return vc.includes("vp09") || vc.includes("vp9");
      if (preferredCodec === "avc1") return vc.includes("avc1") || vc.includes("avc");
      return true;
    });
    if (codecMatches.length > 0) {
      candidateIndices = codecMatches;
    }
  }

  if (preferredQuality === "auto") {
    hlsInstance.autoLevelCapping = -1;
    hlsInstance.currentLevel = -1;
    if (networkMode === "ultralow") {
      // Cap auto ABR to lowest available rendition
      const lowestIdx = candidateIndices.reduce((best, idx) =>
        (levels[idx].height || 9999) < (levels[best].height || 9999) ? idx : best, candidateIndices[0]
      );
      hlsInstance.autoLevelCapping = lowestIdx;
    }
    return;
  }

  const targetH = parseInt(preferredQuality, 10);
  // Pick closest level height <= targetH, or closest overall
  let bestIdx = candidateIndices[0];
  let bestDiff = Infinity;

  candidateIndices.forEach((idx) => {
    const h = levels[idx].height || 0;
    const diff = Math.abs(h - targetH);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });

  hlsInstance.autoLevelCapping = bestIdx;
  hlsInstance.nextLevel = bestIdx;
  logDebug(`Applied quality=${preferredQuality}p codec=${preferredCodec} -> level ${bestIdx} (${levels[bestIdx].height || "?"}p)`);
}

function populateDynamicHlsQualityOptions() {
  const qSel = document.getElementById("quality-select");
  if (!qSel) return;

  const standardOpts = [
    { val: "auto", label: "Auto (Adaptive)" },
    { val: "1080", label: "1080p Full HD" },
    { val: "720",  label: "720p HD" },
    { val: "480",  label: "480p SD" },
    { val: "360",  label: "360p Data Saver" },
    { val: "240",  label: "240p Low Data" },
    { val: "144",  label: "144p Ultra-Low" }
  ];

  let availableHeights = new Set();
  if (hlsInstance && Array.isArray(hlsInstance.levels)) {
    hlsInstance.levels.forEach((lvl) => {
      if (lvl.height) availableHeights.add(lvl.height);
    });
  }

  qSel.innerHTML = standardOpts.map((o) => {
    const hasNative = o.val !== "auto" && availableHeights.has(parseInt(o.val, 10));
    const suffix = hasNative ? " ✓" : "";
    return `<option value="${o.val}">${o.label}${suffix}</option>`;
  }).join("");

  qSel.value = preferredQuality;
}

function updateStreamTechBadge() {
  const badge = document.getElementById("stream-tech-badge");
  if (!badge) return;

  const codecLabel = preferredCodec === "auto"
    ? (supportedCodecs.av01 ? "AV1-Ready" : "H.264")
    : preferredCodec.toUpperCase();

  let activeRes = preferredQuality === "auto" ? "Auto" : `${preferredQuality}p`;
  if (hlsInstance && hlsInstance.currentLevel >= 0 && hlsInstance.levels[hlsInstance.currentLevel]) {
    const h = hlsInstance.levels[hlsInstance.currentLevel].height;
    if (h) activeRes = `${h}p`;
  }

  const modeTag = networkMode === "ultralow" ? "2G/3G Saver" : (networkMode === "balanced" ? "480p Cap" : "ABR");
  badge.textContent = `${modeTag} • ${activeRes} • ${codecLabel} • ${playbackSpeed}x`;
}

function cycleNextServer() {
  if (!currentAnime) return;
  if (currentServerType === "embed") {
    if (currentServerIndex + 1 < EMBED_SERVERS.length) {
      loadEmbedServer(currentServerIndex + 1);
    } else if (API_SERVERS.length > 0) {
      loadApiServer(0);
    } else {
      loadEmbedServer(0);
    }
  } else {
    if (currentServerIndex + 1 < API_SERVERS.length) {
      loadApiServer(currentServerIndex + 1);
    } else {
      loadEmbedServer(0);
    }
  }
}

// ==========================================================================
// Leveling & Custom Title/Color Helpers
// ==========================================================================
function levelFromXp(xp) {
  const safe = Math.max(0, Math.floor(Number(xp) || 0));
  return Math.floor(Math.sqrt(safe / 100)) + 1;
}

function xpForLevel(level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  return Math.pow(lvl - 1, 2) * 100;
}

function cosmeticCss(category, id) {
  const list = COSMETICS_CATALOG[category] || [];
  const item = list.find((x) => x.id === id) || list[0];
  return item && item.css ? item.css : "";
}

function cosmeticLabel(category, id) {
  const list = COSMETICS_CATALOG[category] || [];
  return list.find((x) => x.id === id) || list[0] || null;
}

function renderTitleBadge(p, clsName) {
  if (p && p.custom_title && p.custom_title.trim()) {
    return `<span class="${clsName}">${escapeHtml(p.custom_title.trim())}</span>`;
  }
  const title = cosmeticLabel("titles", p && p.equipped_title);
  return title ? `<span class="${clsName}">${escapeHtml((title.icon || "") + " " + title.label)}</span>` : "";
}

function getCustomNameVisuals(p) {
  const raw = (p && p.custom_name_color ? String(p.custom_name_color) : "").trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) {
    return { css: "", style: `color:${raw};` };
  }
  if (/^linear-gradient\(90deg,\s*#[0-9a-f]{6},\s*#[0-9a-f]{6}\)$/i.test(raw)) {
    return {
      css: "",
      style: `background-image:${raw};color:transparent;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;`
    };
  }
  return { css: cosmeticCss("nameColors", p && p.equipped_name_color), style: "" };
}

function pushToast(html, variant = "ok") {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "xp-toast" + (variant === "levelup" ? " levelup" : "");
  el.innerHTML = html;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, variant === "levelup" ? 5500 : 3600);
}

// ==========================================================================
// Supabase Initialization, Profile & XP Engine
// ==========================================================================
function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR_PROJECT")
  );
}

async function initSupabase() {
  if (!isSupabaseConfigured() || !window.supabase) {
    updateAuthUI();
    return;
  }

  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    });

    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (code) {
      await supabaseClient.auth.exchangeCodeForSession(code);
      url.searchParams.delete("code");
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session && session.user) {
      supabaseUser = session.user;
      await loadOrCreateSupabaseProfile();
    }

    supabaseClient.auth.onAuthStateChange(async (_event, sessionObj) => {
      supabaseUser = sessionObj ? sessionObj.user : null;
      if (supabaseUser) {
        await loadOrCreateSupabaseProfile();
      } else {
        supabaseProfile = null;
      }
      updateAuthUI();
      if (currentTab === "LEADERBOARD") loadLeaderboard();
    });
  } catch (err) {
    logDebug("Supabase init warning: " + err.message);
  }
  updateAuthUI();
}

async function loadOrCreateSupabaseProfile() {
  if (!supabaseClient || !supabaseUser) return null;
  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", supabaseUser.id)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      supabaseProfile = data;
      return data;
    }

    const meta = supabaseUser.user_metadata || {};
    const fallbackName =
      meta.display_name ||
      meta.full_name ||
      meta.name ||
      (supabaseUser.email ? supabaseUser.email.split("@")[0] : "VexinViewer");

    const { data: inserted, error: insertErr } = await supabaseClient
      .from("profiles")
      .insert({
        id: supabaseUser.id,
        display_name: String(fallbackName).slice(0, 28),
        avatar_url: meta.avatar_url || meta.picture || null
      })
      .select("*")
      .single();

    if (!insertErr && inserted) {
      supabaseProfile = inserted;
    }
  } catch (err) {
    logDebug("Profile load warning: " + err.message);
  }
  return supabaseProfile;
}

async function awardWatchXp(anime, epNum) {
  if (!anime || !anime.id) return;
  const ep = Math.max(1, parseInt(epNum, 10) || 1);
  const localKey = `${anime.id}:${ep}`;
  if (xpSessionAwarded.has(localKey)) return;

  if (!supabaseClient || !supabaseUser) {
    xpSessionAwarded.add(localKey);
    pushToast(`✨ Sign in to bank <strong>+${XP_PER_EPISODE} XP</strong> &amp; unlock cosmetics!`);
    return;
  }

  xpSessionAwarded.add(localKey);
  try {
    const { data, error } = await supabaseClient.rpc("award_watch_xp", {
      p_anime_id: Number(anime.id),
      p_episode_num: ep
    });

    if (error) {
      xpSessionAwarded.delete(localKey);
      logDebug("XP award error: " + error.message);
      return;
    }

    if (data && data.awarded) {
      const prevLevel = supabaseProfile ? levelFromXp(supabaseProfile.xp) : 1;
      supabaseProfile = Object.assign({}, supabaseProfile || {}, {
        xp: data.xp,
        level: data.level,
        episodes_watched: data.episodes_watched
      });
      updateAuthUI();

      if (data.level > prevLevel) {
        pushToast(`🎉 <strong>LEVEL UP! You reached Level ${data.level}!</strong><br/>Check Profile &amp; Cosmetics for new unlocks.`, "levelup");
      } else {
        pushToast(`⚡ <strong>+${data.xp_gained || XP_PER_EPISODE} XP</strong> • Lv ${data.level} (${data.xp.toLocaleString()} XP)`);
      }
      if (currentTab === "LEADERBOARD") loadLeaderboard();
    }
  } catch (err) {
    xpSessionAwarded.delete(localKey);
    logDebug("XP RPC exception: " + err.message);
  }
}

// ==========================================================================
// Diagnostics Console
// ==========================================================================
function logDebug(msg) {
  const el = document.getElementById("debug-console");
  if (!el) return;
  const line = document.createElement("div");
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  el.appendChild(line);
  el.scrollTop = el.scrollHeight;
}

function toggleConsole() {
  const d = document.getElementById("console-drawer");
  d.style.display = d.style.display === "block" ? "none" : "block";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ==========================================================================
// Browser & Device Detection
// ==========================================================================
async function detectBrowserEnvironment() {
  try {
    if (navigator.brave && typeof navigator.brave.isBrave === "function") {
      isBraveBrowser = await navigator.brave.isBrave();
    }
  } catch (e) {
    isBraveBrowser = false;
  }
  const badge = document.getElementById("brave-badge");
  if (badge) badge.style.display = isBraveBrowser ? "inline-block" : "none";
}

function isIosSafari() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  return isIOS && !isStandalone;
}

// ==========================================================================
// Maturity & Content Filtering
// ==========================================================================
function initMaturityPrompt() {
  if (!localStorage.getItem("vexin_maturity_chosen")) {
    document.getElementById("maturity-banner").style.display = "block";
  }
  updateMaturityUI();
}

function chooseInitialMaturity(mode) {
  localStorage.setItem("vexin_maturity_chosen", "1");
  document.getElementById("maturity-banner").style.display = "none";
  updateMaturitySetting(mode);
}

function updateMaturitySetting(mode) {
  maturityMode = mode;
  localStorage.setItem("vexin_maturity", mode);
  localStorage.setItem("vexin_maturity_chosen", "1");
  updateMaturityUI();
  buildGenrePills();
  refreshCurrentCatalog();
  loadSidebarTrending(currentSidebarTab);
}

function updateMaturityUI() {
  const pill = document.getElementById("maturity-pill-btn");
  const select = document.getElementById("setting-maturity");
  if (select) select.value = maturityMode;
  if (!pill) return;
  if (maturityMode === "SFW") {
    pill.textContent = "🛡️ SFW";
    pill.title = "Safe Mode Active: Ecchi & 18+ hidden";
  } else if (maturityMode === "STANDARD") {
    pill.textContent = "🎭 Standard";
    pill.title = "Standard Mode: Ecchi allowed, 18+ hidden";
  } else {
    pill.textContent = "🔞 18+";
    pill.title = "Mature Mode: All anime shown";
  }
}

function filterAnimeByMaturity(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((anime) => {
    if (!anime || typeof anime !== "object" || !anime.id) return false;
    const genres = Array.isArray(anime.genres) ? anime.genres : [];
    if (maturityMode === "SFW") {
      return !anime.isAdult && !genres.includes("Ecchi") && !genres.includes("Hentai");
    }
    if (maturityMode === "STANDARD") {
      return !anime.isAdult && !genres.includes("Hentai");
    }
    return !genres.includes("Hentai");
  });
}

// ==========================================================================
// Theme, Accent Color, Title Language & Auto-Next
// ==========================================================================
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

function setAccent(color) {
  accentColor = color;
  localStorage.setItem("vexin_accent", color);
  document.documentElement.setAttribute("data-accent", color);
  const metaTheme = document.getElementById("meta-theme-color");
  if (metaTheme && ACCENT_HEX[color]) metaTheme.setAttribute("content", "#" + ACCENT_HEX[color]);
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed" &&
      (EMBED_SERVERS[currentServerIndex].key.startsWith("videasy") || EMBED_SERVERS[currentServerIndex].key.startsWith("vidlink"))) {
    loadEmbedServer(currentServerIndex);
  }
}

function updateTitleLang(lang) {
  titleLang = lang;
  localStorage.setItem("vexin_title_lang", lang);
  updateAppearanceUI();
  renderContinueWatching();
  if (currentAnime) {
    document.getElementById("now-playing-title").textContent = getDisplayTitle(currentAnime);
  }
  if (heroSlides.length > 0) renderHeroSlide(heroSlideIndex);
  if (currentTab === "SCHEDULE") {
    loadScheduleByDate(document.getElementById("schedule-date-picker").value);
  } else if (currentTab !== "LEADERBOARD") {
    refreshCurrentCatalog();
  }
  loadSidebarTrending(currentSidebarTab);
}

function toggleAutoNext() {
  autoNextEnabled = !autoNextEnabled;
  localStorage.setItem("vexin_autonext", String(autoNextEnabled));
  updateAppearanceUI();
}

function updateAppearanceUI() {
  const themeBtn = document.getElementById("setting-theme-btn");
  if (themeBtn) themeBtn.textContent = themeMode === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode";

  const langSel = document.getElementById("setting-title-lang");
  if (langSel) langSel.value = titleLang;

  const enBtn = document.getElementById("lang-en-btn");
  const jpBtn = document.getElementById("lang-jp-btn");
  if (enBtn) enBtn.classList.toggle("active", titleLang === "ENGLISH");
  if (jpBtn) jpBtn.classList.toggle("active", titleLang === "ROMAJI");

  const anText = autoNextEnabled ? "ON" : "OFF";
  const anPlayerBtn = document.getElementById("autonext-btn");
  const anSettingBtn = document.getElementById("setting-autonext-btn");
  if (anPlayerBtn) anPlayerBtn.textContent = `⏭ Auto-Next: ${anText}`;
  if (anSettingBtn) anSettingBtn.textContent = anText;

  document.querySelectorAll("#accent-swatches .swatch").forEach((sw) => {
    sw.classList.toggle("active", sw.dataset.color === accentColor);
  });

  const sbCount = document.getElementById("sandbox-memory-count");
  if (sbCount) {
    const keys = Object.keys(sandboxPrefs).length;
    sbCount.textContent = keys > 0
      ? `${keys} custom server rule(s) saved in memory`
      : "Using smart per-server default sandbox rules";
  }
}

function openSettingsModal() {
  updateAppearanceUI();
  updateMaturityUI();
  document.getElementById("settings-modal").style.display = "flex";
}
function closeSettingsModal() {
  document.getElementById("settings-modal").style.display = "none";
}

function getDisplayTitle(anime) {
  if (!anime || !anime.title) return "Unknown Title";
  if (typeof anime.title === "string") return anime.title;
  if (titleLang === "ROMAJI") {
    return anime.title.romaji || anime.title.english || anime.title.native || "Unknown Title";
  }
  if (anime.title.english) return anime.title.english;
  const englishSynonym = (anime.synonyms || []).find(
    (s) => /^[A-Za-z0-9\s:'"!?.,&\-()]+$/.test(s) && s.length > 2 && s.length < 75
  );
  return englishSynonym || anime.title.romaji || anime.title.native || "Unknown Title";
}

function getSecondaryTitle(anime) {
  if (!anime || !anime.title || typeof anime.title === "string") return "";
  const primary = getDisplayTitle(anime);
  const alt = titleLang === "ROMAJI" ? anime.title.english : anime.title.romaji;
  return alt && alt !== primary ? alt : "";
}

// ==========================================================================
// Dynamic Open Graph Metadata & Deep-Linking (?anime= & ?user=)
// ==========================================================================
function updatePageMetadata(anime, ep) {
  const defaultTitle = "VexinStream — Watch Anime Free | by VenixRyzen";
  const defaultDesc = "Stream trending, airing, and classic anime free in HD with multi-source servers, Ad-Shield protection, and AniList sync. Created by VenixRyzen.";
  const defaultImg = "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg";

  if (!anime) {
    document.title = defaultTitle;
    const ogTitle = document.getElementById("og-title");
    if (ogTitle) ogTitle.setAttribute("content", defaultTitle);
    const ogDesc = document.getElementById("og-description");
    if (ogDesc) ogDesc.setAttribute("content", defaultDesc);
    const ogImg = document.getElementById("og-image");
    if (ogImg) ogImg.setAttribute("content", defaultImg);
    return;
  }

  const title = getDisplayTitle(anime);
  const pageTitle = `Watch ${title} Episode ${ep} — VexinStream`;
  const cleanDesc = (anime.description || defaultDesc).replace(/<[^>]+>/g, "").slice(0, 180);
  const img = anime.bannerImage || getCoverImage(anime) || defaultImg;

  document.title = pageTitle;
  const setMeta = (id, val) => { const el = document.getElementById(id); if (el) el.setAttribute("content", val); };
  setMeta("og-title", pageTitle);
  setMeta("og-description", cleanDesc);
  setMeta("og-image", img);
  setMeta("twitter-title", pageTitle);
  setMeta("twitter-description", cleanDesc);
  setMeta("twitter-image", img);

  const url = new URL(window.location.href);
  url.searchParams.set("anime", anime.id);
  url.searchParams.set("ep", ep);
  window.history.replaceState({}, "", url.toString());
}

async function checkDeepLinkOnLoad() {
  const params = new URLSearchParams(window.location.search);

  const userIdParam = params.get("user");
  if (userIdParam) {
    viewPublicProfile(userIdParam);
  }

  const animeId = parseInt(params.get("anime"), 10);
  const ep = parseInt(params.get("ep"), 10) || 1;
  if (!animeId) return;

  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id idMal isAdult
        title { romaji english native }
        synonyms
        coverImage { extraLarge large color }
        bannerImage
        episodes duration status format seasonYear averageScore genres
        description(asHtml: false)
        nextAiringEpisode { episode airingAt }
      }
    }
  `;
  try {
    const data = await fetchAniList(query, { id: animeId });
    if (data && data.Media) {
      openAnime(data.Media, ep);
    }
  } catch (e) {
    logDebug("Deep-link load failed: " + e.message);
  }
}

// ==========================================================================
// PWA Install & Service Worker
// ==========================================================================
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      logDebug("SW registration skipped: " + err.message);
    });
  }
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById("header-install-btn").style.display = "inline-flex";
  document.getElementById("settings-install-row").style.display = "flex";
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  document.getElementById("header-install-btn").style.display = "none";
  document.getElementById("settings-install-row").style.display = "none";
});

async function triggerInstallPWA() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") deferredInstallPrompt = null;
    return;
  }
  if (isIosSafari()) {
    document.getElementById("ios-install-modal").style.display = "flex";
  }
}

function closeIosModal() {
  document.getElementById("ios-install-modal").style.display = "none";
}

// ==========================================================================
// Multi-Filter Toolbar & Audio Preference (All / Sub / Dub)
// ==========================================================================
function initFilterDropdowns() {
  const yearSel = document.getElementById("year-filter");
  const currentYear = new Date().getFullYear() + 1;
  for (let y = currentYear; y >= 1980; y--) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    yearSel.appendChild(opt);
  }
  buildGenrePills();
}

function buildGenrePills() {
  const drawer = document.getElementById("genre-pill-drawer");
  if (!drawer) return;
  drawer.innerHTML = "";
  const baseGenres = CATALOG.baseGenres || FALLBACK_CATALOG.baseGenres;
  const genres = maturityMode === "SFW" ? baseGenres : [...baseGenres, "Ecchi"];
  if (maturityMode === "SFW" && selectedGenres.has("Ecchi")) {
    selectedGenres.delete("Ecchi");
  }
  genres.forEach((g) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "genre-pill" + (selectedGenres.has(g) ? " active" : "");
    btn.textContent = g;
    btn.onclick = () => toggleGenrePill(g);
    drawer.appendChild(btn);
  });
  updateFilterButtonUI();
}

function toggleGenreDrawer() {
  document.getElementById("genre-pill-drawer").classList.toggle("open");
}

function toggleGenrePill(genre) {
  if (selectedGenres.has(genre)) selectedGenres.delete(genre);
  else selectedGenres.add(genre);
  buildGenrePills();
  applyFilters();
}

function setAudioPreference(pref) {
  audioPreference = pref;
  document.querySelectorAll("#audio-filter-pills .audio-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.audio === pref);
  });
  if (currentAnime && (pref === "SUB" || pref === "DUB")) {
    const targetLang = pref.toLowerCase();
    const idx = EMBED_SERVERS.findIndex((s) => s.lang === targetLang);
    if (idx !== -1) loadEmbedServer(idx);
  }
}

function hasActiveFilters() {
  return selectedGenres.size > 0 || selectedYear !== "" || selectedFormat !== "" || selectedStatus !== "";
}

function updateFilterButtonUI() {
  const toggleBtn = document.getElementById("genre-toggle-btn");
  if (toggleBtn) toggleBtn.textContent = `🏷️ Genres (${selectedGenres.size}) ▾`;
  const clearBtn = document.getElementById("clear-filters-btn");
  if (clearBtn) clearBtn.style.display = hasActiveFilters() ? "inline-block" : "none";
}

function applyFilters() {
  selectedYear = document.getElementById("year-filter").value;
  selectedFormat = document.getElementById("format-filter").value;
  selectedStatus = document.getElementById("status-filter").value;
  updateFilterButtonUI();
  refreshCurrentCatalog();
}

function clearFilters() {
  selectedGenres.clear();
  selectedYear = "";
  selectedFormat = "";
  selectedStatus = "";
  document.getElementById("year-filter").value = "";
  document.getElementById("format-filter").value = "";
  document.getElementById("status-filter").value = "";
  buildGenrePills();
  refreshCurrentCatalog();
}

function refreshCurrentCatalog() {
  if (currentTab === "SEARCH" && currentSearchTerm) {
    runSearchQuery(currentSearchTerm);
  } else if (currentTab === "WATCHLIST") {
    renderWatchlist();
  } else if (currentTab !== "SCHEDULE" && currentTab !== "LEADERBOARD") {
    loadCatalog(currentTab);
  }
}

// ==========================================================================
// AniList GraphQL Queries (with Session Caching for Low-Data Speed)
// ==========================================================================
async function fetchAniList(query, variables = {}) {
  const isMutation = query.trim().startsWith("mutation");
  const cacheKey = !isMutation && !anilistToken
    ? "vexin_gql_" + btoa(unescape(encodeURIComponent(query.slice(0, 80) + JSON.stringify(variables)))).slice(0, 90)
    : null;

  if (cacheKey) {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (_) {}
  }

  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json"
  };
  if (anilistToken) headers["Authorization"] = `Bearer ${anilistToken}`;

  const res = await fetchWithTimeout(ANILIST_API, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables })
  }, 12000);

  if (!res.ok) throw new Error(`AniList HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);

  if (cacheKey && json.data) {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(json.data));
    } catch (_) {}
  }
  return json.data;
}

function buildFilterVariables(baseVars = {}) {
  const vars = { ...baseVars };
  if (selectedGenres.size > 0) vars.genres = Array.from(selectedGenres);
  if (selectedYear) vars.seasonYear = parseInt(selectedYear, 10);
  if (selectedFormat) vars.format = selectedFormat;
  if (selectedStatus) vars.status = selectedStatus;
  if (maturityMode !== "MATURE") vars.isAdult = false;
  return vars;
}

// ==========================================================================
// Full-Bleed Hero Spotlight Carousel
// ==========================================================================
function setupHeroCarousel(animeList) {
  const candidates = (animeList || []).filter((a) => a.bannerImage || getCoverImage(a)).slice(0, 6);
  if (candidates.length === 0) {
    document.getElementById("hero-banner").style.display = "none";
    return;
  }
  heroSlides = candidates;
  heroSlideIndex = 0;

  const dotsWrap = document.getElementById("hero-dots");
  dotsWrap.innerHTML = "";
  heroSlides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hero-dot" + (idx === 0 ? " active" : "");
    dot.ariaLabel = `Slide ${idx + 1}`;
    dot.onclick = () => renderHeroSlide(idx);
    dotsWrap.appendChild(dot);
  });

  renderHeroSlide(0);

  if (heroAutoTimer) clearInterval(heroAutoTimer);
  heroAutoTimer = setInterval(() => {
    if (currentTab === "TRENDING" && document.getElementById("player-section").style.display !== "block") {
      stepHeroSlide(1);
    }
  }, 7500);
}

function stepHeroSlide(delta) {
  if (!heroSlides.length) return;
  const next = (heroSlideIndex + delta + heroSlides.length) % heroSlides.length;
  renderHeroSlide(next);
}

function renderHeroSlide(idx) {
  if (!heroSlides[idx]) return;
  heroSlideIndex = idx;
  const anime = heroSlides[idx];
  const hero = document.getElementById("hero-banner");
  const backdrop = document.getElementById("hero-backdrop");
  const bgUrl = anime.bannerImage || getCoverImage(anime) || "";

  backdrop.style.backgroundImage = bgUrl ? `url('${bgUrl}')` : "none";
  document.getElementById("hero-title").textContent = getDisplayTitle(anime);
  document.getElementById("hero-alt-title").textContent = getSecondaryTitle(anime);

  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "N/A";
  const badgesRow = document.getElementById("hero-badges-row");
  badgesRow.innerHTML = `
    <span class="hero-stat-pill star">★ ${score}</span>
    <span class="hero-stat-pill">${escapeHtml(anime.format || "TV")}</span>
    ${anime.seasonYear ? `<span class="hero-stat-pill">${anime.seasonYear}</span>` : ""}
    ${anime.episodes ? `<span class="hero-stat-pill">${anime.episodes} Eps</span>` : ""}
    ${(anime.genres || []).slice(0, 3).map((g) => `<span class="hero-stat-pill">${escapeHtml(g)}</span>`).join("")}
  `;

  const cleanDesc = (anime.description || "Click Watch Now to stream immediately in HD.").replace(/<[^>]+>/g, "");
  document.getElementById("hero-desc").textContent = cleanDesc;

  document.getElementById("hero-watch-btn").onclick = () => openAnime(anime, 1);

  const listBtn = document.getElementById("hero-list-btn");
  const isSaved = watchlist.some((item) => item && item.id === anime.id);
  listBtn.textContent = isSaved ? "✓ IN MY LIST" : "+ MY LIST";
  listBtn.onclick = () => {
    const exists = watchlist.some((item) => item && item.id === anime.id);
    if (exists) watchlist = watchlist.filter((item) => item && item.id !== anime.id);
    else watchlist.unshift(anime);
    localStorage.setItem("vexin_watchlist", JSON.stringify(watchlist));
    renderHeroSlide(heroSlideIndex);
    pushToast(exists ? "Removed from My List" : "<strong>★ Added to My List!</strong>");
  };

  document.querySelectorAll("#hero-dots .hero-dot").forEach((d, i) => {
    d.classList.toggle("active", i === idx);
  });

  hero.style.display = "flex";
}

// ==========================================================================
// Right Sidebar: Top Trending Ranked Widget (#1 - #10)
// ==========================================================================
let currentSidebarTab = "TRENDING";

async function loadSidebarTrending(mode = "TRENDING") {
  currentSidebarTab = mode;
  document.querySelectorAll("#trending-sidebar .ts-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.ts === mode);
  });

  const listEl = document.getElementById("trending-sidebar-list");
  if (!listEl) return;

  const sortMap = {
    TRENDING: "TRENDING_DESC",
    AIRING: "POPULARITY_DESC",
    POPULAR: "POPULARITY_DESC"
  };

  const query = `
    query ($sort: [MediaSort], $status: MediaStatus, $isAdult: Boolean) {
      Page(page: 1, perPage: 16) {
        media(type: ANIME, sort: $sort, status: $status, isAdult: $isAdult) {
          id idMal isAdult
          title { romaji english native }
          synonyms
          coverImage { extraLarge large color }
          bannerImage
          episodes duration status format seasonYear averageScore genres
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }
  `;

  try {
    const vars = {
      sort: [sortMap[mode] || "TRENDING_DESC"],
      isAdult: maturityMode === "MATURE" ? undefined : false
    };
    if (mode === "AIRING") vars.status = "RELEASING";

    const data = await fetchAniList(query, vars);
    const mediaList = (data && data.Page && data.Page.media) || [];
    const items = filterAnimeByMaturity(mediaList).slice(0, 10);

    listEl.innerHTML = "";
    items.forEach((anime, index) => {
      const rank = index + 1;
      const rankCls = rank <= 3 ? `top-${rank}` : "";
      const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "—";
      const epText = anime.nextAiringEpisode
        ? `Ep ${anime.nextAiringEpisode.episode - 1}`
        : (anime.episodes ? `${anime.episodes} Eps` : "Movie");
      const cover = getCoverImage(anime);

      const row = document.createElement("div");
      row.className = "ts-item";
      row.onclick = () => openAnime(anime, 1);
      row.innerHTML = `
        <div class="ts-rank ${rankCls}">${rank}</div>
        <img class="ts-thumb" src="${escapeHtml(cover)}" alt="${escapeHtml(getDisplayTitle(anime))}" loading="lazy" />
        <div class="ts-info">
          <div class="ts-title">${escapeHtml(getDisplayTitle(anime))}</div>
          <div class="ts-meta">
            <span class="ts-score">★ ${score}</span>
            <span>•</span>
            <span>${escapeHtml(anime.format || "TV")}</span>
            <span class="ts-ep-pill">${escapeHtml(epText)}</span>
          </div>
        </div>
      `;
      listEl.appendChild(row);
    });
  } catch (err) {
    listEl.innerHTML = `<div style="color:var(--muted); font-size:0.78rem;">Unable to load Top 10.</div>`;
  }
}

// ==========================================================================
// Catalog Loading & Search
// ==========================================================================
async function loadCatalog(category = "TRENDING") {
  const grid = document.getElementById("anime-grid");
  const titleEl = document.getElementById("section-title");
  grid.innerHTML = '<div class="loader">Loading anime catalog...</div>';

  const titles = {
    TRENDING: "Trending Now",
    AIRING: "Top Airing This Season",
    POPULAR: "All-Time Most Popular",
    MOVIES: "Top Anime Movies"
  };
  titleEl.textContent = titles[category] || "Trending Now";

  const sortMap = {
    TRENDING: "TRENDING_DESC",
    AIRING: "POPULARITY_DESC",
    POPULAR: "POPULARITY_DESC",
    MOVIES: "SCORE_DESC"
  };

  const query = `
    query ($sort: [MediaSort], $status: MediaStatus, $format: MediaFormat, $genres: [String], $seasonYear: Int, $isAdult: Boolean) {
      Page(page: 1, perPage: 36) {
        media(type: ANIME, sort: $sort, status: $status, format: $format, genre_in: $genres, seasonYear: $seasonYear, isAdult: $isAdult) {
          id idMal isAdult
          title { romaji english native }
          synonyms
          coverImage { extraLarge large color }
          bannerImage
          episodes duration status format seasonYear averageScore genres
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }
  `;

  const baseVars = { sort: [sortMap[category] || "TRENDING_DESC"] };
  if (category === "AIRING") baseVars.status = "RELEASING";
  if (category === "MOVIES") baseVars.format = "MOVIE";

  const variables = buildFilterVariables(baseVars);

  try {
    const data = await fetchAniList(query, variables);
    const mediaList = (data && data.Page && data.Page.media) || [];
    const list = filterAnimeByMaturity(mediaList);
    renderGrid(list);

    if (category === "TRENDING" && !hasActiveFilters() && list.length > 0) {
      setupHeroCarousel(list);
    } else {
      document.getElementById("hero-banner").style.display = "none";
    }
  } catch (err) {
    grid.innerHTML = `<div class="loader">Failed to load catalog: ${escapeHtml(err.message)}</div>`;
  }
}

async function handleSearch(e) {
  e.preventDefault();
  const input = document.getElementById("search-input");
  const term = input.value.trim();
  if (term.toLowerCase() === DEV_SECRET_CODE.toLowerCase()) {
    input.value = "";
    openDevModal();
    return;
  }
  if (!term) return switchTab("TRENDING");
  currentTab = "SEARCH";
  currentSearchTerm = term;
  runSearchQuery(term);
}

async function runSearchQuery(term) {
  setActiveNavTab("");
  showCatalogView();

  const grid = document.getElementById("anime-grid");
  document.getElementById("section-title").textContent = `Search Results for "${term}"`;
  document.getElementById("hero-banner").style.display = "none";
  grid.innerHTML = '<div class="loader">Searching AniList...</div>';

  const query = `
    query ($search: String, $genres: [String], $seasonYear: Int, $format: MediaFormat, $status: MediaStatus, $isAdult: Boolean) {
      Page(page: 1, perPage: 36) {
        media(type: ANIME, search: $search, sort: SEARCH_MATCH, genre_in: $genres, seasonYear: $seasonYear, format: $format, status: $status, isAdult: $isAdult) {
          id idMal isAdult
          title { romaji english native }
          synonyms
          coverImage { extraLarge large color }
          bannerImage
          episodes duration status format seasonYear averageScore genres
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }
  `;

  try {
    const data = await fetchAniList(query, buildFilterVariables({ search: term }));
    const mediaList = (data && data.Page && data.Page.media) || [];
    renderGrid(filterAnimeByMaturity(mediaList));
  } catch (err) {
    grid.innerHTML = `<div class="loader">Search failed: ${escapeHtml(err.message)}</div>`;
  }
}

async function playRandomAnime() {
  const randomPage = Math.floor(Math.random() * 25) + 1;
  const query = `
    query ($page: Int, $isAdult: Boolean) {
      Page(page: $page, perPage: 20) {
        media(type: ANIME, sort: POPULARITY_DESC, averageScore_greater: 70, isAdult: $isAdult) {
          id idMal isAdult
          title { romaji english native }
          synonyms
          coverImage { extraLarge large color }
          bannerImage
          episodes duration status format seasonYear averageScore genres
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }
  `;
  try {
    const data = await fetchAniList(query, {
      page: randomPage,
      isAdult: maturityMode === "MATURE" ? undefined : false
    });
    const mediaList = (data && data.Page && data.Page.media) || [];
    const list = filterAnimeByMaturity(mediaList);
    if (list.length > 0) {
      const pick = list[Math.floor(Math.random() * list.length)];
      openAnime(pick, 1);
    }
  } catch (err) {
    logDebug("Random anime error: " + err.message);
  }
}

function renderGrid(animeList) {
  const grid = document.getElementById("anime-grid");
  const countEl = document.getElementById("result-count");
  grid.innerHTML = "";

  if (!animeList || animeList.length === 0) {
    if (countEl) countEl.textContent = "(0 results)";
    grid.innerHTML = '<div class="loader">No anime found matching your current filters or maturity setting.</div>';
    return;
  }

  if (countEl) countEl.textContent = `(${animeList.length} titles)`;

  animeList.forEach((anime) => {
    const title = getDisplayTitle(anime);
    const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "N/A";
    const eps = anime.episodes ? `${anime.episodes} Eps` : (anime.status === "RELEASING" ? "Airing" : "Movie");
    const isEcchi = (anime.genres || []).includes("Ecchi");
    const cover = getCoverImage(anime);

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-poster-wrap">
        <div class="card-badge">★ ${score}</div>
        <div class="card-format-badge">${escapeHtml(anime.format || "TV")}</div>
        <div class="card-ep-pill">${escapeHtml(eps)}</div>
        ${isEcchi ? '<div class="card-ecchi-badge">ECCHI</div>' : ""}
        <img class="card-cover" src="${escapeHtml(cover)}" alt="${escapeHtml(title)}" loading="lazy" />
        <div class="card-play-overlay">
          <div class="card-play-circle">▶</div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(title)}</div>
        <div class="card-meta">${anime.seasonYear || ""} • ${escapeHtml((anime.genres || []).slice(0, 2).join(", "))}</div>
      </div>
    `;
    card.onclick = () => {
      const saved = watchHistory.find((h) => h && h.id === anime.id);
      openAnime(anime, saved ? saved.ep : 1);
    };
    grid.appendChild(card);
  });
}

// ==========================================================================
// Release Schedule
// ==========================================================================
function formatDateInput(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function setScheduleToday() {
  activeScheduleDate = new Date();
  const str = formatDateInput(activeScheduleDate);
  document.getElementById("schedule-date-picker").value = str;
  loadScheduleByDate(str);
}

function shiftScheduleDate(deltaDays) {
  activeScheduleDate.setDate(activeScheduleDate.getDate() + deltaDays);
  const str = formatDateInput(activeScheduleDate);
  document.getElementById("schedule-date-picker").value = str;
  loadScheduleByDate(str);
}

async function loadScheduleByDate(dateStr) {
  if (!dateStr) return;
  const parts = dateStr.split("-").map(Number);
  activeScheduleDate = new Date(parts[0], parts[1] - 1, parts[2]);

  const startSec = Math.floor(new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0).getTime() / 1000);
  const endSec = startSec + 86400;

  const listEl = document.getElementById("schedule-list");
  document.getElementById("schedule-subtitle").textContent =
    `Schedule for ${activeScheduleDate.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`;
  listEl.innerHTML = '<div class="loader">Loading airing schedule...</div>';

  const query = `
    query ($start: Int, $end: Int) {
      Page(page: 1, perPage: 50) {
        airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
          episode
          airingAt
          media {
            id idMal isAdult
            title { romaji english native }
            synonyms
            coverImage { extraLarge large color }
            bannerImage
            episodes duration status format seasonYear averageScore genres
            description(asHtml: false)
            nextAiringEpisode { episode airingAt }
          }
        }
      }
    }
  `;

  try {
    const data = await fetchAniList(query, { start: startSec, end: endSec });
    const rawSchedules = (data && data.Page && data.Page.airingSchedules) || [];
    const allowedIds = new Set(filterAnimeByMaturity(rawSchedules.map((s) => s.media)).map((m) => m.id));
    const schedules = rawSchedules.filter((s) => s.media && allowedIds.has(s.media.id));

    listEl.innerHTML = "";
    if (schedules.length === 0) {
      listEl.innerHTML = '<div class="loader">No scheduled episodes found for this date.</div>';
      return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    schedules.forEach((item) => {
      const m = item.media;
      const airDate = new Date(item.airingAt * 1000);
      const timeStr = airDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const aired = item.airingAt <= nowSec;
      const cover = getCoverImage(m);

      const row = document.createElement("div");
      row.className = "sched-item";
      row.innerHTML = `
        <div class="sched-time">${timeStr}</div>
        <img src="${escapeHtml(cover)}" alt="${escapeHtml(getDisplayTitle(m))}" loading="lazy" />
        <div class="sched-info">
          <div class="sched-title">${escapeHtml(getDisplayTitle(m))}</div>
          <div class="sched-meta">Episode ${item.episode} • ${m.format || "TV"} • ${(m.genres || []).slice(0, 3).join(", ")}</div>
        </div>
        <div class="sched-badge ${aired ? "aired" : ""}">${aired ? "✓ Aired — Watch" : `Ep ${item.episode} Upcoming`}</div>
      `;
      row.onclick = () => openAnime(m, Math.max(1, aired ? item.episode : item.episode - 1));
      listEl.appendChild(row);
    });
  } catch (err) {
    listEl.innerHTML = `<div class="loader">Failed to load schedule: ${escapeHtml(err.message)}</div>`;
  }
}

// ==========================================================================
// Player, Per-Server Ad-Shield Sandbox Memory & Episode Controls
// ==========================================================================
function isServerSandboxed(serverKey) {
  if (Object.prototype.hasOwnProperty.call(sandboxPrefs, serverKey)) {
    return Boolean(sandboxPrefs[serverKey]);
  }
  const srv = EMBED_SERVERS.find((s) => s.key === serverKey);
  return srv ? srv.defaultSandbox : true;
}

function toggleServerAdShield() {
  if (currentServerType !== "embed") return;
  const srv = EMBED_SERVERS[currentServerIndex];
  const nextState = !isServerSandboxed(srv.key);
  sandboxPrefs[srv.key] = nextState;
  localStorage.setItem("vexin_sandbox_prefs", JSON.stringify(sandboxPrefs));
  renderServerButtons();
  loadEmbedServer(currentServerIndex);
  updateAppearanceUI();
}

function resetSandboxMemory() {
  sandboxPrefs = {};
  localStorage.removeItem("vexin_sandbox_prefs");
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function updateAdShieldUI(srv) {
  const btn = document.getElementById("ad-shield-btn");
  const noticeText = document.getElementById("shield-notice-text");
  const recBanner = document.getElementById("adblock-recommend");

  if (currentServerType !== "embed") {
    btn.style.display = "none";
    noticeText.innerHTML = "<strong>⚡ Direct HLS Mode:</strong> Clean native stream with 144p–1080p quality, codec &amp; speed controls.";
    recBanner.style.display = "none";
    return;
  }

  btn.style.display = "inline-block";
  const active = isServerSandboxed(srv.key);

  if (active) {
    btn.className = "shield-on";
    btn.textContent = "🛡️ Ad-Shield: ON";
    noticeText.innerHTML = `<strong>🛡️ Ad-Shield ON (${escapeHtml(srv.name)}):</strong> Pop-ups blocked. If video keeps loading, click <strong>Ad-Shield: ON</strong> to toggle OFF or hit <strong>⚡ Next Server</strong>.`;
    recBanner.style.display = "none";
  } else {
    btn.className = "shield-off";
    btn.textContent = "⚠️ Ad-Shield: OFF";
    noticeText.innerHTML = `<strong>⚠️ Ad-Shield OFF (${escapeHtml(srv.name)}):</strong> Full player scripts allowed. Still loading? Hit <strong>⚡ Next Server</strong> or pick a Direct HLS server.`;
    recBanner.style.display = isBraveBrowser ? "none" : "block";
  }
}

function openAnime(anime, episode = 1) {
  currentAnime = anime;
  currentEpisode = episode;
  anilistSyncedThisEp = false;
  xpAwardedThisEp = false;

  ensureEnhancedPlayerControls();

  const section = document.getElementById("player-section");
  section.style.display = "block";
  section.scrollIntoView({ behavior: "smooth", block: "start" });

  document.getElementById("now-playing-title").textContent = getDisplayTitle(anime);
  document.getElementById("anilist-sync-toast").textContent = "";
  const cleanDesc = (anime.description || "No synopsis available.").replace(/<[^>]+>/g, "");
  document.getElementById("anime-synopsis").textContent = cleanDesc;

  renderServerButtons();
  renderEpisodeButtons();
  updateWatchlistButton();

  // If Ultra-Low Internet mode is active, start directly on lightweight HLS server
  if (networkMode === "ultralow" && API_SERVERS.length > 0) {
    const apiIdx = audioPreference === "DUB"
      ? Math.max(0, API_SERVERS.findIndex((s) => s.lang === "dub"))
      : 0;
    loadApiServer(apiIdx);
    return;
  }

  // Pick initial embed server respecting Sub/Dub preference
  let startIdx = 0;
  if (audioPreference === "DUB") {
    const dubIdx = EMBED_SERVERS.findIndex((s) => s.lang === "dub");
    if (dubIdx !== -1) startIdx = dubIdx;
  }
  loadEmbedServer(startIdx);
}

function closePlayer() {
  if (embedWatchdogTimer) {
    clearTimeout(embedWatchdogTimer);
    embedWatchdogTimer = null;
  }
  destroyHls();
  document.getElementById("video-frame").src = "about:blank";
  document.getElementById("player-section").style.display = "none";
  currentAnime = null;
  updatePageMetadata(null);
}

function renderServerButtons() {
  const embedBar = document.getElementById("embed-server-bar");
  const apiBar = document.getElementById("api-server-bar");
  embedBar.innerHTML = "";
  apiBar.innerHTML = "";

  EMBED_SERVERS.forEach((srv, idx) => {
    const btn = document.createElement("button");
    const isActive = currentServerType === "embed" && currentServerIndex === idx;
    const shielded = isServerSandboxed(srv.key);
    btn.className = "srv-btn" + (isActive ? " active" : "");
    btn.innerHTML = `${escapeHtml(srv.name)} <span class="shield-dot">${shielded ? "🛡️" : "🔓"}</span>`;
    btn.onclick = () => loadEmbedServer(idx);
    embedBar.appendChild(btn);
  });

  API_SERVERS.forEach((srv, idx) => {
    const btn = document.createElement("button");
    btn.className = "srv-btn" + (currentServerType === "api" && currentServerIndex === idx ? " active" : "");
    btn.textContent = srv.name;
    btn.onclick = () => loadApiServer(idx);
    apiBar.appendChild(btn);
  });
}

function getReleasedEpisodeCount(anime) {
  if (anime.nextAiringEpisode && anime.nextAiringEpisode.episode > 1) {
    return anime.nextAiringEpisode.episode - 1;
  }
  if (anime.episodes && anime.episodes > 0) return anime.episodes;
  return 24;
}

function renderEpisodeButtons() {
  const grid = document.getElementById("episode-grid");
  grid.innerHTML = "";
  const total = getReleasedEpisodeCount(currentAnime);
  const histEntry = watchHistory.find((h) => h && h.id === currentAnime.id);
  const maxWatchedEp = histEntry ? histEntry.ep : 0;

  for (let ep = 1; ep <= total; ep++) {
    const btn = document.createElement("button");
    let cls = "ep-btn";
    if (ep === currentEpisode) cls += " active";
    else if (ep <= maxWatchedEp) cls += " watched";
    btn.className = cls;
    btn.textContent = ep;
    btn.onclick = () => selectEpisode(ep);
    grid.appendChild(btn);
  }
}

function jumpToEpisode() {
  const input = document.getElementById("ep-jump-input");
  const val = parseInt(input.value, 10);
  if (!val || val < 1 || !currentAnime) return;
  const max = getReleasedEpisodeCount(currentAnime);
  selectEpisode(Math.min(val, max));
  input.value = "";
}

function selectEpisode(ep, markPreviousWatched = false) {
  if (markPreviousWatched && currentAnime && ep > currentEpisode) {
    awardWatchXp(currentAnime, currentEpisode);
  }
  currentEpisode = ep;
  anilistSyncedThisEp = false;
  xpAwardedThisEp = false;
  document.getElementById("anilist-sync-toast").textContent = "";
  renderEpisodeButtons();
  if (currentServerType === "embed") {
    loadEmbedServer(currentServerIndex);
  } else {
    loadApiServer(currentServerIndex);
  }
}

function changeEpisode(delta, markCurrentWatched = false) {
  const max = getReleasedEpisodeCount(currentAnime);
  const next = currentEpisode + delta;
  if (next >= 1 && next <= max) {
    selectEpisode(next, markCurrentWatched && delta > 0);
  }
}

function loadEmbedServer(index) {
  if (embedWatchdogTimer) {
    clearTimeout(embedWatchdogTimer);
    embedWatchdogTimer = null;
  }
  destroyHls();
  currentServerType = "embed";
  currentServerIndex = index;
  renderServerButtons();

  const srv = EMBED_SERVERS[index];
  const url = srv.url(currentAnime.id, currentEpisode, currentAnime.idMal);
  const useSandbox = isServerSandboxed(srv.key);

  document.getElementById("hls-status").style.display = "none";
  document.getElementById("hls-video").style.display = "none";
  document.getElementById("hls-hotkey-bar").style.display = "none";
  updateAdShieldUI(srv);
  updateStreamTechBadge();

  const oldFrame = document.getElementById("video-frame");
  const newFrame = document.createElement("iframe");
  newFrame.id = "video-frame";
  newFrame.allowFullscreen = true;
  newFrame.allow = "autoplay; encrypted-media; fullscreen";
  newFrame.referrerPolicy = "origin";
  newFrame.style.display = "block";

  if (useSandbox) {
    newFrame.setAttribute(
      "sandbox",
      "allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media"
    );
  }

  let frameLoaded = false;
  newFrame.onload = () => {
    frameLoaded = true;
    if (embedWatchdogTimer) {
      clearTimeout(embedWatchdogTimer);
      embedWatchdogTimer = null;
    }
  };

  newFrame.src = url;
  oldFrame.replaceWith(newFrame);

  // 12-second watchdog: warns if third-party iframe never completes initial handshake
  embedWatchdogTimer = setTimeout(() => {
    if (!frameLoaded && currentAnime && currentServerType === "embed") {
      const noticeText = document.getElementById("shield-notice-text");
      if (noticeText) {
        noticeText.innerHTML = `<strong>⏳ ${escapeHtml(srv.name)} is taking a while:</strong> If it keeps spinning, click <strong>⚡ Next Server</strong> or switch to a <strong>Direct HLS</strong> server.`;
      }
    }
  }, 12000);

  document.getElementById("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);
  saveWatchHistory(currentAnime, currentEpisode);
  logDebug(`Loaded embed [${srv.name}] sandbox=${useSandbox}: ${url}`);
}

function switchToPrimaryServer() {
  loadEmbedServer(0);
}

// ==========================================================================
// Anivexa-API Direct HLS Streamer (Fast-Start ABR, Timeouts & Auto-Failover)
// ==========================================================================
async function loadApiServer(index, retryCount = 0) {
  if (embedWatchdogTimer) {
    clearTimeout(embedWatchdogTimer);
    embedWatchdogTimer = null;
  }
  destroyHls();
  currentServerType = "api";
  currentServerIndex = index;
  renderServerButtons();

  const srv = API_SERVERS[index];
  updateAdShieldUI(srv);

  const frame = document.getElementById("video-frame");
  const video = document.getElementById("hls-video");
  const statusBox = document.getElementById("hls-status");
  const statusText = document.getElementById("hls-status-text");

  frame.style.display = "none";
  frame.src = "about:blank";
  video.style.display = "none";
  statusBox.style.display = "flex";
  statusText.textContent = `Connecting to ${srv.name} (Fast-Start ABR)...`;
  document.getElementById("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);

  try {
    const searchTitle = currentAnime.title.romaji || currentAnime.title.english;
    const searchCacheKey = `vexin_api_search_${srv.provider}_${searchTitle}`;
    let results = null;

    try {
      const cached = sessionStorage.getItem(searchCacheKey);
      if (cached) results = JSON.parse(cached);
    } catch (_) {}

    if (!results) {
      const searchUrl = `${ANIVEXA_API_URL}/api/search?provider=${srv.provider}&q=${encodeURIComponent(searchTitle)}`;
      logDebug(`API Search: ${searchUrl}`);
      const sRes = await fetchWithTimeout(searchUrl, {}, 12000);
      if (!sRes.ok) throw new Error(`Search HTTP ${sRes.status}`);
      const sData = await sRes.json();
      results = sData.results || sData.data || sData || [];
      if (Array.isArray(results) && results.length > 0) {
        try { sessionStorage.setItem(searchCacheKey, JSON.stringify(results)); } catch (_) {}
      }
    }

    if (!Array.isArray(results) || results.length === 0) {
      throw new Error("No matching anime on provider");
    }

    const bestMatch = results[0];
    const providerAnimeId = bestMatch.id || bestMatch.slug || bestMatch.url;
    statusText.textContent = `Fetching Episode ${currentEpisode} from ${srv.name}...`;

    const epCacheKey = `vexin_api_eps_${srv.provider}_${providerAnimeId}`;
    let episodes = null;
    try {
      const cachedEps = sessionStorage.getItem(epCacheKey);
      if (cachedEps) episodes = JSON.parse(cachedEps);
    } catch (_) {}

    if (!episodes) {
      const epUrl = `${ANIVEXA_API_URL}/api/episodes?provider=${srv.provider}&id=${encodeURIComponent(providerAnimeId)}`;
      const eRes = await fetchWithTimeout(epUrl, {}, 11000);
      if (!eRes.ok) throw new Error(`Episodes HTTP ${eRes.status}`);
      const eData = await eRes.json();
      episodes = eData.episodes || eData.data || eData || [];
      if (Array.isArray(episodes) && episodes.length > 0) {
        try { sessionStorage.setItem(epCacheKey, JSON.stringify(episodes)); } catch (_) {}
      }
    }

    const targetEp = episodes.find((e) => Number(e.number || e.episode) === currentEpisode) || episodes[currentEpisode - 1];
    if (!targetEp) throw new Error(`Episode ${currentEpisode} not found`);

    const epId = targetEp.id || targetEp.episodeId || targetEp.url;
    statusText.textContent = `Extracting adaptive stream (${preferredQuality === "auto" ? "Auto" : preferredQuality + "p"})...`;

    const streamUrl = `${ANIVEXA_API_URL}/api/stream?provider=${srv.provider}&id=${encodeURIComponent(epId)}&lang=${srv.lang}&codec=${encodeURIComponent(preferredCodec)}`;
    const stRes = await fetchWithTimeout(streamUrl, {}, 11000);
    if (!stRes.ok) throw new Error(`Stream HTTP ${stRes.status}`);
    const stData = await stRes.json();

    const sources = stData.sources || stData.data?.sources || [];
    const hlsSource = sources.find((s) => (s.url || "").includes(".m3u8")) || sources[0];
    const finalStream = hlsSource ? hlsSource.url : (stData.url || stData.stream);
    if (!finalStream) throw new Error("No playable stream URL returned");

    statusBox.style.display = "none";
    video.style.display = "block";
    document.getElementById("hls-hotkey-bar").style.display = "block";
    attachHlsStream(video, finalStream);
    saveWatchHistory(currentAnime, currentEpisode);
  } catch (err) {
    logDebug(`API Error (${srv.name}): ${err.message}`);
    // Automatic failover to next API server up to 2 times so user isn't stuck on a spinning wheel
    if (retryCount < 2 && index + 1 < API_SERVERS.length) {
      statusText.textContent = `⚠️ ${srv.name} slow/unavailable — auto-switching to ${API_SERVERS[index + 1].name}...`;
      setTimeout(() => loadApiServer(index + 1, retryCount + 1), 600);
      return;
    }
    statusText.innerHTML = `⚠️ ${escapeHtml(srv.name)} unavailable (${escapeHtml(err.message)}).<br/>Click <strong>⚡ Next Server</strong> or select <strong>Vidnest / VidLink Pro</strong> above.`;
  }
}

function buildHlsLowLatencyConfig() {
  const isUltraLow = networkMode === "ultralow" || preferredQuality === "144" || preferredQuality === "240";
  const isBalanced = networkMode === "balanced" || preferredQuality === "360" || preferredQuality === "480";

  return {
    // Start on the lowest rendition first so playback begins in <1s even on slow internet,
    // then let ABR step up smoothly (unless capped by Quality / Network Mode)
    startLevel: 0,
    testBandwidth: !isUltraLow,
    abrEwmaDefaultEstimate: isUltraLow ? 180000 : (isBalanced ? 450000 : 850000),
    abrBandWidthFactor: isUltraLow ? 0.7 : 0.85,
    abrBandWidthUpFactor: isUltraLow ? 0.5 : 0.7,
    capLevelToPlayerSize: true,
    maxBufferLength: isUltraLow ? 10 : (isBalanced ? 18 : 28),
    maxMaxBufferLength: isUltraLow ? 20 : (isBalanced ? 36 : 55),
    maxBufferHole: 0.5,
    nudgeOffset: 0.1,
    nudgeMaxRetry: 5,
    fragLoadingTimeOut: 12000,
    manifestLoadingTimeOut: 10000,
    levelLoadingTimeOut: 10000
  };
}

function attachHlsStream(video, streamUrl) {
  activeStreamUrl = streamUrl;
  const savedHist = watchHistory.find((h) => h && h.id === currentAnime.id && h.ep === currentEpisode);
  const resumeAt = savedHist && savedHist.timestamp > 5 ? savedHist.timestamp : 0;

  video.playbackRate = playbackSpeed;

  const onReady = () => {
    video.playbackRate = playbackSpeed;
    if (resumeAt > 0 && video.duration && resumeAt < video.duration - 15) {
      video.currentTime = resumeAt;
      logDebug(`Resumed Episode ${currentEpisode} at ${formatSeconds(resumeAt)}`);
    }
    video.play().catch(() => {});
  };

  if (window.Hls && Hls.isSupported() && streamUrl.includes(".m3u8")) {
    hlsInstance = new Hls(buildHlsLowLatencyConfig());
    hlsInstance.loadSource(streamUrl);
    hlsInstance.attachMedia(video);

    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      populateDynamicHlsQualityOptions();
      applyHlsQualityAndCodec();
      updateStreamTechBadge();
      onReady();
    });

    hlsInstance.on(Hls.Events.LEVEL_SWITCHED, () => {
      updateStreamTechBadge();
    });

    hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
      if (!data || !data.fatal) return;
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        logDebug("HLS network stall — attempting fast recovery...");
        hlsInstance.startLoad();
      } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        logDebug("HLS media decode error — recovering...");
        hlsInstance.recoverMediaError();
      } else {
        destroyHls();
        const statusBox = document.getElementById("hls-status");
        const statusText = document.getElementById("hls-status-text");
        if (statusBox && statusText) {
          statusBox.style.display = "flex";
          statusText.textContent = "⚠️ Stream interrupted. Click ⚡ Next Server to continue.";
        }
      }
    });
  } else {
    video.src = streamUrl;
    video.onloadedmetadata = () => {
      updateStreamTechBadge();
      onReady();
    };
  }

  let lastSavedSec = 0;
  video.ontimeupdate = () => {
    if (!currentAnime || !video.duration) return;
    const now = Math.floor(video.currentTime);
    if (Math.abs(now - lastSavedSec) >= 5) {
      lastSavedSec = now;
      saveWatchHistory(currentAnime, currentEpisode, video.currentTime, video.duration);
    }
    if (!anilistSyncedThisEp && video.currentTime / video.duration >= 0.82) {
      anilistSyncedThisEp = true;
      syncEpisodeToAniList(currentAnime.id, currentEpisode);
    }
    if (!xpAwardedThisEp && video.currentTime / video.duration >= 0.82) {
      xpAwardedThisEp = true;
      awardWatchXp(currentAnime, currentEpisode);
    }
  };

  video.onended = () => {
    if (!xpAwardedThisEp && currentAnime) {
      xpAwardedThisEp = true;
      awardWatchXp(currentAnime, currentEpisode);
    }
    if (autoNextEnabled) {
      logDebug("Episode ended — Auto-Next advancing...");
      changeEpisode(1, false);
    }
  };
}

function destroyHls() {
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
  activeStreamUrl = "";
  const video = document.getElementById("hls-video");
  video.ontimeupdate = null;
  video.onended = null;
  video.pause();
  video.removeAttribute("src");
  video.load();
}

document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
  if (currentServerType !== "api" || !currentAnime) return;
  const video = document.getElementById("hls-video");
  if (!video || video.style.display === "none") return;

  if (e.code === "Space") {
    e.preventDefault();
    video.paused ? video.play() : video.pause();
  } else if (e.key === "f" || e.key === "F") {
    e.preventDefault();
    document.fullscreenElement ? document.exitFullscreen() : document.getElementById("player-wrapper").requestFullscreen().catch(() => {});
  } else if (e.key === "m" || e.key === "M") {
    e.preventDefault();
    video.muted = !video.muted;
  } else if (e.key === "n" || e.key === "N") {
    e.preventDefault();
    changeEpisode(1, true);
  } else if (e.key === "]") {
    e.preventDefault();
    setPlaybackSpeed(Math.min(2, +(playbackSpeed + 0.25).toFixed(2)));
  } else if (e.key === "[") {
    e.preventDefault();
    setPlaybackSpeed(Math.max(0.5, +(playbackSpeed - 0.25).toFixed(2)));
  }
});

// ==========================================================================
// Continue Watching & Watchlist
// ==========================================================================
function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function saveWatchHistory(anime, ep, timestamp = 0, duration = 0) {
  if (!anime || !anime.id) return;
  const existing = watchHistory.find((h) => h && h.id === anime.id);
  const keepTime = timestamp > 0 ? timestamp : (existing && existing.ep === ep ? existing.timestamp : 0);
  const keepDur = duration > 0 ? duration : (existing && existing.ep === ep ? existing.duration : 0);

  watchHistory = watchHistory.filter((h) => h && h.id !== anime.id);
  watchHistory.unshift({
    id: anime.id,
    idMal: anime.idMal,
    isAdult: anime.isAdult,
    title: anime.title,
    synonyms: anime.synonyms,
    coverImage: anime.coverImage,
    bannerImage: anime.bannerImage,
    episodes: anime.episodes,
    status: anime.status,
    format: anime.format,
    seasonYear: anime.seasonYear,
    averageScore: anime.averageScore,
    genres: anime.genres,
    description: anime.description,
    nextAiringEpisode: anime.nextAiringEpisode,
    ep,
    timestamp: keepTime,
    duration: keepDur,
    updatedAt: Date.now()
  });
  watchHistory = watchHistory.slice(0, 20);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function removeHistoryItem(e, animeId) {
  e.stopPropagation();
  watchHistory = watchHistory.filter((h) => h && h.id !== animeId);
  localStorage.setItem("vexin_history", JSON.stringify(watchHistory));
  renderContinueWatching();
}

function renderContinueWatching() {
  const section = document.getElementById("continue-section");
  const strip = document.getElementById("continue-strip");
  if (!section || !strip) return;

  const filtered = filterAnimeByMaturity(watchHistory);

  if (filtered.length === 0) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";
  strip.innerHTML = "";
  filtered.forEach((item) => {
    const pct = item.duration > 0 ? Math.min(100, Math.round((item.timestamp / item.duration) * 100)) : 0;
    const timeLabel = item.timestamp > 5 && item.duration > 0
      ? `${formatSeconds(item.timestamp)} / ${formatSeconds(item.duration)}`
      : "Resume episode";
    const cover = getCoverImage(item);

    const card = document.createElement("div");
    card.className = "cw-card";
    card.innerHTML = `
      <button class="cw-remove" title="Remove" onclick="removeHistoryItem(event, ${item.id})">✕</button>
      <img src="${escapeHtml(cover)}" alt="${escapeHtml(getDisplayTitle(item))}" loading="lazy" />
      <div class="cw-info">
        <div class="cw-title">${escapeHtml(getDisplayTitle(item))}</div>
        <div class="cw-ep">Episode ${item.ep || 1}</div>
        <div class="cw-time">${timeLabel}</div>
        <div class="cw-progress-track"><div class="cw-progress-fill" style="width:${pct}%"></div></div>
      </div>
    `;
    card.onclick = () => openAnime(item, item.ep || 1);
    strip.appendChild(card);
  });
}

function clearHistory() {
  watchHistory = [];
  localStorage.removeItem("vexin_history");
  renderContinueWatching();
}

function toggleWatchlist() {
  if (!currentAnime) return;
  const exists = watchlist.some((item) => item && item.id === currentAnime.id);
  if (exists) {
    watchlist = watchlist.filter((item) => item && item.id !== currentAnime.id);
  } else {
    watchlist.unshift(currentAnime);
  }
  localStorage.setItem("vexin_watchlist", JSON.stringify(watchlist));
  updateWatchlistButton();
  if (currentTab === "WATCHLIST") renderWatchlist();
}

function updateWatchlistButton() {
  const btn = document.getElementById("watchlist-toggle-btn");
  if (!currentAnime) return;
  const exists = watchlist.some((item) => item && item.id === currentAnime.id);
  btn.textContent = exists ? "✓ In My List" : "+ My List";
}

function renderWatchlist() {
  document.getElementById("section-title").textContent = "My Saved List";
  document.getElementById("hero-banner").style.display = "none";
  renderGrid(filterAnimeByMaturity(watchlist));
}

// ==========================================================================
// Tab Navigation
// ==========================================================================
function setActiveNavTab(tab) {
  document.querySelectorAll(".tab-btn, .rail-btn[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
}

function showCatalogView() {
  document.getElementById("schedule-section").style.display = "none";
  document.getElementById("leaderboard-section").style.display = "none";
  document.getElementById("content-layout").style.display = "grid";
  renderContinueWatching();
}

function switchTab(tab) {
  currentTab = tab;
  setActiveNavTab(tab);

  if (tab === "SCHEDULE") {
    document.getElementById("hero-banner").style.display = "none";
    document.getElementById("content-layout").style.display = "none";
    document.getElementById("leaderboard-section").style.display = "none";
    document.getElementById("schedule-section").style.display = "block";
    setScheduleToday();
    return;
  }

  if (tab === "LEADERBOARD") {
    document.getElementById("hero-banner").style.display = "none";
    document.getElementById("content-layout").style.display = "none";
    document.getElementById("schedule-section").style.display = "none";
    document.getElementById("leaderboard-section").style.display = "block";
    ensureLeaderboardSearchUI();
    loadLeaderboard();
    return;
  }

  showCatalogView();

  if (tab === "WATCHLIST") {
    renderWatchlist();
  } else {
    loadCatalog(tab);
  }
}

function resetHome() {
  document.getElementById("search-input").value = "";
  currentSearchTerm = "";
  closePlayer();
  switchTab("TRENDING");
}

// ==========================================================================
// AniList OAuth & Auto-Sync
// ==========================================================================
async function syncEpisodeToAniList(mediaId, progress) {
  if (!anilistToken || !mediaId) return;
  const mutation = `
    mutation ($mediaId: Int, $progress: Int, $status: MediaListStatus) {
      SaveMediaListEntry(mediaId: $mediaId, progress: $progress, status: $status) {
        id progress status
      }
    }
  `;
  try {
    const data = await fetchAniList(mutation, { mediaId, progress, status: "CURRENT" });
    if (data && data.SaveMediaListEntry) {
      document.getElementById("anilist-sync-toast").textContent = `✓ Synced Ep ${progress} to AniList`;
      logDebug(`Synced Episode ${progress} to AniList!`);
    }
  } catch (err) {
    logDebug("AniList sync error: " + err.message);
  }
}

async function handleAuthCallback() {
  const hash = window.location.hash;
  if (!hash || !hash.includes("access_token=")) return;
  const params = new URLSearchParams(hash.substring(1));
  const token = params.get("access_token");
  if (!token) return;

  anilistToken = token;
  localStorage.setItem("vexin_anilist_token", token);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);

  try {
    const data = await fetchAniList(`query { Viewer { id name avatar { medium } } }`);
    if (data && data.Viewer) {
      anilistUser = data.Viewer;
      localStorage.setItem("vexin_anilist_user", JSON.stringify(anilistUser));
      updateAuthUI();
    }
  } catch (e) {
    logDebug("Failed to fetch AniList viewer profile: " + e.message);
  }
}

function updateAuthUI() {
  const btn = document.getElementById("auth-btn");
  const railDevBtn = document.getElementById("rail-dev-btn");
  if (railDevBtn) {
    railDevBtn.style.display = (supabaseProfile && supabaseProfile.is_dev) ? "flex" : "none";
  }
  if (!btn) return;

  if (supabaseUser && supabaseProfile) {
    const p = supabaseProfile;
    const level = levelFromXp(p.xp);
    const name = escapeHtml(p.display_name || "Viewer");
    const nameVis = getCustomNameVisuals(p);
    const effectCss = cosmeticCss("nameEffects", p.equipped_name_effect);
    btn.className = "user-pill";
    btn.title = "Open Profile & Cosmetics";
    btn.innerHTML = `<span class="up-level">Lv ${level}</span>` +
      `<span class="up-name ${nameVis.css} ${effectCss}" style="${nameVis.style}">${name}</span>` +
      renderTitleBadge(p, "up-title");
  } else if (supabaseUser) {
    const fallback = escapeHtml(supabaseUser.email ? supabaseUser.email.split("@")[0] : "Account");
    btn.className = "user-pill";
    btn.innerHTML = `<span class="up-level">Lv 1</span><span>${fallback}</span>`;
  } else if (anilistUser) {
    btn.className = "secondary";
    btn.textContent = `AniList: ${anilistUser.name}`;
  } else {
    btn.className = "signin-cta";
    btn.textContent = "SIGN IN";
  }
}

function handleAuthButtonClick() {
  if (supabaseUser) {
    openProfileModal();
  } else {
    openAuthModal();
  }
}

function openAuthModal() {
  authModalTab = "signin";
  renderAuthModalBody();
  document.getElementById("auth-modal").style.display = "flex";
}

function closeAuthModal() {
  document.getElementById("auth-modal").style.display = "none";
}

function switchAuthModalTab(tab) {
  authModalTab = tab;
  renderAuthModalBody();
}

function showAuthModalError(msg) {
  const el = document.getElementById("auth-modal-err");
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? "block" : "none";
}

function renderAuthModalBody() {
  const body = document.getElementById("modal-body");
  const title = document.getElementById("modal-title");
  const desc = document.getElementById("modal-desc");

  if (!isSupabaseConfigured()) {
    title.textContent = "Connect VexinStream Cloud";
    desc.textContent = "Add your Supabase URL and Anon Key in app.js to enable Sign-In, XP Leveling, Cosmetics, and Global Leaderboards.";
    body.innerHTML = `
      <div class="ios-step"><strong>1.</strong> Create a free project at <strong>supabase.com</strong> and run <code>supabase/schema.sql</code> in the SQL Editor.</div>
      <div class="ios-step"><strong>2.</strong> Paste your Project URL and Anon Key into <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> in <code>app.js</code>.</div>
      <button class="secondary" onclick="closeAuthModal()">Close</button>
    `;
    return;
  }

  title.textContent = authModalTab === "signin" ? "Sign In to VexinStream" : "Create VexinStream Account";
  desc.textContent = "Earn +50 XP per episode, unlock level-gated titles, colors, frames & banners, and climb the Global Leaderboard.";

  body.innerHTML = `
    <div class="auth-tabs">
      <button type="button" class="auth-tab ${authModalTab === "signin" ? "active" : ""}" onclick="switchAuthModalTab('signin')">Sign In</button>
      <button type="button" class="auth-tab ${authModalTab === "signup" ? "active" : ""}" onclick="switchAuthModalTab('signup')">Create Account</button>
    </div>

    <div class="auth-error" id="auth-modal-err"></div>

    <form onsubmit="submitEmailAuth(event)" style="display:flex; flex-direction:column; gap:0.65rem;">
      ${authModalTab === "signup" ? `<input type="text" id="auth-name-input" maxlength="28" placeholder="Display Name (shown on Leaderboard)" required />` : ""}
      <input type="email" id="auth-email-input" placeholder="Email address" required autocomplete="email" />
      <input type="password" id="auth-pass-input" placeholder="Password (min 6 characters)" minlength="6" required autocomplete="${authModalTab === "signin" ? "current-password" : "new-password"}" />
      <button type="submit" id="auth-submit-btn">${authModalTab === "signin" ? "Sign In with Email" : "Create Account"}</button>
    </form>

    <div class="auth-divider">or continue with</div>

    <button type="button" class="btn-google" onclick="signInWithGoogle()">
      <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
      Continue with Google
    </button>

    <button type="button" class="secondary" onclick="closeAuthModal()">Cancel</button>
  `;
}

async function submitEmailAuth(e) {
  e.preventDefault();
  if (!supabaseClient) return;
  const email = document.getElementById("auth-email-input").value.trim();
  const password = document.getElementById("auth-pass-input").value;
  const btn = document.getElementById("auth-submit-btn");
  btn.disabled = true;
  showAuthModalError("");

  try {
    if (authModalTab === "signup") {
      const displayName = document.getElementById("auth-name-input").value.trim().slice(0, 28);
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } }
      });
      if (error) throw error;
      if (data.session) {
        supabaseUser = data.session.user;
        await loadOrCreateSupabaseProfile();
        updateAuthUI();
        closeAuthModal();
        pushToast("🎉 <strong>Welcome to VexinStream!</strong> Watch episodes to earn XP.");
      } else {
        showAuthModalError("Check your email inbox to confirm your account, then sign in.");
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      supabaseUser = data.user;
      await loadOrCreateSupabaseProfile();
      updateAuthUI();
      closeAuthModal();
      pushToast(`👋 Welcome back, <strong>${escapeHtml((supabaseProfile && supabaseProfile.display_name) || "Viewer")}</strong>!`);
    }
  } catch (err) {
    showAuthModalError(err.message || "Authentication failed.");
  } finally {
    btn.disabled = false;
  }
}

async function signInWithGoogle() {
  if (!supabaseClient) return;
  showAuthModalError("");
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo }
  });
  if (error) showAuthModalError(error.message);
}

async function signOutSupabase() {
  if (supabaseClient) {
    await supabaseClient.auth.signOut();
  }
  supabaseUser = null;
  supabaseProfile = null;
  closeProfileModal();
  updateAuthUI();
  pushToast("Signed out of VexinStream.");
}

function startAniListOAuth() {
  const clientId = (document.getElementById("anilist-client-id-input") || {}).value?.trim() || ANILIST_CLIENT_ID;
  if (!clientId) {
    pushToast("Enter your AniList App Client ID first.");
    return;
  }
  localStorage.setItem("vexin_anilist_client_id", clientId);
  window.location.href = `https://anilist.co/api/v2/oauth/authorize?client_id=${encodeURIComponent(clientId)}&response_type=token`;
}

function disconnectAniList() {
  anilistToken = "";
  anilistUser = null;
  localStorage.removeItem("vexin_anilist_token");
  localStorage.removeItem("vexin_anilist_user");
  updateAuthUI();
  if (supabaseUser) renderProfileModal();
}

// ==========================================================================
// Own Profile & Level-Gated Cosmetics Modal
// ==========================================================================
async function openProfileModal() {
  if (!supabaseUser) {
    openAuthModal();
    return;
  }
  if (!supabaseProfile) {
    await loadOrCreateSupabaseProfile();
  }
  renderProfileModal();
  document.getElementById("profile-modal").style.display = "flex";
}

function closeProfileModal() {
  document.getElementById("profile-modal").style.display = "none";
}

function switchProfileCosmeticTab(cat) {
  profileCosmeticTab = cat;
  renderProfileModal();
}

function renderProfileModal() {
  const body = document.getElementById("profile-modal-body");
  if (!body || !supabaseUser) return;

  const p = supabaseProfile || {
    display_name: supabaseUser.email ? supabaseUser.email.split("@")[0] : "Viewer",
    xp: 0,
    level: 1,
    episodes_watched: 0,
    is_public: true,
    equipped_title: "newcomer",
    equipped_name_color: "default",
    equipped_name_effect: "none",
    equipped_avatar_frame: "none",
    equipped_banner: "sunset-drift"
  };

  const xp = Number(p.xp) || 0;
  const level = levelFromXp(xp);
  const curFloor = xpForLevel(level);
  const nextFloor = xpForLevel(level + 1);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - curFloor) / Math.max(1, nextFloor - curFloor)) * 100)));

  const name = p.display_name || "Viewer";
  const initial = escapeHtml(name.charAt(0).toUpperCase());
  const bannerCss = cosmeticCss("banners", p.equipped_banner);
  const frameCss = cosmeticCss("avatarFrames", p.equipped_avatar_frame);
  const nameVis = getCustomNameVisuals(p);
  const effectCss = cosmeticCss("nameEffects", p.equipped_name_effect);

  const tabs = [
    { key: "titles",       label: "🏷️ Titles" },
    { key: "nameColors",   label: "🎨 Name Colors" },
    { key: "nameEffects",  label: "✨ Name Effects" },
    { key: "avatarFrames", label: "🖼️ Frames" },
    { key: "banners",      label: "🌌 Banners" }
  ];

  const equippedMap = {
    titles: p.equipped_title,
    nameColors: p.equipped_name_color,
    nameEffects: p.equipped_name_effect,
    avatarFrames: p.equipped_avatar_frame,
    banners: p.equipped_banner
  };

  const items = COSMETICS_CATALOG[profileCosmeticTab] || [];
  const activeId = equippedMap[profileCosmeticTab];

  const itemsHtml = items.map((item) => {
    const unlocked = level >= item.requiredLevel;
    const equipped = item.id === activeId;
    const previewCls = profileCosmeticTab === "nameColors" || profileCosmeticTab === "nameEffects" ? item.css : "";
    const bannerPreview = profileCosmeticTab === "banners"
      ? `<div class="cos-banner-swatch ${item.css}"></div>`
      : "";

    return `
      <button type="button"
        class="cos-item ${equipped ? "equipped" : ""} ${unlocked ? "" : "locked"}"
        ${unlocked ? `onclick="equipCosmeticItem('${profileCosmeticTab}', '${item.id}')"` : "disabled"}>
        <div class="cos-item-top">
          <span class="cos-item-label ${previewCls}">${item.icon ? item.icon + " " : ""}${escapeHtml(item.label)}</span>
          <span class="cos-item-tag">${equipped ? "Equipped" : (unlocked ? "Equip" : `🔒 Lv ${item.requiredLevel}`)}</span>
        </div>
        ${bannerPreview}
      </button>
    `;
  }).join("");

  body.innerHTML = `
    <div class="profile-card-preview">
      <div class="profile-banner-bg ${bannerCss}"></div>
      <div class="profile-card-main">
        <div class="profile-identity">
          <div class="profile-avatar-wrap ${frameCss}">
            ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="Avatar" />` : initial}
          </div>
          <div class="profile-name-block">
            <div class="profile-name-row">
              <div class="pc-name ${nameVis.css} ${effectCss}" style="${nameVis.style}" id="pc-name">${escapeHtml(name)}</div>
              ${renderTitleBadge(p, "pc-title-pill")}
            </div>
            <div class="pc-stats">Level ${level} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div>
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="secondary" style="font-size:0.78rem; padding:0.42rem 0.72rem;" onclick="copyUserProfileLink('${escapeHtml(supabaseUser.id)}')">🔗 Share Profile</button>
          <button type="button" class="secondary" style="font-size:0.78rem; padding:0.42rem 0.78rem;" onclick="closeProfileModal(); switchTab('LEADERBOARD');">🏆 Leaderboard</button>
        </div>
      </div>
      <div class="xp-bar-box">
        <div class="xp-bar-labels">
          <span>Level ${level}</span>
          <span>${(xp - curFloor).toLocaleString()} / ${(nextFloor - curFloor).toLocaleString()} XP to Lv ${level + 1}</span>
        </div>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${progressPct}%"></div></div>
      </div>
    </div>

    <div class="profile-edit-grid">
      <div class="profile-field">
        <label for="profile-display-name">Display Name (1–28 characters)</label>
        <input type="text" id="profile-display-name" maxlength="28" value="${escapeHtml(name)}" />
      </div>
      <button type="button" onclick="saveProfileDisplayName()">Save Name</button>
    </div>

    <div class="setting-row">
      <div>
        <div class="setting-label">🌐 Public Profile &amp; Leaderboard Visibility</div>
        <div class="setting-sub">Allow other viewers to view your profile card and rank</div>
      </div>
      <button type="button" class="secondary" onclick="toggleProfilePublic()">${p.is_public !== false ? "Public: ON" : "Public: OFF"}</button>
    </div>

    <div class="cosmetic-section">
      <div class="cosmetic-tabs">
        ${tabs.map((t) => `<button type="button" class="cos-tab ${profileCosmeticTab === t.key ? "active" : ""}" onclick="switchProfileCosmeticTab('${t.key}')">${t.label}</button>`).join("")}
      </div>
      <div class="cosmetic-grid">
        ${itemsHtml}
      </div>
    </div>

    <div class="setting-row" style="flex-direction:column; align-items:stretch;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem;">
        <div>
          <div class="setting-label">🔗 AniList Auto-Sync (Optional)</div>
          <div class="setting-sub">${anilistUser ? `Connected as ${escapeHtml(anilistUser.name)} — syncs at 82% watched` : "Connect AniList to auto-update episode progress"}</div>
        </div>
        ${anilistUser ? `<button type="button" class="secondary" onclick="disconnectAniList()">Disconnect</button>` : ""}
      </div>
      ${!anilistUser ? `
        <div class="profile-inline-row">
          <input type="text" id="anilist-client-id-input" placeholder="AniList OAuth Client ID" value="${escapeHtml(ANILIST_CLIENT_ID)}" />
          <button type="button" onclick="startAniListOAuth()">Connect</button>
        </div>
      ` : ""}
    </div>

    <div class="profile-footer-actions">
      ${p.is_dev ? `<button type="button" class="secondary" onclick="closeProfileModal(); openDevModal();">🛠️ Open Dev Panel</button>` : `<span></span>`}
      <button type="button" class="secondary" onclick="signOutSupabase()">Sign Out</button>
    </div>
  `;
}

async function saveProfileDisplayName() {
  if (!supabaseClient || !supabaseUser) return;
  const input = document.getElementById("profile-display-name");
  const clean = (input ? input.value : "").trim().slice(0, 28);
  if (!clean) {
    pushToast("Display name cannot be empty.");
    return;
  }
  const { data, error } = await supabaseClient
    .from("profiles")
    .update({ display_name: clean, updated_at: new Date().toISOString() })
    .eq("id", supabaseUser.id)
    .select("*")
    .single();

  if (error) {
    pushToast("Failed to update name: " + escapeHtml(error.message));
    return;
  }
  supabaseProfile = data;
  updateAuthUI();
  renderProfileModal();
  pushToast("✓ Display name updated!");
}

async function toggleProfilePublic() {
  if (!supabaseClient || !supabaseUser || !supabaseProfile) return;
  const nextVal = !(supabaseProfile.is_public !== false);
  const { data, error } = await supabaseClient
    .from("profiles")
    .update({ is_public: nextVal, updated_at: new Date().toISOString() })
    .eq("id", supabaseUser.id)
    .select("*")
    .single();

  if (error) {
    pushToast("Failed to update visibility: " + escapeHtml(error.message));
    return;
  }
  supabaseProfile = data;
  renderProfileModal();
  pushToast(nextVal ? "🌐 Profile is now public!" : "🔒 Profile set to private.");
}

async function equipCosmeticItem(category, itemId) {
  if (!supabaseClient || !supabaseUser) return;
  const categoryKeyMap = {
    titles: "title",
    nameColors: "name_color",
    nameEffects: "name_effect",
    avatarFrames: "avatar_frame",
    banners: "banner"
  };
  const rpcCategory = categoryKeyMap[category] || category;

  const { data, error } = await supabaseClient.rpc("equip_cosmetic", {
    p_category: rpcCategory,
    p_value: itemId
  });

  if (error) {
    pushToast("⚠️ " + escapeHtml(error.message));
    return;
  }
  if (data) {
    supabaseProfile = data;
  } else {
    await loadOrCreateSupabaseProfile();
  }
  updateAuthUI();
  renderProfileModal();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

// ==========================================================================
// Public User Profile Viewer (View Other People's Profiles)
// ==========================================================================
function copyUserProfileLink(userId) {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set("user", userId);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url.toString())
      .then(() => pushToast("🔗 <strong>Profile link copied to clipboard!</strong>"))
      .catch(() => pushToast("Profile link: " + escapeHtml(url.toString())));
  } else {
    pushToast("Profile link: " + escapeHtml(url.toString()));
  }
}

async function viewPublicProfile(userId, knownRank = null) {
  if (!userId) return;

  // If clicking your own row, offer quick view or open your own customization modal
  if (supabaseUser && supabaseUser.id === userId) {
    openProfileModal();
    return;
  }

  ensurePublicProfileModal();
  const modal = document.getElementById("public-profile-modal");
  const body = document.getElementById("public-profile-body");
  const heading = document.getElementById("pub-profile-heading");

  modal.style.display = "flex";
  body.innerHTML = `<div class="loader">Loading viewer profile...</div>`;

  // Check cached leaderboard row first for instant render while fetching fresh data
  let p = leaderboardCache.find((row) => row.id === userId) || null;
  if (p) {
    renderPublicProfileCard(p, knownRank);
  }

  if (!supabaseClient) {
    if (!p) body.innerHTML = `<div class="loader">Cloud profiles are not configured yet.</div>`;
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("id, display_name, avatar_url, xp, level, episodes_watched, equipped_title, equipped_name_color, equipped_name_effect, equipped_avatar_frame, equipped_banner, custom_title, custom_name_color, updated_at")
      .eq("id", userId)
      .eq("is_public", true)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      heading.textContent = "👤 Private or Unknown Profile";
      body.innerHTML = `<div class="loader">This profile is private or does not exist.</div>`;
      return;
    }

    const rankIdx = leaderboardCache.findIndex((r) => r.id === data.id);
    const resolvedRank = knownRank || (rankIdx !== -1 ? rankIdx + 1 : null);
    renderPublicProfileCard(data, resolvedRank);
  } catch (err) {
    if (!p) {
      body.innerHTML = `<div class="loader">Unable to load profile: ${escapeHtml(err.message)}</div>`;
    }
  }
}

function renderPublicProfileCard(p, rank = null) {
  const body = document.getElementById("public-profile-body");
  const heading = document.getElementById("pub-profile-heading");
  if (!body) return;

  const xp = Number(p.xp) || 0;
  const level = levelFromXp(xp);
  const curFloor = xpForLevel(level);
  const nextFloor = xpForLevel(level + 1);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - curFloor) / Math.max(1, nextFloor - curFloor)) * 100)));

  const name = p.display_name || "Viewer";
  if (heading) heading.textContent = `👤 ${name}'s Profile`;

  const initial = escapeHtml(name.charAt(0).toUpperCase());
  const bannerCss = cosmeticCss("banners", p.equipped_banner);
  const frameCss = cosmeticCss("avatarFrames", p.equipped_avatar_frame);
  const nameVis = getCustomNameVisuals(p);
  const effectCss = cosmeticCss("nameEffects", p.equipped_name_effect);

  const titleObj = cosmeticLabel("titles", p.equipped_title);
  const colorObj = cosmeticLabel("nameColors", p.equipped_name_color);
  const effectObj = cosmeticLabel("nameEffects", p.equipped_name_effect);
  const frameObj = cosmeticLabel("avatarFrames", p.equipped_avatar_frame);
  const bannerObj = cosmeticLabel("banners", p.equipped_banner);

  const activeTitleDisplay = (p.custom_title && p.custom_title.trim())
    ? p.custom_title.trim()
    : (titleObj ? `${titleObj.icon || ""} ${titleObj.label}` : "Newcomer");

  const activeColorDisplay = (p.custom_name_color && p.custom_name_color.trim())
    ? "Custom Owner Palette"
    : (colorObj ? colorObj.label : "Default");

  body.innerHTML = `
    <div class="profile-card-preview">
      <div class="profile-banner-bg ${bannerCss}"></div>
      <div class="profile-card-main">
        <div class="profile-identity">
          <div class="profile-avatar-wrap ${frameCss}">
            ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="${escapeHtml(name)}" />` : initial}
          </div>
          <div class="profile-name-block">
            <div class="profile-name-row">
              <div class="pc-name ${nameVis.css} ${effectCss}" style="${nameVis.style}">${escapeHtml(name)}</div>
              ${renderTitleBadge(p, "pc-title-pill")}
              ${rank ? `<span class="pc-title-pill" style="color:#fbbf24; border-color:rgba(251,191,36,0.4);">🏆 Rank #${rank}</span>` : ""}
            </div>
            <div class="pc-stats">Level ${level} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div>
          </div>
        </div>
        <button type="button" class="secondary" style="font-size:0.78rem; padding:0.42rem 0.78rem;" onclick="copyUserProfileLink('${escapeHtml(p.id)}')">🔗 Share Link</button>
      </div>
      <div class="xp-bar-box">
        <div class="xp-bar-labels">
          <span>Level ${level}</span>
          <span>${(xp - curFloor).toLocaleString()} / ${(nextFloor - curFloor).toLocaleString()} XP to Lv ${level + 1}</span>
        </div>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${progressPct}%"></div></div>
      </div>
    </div>

    <div>
      <div class="label-sm" style="margin-bottom:0.55rem;">✨ Equipped Loadout</div>
      <div class="pub-loadout-grid">
        <div class="pub-loadout-card">
          <span class="pub-loadout-k">Title</span>
          <span class="pub-loadout-v">${escapeHtml(activeTitleDisplay)}</span>
        </div>
        <div class="pub-loadout-card">
          <span class="pub-loadout-k">Name Color</span>
          <span class="pub-loadout-v ${nameVis.css}" style="${nameVis.style}">${escapeHtml(activeColorDisplay)}</span>
        </div>
        <div class="pub-loadout-card">
          <span class="pub-loadout-k">Name Effect</span>
          <span class="pub-loadout-v">${escapeHtml(effectObj ? effectObj.label : "None")}</span>
        </div>
        <div class="pub-loadout-card">
          <span class="pub-loadout-k">Avatar Frame</span>
          <span class="pub-loadout-v">${escapeHtml(frameObj ? frameObj.label : "None")}</span>
        </div>
        <div class="pub-loadout-card" style="grid-column: 1 / -1;">
          <span class="pub-loadout-k">Profile Banner</span>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; margin-top:0.2rem;">
            <span class="pub-loadout-v">${escapeHtml(bannerObj ? bannerObj.label : "Sunset Drift")}</span>
            <span class="cos-banner-swatch ${bannerCss}" style="width:120px; height:18px; margin:0;"></span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function closePublicProfileModal() {
  const modal = document.getElementById("public-profile-modal");
  if (modal) modal.style.display = "none";
}

// ==========================================================================
// Owner / Dev Panel (Secret Search Code: venixdev)
// ==========================================================================
function openDevModal() {
  if (!supabaseUser || !supabaseProfile) {
    pushToast("<strong>Sign in first</strong> to open the Dev Panel.");
    openAuthModal();
    return;
  }
  const p = supabaseProfile;
  const xp = Number(p.xp) || 0;
  document.getElementById("dev-xp-input").value = xp;
  document.getElementById("dev-level-input").value = levelFromXp(xp);
  document.getElementById("dev-eps-input").value = Number(p.episodes_watched) || 0;
  document.getElementById("dev-title-input").value = p.custom_title || "";

  const rawColor = (p.custom_name_color || "").trim();
  const hexMatches = rawColor.match(/#[0-9a-f]{6}/gi) || [];
  document.getElementById("dev-use-custom-color").checked = hexMatches.length > 0;
  document.getElementById("dev-color-1").value = hexMatches[0] || "#fbbf24";
  document.getElementById("dev-use-gradient").checked = hexMatches.length > 1;
  document.getElementById("dev-color-2").value = hexMatches[1] || "#ec4899";

  document.getElementById("dev-modal").style.display = "flex";
}

function closeDevModal() {
  document.getElementById("dev-modal").style.display = "none";
}

function syncDevLevelFromXp() {
  const xp = Math.max(0, parseInt(document.getElementById("dev-xp-input").value, 10) || 0);
  document.getElementById("dev-level-input").value = levelFromXp(xp);
}

function syncDevXpFromLevel() {
  const lvl = Math.max(1, parseInt(document.getElementById("dev-level-input").value, 10) || 1);
  document.getElementById("dev-xp-input").value = Math.pow(lvl - 1, 2) * 100;
}

function addDevXp(delta) {
  const cur = Math.max(0, parseInt(document.getElementById("dev-xp-input").value, 10) || 0);
  document.getElementById("dev-xp-input").value = cur + delta;
  syncDevLevelFromXp();
}

function setDevLevel(lvl) {
  document.getElementById("dev-level-input").value = lvl;
  syncDevXpFromLevel();
}

function setDevColorPreset(c1, c2) {
  document.getElementById("dev-use-custom-color").checked = true;
  document.getElementById("dev-color-1").value = c1;
  document.getElementById("dev-use-gradient").checked = Boolean(c2);
  if (c2) document.getElementById("dev-color-2").value = c2;
}

async function saveDevProfile() {
  if (!supabaseClient || !supabaseUser) return;
  const xp = Math.max(0, parseInt(document.getElementById("dev-xp-input").value, 10) || 0);
  const eps = Math.max(0, parseInt(document.getElementById("dev-eps-input").value, 10) || 0);
  const customTitle = document.getElementById("dev-title-input").value.trim();

  let customColor = null;
  if (document.getElementById("dev-use-custom-color").checked) {
    const c1 = document.getElementById("dev-color-1").value;
    const c2 = document.getElementById("dev-color-2").value;
    customColor = document.getElementById("dev-use-gradient").checked
      ? `linear-gradient(90deg, ${c1}, ${c2})`
      : c1;
  }

  try {
    const { data, error } = await supabaseClient.rpc("dev_update_profile", {
      p_xp: xp,
      p_episodes_watched: eps,
      p_custom_title: customTitle || null,
      p_custom_name_color: customColor
    });
    if (error) throw error;
    if (data) supabaseProfile = data;
    updateAuthUI();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    closeDevModal();
    pushToast("<strong>🛠️ Owner Dev Panel updated!</strong>");
  } catch (err) {
    pushToast(`<strong>Dev update blocked:</strong> ${escapeHtml(err.message)}`);
  }
}

// ==========================================================================
// Global Leaderboard & Player Search
// ==========================================================================
function leaderboardRowHtml(p, rank, isMe) {
  const xp = Number(p.xp) || 0;
  const level = levelFromXp(xp);
  const name = p.display_name || "Viewer";
  const initial = escapeHtml(name.charAt(0).toUpperCase());
  const frameCss = cosmeticCss("avatarFrames", p.equipped_avatar_frame);
  const nameVis = getCustomNameVisuals(p);
  const effectCss = cosmeticCss("nameEffects", p.equipped_name_effect);
  const rankCls = rank === 1 ? "top-1" : (rank === 2 ? "top-2" : (rank === 3 ? "top-3" : ""));
  const rankLabel = rank === 1 ? "🥇 #1" : (rank === 2 ? "🥈 #2" : (rank === 3 ? "🥉 #3" : `#${rank}`));

  return `
    <div class="lb-row clickable ${isMe ? "is-me" : ""}" onclick="viewPublicProfile('${escapeHtml(p.id)}', ${rank})" title="Click to view ${escapeHtml(name)}'s profile">
      <div class="lb-rank ${rankCls}">${rankLabel}</div>
      <div class="lb-avatar ${frameCss}">
        ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="" />` : initial}
      </div>
      <div class="lb-info">
        <div class="lb-name-line">
          <span class="lb-name ${nameVis.css} ${effectCss}" style="${nameVis.style}">${escapeHtml(name)}</span>
          ${renderTitleBadge(p, "lb-title-pill")}
          ${isMe ? `<span class="lb-title-pill" style="color:var(--accent); border-color:var(--accent);">You</span>` : ""}
        </div>
        <div class="lb-sub">${p.episodes_watched || 0} episodes watched • <span class="lb-view-hint">View Profile →</span></div>
      </div>
      <div class="lb-xp-col">
        <div class="lb-lvl-badge">Lv ${level}</div>
        <div class="lb-xp-val">${xp.toLocaleString()} XP</div>
      </div>
    </div>
  `;
}

function handleLeaderboardPlayerSearch(queryStr) {
  if (lbSearchTimer) clearTimeout(lbSearchTimer);
  const term = (queryStr || "").trim();
  lbSearchTimer = setTimeout(() => {
    loadLeaderboard(term);
  }, 280);
}

async function loadLeaderboard(searchFilter = "") {
  const listEl = document.getElementById("lb-list");
  const meSlot = document.getElementById("lb-me-slot");
  if (!listEl) return;

  ensureLeaderboardSearchUI();

  if (!isSupabaseConfigured() || !supabaseClient) {
    meSlot.innerHTML = "";
    listEl.innerHTML = `<div class="loader">Connect Supabase in <code>app.js</code> to enable the Global XP Leaderboard.</div>`;
    return;
  }

  listEl.innerHTML = `<div class="loader">${searchFilter ? `Searching players matching "${escapeHtml(searchFilter)}"...` : "Loading global rankings..."}</div>`;
  try {
    let query = supabaseClient
      .from("profiles")
      .select("id, display_name, avatar_url, xp, level, episodes_watched, equipped_title, equipped_name_color, equipped_name_effect, equipped_avatar_frame, equipped_banner, custom_title, custom_name_color")
      .eq("is_public", true)
      .order("xp", { ascending: false })
      .order("updated_at", { ascending: true })
      .limit(50);

    if (searchFilter) {
      query = query.ilike("display_name", `%${searchFilter}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    const rows = data || [];
    if (!searchFilter) {
      leaderboardCache = rows;
    }

    if (supabaseUser && supabaseProfile) {
      const idx = leaderboardCache.findIndex((r) => r.id === supabaseUser.id);
      const myRank = idx !== -1 ? `#${idx + 1}` : "Unranked";
      meSlot.innerHTML = `
        <div class="lb-me-card">
          <div>
            <strong>Your Standing:</strong> ${myRank} • Level ${levelFromXp(supabaseProfile.xp)} (${(supabaseProfile.xp || 0).toLocaleString()} XP)
          </div>
          <button type="button" class="secondary" style="padding:0.35rem 0.7rem; font-size:0.78rem;" onclick="openProfileModal()">Customize Card</button>
        </div>
      `;
    } else {
      meSlot.innerHTML = `
        <div class="lb-me-card">
          <div>Sign in to track your XP and appear on the Global Leaderboard.</div>
          <button type="button" style="padding:0.35rem 0.75rem; font-size:0.78rem;" onclick="openAuthModal()">Sign In</button>
        </div>
      `;
    }

    if (rows.length === 0) {
      listEl.innerHTML = searchFilter
        ? `<div class="loader">No public players found matching "${escapeHtml(searchFilter)}".</div>`
        : `<div class="loader">No public profiles ranked yet — watch an episode to claim #1!</div>`;
      return;
    }

    listEl.innerHTML = rows
      .map((row, i) => {
        const globalIdx = leaderboardCache.findIndex((r) => r.id === row.id);
        const rank = globalIdx !== -1 ? globalIdx + 1 : i + 1;
        return leaderboardRowHtml(row, rank, Boolean(supabaseUser && row.id === supabaseUser.id));
      })
      .join("");
  } catch (err) {
    listEl.innerHTML = `<div class="loader">Unable to load leaderboard: ${escapeHtml(err.message)}</div>`;
  }
}

// ==========================================================================
// Bootstrap Application
// ==========================================================================
(async function init() {
  prewarmApiServer();
  detectSupportedCodecs();
  await loadCatalogConfig();
  ensureEnhancedPlayerControls();
  ensurePublicProfileModal();
  applySavedAppearance();
  initMaturityPrompt();
  initFilterDropdowns();
  registerServiceWorker();
  await detectBrowserEnvironment();
  await initSupabase();
  await handleAuthCallback();
  updateAuthUI();
  renderContinueWatching();
  await loadCatalog("TRENDING");
  loadSidebarTrending("TRENDING");
  await checkDeepLinkOnLoad();
})();
