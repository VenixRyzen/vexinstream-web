// ===== [START] 00-config.js =====
const ANILIST_API = "https://graphql.anilist.co";
const JIKAN_API = "https://api.jikan.moe/v4";
const ANIVEXA_API_URL = "https://anivexa-api-55v6.onrender.com";
const ANILIST_CLIENT_ID = localStorage.getItem("vexin_anilist_client_id") || "";
const SUPABASE_URL = "https://vcluslrajxsgwkporcqq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_rw52jeNwyNvzLkb-zVXBLQ_NYENSgWS";

const VALID_ANIVEXA_PROVIDERS = new Set([
  "auto", "animegg", "anikoto", "reanime", "anihq", "pahenime",
  "animeheaven", "mmani", "animesalt", "aniwaves", "kaa", "animedunya",
  "anizone", "anipm", "animenosub", "animeonsen"
]);

const MEDIA_FIELDS = `
  id idMal isAdult title { romaji english native } synonyms
  coverImage { extraLarge large color } bannerImage
  episodes duration status format seasonYear averageScore genres
  description(asHtml: false) nextAiringEpisode { episode airingAt }
`;

const DEFAULT_CATALOG = {
  xpPerEpisode: 50,
  baseGenres: [
    "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror",
    "Mecha", "Music", "Mystery", "Psychological", "Romance", "Sci-Fi",
    "Slice of Life", "Sports", "Supernatural", "Thriller"
  ],
  accentHex: {
    purple: "7c5cff", cyan: "06b6d4", crimson: "ef4444",
    emerald: "10b981", amber: "f59e0b", pink: "ec4899"
  },
  // CANONICAL EMBED PROVIDER SCHEMA â€” used identically by app.js and catalog.json.
  //   key            unique + stable; also the storage key for `vexin_sandbox_prefs`
  //   name           display label
  //   lang           "sub" | "dub"
  //   template       URL with {id} = AniList ID, {idMal} = MyAnimeList ID, {ep} = episode, {accent} = theme accent hex
  //   defaultSandbox default Ad-Shield (iframe sandbox) state when the user has no saved preference
  // Do not rename `key` values: existing per-server Ad-Shield preferences are stored under them.
  embedServers: [
    { key: "megaplay-sub", name: "MegaPlay (Sub)", lang: "sub", defaultSandbox: false, template: "https://megaplay.buzz/stream/mal/{idMal}/{ep}/sub" },
    { key: "megaplay-dub", name: "MegaPlay (Dub)", lang: "dub", defaultSandbox: false, template: "https://megaplay.buzz/stream/mal/{idMal}/{ep}/dub" },
    { key: "vidnest-sub", name: "Vidnest (Sub)", lang: "sub", defaultSandbox: false, template: "https://vidnest.fun/anime/{id}/{ep}/sub" },
    { key: "vidnest-dub", name: "Vidnest (Dub)", lang: "dub", defaultSandbox: false, template: "https://vidnest.fun/anime/{id}/{ep}/dub" },
    { key: "animepahe-sub", name: "AnimePahe Embed (Sub)", lang: "sub", defaultSandbox: false, template: "https://animepahe.si/embed/{idMal}/{ep}/sub" },
    { key: "animepahe-dub", name: "AnimePahe Embed (Dub)", lang: "dub", defaultSandbox: false, template: "https://animepahe.si/embed/{idMal}/{ep}/dub" },
    { key: "vidlink-sub", name: "VidLink Pro (Sub)", lang: "sub", defaultSandbox: false, template: "https://vidlink.pro/anime/{idMal}/{ep}/sub?primaryColor={accent}&fallback=true" },
    { key: "vidlink-dub", name: "VidLink Pro (Dub)", lang: "dub", defaultSandbox: false, template: "https://vidlink.pro/anime/{idMal}/{ep}/dub?primaryColor={accent}&fallback=true" },
    { key: "vidsrccc-sub", name: "VidSrc.cc (Sub)", lang: "sub", defaultSandbox: false, template: "https://vidsrc.cc/v2/embed/anime/ani{id}/{ep}/sub" },
    { key: "vidsrccc-dub", name: "VidSrc.cc (Dub)", lang: "dub", defaultSandbox: false, template: "https://vidsrc.cc/v2/embed/anime/ani{id}/{ep}/dub" },
    { key: "multiembed-sub", name: "MultiEmbed (Sub)", lang: "sub", defaultSandbox: false, template: "https://multiembed.mov/?video_id={idMal}&mal=1&s=1&e={ep}" },
    { key: "zoko-sub", name: "ZokoAnime (Sub)", lang: "sub", defaultSandbox: false, template: "https://zokoanime.video/stream/ani/{id}/{ep}/sub" },
    { key: "zoko-dub", name: "ZokoAnime (Dub)", lang: "dub", defaultSandbox: false, template: "https://zokoanime.video/stream/ani/{id}/{ep}/dub" }
  ],
apiServers: [
    { key: "auto-sub", name: "âš¡ Auto HLS (Best â€¢ Sub)", provider: "auto", lang: "sub" },
    { key: "auto-dub", name: "âš¡ Auto HLS (Best â€¢ Dub)", provider: "auto", lang: "dub" },
    { key: "animegg-sub", name: "AnimeGG (Direct â€¢ Sub)", provider: "animegg", lang: "sub" },
    { key: "animegg-dub", name: "AnimeGG (Direct â€¢ Dub)", provider: "animegg", lang: "dub" },
    { key: "anikoto-sub", name: "Anikoto (HLS â€¢ Sub)", provider: "anikoto", lang: "sub" },
    { key: "anikoto-dub", name: "Anikoto (HLS â€¢ Dub)", provider: "anikoto", lang: "dub" },
    { key: "reanime-sub", name: "Reanime (HLS â€¢ Sub)", provider: "reanime", lang: "sub" },
    { key: "reanime-dub", name: "Reanime (HLS â€¢ Dub)", provider: "reanime", lang: "dub" },
    { key: "anihq-sub", name: "AniHQ (HLS â€¢ Sub)", provider: "anihq", lang: "sub" },
    { key: "anihq-dub", name: "AniHQ (HLS â€¢ Dub)", provider: "anihq", lang: "dub" },
    { key: "pahenime-sub", name: "PahE Anime (HLS â€¢ Sub)", provider: "pahenime", lang: "sub" },
    { key: "pahenime-dub", name: "PahE Anime (HLS â€¢ Dub)", provider: "pahenime", lang: "dub" },
    { key: "animeheaven-sub", name: "AnimeHeaven (HLS â€¢ Sub)", provider: "animeheaven", lang: "sub" },
    { key: "animeheaven-dub", name: "AnimeHeaven (HLS â€¢ Dub)", provider: "animeheaven", lang: "dub" },
    { key: "mmani-sub", name: "Mmani (HLS â€¢ Sub)", provider: "mmani", lang: "sub" },
    { key: "mmani-dub", name: "Mmani (HLS â€¢ Dub)", provider: "mmani", lang: "dub" },
    { key: "animesalt-sub", name: "AnimeSalt (HLS â€¢ Sub)", provider: "animesalt", lang: "sub" },
    { key: "animesalt-dub", name: "AnimeSalt (HLS â€¢ Dub)", provider: "animesalt", lang: "dub" },
    { key: "aniwaves-sub", name: "AniWaves (HLS â€¢ Sub)", provider: "aniwaves", lang: "sub" },
    { key: "aniwaves-dub", name: "AniWaves (HLS â€¢ Dub)", provider: "aniwaves", lang: "dub" },
    { key: "kaa-sub", name: "KickAssAnime (HLS â€¢ Sub)", provider: "kaa", lang: "sub" },
    { key: "kaa-dub", name: "KickAssAnime (HLS â€¢ Dub)", provider: "kaa", lang: "dub" },
    { key: "animedunya-sub", name: "AnimeDunya (HLS â€¢ Sub)", provider: "animedunya", lang: "sub" },
    { key: "animedunya-dub", name: "AnimeDunya (HLS â€¢ Dub)", provider: "animedunya", lang: "dub" },
    { key: "anizone-sub", name: "AniZone (HLS â€¢ Sub)", provider: "anizone", lang: "sub" },
    { key: "anizone-dub", name: "AniZone (HLS â€¢ Dub)", provider: "anizone", lang: "dub" },
    { key: "anipm-sub", name: "Ani.pm (HLS â€¢ Sub)", provider: "anipm", lang: "sub" },
    { key: "anipm-dub", name: "Ani.pm (HLS â€¢ Dub)", provider: "anipm", lang: "dub" },
    { key: "animenosub-sub", name: "AnimeNoSub (Raw â€¢ Sub)", provider: "animenosub", lang: "sub" },
    { key: "animenosub-dub", name: "AnimeNoSub (Raw â€¢ Dub)", provider: "animenosub", lang: "dub" },
    { key: "animeonsen-sub", name: "AnimeOnsen (DASH â€¢ Sub)", provider: "animeonsen", lang: "sub" }
  ],
  cosmetics: {
    titles: [
      { id: "newcomer", label: "Newcomer", icon: "ðŸŒ±", requiredLevel: 1 },
      { id: "sub-enjoyer", label: "Sub Enjoyer", icon: "ðŸ“º", requiredLevel: 2 },
      { id: "binge-watcher", label: "Binge Watcher", icon: "ðŸ¿", requiredLevel: 4 },
      { id: "night-owl", label: "Night Owl", icon: "ðŸŒ™", requiredLevel: 6 },
      { id: "sakuga-hunter", label: "Sakuga Hunter", icon: "âœ¨", requiredLevel: 9 },
      { id: "vexin-vanguard", label: "Vexin Vanguard", icon: "ðŸ›¡ï¸", requiredLevel: 12 },
      { id: "anime-archivist", label: "Anime Archivist", icon: "ðŸ“š", requiredLevel: 16 },
      { id: "venix-elite", label: "Venix Elite", icon: "ðŸ‘‘", requiredLevel: 20 }
    ],
    nameColors: [
      { id: "default", label: "Default", css: "nc-default", requiredLevel: 1 },
      { id: "cyber-cyan", label: "Cyber Cyan", css: "nc-cyber-cyan", requiredLevel: 2 },
      { id: "sakura-pink", label: "Sakura Pink", css: "nc-sakura-pink", requiredLevel: 3 },
      { id: "emerald-mint", label: "Emerald Mint", css: "nc-emerald-mint", requiredLevel: 5 },
      { id: "royal-gold", label: "Royal Gold", css: "nc-royal-gold", requiredLevel: 7 },
      { id: "sunset-gradient", label: "Sunset Gradient", css: "nc-sunset-gradient", requiredLevel: 10 },
      { id: "nebula-gradient", label: "Nebula Gradient", css: "nc-nebula-gradient", requiredLevel: 13 },
      { id: "prismatic-rgb", label: "Prismatic RGB", css: "nc-prismatic-rgb", requiredLevel: 18 }
    ],
    nameEffects: [
      { id: "none", label: "None", css: "", requiredLevel: 1 },
      { id: "soft-glow", label: "Soft Glow", css: "ne-soft-glow", requiredLevel: 6 },
      { id: "neon-pulse", label: "Neon Pulse", css: "ne-neon-pulse", requiredLevel: 11 },
      { id: "shimmer-sweep", label: "Shimmer Sweep", css: "ne-shimmer-sweep", requiredLevel: 15 },
      { id: "chromatic-wave", label: "Chromatic Wave", css: "ne-chromatic-wave", requiredLevel: 20 }
    ],
    avatarFrames: [
      { id: "none", label: "None", css: "", requiredLevel: 1 },
      { id: "accent-ring", label: "Accent Ring", css: "af-accent-ring", requiredLevel: 3 },
      { id: "gold-crest", label: "Gold Crest", css: "af-gold-crest", requiredLevel: 8 },
      { id: "cyber-pulse", label: "Cyber Pulse", css: "af-cyber-pulse", requiredLevel: 14 },
      { id: "legendary-aura", label: "Legendary Aura", css: "af-legendary-aura", requiredLevel: 20 }
    ],
    banners: [
      { id: "sunset-drift", label: "Sunset Drift", css: "pbn-sunset-drift", requiredLevel: 1 },
      { id: "sakura-night", label: "Sakura Night", css: "pbn-sakura-night", requiredLevel: 4 },
      { id: "neon-city", label: "Neon City", css: "pbn-neon-city", requiredLevel: 8 },
      { id: "aurora-sky", label: "Aurora Sky", css: "pbn-aurora-sky", requiredLevel: 12 },
      { id: "starlight-void", label: "Starlight Void", css: "pbn-starlight-void", requiredLevel: 17 }
    ]
  }
};
// ===== [END] 00-config.js =====

// ===== [START] 01-state.js =====
let CATALOG = DEFAULT_CATALOG;
let XP_PER_EPISODE = 50;
let ACCENT_HEX = DEFAULT_CATALOG.accentHex;
let COSMETICS_CATALOG = DEFAULT_CATALOG.cosmetics;
let EMBED_SERVERS = [];
let API_SERVERS = [];

let currentTab = "TRENDING";
let currentSidebarTab = "TRENDING";
let currentSearchTerm = "";
let selectedGenres = new Set();
let selectedYear = "";
let selectedFormat = "";
let selectedStatus = "";
let audioPreference = "ALL";

let currentAnime = null;
let currentEpisode = 1;
const DEFAULT_HLS_PROXY = "https://referercloudflarevexin.venix-ryzen.workers.dev"; // Optional: paste your Cloudflare Worker M3U8 Referer Proxy URL here
let currentServerType = "embed";
let currentServerIndex = 0;
let hlsInstance = null;
let dashInstance = null;
let activeStreamUrl = "";
let apiLoadSeq = 0;
let activeApiAbortCtrl = null;
let activeSubtitleBlobs = [];
const loadedScripts = new Map();
let anivexaAvailability = {};
let anilistSyncedThisEp = false;
let xpAwardedThisEp = false;
let activeScheduleDate = new Date();
let isBraveBrowser = false;
let embedWatchdogTimer = null;
let stallWatchdogTimer = null;

let networkMode = localStorage.getItem("vexin_net_mode") || "auto";
let preferredQuality = localStorage.getItem("vexin_quality") || "auto";
let preferredCodec = localStorage.getItem("vexin_codec") || "auto";
let playbackSpeed = parseFloat(localStorage.getItem("vexin_speed") || "1") || 1;
let supportedCodecs = { av01: false, hvc1: false, vp09: false, avc1: true };

let heroSlides = [];
let heroSlideIndex = 0;
let heroAutoTimer = null;

let supabaseClient = null;
let supabaseUser = null;
let supabaseProfile = null;
let authModalTab = "signin";
let profileCosmeticTab = "titles";
let leaderboardCache = [];
let lbSearchTimer = null;
let deferredInstallPrompt = null;
const xpSessionAwarded = new Set();

let titleLang = localStorage.getItem("vexin_title_lang") || "ENGLISH";
let themeMode = localStorage.getItem("vexin_theme") || "dark";
let accentColor = localStorage.getItem("vexin_accent") || "purple";
let autoNextEnabled = localStorage.getItem("vexin_autonext") !== "false";
let preferDirectHls = localStorage.getItem("vexin_prefer_hls") !== "false";
let maturityMode = localStorage.getItem("vexin_maturity") || "SFW";
// Defensive storage reads: malformed or wrongly-typed stored JSON must never abort initialisation.
function readStoredJson(storage, key, fallback, expect) {
  try {
    const raw = storage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    if (expect === "array" && !Array.isArray(parsed)) return fallback;
    if (expect === "object" && (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))) return fallback;
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

// Time-limited session cache, used for stream payloads whose signed URLs expire.
function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry || typeof entry !== "object" || !("data" in entry)) return null;
    if (entry.exp && Date.now() > entry.exp) {
      sessionStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

function writeSessionCache(key, data, ttlMs = 15 * 60 * 1000) {
  const payload = JSON.stringify({ exp: Date.now() + ttlMs, ts: Date.now(), data });
  const pruneOldest = () => {
    const entries = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (!k || !k.startsWith("vexin_")) continue;
      let ts = 0;
      try { ts = JSON.parse(sessionStorage.getItem(k))?.ts || 0; } catch {}
      entries.push({ k, ts });
    }
    if (entries.length <= 40) return;
    entries.sort((a, b) => a.ts - b.ts).slice(0, entries.length - 35).forEach((e) => sessionStorage.removeItem(e.k));
  };
  try {
    pruneOldest();
    sessionStorage.setItem(key, payload);
  } catch {
    // Quota exceeded: drop our own cached entries and try once more.
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith("vexin_")) sessionStorage.removeItem(k);
      }
      sessionStorage.setItem(key, payload);
    } catch {}
  }
}
let sandboxPrefs = readStoredJson(localStorage, "vexin_sandbox_prefs", {}, "object");
let watchlist = readStoredJson(localStorage, "vexin_watchlist", [], "array");
let watchHistory = readStoredJson(localStorage, "vexin_history", [], "array");
let anilistToken = localStorage.getItem("vexin_anilist_token") || "";
let anilistUser = readStoredJson(localStorage, "vexin_anilist_user", null);
// ===== [END] 01-state.js =====

// ===== [START] 02-utils.js =====
const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

// Only http(s) URLs are allowed through; javascript:, data: and anything else
// are rejected. blob: is opt-in for locally generated banner-crop previews.
function sanitizeUrl(url, allowBlob = false) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (allowBlob && raw.startsWith("blob:")) return raw;
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch {}
  return "";
}

function getCoverImage(a) {
  if (!a) return "";
  const raw = (typeof a.coverImage === "object" && a.coverImage)
    ? (a.coverImage.large || a.coverImage.extraLarge || a.coverImage.medium || a.bannerImage || "")
    : (a.coverImage || a.image || a.bannerImage || "");
  return sanitizeUrl(raw);
}

// Timeout covers the whole operation and any caller-supplied AbortSignal is
// composed in, so switching servers can cancel an in-flight request.
async function fetchWithTimeout(url, opts = {}, ms = 12000) {
  const ctrl = new AbortController();
  let timedOut = false;
  const externalSignal = opts.signal;
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } catch (e) {
    if (e.name === "AbortError" && timedOut) {
      throw new Error(`Request timed out (${Math.round(ms / 1000)}s)`);
    }
    throw e;
  } finally {
    clearTimeout(t);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

// Same, but consumes the body inside the window so a stalled response body
// cannot hang the caller after headers have already arrived.
async function fetchJsonWithTimeout(url, opts = {}, ms = 12000) {
  const ctrl = new AbortController();
  let timedOut = false;
  const externalSignal = opts.signal;
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!r.ok) {
      const errBody = await r.json().catch(() => ({}));
      throw new Error(errBody.error || errBody.message || `HTTP ${r.status}`);
    }
    return await r.json();
  } catch (e) {
    if (e.name === "AbortError" && timedOut) {
      throw new Error(`Request timed out (${Math.round(ms / 1000)}s)`);
    }
    throw e;
  } finally {
    clearTimeout(t);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

// hls.js (~400KB) and dash.js (~900KB) are only fetched when a stream actually
// needs them, and a second request for the same library reuses the first.
function loadExternalScript(src) {
  if (loadedScripts.has(src)) return loadedScripts.get(src);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loadedScripts.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(s);
  });
  loadedScripts.set(src, p);
  return p;
}

const ensureHlsLibrary = () => window.Hls
  ? Promise.resolve()
  : loadExternalScript("https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js");

const ensureDashLibrary = () => window.dashjs
  ? Promise.resolve()
  : loadExternalScript("https://cdn.dashjs.org/v4.7.4/dash.all.min.js");

function detectSupportedCodecs() {
  const ok = (m) => {
    try {
      return (window.MediaSource && MediaSource.isTypeSupported?.(m)) || Boolean(document.createElement("video").canPlayType?.(m));
    } catch {
      return false;
    }
  };
  supportedCodecs = {
    av01: ok('video/mp4; codecs="av01.0.04M.08"'),
    hvc1: ok('video/mp4; codecs="hvc1.1.6.L93.B0"') || ok('video/mp4; codecs="hev1.1.6.L93.B0"'),
    vp09: ok('video/webm; codecs="vp09.00.10.08"'),
    avc1: ok('video/mp4; codecs="avc1.42E01E"')
  };
}
// ===== [END] 02-utils.js =====

// ===== [START] 03-catalog-config.js =====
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
    pushToast("ðŸ“¶ <strong>Ultra-Low Internet Mode:</strong> Capped at 240p with fast-start buffers.");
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
    pushToast(`ðŸŽžï¸ <strong>${q}p Data Saver selected:</strong> Switch to a <em>Direct HLS</em> server below for strict resolution locking.`);
  }
}

function setStreamCodec(codec) {
  preferredCodec = codec;
  localStorage.setItem("vexin_codec", codec);
  if (codec !== "auto" && !supportedCodecs[codec]) {
    pushToast(`âš ï¸ Browser/GPU reports limited hardware support for <strong>${codec.toUpperCase()}</strong>; will auto-fallback if unavailable.`);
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
  qSel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}${v !== "auto" && heights.has(+v) ? " âœ“" : ""}</option>`).join("");
  qSel.value = preferredQuality;
}

function updateStreamTechBadge() {
  const b = $("stream-tech-badge");
  if (!b) return;
  const codec = preferredCodec === "auto" ? (supportedCodecs.av01 ? "AV1-Ready" : "H.264") : preferredCodec.toUpperCase();
  const h = hlsInstance?.currentLevel >= 0 ? hlsInstance.levels[hlsInstance.currentLevel]?.height : null;
  const res = h ? `${h}p` : (preferredQuality === "auto" ? "Auto" : `${preferredQuality}p`);
  const mode = networkMode === "ultralow" ? "2G/3G Saver" : (networkMode === "balanced" ? "480p Cap" : "ABR");
  b.textContent = `${mode} â€¢ ${res} â€¢ ${codec} â€¢ ${playbackSpeed}x`;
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
// ===== [END] 03-catalog-config.js =====

// ===== [START] 04-cosmetics.js =====
const levelFromXp = (xp) => Math.floor(Math.sqrt(Math.max(0, Math.floor(Number(xp) || 0)) / 100)) + 1;
const xpForLevel = (lvl) => Math.pow(Math.max(1, Math.floor(Number(lvl) || 1)) - 1, 2) * 100;
const cosmeticCss = (cat, id) => ((COSMETICS_CATALOG[cat] || []).find((x) => x.id === id) || (COSMETICS_CATALOG[cat] || [])[0])?.css || "";
const cosmeticLabel = (cat, id) => (COSMETICS_CATALOG[cat] || []).find((x) => x.id === id) || (COSMETICS_CATALOG[cat] || [])[0] || null;

const getCustomBannerUrl = (p) => (p?.custom_banner_url || p?.custom_banner || "").trim();
const isVideoBannerUrl = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(url || "");

function renderProfileBannerBg(p) {
  const customUrl = sanitizeUrl(getCustomBannerUrl(p));
  if (p?.equipped_banner === "custom" && customUrl) {
    return isVideoBannerUrl(customUrl)
      ? `<div class="profile-banner-bg"><video src="${escapeHtml(customUrl)}" autoplay loop muted playsinline></video></div>`
      : `<div class="profile-banner-bg"><img src="${escapeHtml(customUrl)}" alt="Profile Banner" loading="lazy"/></div>`;
  }
  return `<div class="profile-banner-bg ${cosmeticCss("banners", p?.equipped_banner)}"></div>`;
}

let bannerCropState = {
  file: null,
  objectUrl: "",
  isAnimated: false,
  isVideo: false,
  zoom: 1,
  x: 0,
  y: 0,
  imgW: 0,
  imgH: 0
};

function resetBannerCropState() {
  if (bannerCropState.objectUrl) {
    try { URL.revokeObjectURL(bannerCropState.objectUrl); } catch {}
  }
  bannerCropState = { file: null, objectUrl: "", isAnimated: false, isVideo: false, zoom: 1, x: 0, y: 0, imgW: 0, imgH: 0 };
}

function handleCustomBannerFile(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4", "video/webm"];
  if (!allowed.includes(file.type)) {
    input.value = "";
    return pushToast("âš ï¸ Supported formats: PNG, JPG, WebP, GIF, MP4, or WebM.");
  }
  if (file.size > 4 * 1024 * 1024) {
    input.value = "";
    return pushToast("âš ï¸ File too large (max 4 MB).");
  }
  resetBannerCropState();
  const isVideo = file.type.startsWith("video/");
  const isAnimated = isVideo || file.type === "image/gif";
  bannerCropState = {
    file,
    objectUrl: URL.createObjectURL(file),
    isAnimated,
    isVideo,
    zoom: 1,
    x: 0,
    y: 0,
    imgW: 0,
    imgH: 0
  };
  renderProfileModal();
}

function onBannerCropImgLoad(img) {
  bannerCropState.imgW = img.naturalWidth || 1200;
  bannerCropState.imgH = img.naturalHeight || 320;
  updateBannerCropTransform();
  const stage = $("banner-crop-stage");
  if (!stage || stage.dataset.dragBound) return;
  stage.dataset.dragBound = "1";
  let dragging = false;
  let startX = 0;
  let startY = 0;
  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX - bannerCropState.x;
    startY = e.clientY - bannerCropState.y;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    bannerCropState.x = e.clientX - startX;
    bannerCropState.y = e.clientY - startY;
    updateBannerCropTransform();
  });
  const stopDrag = () => { dragging = false; };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
}

function setBannerCropZoom(val) {
  bannerCropState.zoom = Math.min(3, Math.max(1, parseFloat(val) || 1));
  updateBannerCropTransform();
}

function recenterBannerCrop() {
  bannerCropState.zoom = 1;
  bannerCropState.x = 0;
  bannerCropState.y = 0;
  if ($("banner-zoom-range")) $("banner-zoom-range").value = "1";
  updateBannerCropTransform();
}

function updateBannerCropTransform() {
  const stage = $("banner-crop-stage");
  const img = $("banner-crop-img");
  if (!stage || !img || !bannerCropState.imgW) return;
  const stageW = stage.clientWidth || 520;
  const stageH = stage.clientHeight || 112;
  const baseScale = Math.max(stageW / bannerCropState.imgW, stageH / bannerCropState.imgH);
  const scale = baseScale * bannerCropState.zoom;
  const dispW = bannerCropState.imgW * scale;
  const dispH = bannerCropState.imgH * scale;
  const maxX = Math.max(0, (dispW - stageW) / 2);
  const maxY = Math.max(0, (dispH - stageH) / 2);
  bannerCropState.x = Math.min(maxX, Math.max(-maxX, bannerCropState.x));
  bannerCropState.y = Math.min(maxY, Math.max(-maxY, bannerCropState.y));
  img.style.width = `${dispW}px`;
  img.style.height = `${dispH}px`;
  img.style.transform = `translate(calc(-50% + ${bannerCropState.x}px), calc(-50% + ${bannerCropState.y}px))`;
}

function renderCroppedBannerBlob() {
  return new Promise((resolve, reject) => {
    const stage = $("banner-crop-stage");
    const img = $("banner-crop-img");
    if (!stage || !img || !bannerCropState.imgW) return reject(new Error("Crop preview not ready."));
    const stageW = stage.clientWidth || 520;
    const stageH = stage.clientHeight || 112;
    const baseScale = Math.max(stageW / bannerCropState.imgW, stageH / bannerCropState.imgH);
    const scale = baseScale * bannerCropState.zoom;
    const dispW = bannerCropState.imgW * scale;
    const dispH = bannerCropState.imgH * scale;
    const srcX = ((dispW / 2) - (stageW / 2) - bannerCropState.x) / scale;
    const srcY = ((dispH / 2) - (stageH / 2) - bannerCropState.y) / scale;
    const srcW = stageW / scale;
    const srcH = stageH / scale;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = Math.max(240, Math.round(1200 * (stageH / stageW)));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed to encode banner image.")), "image/webp", 0.9);
  });
}

async function saveCustomBanner() {
  if (!supabaseClient || !supabaseUser || !bannerCropState.file) return;
  const btn = $("save-custom-banner-btn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Uploading...";
  }
  try {
    let uploadBlob = bannerCropState.file;
    let ext = (bannerCropState.file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    let contentType = bannerCropState.file.type;
    if (!bannerCropState.isAnimated) {
      uploadBlob = await renderCroppedBannerBlob();
      ext = "webp";
      contentType = "image/webp";
    }
    const oldPath = (supabaseProfile?.custom_banner_path || "").trim();
    const path = `${supabaseUser.id}/banner_${Date.now()}.${ext}`;
    let bucketUsed = "banners";
    let up = await supabaseClient.storage.from("banners").upload(path, uploadBlob, { upsert: true, contentType });
    if (up.error) {
      bucketUsed = "avatars";
      up = await supabaseClient.storage.from("avatars").upload(`banners/${path}`, uploadBlob, { upsert: true, contentType });
      if (up.error) throw up.error;
    }
    const finalPath = bucketUsed === "banners" ? path : `banners/${path}`;
    const { data: pub } = supabaseClient.storage.from(bucketUsed).getPublicUrl(finalPath);
    const publicUrl = pub?.publicUrl;
    if (!publicUrl) throw new Error("Could not resolve public banner URL.");

    let savedRow = null;
    let rpcRes = await supabaseClient.rpc("save_custom_banner", { p_banner_url: publicUrl, p_banner_path: finalPath });
    if (rpcRes.error && /Could not find the function|parameter|p_banner_url/i.test(rpcRes.error.message)) {
      rpcRes = await supabaseClient.rpc("save_custom_banner", { p_url: publicUrl, p_path: finalPath });
    }
    if (rpcRes.error && /Could not find the function|parameter|p_url/i.test(rpcRes.error.message)) {
      rpcRes = await supabaseClient.rpc("save_custom_banner", { p_custom_banner_url: publicUrl, p_custom_banner_path: finalPath });
    }
    if (!rpcRes.error) {
      savedRow = rpcRes.data && typeof rpcRes.data === "object" && rpcRes.data.id ? rpcRes.data : null;
    } else {
      const upd = await supabaseClient
        .from("profiles")
        .update({ custom_banner_url: publicUrl, custom_banner_path: finalPath, equipped_banner: "custom" })
        .eq("id", supabaseUser.id)
        .select("*")
        .single();
      if (upd.error) throw new Error(rpcRes.error.message || upd.error.message);
      savedRow = upd.data;
    }

    if (oldPath && oldPath !== finalPath) {
      const oldBucket = oldPath.startsWith("banners/") ? "avatars" : "banners";
      supabaseClient.storage.from(oldBucket).remove([oldPath]).catch(() => {});
    }

    supabaseProfile = savedRow || await loadOrCreateSupabaseProfile();
    resetBannerCropState();
    renderProfileModal();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    pushToast("ðŸŒŒ <strong>Custom Banner saved &amp; equipped!</strong>");
  } catch (err) {
    pushToast(`âš ï¸ Banner upload failed: ${escapeHtml(err.message)}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "ðŸ’¾ Save Custom Banner";
    }
  }
}

async function equipCustomBanner() {
  if (!supabaseClient || !supabaseUser || !getCustomBannerUrl(supabaseProfile)) return;
  let res = await supabaseClient.rpc("equip_cosmetic", { p_category: "banner", p_value: "custom" });
  if (res.error) {
    res = await supabaseClient
      .from("profiles")
      .update({ equipped_banner: "custom" })
      .eq("id", supabaseUser.id)
      .select("*")
      .single();
  }
  if (res.error) return pushToast("âš ï¸ " + escapeHtml(res.error.message));
  supabaseProfile = (res.data && res.data.id) ? res.data : await loadOrCreateSupabaseProfile();
  renderProfileModal();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

function renderCustomBannerStudio(lvl, p) {
  const unlocked = lvl >= 50 || Boolean(p?.is_dev);
  if (!unlocked) {
    return [
      `<div class="custom-banner-box" style="opacity:.72;">`,
      `<div class="custom-banner-head">`,
      `<span class="custom-banner-title">ðŸŒŒ Custom &amp; Animated Banner</span>`,
      `<span class="cos-item-tag">ðŸ”’ Unlocks at Lv. 30</span></div>`,
      `<div class="custom-banner-sub">Reach Level 50 to upload PNG, JPG, WebP (with crop) or animated GIF / MP4 / WebM banners.</div>`,
      `</div>`
    ].join("");
  }

  let editorHtml = "";
  if (bannerCropState.objectUrl) {
    if (bannerCropState.isAnimated) {
      const mediaTag = bannerCropState.isVideo
        ? `<video class="anim-preview" src="${escapeHtml(bannerCropState.objectUrl)}" autoplay loop muted playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"></video>`
        : `<img class="anim-preview" src="${escapeHtml(bannerCropState.objectUrl)}" alt="Animated Banner Preview" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"/>`;
      editorHtml = [
        `<div class="banner-crop-stage" id="banner-crop-stage" style="position:relative;width:100%;height:112px;max-height:112px;overflow:hidden;border-radius:10px;background:#06070b;border:1px solid var(--accent);">${mediaTag}</div>`,
        `<div class="banner-crop-hint">âœ¨ Animated ${bannerCropState.isVideo ? "video" : "GIF"} ready â€” loops automatically on your profile</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">ðŸ’¾ Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    } else {
      editorHtml = [
        `<div class="banner-crop-stage draggable" id="banner-crop-stage" style="position:relative;width:100%;height:112px;max-height:112px;overflow:hidden;border-radius:10px;background:#06070b;border:1px solid var(--accent);">`,
        `<img class="crop-target" id="banner-crop-img" src="${escapeHtml(bannerCropState.objectUrl)}" onload="onBannerCropImgLoad(this)" alt="Crop Preview" style="position:absolute;left:50%;top:50%;max-width:none;"/>`,
        `</div>`,
        `<div class="banner-crop-hint">Drag inside the 112px banner strip to reposition â€¢ Use slider to zoom</div>`,
        `<div class="banner-crop-controls">`,
        `<label for="banner-zoom-range">Zoom</label>`,
        `<input type="range" id="banner-zoom-range" min="1" max="3" step="0.02" value="${bannerCropState.zoom}" oninput="setBannerCropZoom(this.value)"/>`,
        `<button type="button" class="secondary" style="padding:.28rem .55rem;font-size:.72rem;" onclick="recenterBannerCrop()">Reset</button>`,
        `</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">ðŸ’¾ Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    }
  }

  return [
    `<div class="custom-banner-box">`,
    `<div class="custom-banner-head">`,
    `<span class="custom-banner-title">ðŸŒŒ Custom &amp; Animated Banner</span>`,
    `<span class="cos-item-tag" style="color:#34d399;border-color:rgba(52,211,153,.35);">âœ“ Lv. 30 Unlocked</span></div>`,
    `<div class="custom-banner-sub">Upload PNG, JPG, WebP (with crop) or animated GIF / MP4 / WebM (max 4 MB).</div>`,
    `<label class="custom-banner-file-label">ðŸ“ Choose Photo, GIF, or Video`,
    `<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" style="display:none;" onchange="handleCustomBannerFile(this)"/>`,
    `</label>`,
    editorHtml,
    `</div>`
  ].join("");
}

function renderTitleBadge(p, cls) {
  if (p?.custom_title?.trim()) return `<span class="${cls}">${escapeHtml(p.custom_title.trim())}</span>`;
  const t = cosmeticLabel("titles", p?.equipped_title);
  return t ? `<span class="${cls}">${escapeHtml((t.icon || "") + " " + t.label)}</span>` : "";
}

function getCustomNameVisuals(p) {
  const raw = (p?.custom_name_color ? String(p.custom_name_color) : "").trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return { css: "", style: `color:${raw};` };
  if (/^linear-gradient\(90deg,\s*#[0-9a-f]{6},\s*#[0-9a-f]{6}\)$/i.test(raw)) {
    return {
      css: "",
      style: `background-image:${raw};color:transparent;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;`
    };
  }
  return { css: cosmeticCss("nameColors", p?.equipped_name_color), style: "" };
}
// ===== [END] 04-cosmetics.js =====

// ===== [START] 05-supabase.js =====
function pushToast(html, variant = "ok") {
  const stack = $("toast-stack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "xp-toast" + (variant === "levelup" ? " levelup" : "");
  el.innerHTML = html;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity .25s";
    setTimeout(() => el.remove(), 260);
  }, variant === "levelup" ? 5500 : 3600);
}

const isSupabaseConfigured = () => Boolean(SUPABASE_URL?.startsWith("https://") && SUPABASE_ANON_KEY && !SUPABASE_URL.includes("YOUR_PROJECT"));

async function fetchProfilesRest(queryStr) {
  const res = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/profiles?select=*&${queryStr}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Accept: "application/json"
    }
  }, 9000);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ""}`);
  }
  return await res.json();
}

async function initSupabase() {
  if (!isSupabaseConfigured() || !window.supabase) return updateAuthUI();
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
    const sessionRes = await Promise.race([
      supabaseClient.auth.getSession(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("Session timeout")), 4500))
    ]);
    if (sessionRes?.data?.session?.user) {
      supabaseUser = sessionRes.data.session.user;
      await loadOrCreateSupabaseProfile();
    }
    supabaseClient.auth.onAuthStateChange((_ev, s) => {
      supabaseUser = s?.user || null;
      if (!supabaseUser) {
        supabaseProfile = null;
        updateAuthUI();
        return;
      }
      setTimeout(async () => {
        await loadOrCreateSupabaseProfile();
        updateAuthUI();
        if (currentTab === "LEADERBOARD") loadLeaderboard();
      }, 0);
    });
  } catch (e) {
    logDebug("Supabase init warning: " + e.message);
  }
  updateAuthUI();
}

async function loadOrCreateSupabaseProfile() {
  if (!supabaseClient || !supabaseUser) return null;
  try {
    const { data, error } = await supabaseClient.from("profiles").select("*").eq("id", supabaseUser.id).maybeSingle();
    if (error) throw error;
    if (data) return (supabaseProfile = data);
    const m = supabaseUser.user_metadata || {};
    const name = m.display_name || m.full_name || m.name || supabaseUser.email?.split("@")[0] || "VexinViewer";
    const { data: ins } = await supabaseClient
      .from("profiles")
      .insert({ id: supabaseUser.id, display_name: String(name).slice(0, 28) })
      .select("*")
      .single();
    if (ins) supabaseProfile = ins;
  } catch (e) {
    logDebug("Profile load warning: " + e.message);
  }
  return supabaseProfile;
}

// A missing or renamed RPC answers PGRST202 on every call. Remember it for the
// session so one broken function cannot cost a doomed request per episode.
let xpRpcMissing = false;

async function awardWatchXp(anime, epNum) {
  if (!anime?.id) return;
  if (xpRpcMissing) return;
  const ep = Math.max(1, parseInt(epNum, 10) || 1);
  const key = `${anime.id}:${ep}`;
  if (xpSessionAwarded.has(key)) return;
  if (!supabaseClient || !supabaseUser) {
    xpSessionAwarded.add(key);
    return pushToast(`âœ¨ Sign in to bank <strong>+${XP_PER_EPISODE} XP</strong> &amp; unlock cosmetics!`);
  }
  // Once the server-side daily cap is hit, remember it for the rest of the UTC
  // day so we stop firing an RPC on every episode. Keyed per user so switching
  // accounts is not affected.
  const dailyLockKey = `vexin_xp_cap_${supabaseUser.id}_${new Date().toISOString().slice(0, 10)}`;
  if (localStorage.getItem(dailyLockKey) === "1") return;

  xpSessionAwarded.add(key);
  try {
    const { data, error } = await supabaseClient.rpc("award_watch_xp", {
      p_media_id: Number(anime.id),
      p_episode: ep
    });
    if (error) {
      // PGRST202 / "not found" means the function is missing or carries a
      // different signature than supabase/schema.sql declares. Retrying cannot
      // fix that, so stop for the rest of the session.
      if (error.code === "PGRST202" || /404|not found|does not exist|could not find/i.test(error.message || "")) {
        xpRpcMissing = true;
        logDebug(`XP RPC unavailable: ${error.code || ""} ${error.message || ""}`.trim());
        xpSessionAwarded.delete(key);
        return;
      }
      // Some server implementations raise on the cap instead of returning a
      // reason; treat a cap/limit error the same way so the client still backs off.
      if (/daily|cap|limit/i.test(error.message || "")) {
        localStorage.setItem(dailyLockKey, "1");
        pushToast("<strong>Daily XP Cap Reached:</strong> XP will resume at 00:00 UTC.");
      }
      xpSessionAwarded.delete(key);
      return;
    }
    // A set-returning RPC arrives as an array; a table-returning one arrives as
    // a raw profiles row. Normalise both before reading fields off it.
    const result = Array.isArray(data) ? data[0] : data;
    if (!result) {
      xpSessionAwarded.delete(key);
      return;
    }
    if (result.reason === "daily_cap") {
      localStorage.setItem(dailyLockKey, "1");
      pushToast(`<strong>Daily XP Cap Reached:</strong> ${result.daily_xp || 1500}/${result.daily_cap || 1500} XP earned today. Resets at 00:00 UTC.`);
      return;
    }
    // Cooldown is transient â€” drop the session key so a later attempt can retry.
    if (result.reason === "cooldown") {
      xpSessionAwarded.delete(key);
      return;
    }
    // `awarded` is the status-response shape; a raw row reports the new totals
    // directly and carries neither flag.
    if (result.awarded || (!result.reason && typeof result.xp === "number")) {
      const prev = supabaseProfile ? levelFromXp(supabaseProfile.xp) : 1;
      supabaseProfile = {
        ...(supabaseProfile || {}),
        xp: result.xp,
        level: result.level,
        episodes_watched: result.episodes_watched
      };
      updateAuthUI();
      pushToast(
        result.level > prev
          ? `ðŸŽ‰ <strong>LEVEL UP! You reached Level ${result.level}!</strong><br/>Check Profile &amp; Cosmetics for new unlocks.`
          : `âš¡ <strong>+${result.xp_gained || XP_PER_EPISODE} XP</strong> â€¢ Lv ${result.level} (${result.xp.toLocaleString()} XP)`,
        result.level > prev ? "levelup" : "ok"
      );
      if (currentTab === "LEADERBOARD") loadLeaderboard();
    }
  } catch {
    xpSessionAwarded.delete(key);
  }
}
// ===== [END] 05-supabase.js =====

// ===== [START] 06-app-shell.js =====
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
  p.textContent = maturityMode === "SFW" ? "ðŸ›¡ï¸ SFW" : (maturityMode === "STANDARD" ? "ðŸŽ­ Standard" : "ðŸ”ž 18+");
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
    ? "âš¡ <strong>Ad-Free Direct HLS First:</strong> Episodes will start in native ad-free HLS automatically."
    : "â–¶ï¸ <strong>Embed Player First:</strong> Episodes will open in MegaPlay embed first.");
}

function toggleAutoNext() {
  autoNextEnabled = !autoNextEnabled;
  localStorage.setItem("vexin_autonext", String(autoNextEnabled));
  updateAppearanceUI();
}

function updateAppearanceUI() {
  if ($("setting-theme-btn")) $("setting-theme-btn").textContent = themeMode === "dark" ? "ðŸŒ™ Dark Mode" : "â˜€ï¸ Light Mode";
  if ($("setting-title-lang")) $("setting-title-lang").value = titleLang;
  $("lang-en-btn")?.classList.toggle("active", titleLang === "ENGLISH");
  $("lang-jp-btn")?.classList.toggle("active", titleLang === "ROMAJI");
  const t = autoNextEnabled ? "ON" : "OFF";
  if ($("autonext-btn")) $("autonext-btn").textContent = `â­ Auto-Next: ${t}`;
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
  const defT = "VexinStream â€” Watch Anime Free | by VenixRyzen";
  const defD = "Stream trending, airing, and classic anime free in HD with multi-source servers, Ad-Shield protection, and AniList sync. Created by VenixRyzen.";
  const defI = "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg";
  // `ep` is optional: the Details view names a series, not an episode. Only a
  // real positive number earns the "Episode N" title and the ?ep= parameter â€”
  // otherwise the old code emitted "Episode undefined" and ?ep=undefined.
  const epNum = Number(ep);
  const hasEp = Number.isFinite(epNum) && epNum > 0;
  const t = anime
    ? (hasEp ? `Watch ${getDisplayTitle(anime)} Episode ${epNum} â€” VexinStream` : `Watch ${getDisplayTitle(anime)} â€” VexinStream`)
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
// ===== [END] 06-app-shell.js =====

