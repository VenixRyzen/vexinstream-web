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
  // CANONICAL EMBED PROVIDER SCHEMA — used identically by app.js and catalog.json.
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
    { key: "auto-sub", name: "⚡ Auto HLS (Best • Sub)", provider: "auto", lang: "sub" },
    { key: "auto-dub", name: "⚡ Auto HLS (Best • Dub)", provider: "auto", lang: "dub" },
    { key: "animegg-sub", name: "AnimeGG (Direct • Sub)", provider: "animegg", lang: "sub" },
    { key: "animegg-dub", name: "AnimeGG (Direct • Dub)", provider: "animegg", lang: "dub" },
    { key: "anikoto-sub", name: "Anikoto (HLS • Sub)", provider: "anikoto", lang: "sub" },
    { key: "anikoto-dub", name: "Anikoto (HLS • Dub)", provider: "anikoto", lang: "dub" },
    { key: "reanime-sub", name: "Reanime (HLS • Sub)", provider: "reanime", lang: "sub" },
    { key: "reanime-dub", name: "Reanime (HLS • Dub)", provider: "reanime", lang: "dub" },
    { key: "anihq-sub", name: "AniHQ (HLS • Sub)", provider: "anihq", lang: "sub" },
    { key: "anihq-dub", name: "AniHQ (HLS • Dub)", provider: "anihq", lang: "dub" },
    { key: "pahenime-sub", name: "PahE Anime (HLS • Sub)", provider: "pahenime", lang: "sub" },
    { key: "pahenime-dub", name: "PahE Anime (HLS • Dub)", provider: "pahenime", lang: "dub" },
    { key: "animeheaven-sub", name: "AnimeHeaven (HLS • Sub)", provider: "animeheaven", lang: "sub" },
    { key: "animeheaven-dub", name: "AnimeHeaven (HLS • Dub)", provider: "animeheaven", lang: "dub" },
    { key: "mmani-sub", name: "Mmani (HLS • Sub)", provider: "mmani", lang: "sub" },
    { key: "mmani-dub", name: "Mmani (HLS • Dub)", provider: "mmani", lang: "dub" },
    { key: "animesalt-sub", name: "AnimeSalt (HLS • Sub)", provider: "animesalt", lang: "sub" },
    { key: "animesalt-dub", name: "AnimeSalt (HLS • Dub)", provider: "animesalt", lang: "dub" },
    { key: "aniwaves-sub", name: "AniWaves (HLS • Sub)", provider: "aniwaves", lang: "sub" },
    { key: "aniwaves-dub", name: "AniWaves (HLS • Dub)", provider: "aniwaves", lang: "dub" },
    { key: "kaa-sub", name: "KickAssAnime (HLS • Sub)", provider: "kaa", lang: "sub" },
    { key: "kaa-dub", name: "KickAssAnime (HLS • Dub)", provider: "kaa", lang: "dub" },
    { key: "animedunya-sub", name: "AnimeDunya (HLS • Sub)", provider: "animedunya", lang: "sub" },
    { key: "animedunya-dub", name: "AnimeDunya (HLS • Dub)", provider: "animedunya", lang: "dub" },
    { key: "anizone-sub", name: "AniZone (HLS • Sub)", provider: "anizone", lang: "sub" },
    { key: "anizone-dub", name: "AniZone (HLS • Dub)", provider: "anizone", lang: "dub" },
    { key: "anipm-sub", name: "Ani.pm (HLS • Sub)", provider: "anipm", lang: "sub" },
    { key: "anipm-dub", name: "Ani.pm (HLS • Dub)", provider: "anipm", lang: "dub" },
    { key: "animenosub-sub", name: "AnimeNoSub (Raw • Sub)", provider: "animenosub", lang: "sub" },
    { key: "animenosub-dub", name: "AnimeNoSub (Raw • Dub)", provider: "animenosub", lang: "dub" },
    { key: "animeonsen-sub", name: "AnimeOnsen (DASH • Sub)", provider: "animeonsen", lang: "sub" }
  ],
  cosmetics: {
    titles: [
      { id: "newcomer", label: "Newcomer", icon: "🌱", requiredLevel: 1 },
      { id: "sub-enjoyer", label: "Sub Enjoyer", icon: "📺", requiredLevel: 2 },
      { id: "binge-watcher", label: "Binge Watcher", icon: "🍿", requiredLevel: 4 },
      { id: "night-owl", label: "Night Owl", icon: "🌙", requiredLevel: 6 },
      { id: "sakuga-hunter", label: "Sakuga Hunter", icon: "✨", requiredLevel: 9 },
      { id: "vexin-vanguard", label: "Vexin Vanguard", icon: "🛡️", requiredLevel: 12 },
      { id: "anime-archivist", label: "Anime Archivist", icon: "📚", requiredLevel: 16 },
      { id: "venix-elite", label: "Venix Elite", icon: "👑", requiredLevel: 20 }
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
    return pushToast("⚠️ Supported formats: PNG, JPG, WebP, GIF, MP4, or WebM.");
  }
  if (file.size > 4 * 1024 * 1024) {
    input.value = "";
    return pushToast("⚠️ File too large (max 4 MB).");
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
    pushToast("🌌 <strong>Custom Banner saved &amp; equipped!</strong>");
  } catch (err) {
    pushToast(`⚠️ Banner upload failed: ${escapeHtml(err.message)}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "💾 Save Custom Banner";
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
  if (res.error) return pushToast("⚠️ " + escapeHtml(res.error.message));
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
      `<span class="custom-banner-title">🌌 Custom &amp; Animated Banner</span>`,
      `<span class="cos-item-tag">🔒 Unlocks at Lv. 30</span></div>`,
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
        `<div class="banner-crop-hint">✨ Animated ${bannerCropState.isVideo ? "video" : "GIF"} ready — loops automatically on your profile</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">💾 Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    } else {
      editorHtml = [
        `<div class="banner-crop-stage draggable" id="banner-crop-stage" style="position:relative;width:100%;height:112px;max-height:112px;overflow:hidden;border-radius:10px;background:#06070b;border:1px solid var(--accent);">`,
        `<img class="crop-target" id="banner-crop-img" src="${escapeHtml(bannerCropState.objectUrl)}" onload="onBannerCropImgLoad(this)" alt="Crop Preview" style="position:absolute;left:50%;top:50%;max-width:none;"/>`,
        `</div>`,
        `<div class="banner-crop-hint">Drag inside the 112px banner strip to reposition • Use slider to zoom</div>`,
        `<div class="banner-crop-controls">`,
        `<label for="banner-zoom-range">Zoom</label>`,
        `<input type="range" id="banner-zoom-range" min="1" max="3" step="0.02" value="${bannerCropState.zoom}" oninput="setBannerCropZoom(this.value)"/>`,
        `<button type="button" class="secondary" style="padding:.28rem .55rem;font-size:.72rem;" onclick="recenterBannerCrop()">Reset</button>`,
        `</div>`,
        `<div class="custom-banner-actions">`,
        `<button type="button" id="save-custom-banner-btn" onclick="saveCustomBanner()" style="flex:1;">💾 Save Custom Banner</button>`,
        `<button type="button" class="secondary" onclick="resetBannerCropState();renderProfileModal();">Cancel</button>`,
        `</div>`
      ].join("");
    }
  }

  return [
    `<div class="custom-banner-box">`,
    `<div class="custom-banner-head">`,
    `<span class="custom-banner-title">🌌 Custom &amp; Animated Banner</span>`,
    `<span class="cos-item-tag" style="color:#34d399;border-color:rgba(52,211,153,.35);">✓ Lv. 30 Unlocked</span></div>`,
    `<div class="custom-banner-sub">Upload PNG, JPG, WebP (with crop) or animated GIF / MP4 / WebM (max 4 MB).</div>`,
    `<label class="custom-banner-file-label">📁 Choose Photo, GIF, or Video`,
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

async function awardWatchXp(anime, epNum) {
  if (!anime?.id) return;
  const ep = Math.max(1, parseInt(epNum, 10) || 1);
  const key = `${anime.id}:${ep}`;
  if (xpSessionAwarded.has(key)) return;
  if (!supabaseClient || !supabaseUser) {
    xpSessionAwarded.add(key);
    return pushToast(`✨ Sign in to bank <strong>+${XP_PER_EPISODE} XP</strong> &amp; unlock cosmetics!`);
  }
  // Once the server-side daily cap is hit, remember it for the rest of the UTC
  // day so we stop firing an RPC on every episode. Keyed per user so switching
  // accounts is not affected.
  const dailyLockKey = `vexin_xp_cap_${supabaseUser.id}_${new Date().toISOString().slice(0, 10)}`;
  if (localStorage.getItem(dailyLockKey) === "1") return;

  xpSessionAwarded.add(key);
  try {
    const { data, error } = await supabaseClient.rpc("award_watch_xp", { p_anime_id: Number(anime.id), p_episode_num: ep });
    if (error) {
      // Some server implementations raise on the cap instead of returning a
      // reason; treat a cap/limit error the same way so the client still backs off.
      if (/daily|cap|limit/i.test(error.message || "")) {
        localStorage.setItem(dailyLockKey, "1");
        pushToast("<strong>Daily XP Cap Reached:</strong> XP will resume at 00:00 UTC.");
      }
      xpSessionAwarded.delete(key);
      return;
    }
    if (data?.reason === "daily_cap") {
      localStorage.setItem(dailyLockKey, "1");
      pushToast(`<strong>Daily XP Cap Reached:</strong> ${data.daily_xp || 1500}/${data.daily_cap || 1500} XP earned today. Resets at 00:00 UTC.`);
      return;
    }
    // Cooldown is transient — drop the session key so a later attempt can retry.
    if (data?.reason === "cooldown") {
      xpSessionAwarded.delete(key);
      return;
    }
    if (data?.awarded) {
      const prev = supabaseProfile ? levelFromXp(supabaseProfile.xp) : 1;
      supabaseProfile = {
        ...(supabaseProfile || {}),
        xp: data.xp,
        level: data.level,
        episodes_watched: data.episodes_watched
      };
      updateAuthUI();
      pushToast(
        data.level > prev
          ? `🎉 <strong>LEVEL UP! You reached Level ${data.level}!</strong><br/>Check Profile &amp; Cosmetics for new unlocks.`
          : `⚡ <strong>+${data.xp_gained || XP_PER_EPISODE} XP</strong> • Lv ${data.level} (${data.xp.toLocaleString()} XP)`,
        data.level > prev ? "levelup" : "ok"
      );
      if (currentTab === "LEADERBOARD") loadLeaderboard();
    }
  } catch {
    xpSessionAwarded.delete(key);
  }
}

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

function initFilterDropdowns() {
  const ySel = $("year-filter");
  for (let y = new Date().getFullYear() + 1; y >= 1980; y--) {
    ySel.add(new Option(String(y), String(y)));
  }
  buildGenrePills();
}

function buildGenrePills() {
  const d = $("genre-pill-drawer");
  if (!d) return;
  d.innerHTML = "";
  const base = CATALOG.baseGenres || DEFAULT_CATALOG.baseGenres;
  const genres = maturityMode === "SFW" ? base : [...base, "Ecchi"];
  if (maturityMode === "SFW") selectedGenres.delete("Ecchi");
  genres.forEach((g) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "genre-pill" + (selectedGenres.has(g) ? " active" : "");
    b.textContent = g;
    b.onclick = () => {
      selectedGenres.has(g) ? selectedGenres.delete(g) : selectedGenres.add(g);
      buildGenrePills();
      applyFilters();
    };
    d.appendChild(b);
  });
  $("genre-toggle-btn").textContent = `🏷️ Genres (${selectedGenres.size}) ▾`;
  $("clear-filters-btn").style.display = hasActiveFilters() ? "inline-block" : "none";
}

const toggleGenreDrawer = () => $("genre-pill-drawer").classList.toggle("open");
const hasActiveFilters = () => selectedGenres.size > 0 || Boolean(selectedYear || selectedFormat || selectedStatus);

function setAudioPreference(pref) {
  audioPreference = pref;
  document.querySelectorAll("#audio-filter-pills .audio-pill").forEach((b) => b.classList.toggle("active", b.dataset.audio === pref));
  if (currentAnime && (pref === "SUB" || pref === "DUB")) {
    if (currentServerType === "api") {
      const ai = API_SERVERS.findIndex((s) => s.lang === pref.toLowerCase());
      if (ai !== -1) return loadApiServer(ai);
    }
    const i = EMBED_SERVERS.findIndex((s) => s.lang === pref.toLowerCase());
    if (i !== -1) loadEmbedServer(i);
  }
}

function applyFilters() {
  selectedYear = $("year-filter").value;
  selectedFormat = $("format-filter").value;
  selectedStatus = $("status-filter").value;
  buildGenrePills();
  refreshCurrentCatalog();
}

function clearFilters() {
  selectedGenres.clear();
  selectedYear = selectedFormat = selectedStatus = "";
  $("year-filter").value = $("format-filter").value = $("status-filter").value = "";
  buildGenrePills();
  refreshCurrentCatalog();
}

function refreshCurrentCatalog() {
  if (currentTab === "SEARCH" && currentSearchTerm) runSearchQuery(currentSearchTerm);
  else if (currentTab === "WATCHLIST") renderWatchlist();
  else if (!["SCHEDULE", "LEADERBOARD"].includes(currentTab)) loadCatalog(currentTab);
}

function hashQueryKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "vexin_gql_" + (h >>> 0).toString(36);
}

async function fetchAniList(query, variables = {}, attempt = 0) {
  const cacheKey = !query.trim().startsWith("mutation") && !anilistToken
    ? hashQueryKey(query + JSON.stringify(variables))
    : null;
  if (cacheKey) {
    try {
      const c = sessionStorage.getItem(cacheKey);
      if (c) return JSON.parse(c);
    } catch {}
  }
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (anilistToken) headers.Authorization = `Bearer ${anilistToken}`;
  try {
    const res = await fetchWithTimeout(ANILIST_API, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables })
    }, 12000);
    if (!res.ok) throw new Error(`AniList HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0].message);
    if (cacheKey && json.data) {
      try { sessionStorage.setItem(cacheKey, JSON.stringify(json.data)); } catch {}
    }
    return json.data;
  } catch (err) {
    if (attempt < 1) {
      await new Promise((r) => setTimeout(r, 650));
      return fetchAniList(query, variables, attempt + 1);
    }
    throw err;
  }
}

async function fetchJikanFallback(mode = "TRENDING", search = "") {
  const endpoint = search
    ? `${JIKAN_API}/anime?q=${encodeURIComponent(search)}&limit=24&sfw=true`
    : (mode === "AIRING"
      ? `${JIKAN_API}/seasons/now?limit=24&sfw=true`
      : (mode === "MOVIES" ? `${JIKAN_API}/top/anime?type=movie&limit=24` : `${JIKAN_API}/top/anime?filter=airing&limit=24`));
  const res = await fetchWithTimeout(endpoint, {}, 10000);
  if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`);
  const json = await res.json();
  return (json.data || []).map((m) => ({
    id: m.mal_id,
    idMal: m.mal_id,
    isAdult: false,
    title: { romaji: m.title, english: m.title_english || m.title, native: m.title_japanese || m.title },
    synonyms: m.title_synonyms || [],
    coverImage: {
      extraLarge: m.images?.jpg?.large_image_url,
      large: m.images?.jpg?.large_image_url || m.images?.jpg?.image_url
    },
    bannerImage: m.trailer?.images?.maximum_image_url || m.images?.jpg?.large_image_url,
    episodes: m.episodes || 24,
    status: m.airing ? "RELEASING" : "FINISHED",
    format: (m.type || "TV").toUpperCase(),
    seasonYear: m.year || m.aired?.prop?.from?.year || "",
    averageScore: m.score ? Math.round(m.score * 10) : null,
    genres: (m.genres || []).map((g) => g.name),
    description: m.synopsis || ""
  }));
}

const buildFilterVariables = (base = {}) => ({
  ...base,
  ...(selectedGenres.size ? { genres: Array.from(selectedGenres) } : {}),
  ...(selectedYear ? { seasonYear: parseInt(selectedYear, 10) } : {}),
  ...(selectedFormat ? { format: selectedFormat } : {}),
  ...(selectedStatus ? { status: selectedStatus } : {}),
  ...(maturityMode !== "MATURE" ? { isAdult: false } : {})
});

function setupHeroCarousel(list) {
  heroSlides = (list || []).filter((a) => a.bannerImage || getCoverImage(a)).slice(0, 6);
  if (!heroSlides.length) {
    $("hero-banner").style.display = "none";
    return;
  }
  $("hero-dots").innerHTML = heroSlides
    .map((_, i) => `<button type="button" class="hero-dot${i === 0 ? " active" : ""}" onclick="renderHeroSlide(${i})"></button>`)
    .join("");
  renderHeroSlide(0);
  clearInterval(heroAutoTimer);
  heroAutoTimer = setInterval(() => {
    if (currentTab === "TRENDING" && $("player-section").style.display !== "block") stepHeroSlide(1);
  }, 7500);
}

const stepHeroSlide = (d) => heroSlides.length && renderHeroSlide((heroSlideIndex + d + heroSlides.length) % heroSlides.length);

function renderHeroSlide(idx) {
  const a = heroSlides[idx];
  if (!a) return;
  heroSlideIndex = idx;
  const img = sanitizeUrl(a.bannerImage) || getCoverImage(a) || "";

  // Two-layer GPU crossfade: write the incoming slide into the inactive layer,
  // then flip .active so the compositor crossfades opacity + scale only.
  const layerA = $("hero-layer-a");
  const layerB = $("hero-layer-b");
  if (layerA && layerB) {
    const incoming = _heroActiveLayer === "a" ? layerB : layerA;
    const outgoing = incoming === layerA ? layerB : layerA;
    incoming.style.backgroundImage = img ? `url("${img.replace(/"/g, "%22")}")` : "none";
    incoming.style.backgroundPosition = a.bannerImage ? "center 22%" : "center 18%";
    incoming.classList.add("active");
    outgoing.classList.remove("active");
    _heroActiveLayer = incoming === layerA ? "a" : "b";
  }

  const score = a.averageScore ? `★ ${(a.averageScore / 10).toFixed(1)}` : "★ NEW";
  if ($("hero-meta")) $("hero-meta").textContent = `${score} • ${a.format || "TV"} • ${a.seasonYear || "TBA"}`;
  if ($("hero-title")) $("hero-title").textContent = getDisplayTitle(a);
  if ($("hero-desc")) $("hero-desc").textContent = (a.description || "Click Watch Now to stream immediately in HD.").replace(/<[^>]+>/g, "");
  if ($("hero-watch-btn")) $("hero-watch-btn").onclick = () => openAnime(a, 1);
  if ($("hero-details-btn")) $("hero-details-btn").onclick = () => openAnimeDetails(a);
  const heroListBtn = $("hero-list-btn");
  if (heroListBtn) {
    heroListBtn.textContent = watchlist.some((w) => w?.id === a.id) ? "✓ In My List" : "+ My List";
    heroListBtn.onclick = () => {
      currentAnime = a;
      toggleWatchlist();
      heroListBtn.textContent = watchlist.some((w) => w?.id === a.id) ? "✓ In My List" : "+ My List";
    };
  }
  document.querySelectorAll("#hero-dots .hero-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
  $("hero-banner").style.display = "flex";
}

function renderSidebarItems(items) {
  const el = $("trending-sidebar-list");
  if (!el) return;
  el.innerHTML = "";
  items.slice(0, 10).forEach((a, i) => {
    const r = i + 1;
    const ep = a.nextAiringEpisode ? `Ep ${a.nextAiringEpisode.episode - 1}` : (a.episodes ? `${a.episodes} Eps` : "Movie");
    const row = document.createElement("div");
    row.className = "ts-item";
    row.onclick = () => openAnime(a, 1);
    row.innerHTML = [
      `<div class="ts-rank ${r <= 3 ? `top-${r}` : ""}">${r}</div>`,
      `<img class="ts-thumb" src="${escapeHtml(getCoverImage(a))}" alt="" loading="lazy"/>`,
      `<div class="ts-info">`,
      `<div class="ts-title">${escapeHtml(getDisplayTitle(a))}</div>`,
      `<div class="ts-meta"><span class="ts-score">★ ${a.averageScore ? (a.averageScore / 10).toFixed(1) : "—"}</span>`,
      `<span>•</span><span>${escapeHtml(a.format || "TV")}</span>`,
      `<span class="ts-ep-pill">${escapeHtml(ep)}</span></div></div>`
    ].join("");
    el.appendChild(row);
  });
}

async function loadSidebarTrending(mode = "TRENDING") {
  currentSidebarTab = mode;
  document.querySelectorAll("#trending-sidebar .ts-tab").forEach((b) => b.classList.toggle("active", b.dataset.ts === mode));
  const el = $("trending-sidebar-list");
  if (!el) return;
  try {
    const q = `query($sort:[MediaSort],$status:MediaStatus,$isAdult:Boolean){Page(page:1,perPage:16){media(type:ANIME,sort:$sort,status:$status,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, {
      sort: [mode === "TRENDING" ? "TRENDING_DESC" : "POPULARITY_DESC"],
      ...(mode === "AIRING" ? { status: "RELEASING" } : {}),
      isAdult: maturityMode === "MATURE" ? undefined : false
    });
    renderSidebarItems(filterAnimeByMaturity(data?.Page?.media || []));
  } catch {
    try {
      renderSidebarItems(filterAnimeByMaturity(await fetchJikanFallback(mode)));
    } catch {
      el.innerHTML = `<div style="color:var(--muted);font-size:.78rem;">Unable to load Top 10.</div>`;
    }
  }
}

async function loadCatalog(cat = "TRENDING") {
  const grid = $("anime-grid");
  const titles = {
    TRENDING: "Trending Now",
    AIRING: "Top Airing This Season",
    POPULAR: "All-Time Most Popular",
    MOVIES: "Top Anime Movies"
  };
  $("section-title").textContent = titles[cat] || "Trending Now";
  grid.innerHTML = '<div class="loader">Loading anime catalog...</div>';
  const vars = buildFilterVariables({
    sort: [cat === "TRENDING" ? "TRENDING_DESC" : (cat === "MOVIES" ? "SCORE_DESC" : "POPULARITY_DESC")],
    ...(cat === "AIRING" ? { status: "RELEASING" } : {}),
    ...(cat === "MOVIES" ? { format: "MOVIE" } : {})
  });
  let list = [];
  try {
    const q = `query($sort:[MediaSort],$status:MediaStatus,$format:MediaFormat,$genres:[String],$seasonYear:Int,$isAdult:Boolean){Page(page:1,perPage:36){media(type:ANIME,sort:$sort,status:$status,format:$format,genre_in:$genres,seasonYear:$seasonYear,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, vars);
    list = filterAnimeByMaturity(data?.Page?.media || []);
  } catch (e) {
    logDebug("AniList catalog fallback triggered: " + e.message);
    try {
      list = filterAnimeByMaturity(await fetchJikanFallback(cat));
    } catch (e2) {
      grid.innerHTML = `<div class="loader">Failed to load catalog (${escapeHtml(e2.message)}). <button style="margin-top:.6rem;" onclick="loadCatalog('${cat}')">Retry</button></div>`;
      return;
    }
  }
  renderGrid(list);
  if (cat === "TRENDING" && !hasActiveFilters() && list.length) {
    setupHeroCarousel(list);
    if (currentSidebarTab === "TRENDING") renderSidebarItems(list);
  } else {
    $("hero-banner").style.display = "none";
  }
}

function handleSearch(e) {
  e.preventDefault();
  const inp = $("search-input");
  const term = inp.value.trim();
  if (!term) return switchTab("TRENDING");
  currentTab = "SEARCH";
  currentSearchTerm = term;
  runSearchQuery(term);
}

async function runSearchQuery(term) {
  setActiveNavTab("");
  showCatalogView();
  $("section-title").textContent = `Search Results for "${term}"`;
  $("hero-banner").style.display = "none";
  const grid = $("anime-grid");
  grid.innerHTML = '<div class="loader">Searching anime...</div>';
  try {
    const q = `query($search:String,$genres:[String],$seasonYear:Int,$format:MediaFormat,$status:MediaStatus,$isAdult:Boolean){Page(page:1,perPage:36){media(type:ANIME,search:$search,sort:SEARCH_MATCH,genre_in:$genres,seasonYear:$seasonYear,format:$format,status:$status,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, buildFilterVariables({ search: term }));
    renderGrid(filterAnimeByMaturity(data?.Page?.media || []));
  } catch {
    try {
      renderGrid(filterAnimeByMaturity(await fetchJikanFallback("SEARCH", term)));
    } catch (e) {
      grid.innerHTML = `<div class="loader">Search failed: ${escapeHtml(e.message)}</div>`;
    }
  }
}

async function playRandomAnime() {
  try {
    const q = `query($page:Int,$isAdult:Boolean){Page(page:$page,perPage:20){media(type:ANIME,sort:POPULARITY_DESC,averageScore_greater:70,isAdult:$isAdult){${MEDIA_FIELDS}}}}`;
    const data = await fetchAniList(q, {
      page: Math.floor(Math.random() * 25) + 1,
      isAdult: maturityMode === "MATURE" ? undefined : false
    });
    const list = filterAnimeByMaturity(data?.Page?.media || []);
    if (list.length) openAnime(list[Math.floor(Math.random() * list.length)], 1);
  } catch (e) {
    logDebug("Random anime error: " + e.message);
  }
}

function renderGrid(list) {
  const grid = $("anime-grid");
  grid.innerHTML = "";
  if ($("result-count")) $("result-count").textContent = `(${list?.length || 0} ${list?.length ? "titles" : "results"})`;
  if (!list?.length) {
    grid.innerHTML = '<div class="loader">No anime found matching your current filters or maturity setting.</div>';
    return;
  }
  list.forEach((a) => {
    const t = getDisplayTitle(a);
    const eps = a.episodes ? `${a.episodes} Eps` : (a.status === "RELEASING" ? "Airing" : "Movie");
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = [
      `<div class="card-poster-wrap">`,
      `<div class="card-badge">★ ${a.averageScore ? (a.averageScore / 10).toFixed(1) : "N/A"}</div>`,
      `<div class="card-format-badge">${escapeHtml(a.format || "TV")}</div>`,
      `<div class="card-ep-pill">${escapeHtml(eps)}</div>`,
      (a.genres || []).includes("Ecchi") ? '<div class="card-ecchi-badge">ECCHI</div>' : "",
      `<img class="card-cover" src="${escapeHtml(getCoverImage(a))}" alt="${escapeHtml(t)}" loading="lazy"/>`,
      `<div class="card-play-overlay"><div class="card-play-circle">▶</div></div></div>`,
      `<div class="card-body"><div class="card-title">${escapeHtml(t)}</div>`,
      `<div class="card-meta">${a.seasonYear || ""} • ${escapeHtml((a.genres || []).slice(0, 2).join(", "))}</div></div>`
    ].join("");
    card.onclick = (e) => {
  e.preventDefault();
  e.stopPropagation();
  openAnimeDetails(a);
};
    const playOverlay = card.querySelector(".card-play-overlay");
    if (playOverlay) {
      playOverlay.onclick = (ev) => {
        ev.stopPropagation();
        openAnimeDetails(a);
      };
    }
    grid.appendChild(card);
  });
}

const formatDateInput = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function setScheduleToday() {
  activeScheduleDate = new Date();
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

function shiftScheduleDate(delta) {
  activeScheduleDate.setDate(activeScheduleDate.getDate() + delta);
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

async function loadScheduleByDate(dateStr) {
  if (!dateStr) return;
  const [y, m, d] = dateStr.split("-").map(Number);
  activeScheduleDate = new Date(y, m - 1, d);
  const start = Math.floor(new Date(y, m - 1, d, 0, 0, 0).getTime() / 1000);
  $("schedule-subtitle").textContent = `Schedule for ${activeScheduleDate.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  })}`;
  const listEl = $("schedule-list");
  listEl.innerHTML = '<div class="loader">Loading airing schedule...</div>';
  try {
    const q = `query($s:Int,$e:Int){Page(page:1,perPage:50){airingSchedules(airingAt_greater:$s,airingAt_lesser:$e,sort:TIME){episode airingAt media{${MEDIA_FIELDS}}}}}`;
    const data = await fetchAniList(q, { s: start, e: start + 86400 });
    const raw = data?.Page?.airingSchedules || [];
    const allowed = new Set(filterAnimeByMaturity(raw.map((x) => x.media)).map((x) => x.id));
    const items = raw.filter((x) => x.media && allowed.has(x.media.id));
    if (!items.length) {
      listEl.innerHTML = '<div class="loader">No scheduled episodes found for this date.</div>';
      return;
    }
    const now = Math.floor(Date.now() / 1000);
    listEl.innerHTML = "";
    items.forEach((it) => {
      const a = it.media;
      const aired = it.airingAt <= now;
      const row = document.createElement("div");
      row.className = "sched-item";
      row.innerHTML = [
        `<div class="sched-time">${new Date(it.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>`,
        `<img src="${escapeHtml(getCoverImage(a))}" alt="" loading="lazy"/>`,
        `<div class="sched-info"><div class="sched-title">${escapeHtml(getDisplayTitle(a))}</div>`,
        `<div class="sched-meta">Episode ${it.episode} • ${a.format || "TV"} • ${(a.genres || []).slice(0, 3).join(", ")}</div></div>`,
        `<div class="sched-badge ${aired ? "aired" : ""}">${aired ? "✓ Aired — Watch" : `Ep ${it.episode} Upcoming`}</div>`
      ].join("");
      row.onclick = () => openAnime(a, Math.max(1, aired ? it.episode : it.episode - 1));
      listEl.appendChild(row);
    });
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Failed to load schedule: ${escapeHtml(e.message)}</div>`;
  }
}

// User-level Ad-Shield default for embed servers with no saved per-key rule.
// "auto" (the unset state) keeps each provider's own catalog default, so an
// untouched profile behaves exactly as before this preference existed.
function defaultSandboxMode() {
  const v = localStorage.getItem("vexin_default_sandbox");
  return v === "on" || v === "off" ? v : "auto";
}

const isServerSandboxed = (key) => {
  if (Object.prototype.hasOwnProperty.call(sandboxPrefs, key)) return Boolean(sandboxPrefs[key]);
  const mode = defaultSandboxMode();
  if (mode === "on") return true;
  if (mode === "off") return false;
  return Boolean(EMBED_SERVERS.find((s) => s.key === key)?.defaultSandbox);
};

function cycleDefaultSandbox() {
  const order = ["auto", "on", "off"];
  const next = order[(order.indexOf(defaultSandboxMode()) + 1) % order.length];
  localStorage.setItem("vexin_default_sandbox", next);
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function toggleServerAdShield() {
  if (currentServerType !== "embed") return;
  const k = EMBED_SERVERS[currentServerIndex].key;
  sandboxPrefs[k] = !isServerSandboxed(k);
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
  const btn = $("ad-shield-btn");
  const txt = $("shield-notice-text");
  const rec = $("adblock-recommend");
  if (currentServerType !== "embed") {
    btn.style.display = "none";
    txt.innerHTML = "<strong>⚡ Ad-Free Direct HLS Mode:</strong> Clean native stream with zero pop-ups, 144p–1080p quality, codec &amp; speed controls.";
    rec.style.display = "none";
    return;
  }
  btn.style.display = "inline-block";
  const on = isServerSandboxed(srv.key);
  btn.className = on ? "shield-on" : "shield-off";
  btn.textContent = on ? "🛡️ Ad-Shield: ON" : "⚠️ Ad-Shield: OFF";
  const hlsJumpBtn = API_SERVERS.length
    ? ` <button type="button" style="padding:0.2rem 0.55rem;font-size:0.72rem;margin-left:0.35rem;" onclick="loadApiServer(0)">⚡ Ad-Free HLS</button>`
    : "";
  txt.innerHTML = on
    ? `<strong>🛡️ Ad-Shield ON (${escapeHtml(srv.name)}):</strong> Pop-ups blocked. If video black-screens, tap <strong>Ad-Shield: ON</strong> to turn OFF or switch to${hlsJumpBtn}`
    : `<strong>▶️ Embed Player (${escapeHtml(srv.name)}):</strong> Third-party iframe active. Want zero ads?${hlsJumpBtn}`;
  rec.style.display = !on && !isBraveBrowser ? "block" : "none";
  if (rec && rec.style.display === "block") {
    rec.innerHTML = `💡 <strong>No Ads Tip:</strong> Tap <strong>⚡ Ad-Free HLS</strong> above for native ad-free playback, or use <a href="https://brave.com" target="_blank" rel="noopener noreferrer">Brave Browser</a> / <a href="https://ublockorigin.com" target="_blank" rel="noopener noreferrer">uBlock Origin</a>.`;
  }
}

function setWatchingMode(active) {
  document.body.classList.toggle("watching-mode", Boolean(active));
  const hideSelectors = [
    "#hero-banner",
    ".announce-strip",
    "#continue-section",
    "#content-layout",
    "#schedule-section",
    "#leaderboard-section",
    "#view-details",
    "#view-news",
    "#view-status"
  ];
  for (const sel of hideSelectors) {
    document.querySelectorAll(sel).forEach((el) => {
      el.hidden = Boolean(active);
    });
  }
  const playerSec = $("player-section");
  if (playerSec) playerSec.hidden = !active;
  if (active) window.scrollTo({ top: 0, behavior: "instant" });
}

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

function getStreamType(s) {
  const raw = String(s?.type || "").toLowerCase().trim();
  const u = String(s?.url || "").toLowerCase();
  if (raw === "hls" || u.includes(".m3u8")) return "hls";
  if (raw === "dash" || u.includes(".mpd")) return "dash";
  if (raw === "mp4" || /\.mp4(\?|$)/i.test(u)) return "mp4";
  if (raw === "embed") return "embed";
  if (/\/v1\/object\/|master|playlist|manifest|index\.m3u/i.test(u)) return "hls";
  return raw || "embed";
}

function getStreamReferer(s) {
  if (!s || typeof s !== "object") return "";
  if (typeof s.referer === "string" && s.referer.trim()) return s.referer.trim();
  if (s.headers && typeof s.headers === "object") {
    for (const [k, v] of Object.entries(s.headers)) {
      if (/^referer$/i.test(k) && typeof v === "string" && v.trim()) return v.trim();
    }
  }
  return "";
}

function getActiveHlsProxy() {
  const stored = (localStorage.getItem("vexin_hls_proxy") || "").trim();
  if (stored === "off" || stored === "disabled") return "";
  return (stored || DEFAULT_HLS_PROXY || "").replace(/\/+$/, "").trim();
}

function buildProxiedStreamUrl(rawUrl, referer, forceProxy = false) {
  const proxy = getActiveHlsProxy();
  if (!proxy || (!referer && !forceProxy)) return rawUrl;
  const sep = proxy.includes("?") ? "&" : "?";
  const refPart = referer ? `&referer=${encodeURIComponent(referer)}` : "";
  return `${proxy}${sep}url=${encodeURIComponent(rawUrl)}${refPart}`;
}            

// Only an explicit "sub"/"dub" declaration is trusted for the audio lock.
// Provider-native values (`jpn`, `eng`, a language code) return "" so they can
// never cost a working stream its place in the list. Mirrors the addon's copy,
// which overrides this one at runtime.
function declaredAudioLang(s) {
  if (!s || typeof s !== "object") return "";
  for (const key of ["lang", "language", "audio", "audioLang", "audio_lang"]) {
    const v = String(s[key] ?? "").toLowerCase().trim();
    if (v === "sub" || v === "subbed" || v === "subtitle") return "sub";
    if (v === "dub" || v === "dubbed") return "dub";
  }
  return "";
}

// Kept in sync with js/hls-tv-addon.js, which overrides window.rankAnivexaStreams
// and is therefore what actually runs. This copy is the fallback for when the
// addon fails to load, and the two must not drift apart.
function rankAnivexaStreams(streams, expectedLang) {
  if (!Array.isArray(streams)) return [];
  const want = /^(sub|dub)$/i.test(String(expectedLang || "").trim())
    ? String(expectedLang).trim().toLowerCase()
    : "";
  const candidates = streams
    .filter((s) => s && typeof s.url === "string" && /^https?:\/\//i.test(s.url.trim()))
    .filter((s) => getStreamType(s) !== "subtitle");

  // Audio lock: drop only entries that explicitly declare the OTHER language,
  // so a Dub button never plays a Sub track (and vice versa). If that filter
  // would empty the list entirely, keep everything — a provider that mislabels
  // all of its streams must stay playable rather than vanish.
  let pool = candidates;
  if (want) {
    const matching = candidates.filter((s) => {
      const declared = declaredAudioLang(s);
      return !declared || declared === want;
    });
    if (matching.length) pool = matching;
  }

  return pool.sort((a, b) => {
    const score = (item) => {
      const u = String(item && item.url ? item.url : "").toLowerCase();
      const kind = String(getStreamType(item) || "").toLowerCase();
      let pts = kind === "hls" ? 105 : kind === "mp4" ? 95 : kind === "dash" ? 75 : 10;
      // Prefer hosts that serve us directly. Most Referer-gated hosts work fine
      // through the Worker, but IP/Origin-bound signed CDNs (Ani.pm's
      // media.settlar.io, beta.cno.to) stall Auto HLS on a 403 either way.
      if (u.includes("animegg.org")) pts += 55;
      if (u.includes("media.settlar.io") || u.includes("beta.cno.to")) pts -= 140;
      // Anivexa v2.3 reports per-stream health as playlist.ok; a stream whose
      // own playlist is known-broken must never win an Auto HLS race.
      if (item && item.playlist && item.playlist.ok === false) pts -= 150;
      // isActive === false means the provider itself flagged the stream down.
      if (item && item.isActive === false) pts -= 60;
      // Prefer streams that do NOT need a Referer header first
      if (!getStreamReferer(item)) pts += 20;
      if (item && item.isActive) pts += 5;
      if (item && item.subtitleType === "softsub") pts += 3;
      return pts + (Number(item && item.priority) || 0);
    };
    return score(b) - score(a);
  });
}

function revokeSubtitleBlobs() {
  while (activeSubtitleBlobs.length) {
    const u = activeSubtitleBlobs.pop();
    try { URL.revokeObjectURL(u); } catch {}
  }
}

// Browsers will not render .srt tracks, and they enforce CORS on every <track>,
// so both kinds end up as a same-origin WebVTT Blob.
async function resolveTrackSrc(subUrl, signal) {
  const cleanUrl = sanitizeUrl(subUrl);
  if (!cleanUrl) return "";
  const isSrt = /\.srt(\?|$)/i.test(cleanUrl);
  if (!isSrt) {
    if (!/\.vtt(\?|$)/i.test(cleanUrl)) return cleanUrl;
    let crossOrigin = false;
    try { crossOrigin = new URL(cleanUrl, location.href).origin !== location.origin; } catch {}
    if (!crossOrigin) return cleanUrl;
  }
  const toBlob = (rawText) => {
    const vtt = rawText.trimStart().startsWith("WEBVTT")
      ? rawText
      : "WEBVTT\n\n" + rawText.replace(/\r+/g, "").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
    const blobUrl = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
    activeSubtitleBlobs.push(blobUrl);
    return blobUrl;
  };
  // anikoto's caption host is Referer-gated: a bare fetch of these two hosts is
  // always refused, so the Worker has to be told which origin to present.
  const inferredRef = /mysubsplay\.com|emeralddrift\.world/i.test(cleanUrl) ? "https://anikoto.to/" : "";
  try {
    const res = await fetchWithTimeout(cleanUrl, { signal }, 10000);
    if (res.ok) return toBlob(await res.text());
  } catch {}
  // A cross-origin .vtt that fails here was almost certainly refused by CORS
  // rather than missing, so retry it through the Worker and serve it from this
  // origin. Same-origin .vtt already returned above and is never proxied.
  if (!isSrt || inferredRef) {
    try {
      const proxied = buildProxiedStreamUrl(cleanUrl, inferredRef, true);
      if (proxied !== cleanUrl) {
        const res = await fetchWithTimeout(proxied, { signal }, 10000);
        if (res.ok) return toBlob(await res.text());
      }
    } catch {}
  }
  return cleanUrl;
}

async function attachSubtitleTracks(video, subtitles, reqId = apiLoadSeq, signal = null) {
  revokeSubtitleBlobs();
  video.querySelectorAll("track").forEach((t) => t.remove());
  if (!Array.isArray(subtitles) || !subtitles.length) return;
  const preferredSubLang = (localStorage.getItem("vexin_sub_lang") || "").toLowerCase();
  // Thumbnail storyboards and metadata tracks arrive in the same list as real
  // captions; a <track> for either shows up as an empty caption option.
  const validSubs = subtitles.filter((s) =>
    Boolean(sanitizeUrl(s?.url)) &&
    !/thumbnails\.vtt/i.test(String(s.url)) &&
    String(s.kind || "").toLowerCase() !== "metadata"
  );
  const resolved = await Promise.all(validSubs.map(async (sub, i) => ({
    sub,
    i,
    src: await resolveTrackSrc(sub.url, signal)
  })));
  if (reqId !== apiLoadSeq) return;
  let chosenIdx = resolved.findIndex(({ sub }) => preferredSubLang && String(sub.srclang || sub.lang || sub.label || "").toLowerCase() === preferredSubLang);
  if (chosenIdx === -1) chosenIdx = resolved.findIndex(({ sub }) => Boolean(sub.default));
  if (chosenIdx === -1) chosenIdx = 0;
  resolved.forEach(({ sub, i, src }) => {
    if (!src) return;
    const tr = document.createElement("track");
    tr.kind = "subtitles";
    tr.src = src;
    tr.label = sub.label || sub.lang || `Subtitle ${i + 1}`;
    tr.srclang = sub.srclang || sub.lang || "en";
    if (i === chosenIdx) tr.default = true;
    video.appendChild(tr);
  });
  setTimeout(() => {
    if (reqId !== apiLoadSeq || !video.textTracks?.length) return;
    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].mode = i === chosenIdx ? "showing" : "disabled";
    }
    // Remember whichever caption track the user switches to.
    video.textTracks.onchange = () => {
      for (let i = 0; i < video.textTracks.length; i++) {
        if (video.textTracks[i].mode === "showing") {
          const langVal = video.textTracks[i].language || video.textTracks[i].label || "";
          if (langVal) localStorage.setItem("vexin_sub_lang", langVal.toLowerCase());
          break;
        }
      }
    };
  }, 60);
}

function findNextSameLangApiIndex(fromIdx, lang) {
  for (let i = fromIdx + 1; i < API_SERVERS.length; i++) {
    if (API_SERVERS[i].lang === lang) return i;
  }
  return -1;
}

async function fetchAllProviderEpisodesCached(anilistId, signal = null) {
  const key = `vexin_anivexa_epmap_${anilistId}`;
  const cached = readStoredJson(sessionStorage, key, null);
  if (cached) return cached;
  try {
    const data = await fetchJsonWithTimeout(`${ANIVEXA_API_URL}/episodes/${encodeURIComponent(anilistId)}`, {
      headers: { Accept: "application/json" },
      signal
    }, 35000);
    if (data && typeof data === "object") {
      const avail = {};
      for (const p of VALID_ANIVEXA_PROVIDERS) {
        if (p === "auto") continue; // Auto HLS is a race mode, not a real Anivexa provider — never track its availability.
        if (data[p]) avail[p] = Boolean(data[p]?.episodes?.sub?.length || data[p]?.episodes?.dub?.length);
      }
      anivexaAvailability[anilistId] = avail;
      if (currentAnime?.id === anilistId) renderServerButtons();
      try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
      return data;
    }
  } catch {}
  return null;
}

// Auto HLS provider priority. Promise.any resolves with whichever candidate
// answers first, so priority is expressed as a head start, not a sequential
// walk: preferred providers are asked immediately, the second wave joins a
// moment later, and any unlisted provider later still — all in the same race,
// so a dead favourite can never block a working provider behind it.
const AUTO_HLS_WAVES = [
  ["anikoto", "mmani", "animeheaven", "animegg", "reanime", "anihq", "pahenime"],
  ["animesalt", "aniwaves", "kaa"]
];
const AUTO_HLS_STAGGER_MS = 120;

// Racing every eligible provider at once made the browser ask Anivexa to scrape
// a dozen-plus providers in parallel on a single request, which is what pushed
// Render's instance into 500/502 territory. Only the providers confirmed to
// resolve live (anikoto, mmani, animeheaven) are raced; the rest join only when
// none of the three carries the title. The whole race is capped so one slow
// provider cannot hold the player open indefinitely.
const AUTO_HLS_FAST_PROVIDERS = ["anikoto", "mmani", "animeheaven"];
const AUTO_HLS_TIMEOUT_MS = 12000;

function autoHlsStartDelay(provider) {
  const first = AUTO_HLS_WAVES[0].indexOf(provider);
  if (first !== -1) return first * AUTO_HLS_STAGGER_MS;
  const second = AUTO_HLS_WAVES[1].indexOf(provider);
  if (second !== -1) return 900 + second * AUTO_HLS_STAGGER_MS;
  return 1800;
}

async function resolveAutoHlsPayload(lang, anilistId, ep, signal = null) {
  const extraFallbacks = [];
  let winnerDelivered = false;
  let timedOut = false;

  // One ceiling for the whole resolver. Whichever stage is running when it fires
  // loses, so Auto HLS can never hold the player open past the cap.
  let autoHlsTimer = null;
  const ceiling = new Promise((_, reject) => {
    autoHlsTimer = setTimeout(() => {
      timedOut = true;
      reject(new Error(`Auto HLS timed out after ${AUTO_HLS_TIMEOUT_MS} ms`));
    }, AUTO_HLS_TIMEOUT_MS);
  });

  const raceProviders = async (candidates, epMap, skipEpMap) => {
    logDebug(`Auto HLS racing ${candidates.map((c) => c.provider).join(", ")} (${lang.toUpperCase()})...`);
    const tasks = candidates.map(async (cand) => {
      const stagger = autoHlsStartDelay(cand.provider);
      if (stagger) await new Promise((r) => setTimeout(r, stagger));
      if (signal?.aborted) throw new Error(`${cand.name}: cancelled`);
      const res = await resolveAnivexaWatchPayload(cand, anilistId, ep, epMap, signal, skipEpMap);
      const raw = Array.isArray(res?.streams) ? res.streams : (Array.isArray(res?.sources) ? res.sources : []);
      // Pass the requested audio language so ranking drops streams that declare
      // the other one instead of handing a Dub request a Sub stream.
      const streams = rankAnivexaStreams(raw, lang);
      const direct = streams.filter((s) => getStreamType(s) !== "embed");
      if (!direct.length) throw new Error(`${cand.name}: no direct HLS`);
      if (!getActiveHlsProxy() && direct.every((s) => Boolean(getStreamReferer(s)))) {
        throw new Error(`${cand.name}: requires Referer proxy`);
      }
      const tagged = direct.map((s) => ({
        ...s,
        server: s.server || cand.name,
        subtitles: s.subtitles || res.subtitles || []
      }));
      if (winnerDelivered) {
        extraFallbacks.push(...tagged);
      }
      return { ...res, streams: tagged, _matchedServer: cand.name, _extraFallbacks: extraFallbacks };
    });
    const winner = await Promise.any([...tasks, ceiling]);
    winnerDelivered = true;
    return winner;
  };

  try {
    // Stage 1: the live-confirmed three, raced with the /episodes/:id map
    // skipped. That call is the ~19s cold-start bottleneck and the fast
    // providers do not need it to answer.
    const fastSrvs = API_SERVERS.filter(
      (s) => s.provider !== "auto" && s.lang === lang && AUTO_HLS_FAST_PROVIDERS.includes(s.provider)
    );
    if (fastSrvs.length) {
      try {
        return await raceProviders(fastSrvs, null, true);
      } catch (fastErr) {
        if (signal?.aborted) throw fastErr;
        logDebug(`Auto HLS fast stage failed: ${fastErr?.message || fastErr}`);
      }
    }

    // Stage 2: everything else, now with the episode map so availability can
    // narrow the list. Whatever is left of the ceiling applies.
    const epMap = await Promise.race([fetchAllProviderEpisodesCached(anilistId, signal), ceiling]);
    const fallbackPool = API_SERVERS.filter((s) => {
      if (s.provider === "auto" || s.lang !== lang) return false;
      if (s.provider === "animeonsen") return false; // DASH-only; slow to hand back a playable stream
      if (AUTO_HLS_FAST_PROVIDERS.includes(s.provider)) return false;
      if (!epMap) return true;
      return Boolean(epMap[s.provider]?.episodes?.[lang]?.length);
    });
    if (!fallbackPool.length) {
      throw new Error(`No Anivexa HLS providers have ${lang.toUpperCase()} episodes for AniList ${anilistId}`);
    }
    return await raceProviders(fallbackPool, epMap, false);
  } catch (err) {
    // Promise.any reports "All promises were rejected", which hides the one
    // reason worth logging.
    throw timedOut ? new Error(`Auto HLS timed out after ${AUTO_HLS_TIMEOUT_MS} ms`) : err;
  } finally {
    clearTimeout(autoHlsTimer);
  }
}

async function resolveAnivexaWatchPayload(srv, anilistId, ep, preloadedEpMap = null, signal = null, skipEpMap = false) {
  if (srv.provider === "auto") {
    return await resolveAutoHlsPayload(srv.lang, anilistId, ep, signal);
  }

  const tryFetchJson = async (path, timeout = 45000) => {
    const url = path.startsWith("http") ? path : `${ANIVEXA_API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
    logDebug(`Fetching Anivexa: ${url}`);
    return await fetchJsonWithTimeout(url, { headers: { Accept: "application/json" }, signal }, timeout);
  };

  // skipEpMap: the /episodes/:id map is the ~19s cold-start bottleneck, so a
  // caller that only needs one provider can opt out and go straight to the
  // provider's own route.
  const epMap = preloadedEpMap || (skipEpMap ? null : await fetchAllProviderEpisodesCached(anilistId, signal));
  const provBlock = epMap?.[srv.provider];
  if (provBlock?.error && !provBlock?.episodes) {
    throw new Error(typeof provBlock.error === "string" ? provBlock.error : `${srv.name} unavailable for this title`);
  }

  // Reanime is tried first: its /stream/ route is more reliable than the
  // generic /watch/ path, and it needs no episode ID from /episodes/.
  if (srv.provider === "reanime") {
    try {
      const direct = await tryFetchJson(`/stream/reanime/${encodeURIComponent(anilistId)}/${encodeURIComponent(srv.lang)}/${encodeURIComponent(ep)}`, 30000);
      const list = Array.isArray(direct?.streams) ? direct.streams : (Array.isArray(direct?.sources) ? direct.sources : []);
      if (list.length) return direct;
    } catch (e) {
      if (signal?.aborted) throw e;
    }
  }

  const epList = provBlock?.episodes?.[srv.lang] || [];
  const exactEp = epList.find((x) => Number(x.number) === Number(ep));
  if (exactEp?.id) {
    // Anivexa can return ids such as "watch/reanime/16498/sub/reanime-1"
    // without a leading slash; tryFetchJson appends a bare path to the base URL.
    const epPath = exactEp.id.startsWith("http") || exactEp.id.startsWith("/") ? exactEp.id : `/${exactEp.id}`;
    const data = await tryFetchJson(epPath);
    const list = Array.isArray(data?.streams) ? data.streams : (Array.isArray(data?.sources) ? data.sources : []);
    if (list.length) return data;
  }

  const watchPath = `/watch/${encodeURIComponent(srv.provider)}/${encodeURIComponent(anilistId)}/${encodeURIComponent(srv.lang)}/${encodeURIComponent(srv.provider)}-${encodeURIComponent(ep)}`;
  const data = await tryFetchJson(watchPath);
  const list = Array.isArray(data?.streams) ? data.streams : (Array.isArray(data?.sources) ? data.sources : []);
  if (list.length) return data;

  throw new Error(`No streams returned on ${srv.name}`);
}

// A non-auto Direct HLS server can fail on a title the fast providers still
// carry. Those three answer without the /episodes/:id map, so one bounded walk
// is worth it before dropping all the way to an embed.
async function tryWorkingHlsFailover(failedProvider, lang, anilistId, ep, outerSignal = null) {
  const order = AUTO_HLS_FAST_PROVIDERS.filter((p) => p !== failedProvider);
  if (!order.length) return null;

  const ctrl = new AbortController();
  const relay = () => { try { ctrl.abort(); } catch {} };
  if (outerSignal) {
    if (outerSignal.aborted) return null;
    outerSignal.addEventListener("abort", relay, { once: true });
  }
  // The failover is best-effort: it must not outlive the Auto HLS ceiling.
  const budget = setTimeout(relay, AUTO_HLS_TIMEOUT_MS);

  try {
    for (const provider of order) {
      if (ctrl.signal.aborted) return null;
      const srv = API_SERVERS.find((s) => s.provider === provider && s.lang === lang);
      if (!srv) continue;
      try {
        const payload = await resolveAnivexaWatchPayload(srv, anilistId, ep, null, ctrl.signal, true);
        const raw = Array.isArray(payload?.streams) ? payload.streams : (Array.isArray(payload?.sources) ? payload.sources : []);
        const streams = rankAnivexaStreams(raw, lang).filter((s) => getStreamType(s) !== "embed");
        if (!streams.length) continue;
        if (!getActiveHlsProxy() && streams.every((s) => Boolean(getStreamReferer(s)))) continue;
        const tagged = streams.map((s) => ({ ...s, server: s.server || srv.name, subtitles: s.subtitles || payload.subtitles || [] }));
        logDebug(`HLS failover: ${srv.name} served the episode after ${failedProvider} failed.`);
        return { srv, streams: tagged, subtitles: tagged[0].subtitles || payload.subtitles || [] };
      } catch (e) {
        logDebug(`HLS failover ${srv.name}: ${e?.message || e}`);
      }
    }
    return null;
  } finally {
    clearTimeout(budget);
    if (outerSignal) outerSignal.removeEventListener("abort", relay);
  }
}

async function loadApiServer(idx, retry = 0, seq = null) {
  const reqId = seq ?? ++apiLoadSeq;
  // Cancel anything still in flight for the previous server/episode, so a slow
  // response cannot hijack the player after the user has moved on.
  if (activeApiAbortCtrl) {
    try { activeApiAbortCtrl.abort(); } catch {}
  }
  const abortCtrl = new AbortController();
  activeApiAbortCtrl = abortCtrl;
  clearTimeout(embedWatchdogTimer);
  destroyHls();
  currentServerType = "api";
  currentServerIndex = idx;
  renderServerButtons();
  const srv = API_SERVERS[idx];
  updateAdShieldUI(srv);
  const frame = $("video-frame");
  const video = $("hls-video");
  const box = $("hls-status");
  const txt = $("hls-status-text");
  frame.style.display = video.style.display = "none";
  frame.src = "about:blank";
  box.style.display = "flex";
  txt.textContent = `Connecting to ${srv.name} via Anivexa v2.3...`;
  $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${srv.name}`;
  updatePageMetadata(currentAnime, currentEpisode);

  try {
    const anilistId = currentAnime.id;
    const ep = currentEpisode;
    const cacheKey = `vexin_anivexa_${srv.provider}_${anilistId}_${srv.lang}_${ep}`;
    // 3-minute TTL: provider stream URLs (e.g. media.settlar.io) carry tokens
    // that expire, so a longer cache hands the player a dead URL.
    let sd = readSessionCache(cacheKey);

    if (!sd) {
      sd = await resolveAnivexaWatchPayload(srv, anilistId, ep, null, abortCtrl.signal);
      if (reqId !== apiLoadSeq || !currentAnime) return;
      const list = Array.isArray(sd?.streams) ? sd.streams : (Array.isArray(sd?.sources) ? sd.sources : []);
      if (list.length) {
        writeSessionCache(cacheKey, sd, 3 * 60 * 1000);
      }
    }

    if (reqId !== apiLoadSeq || !currentAnime) return;
    const rawStreams = Array.isArray(sd?.streams) ? sd.streams : (Array.isArray(sd?.sources) ? sd.sources : []);
    const ranked = rankAnivexaStreams(rawStreams, srv.lang);
    if (!ranked.length) throw new Error("No streams returned for this episode");

    const playableDirect = ranked.filter((s) => getStreamType(s) !== "embed");
    if (!playableDirect.length) {
      const emb = ranked[0];
      box.style.display = "none";
      $("hls-hotkey-bar").style.display = "none";
      mountEmbedIframe(emb.url, true, `${srv.name} (${emb.server || "Embed"})`);
      $("now-playing-meta").textContent = `Episode ${currentEpisode} • ${srv.name} (${emb.server || "Embed Fallback"})`;
      saveWatchHistory(currentAnime, currentEpisode);
      logDebug(`Anivexa embed fallback [${srv.name}]: ${emb.url}`);
      return;
    }

    box.style.display = "none";
    video.style.display = "block";
    $("hls-hotkey-bar").style.display = "block";
    const dynamicFallbacks = Array.isArray(sd._extraFallbacks) ? sd._extraFallbacks : [];
    attachSubtitleTracks(video, playableDirect[0].subtitles || sd.subtitles, reqId, abortCtrl.signal);
    await attachHlsStream(video, playableDirect[0], playableDirect.slice(1), sd.subtitles, retry, reqId, dynamicFallbacks);
    if (reqId !== apiLoadSeq || !currentAnime) return;
    saveWatchHistory(currentAnime, currentEpisode);
    logDebug(`Anivexa stream [${srv.name} / ${playableDirect[0].server || "Direct"} / ${getStreamType(playableDirect[0])}]: ${playableDirect[0].url}`);
  } catch (err) {
    if (reqId !== apiLoadSeq || !currentAnime || abortCtrl.signal.aborted) return;
    logDebug(`Anivexa Error (${srv.name}): ${err.message}`);
    const nextIdx = findNextSameLangApiIndex(idx, srv.lang);
    if (retry < 2 && nextIdx !== -1) {
      txt.textContent = `⚠️ ${srv.name}: ${err.message} — trying ${API_SERVERS[nextIdx].name}...`;
      return setTimeout(() => {
        if (reqId === apiLoadSeq && currentAnime) loadApiServer(nextIdx, retry + 1, reqId);
      }, 300);
    }

    // Before giving up on Direct HLS, let the live-confirmed fast providers try
    // the same episode: the server that just failed is often the only one with a
    // stale route, not the only one carrying the title.
    if (srv.provider !== "auto") {
      const failover = await tryWorkingHlsFailover(srv.provider, srv.lang, currentAnime.id, currentEpisode, abortCtrl.signal);
      if (failover && reqId === apiLoadSeq && currentAnime && !abortCtrl.signal.aborted) {
        const fs = failover.streams;
        box.style.display = "none";
        video.style.display = "block";
        $("hls-hotkey-bar").style.display = "block";
        $("now-playing-meta").textContent = `Episode ${currentEpisode} • Server: ${failover.srv.name}`;
        logDebug(`Anivexa failover [${srv.name} → ${failover.srv.name}]`);
        attachSubtitleTracks(video, fs[0].subtitles || failover.subtitles, reqId, abortCtrl.signal);
        await attachHlsStream(video, fs[0], fs.slice(1), failover.subtitles, 0, reqId, []);
        if (reqId !== apiLoadSeq || !currentAnime) return;
        saveWatchHistory(currentAnime, currentEpisode);
        return;
      }
      if (reqId !== apiLoadSeq || !currentAnime || abortCtrl.signal.aborted) return;
    }

    if (preferDirectHls && EMBED_SERVERS.length) {
      const embIdx = srv.lang === "dub" ? Math.max(0, EMBED_SERVERS.findIndex((s) => s.lang === "dub")) : 0;
      pushToast(`ℹ️ No Direct HLS available for this episode — switched to <strong>${escapeHtml(EMBED_SERVERS[embIdx].name)}</strong>.`);
      return loadEmbedServer(embIdx);
    }
    txt.innerHTML = `⚠️ ${escapeHtml(srv.name)}: ${escapeHtml(err.message)}.<br/>Pick a 🟢 green-dot Direct HLS server or an Embed source above.`;
  }
}

async function attachHlsStream(video, streamObj, fallbackStreams = [], topSubtitles = [], retryCount = 0, reqId = apiLoadSeq, dynamicFallbacks = []) {
  if (reqId !== apiLoadSeq || !currentAnime) return;
  const sObj = typeof streamObj === "string" ? { url: streamObj } : streamObj;
  const referer = getStreamReferer(sObj);
  const hasProxy = Boolean(getActiveHlsProxy());
  const useProxyNow = Boolean(sObj._forceProxy || (referer && hasProxy && !sObj._triedProxy));
  const streamUrl = useProxyNow ? buildProxiedStreamUrl(sObj.url, referer, true) : sObj.url;
  const streamType = sObj._forceType || getStreamType(sObj);
  const extraHeaders = sObj.headers && typeof sObj.headers === "object" ? sObj.headers : {};
  activeStreamUrl = streamUrl;

  const saved = watchHistory.find((h) => h?.id === currentAnime.id && h.ep === currentEpisode);
  const resumeAt = saved?.timestamp > 5 ? saved.timestamp : 0;
  video.playbackRate = playbackSpeed;
  const onReady = () => {
    if (reqId !== apiLoadSeq || !currentAnime) return;
    video.playbackRate = playbackSpeed;
    if (resumeAt > 0 && video.duration && resumeAt < video.duration - 15) video.currentTime = resumeAt;
    video.play().catch(() => {});
  };

  const tryNextCandidate = (reason = "") => {
    if (reqId !== apiLoadSeq || !currentAnime) return;
    logDebug(`Stream playback failed (${sObj.server || streamType}${useProxyNow ? " via proxy" : ""}) [${reason}]: ${sObj.url}`);

    // 1. Proxied -> Direct fallback (when referer-proxied request failed)
    if (useProxyNow && !sObj._triedDirect && sanitizeUrl(sObj.url)) {
      const directCandidate = { ...sObj, referer: "", headers: {}, _triedProxy: true, _triedDirect: true, _forceProxy: false };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachHlsStream(video, directCandidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 2. Direct -> Cloudflare Worker Proxy fallback (fixes Origin/Referer 403 on signed CDNs like Ani.pm / media.settlar.io)
    if (!useProxyNow && hasProxy && !sObj._triedProxy && sanitizeUrl(sObj.url)) {
      const proxyCandidate = { ...sObj, _triedDirect: true, _triedProxy: true, _forceProxy: true };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachHlsStream(video, proxyCandidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 3. Extensionless /v1/object/ URL that turned out to be MP4 instead of M3U8
    if (/MANIFEST_PARSING_ERROR/i.test(reason) && !sObj._triedMp4 && !/\.m3u8/i.test(sObj.url)) {
      const mp4Candidate = { ...sObj, _triedMp4: true, _forceType: "mp4", _forceProxy: useProxyNow };
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      attachHlsStream(video, mp4Candidate, fallbackStreams, topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    // 4. Merge any additional raced providers (e.g. AnimeGG finishing behind Ani.pm)
    const combinedFallbacks = fallbackStreams.length
      ? [...fallbackStreams, ...dynamicFallbacks.splice(0)]
      : dynamicFallbacks.splice(0);

    if (combinedFallbacks.length) {
      const next = combinedFallbacks[0];
      logDebug(`Trying next candidate (${next.server || getStreamType(next)}): ${next.url}`);
      if (getStreamType(next) === "embed") {
        destroyHls();
        video.style.display = "none";
        $("hls-hotkey-bar").style.display = "none";
        mountEmbedIframe(next.url, true, next.server || "Embed");
        return;
      }
      if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
      if (dashInstance) { try { dashInstance.reset(); } catch {} dashInstance = null; }
      attachSubtitleTracks(video, next.subtitles || topSubtitles, reqId, activeApiAbortCtrl?.signal || null);
      attachHlsStream(video, next, combinedFallbacks.slice(1), topSubtitles, retryCount, reqId, dynamicFallbacks);
      return;
    }

    destroyHls();
    const curSrv = API_SERVERS[currentServerIndex];
    const nextIdx = curSrv ? findNextSameLangApiIndex(currentServerIndex, curSrv.lang) : -1;
    if (retryCount < 2 && nextIdx !== -1) {
      loadApiServer(nextIdx, retryCount + 1, reqId);
      return;
    }
    if (preferDirectHls && EMBED_SERVERS.length) {
      const embIdx = curSrv?.lang === "dub" ? Math.max(0, EMBED_SERVERS.findIndex((s) => s.lang === "dub")) : 0;
      pushToast(`ℹ️ Direct HLS unavailable here — switched to <strong>${escapeHtml(EMBED_SERVERS[embIdx].name)}</strong>.`);
      loadEmbedServer(embIdx);
      return;
    }
    $("hls-status").style.display = "flex";
    $("hls-status-text").innerHTML = `⚠️ Stream blocked (${escapeHtml(reason || "403 / Offline")}). Pick a 🟢 green-dot Direct HLS server or Embed source above.`;
  };

  // Fast-fail: if the candidate has produced no metadata at all (readyState 0)
  // after ~10s (18s for MP4), treat it as dead — e.g. an Ani.pm signed URL
  // returning 403 — instead of letting the anti-buffer watchdog grind for ~25s.
  // Proxy-vs-direct ordering is already decided further up by `useProxyNow`
  // (proxy first only when the stream needs a Referer), and the rest is covered
  // by tryNextCandidate()'s staged two-way fallback: proxied -> direct, then
  // direct -> proxy via _forceProxy. That handles animegg.org (Referer required,
  // so proxy first) and media.settlar.io (direct-first, proxy as the retry)
  // without a second, duplicate attempt list.
  // crossOrigin is only needed when external WebVTT tracks are attached;
  // leaving it set makes direct <video> loads fail CORS-Origin on some CDNs.
  video.referrerPolicy = "no-referrer";
  if (!video.querySelector("track")) video.removeAttribute("crossorigin");
  const isMp4 = streamType === "mp4" || /\.mp4(\?|$)/i.test(String(sObj.url || ""));

  const clearStreamTimer = () => {
    if (window._vexinStreamTimer) {
      clearTimeout(window._vexinStreamTimer);
      window._vexinStreamTimer = null;
    }
  };

  // 18s for proxied MP4 metadata buffering, 10s for HLS manifests
  window._vexinStreamTimer = setTimeout(() => {
    if (reqId === apiLoadSeq && video.readyState === 0 && !video.error) {
      tryNextCandidate("Stream startup timeout");
    }
  }, isMp4 ? 18000 : 10000);

  video.addEventListener("loadedmetadata", clearStreamTimer, { once: true });
  video.addEventListener("canplay", clearStreamTimer, { once: true });
  video.addEventListener("playing", clearStreamTimer, { once: true });
  video.addEventListener("error", clearStreamTimer, { once: true });

  const applyCustomXhrHeaders = (xhr) => {
    Object.entries(extraHeaders).forEach(([k, v]) => {
      if (!v || /^(referer|origin|host|user-agent|cookie)$/i.test(k)) return;
      try { xhr.setRequestHeader(k, String(v)); } catch {}
    });
  };

  // Fetch the player library only when this stream actually needs it.
  if (streamType === "dash") {
    try { await ensureDashLibrary(); } catch {}
    if (reqId !== apiLoadSeq || !currentAnime) return;
  } else if (streamType === "hls" || streamUrl.includes(".m3u8")) {
    try { await ensureHlsLibrary(); } catch {}
    if (reqId !== apiLoadSeq || !currentAnime) return;
  }

  if (streamType === "dash" && window.dashjs) {
    dashInstance = window.dashjs.MediaPlayer().create();
    dashInstance.extend("RequestModifier", () => ({
      modifyRequestHeader: (xhr) => {
        applyCustomXhrHeaders(xhr);
        return xhr;
      }
    }), true);
    dashInstance.initialize(video, streamUrl, true);
    dashInstance.on(window.dashjs.MediaPlayer.events.ERROR, () => tryNextCandidate("DASH error"));
    video.onloadedmetadata = () => {
      updateStreamTechBadge();
      onReady();
    };
  } else if (window.Hls && Hls.isSupported() && (streamType === "hls" || streamUrl.includes(".m3u8"))) {
    const low = networkMode === "ultralow" || preferredQuality === "144" || preferredQuality === "240";
    const bal = networkMode === "balanced" || preferredQuality === "360" || preferredQuality === "480";
    hlsInstance = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      startLevel: low ? 0 : -1,
      testBandwidth: !low,
      abrEwmaDefaultEstimate: low ? 220000 : (bal ? 550000 : 1200000),
      abrBandWidthFactor: low ? 0.72 : 0.85,
      abrBandWidthUpFactor: low ? 0.5 : 0.7,
      capLevelToPlayerSize: true,
      backBufferLength: 30,
      maxBufferLength: low ? 12 : (bal ? 20 : 28),
      maxMaxBufferLength: low ? 24 : (bal ? 40 : 60),
      maxBufferHole: 0.5,
      nudgeMaxRetry: 4,
      fragLoadingMaxRetry: 2,
      manifestLoadingMaxRetry: 1,
      levelLoadingMaxRetry: 1,
      fragLoadingTimeOut: 12000,
      manifestLoadingTimeOut: 10000,
      levelLoadingTimeOut: 10000,
      xhrSetup: (xhr) => {
        xhr.withCredentials = false;
        applyCustomXhrHeaders(xhr);
      }
    });
    hlsInstance.loadSource(streamUrl);
    hlsInstance.attachMedia(video);
    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      populateDynamicHlsQualityOptions();
      applyHlsQualityAndCodec();
      updateStreamTechBadge();
      onReady();
    });
    hlsInstance.on(Hls.Events.LEVEL_SWITCHED, updateStreamTechBadge);
    let netRetries = 0;
    hlsInstance.on(Hls.Events.ERROR, (_e, d) => {
      if (!d?.fatal) return;
      const code = d.response?.code || 0;
      if (code === 401 || code === 403 || code === 404 || code === 410) {
        // media.settlar.io / beta.cno.to sign their URLs to the IP that asked for
        // them, so neither this browser nor the Worker can replay one. Mark both
        // transport attempts spent so the candidate is skipped instead of paying
        // for a direct→proxy→candidate chain that cannot succeed.
        if (code === 403 && /media\.settlar\.io|beta\.cno\.to/i.test(String(sObj.url || ""))) {
          sObj._triedDirect = sObj._triedProxy = true;
        }
        return tryNextCandidate(`HTTP ${code}`);
      }
      if (d.type === Hls.ErrorTypes.NETWORK_ERROR && netRetries < 1) {
        netRetries++;
        hlsInstance.startLoad();
      } else if (d.type === Hls.ErrorTypes.MEDIA_ERROR) {
        hlsInstance.recoverMediaError();
      } else {
        tryNextCandidate(d.details || "HLS fatal");
      }
    });
  } else {
    video.src = streamUrl;
    video.onerror = () => tryNextCandidate(`MediaError ${video.error?.code || "unknown"}`);
    video.onloadedmetadata = () => {
      updateStreamTechBadge();
      onReady();
    };
  }

  let lastProgressTime = 0;
  let stallCount = 0;
  clearInterval(stallWatchdogTimer);
  stallWatchdogTimer = setInterval(() => {
    if (!currentAnime || currentServerType !== "api" || video.paused || video.ended || video.readyState >= 3) {
      stallCount = 0;
      return;
    }
    if (Math.abs(video.currentTime - lastProgressTime) < 0.1) {
      stallCount++;
      if (stallCount >= 4) {
        stallCount = 0;
        if (hlsInstance) {
          if (hlsInstance.currentLevel > 0) hlsInstance.nextLevel = hlsInstance.currentLevel - 1;
          hlsInstance.startLoad();
        }
        try { video.currentTime += 0.05; } catch {}
        logDebug("Anti-buffer watchdog recovered stalled playback");
      }
    } else {
      lastProgressTime = video.currentTime;
      stallCount = 0;
    }
  }, 1000);

  let lastSec = 0;
  video.ontimeupdate = () => {
    if (!currentAnime || !video.duration) return;
    const now = Math.floor(video.currentTime);
    if (Math.abs(now - lastSec) >= 5) {
      lastSec = now;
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
    if (autoNextEnabled) changeEpisode(1, false);
  };
}

function destroyHls() {
  clearInterval(stallWatchdogTimer);
  revokeSubtitleBlobs();
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
  if (dashInstance) {
    try { dashInstance.reset(); } catch {}
    dashInstance = null;
  }
  activeStreamUrl = "";
  const v = $("hls-video");
  v.ontimeupdate = v.onended = v.onerror = v.onloadedmetadata = null;
  v.pause();
  v.removeAttribute("src");
  v.load();
}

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

async function syncEpisodeToAniList(mediaId, progress) {
  if (!anilistToken || !mediaId) return;
  try {
    const d = await fetchAniList(`mutation($m:Int,$p:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s){id}}`, {
      m: mediaId,
      p: progress,
      s: "CURRENT"
    });
    if (d?.SaveMediaListEntry) $("anilist-sync-toast").textContent = `✓ Synced Ep ${progress} to AniList`;
  } catch (e) {
    logDebug("AniList sync error: " + e.message);
  }
}

async function handleAuthCallback() {
  const h = window.location.hash;
  if (!h?.includes("access_token=")) return;
  const tok = new URLSearchParams(h.slice(1)).get("access_token");
  if (!tok) return;
  anilistToken = tok;
  localStorage.setItem("vexin_anilist_token", tok);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  try {
    const d = await fetchAniList(`query{Viewer{id name avatar{medium}}}`);
    if (d?.Viewer) {
      anilistUser = d.Viewer;
      localStorage.setItem("vexin_anilist_user", JSON.stringify(anilistUser));
      updateAuthUI();
    }
  } catch {}
}

function updateAuthUI() {
  if ($("rail-dev-btn")) $("rail-dev-btn").style.display = supabaseProfile?.is_dev ? "flex" : "none";
  const mb = $("mobile-auth-btn");
  if (mb) {
    mb.innerHTML = supabaseUser && supabaseProfile
      ? `<span class="mb-ico">⭐</span><span>Lv ${levelFromXp(supabaseProfile.xp)}</span>`
      : `<span class="mb-ico">👤</span><span>${supabaseUser ? "Profile" : "Sign In"}</span>`;
  }
  const btn = $("auth-btn");
  if (!btn) return;
  if (supabaseUser && supabaseProfile) {
    const p = supabaseProfile;
    const nv = getCustomNameVisuals(p);
    const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
    btn.className = "user-pill";
    btn.title = "Open Profile & Cosmetics";
    btn.innerHTML = [
      `<span class="up-level">Lv ${levelFromXp(p.xp)}</span>`,
      `<span class="up-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(p.display_name || "Viewer")}</span>`,
      renderTitleBadge(p, "up-title")
    ].join("");
  } else if (supabaseUser) {
    btn.className = "user-pill";
    btn.innerHTML = `<span class="up-level">Lv 1</span><span>${escapeHtml(supabaseUser.email?.split("@")[0] || "Account")}</span>`;
  } else if (anilistUser) {
    btn.className = "secondary";
    btn.textContent = `AniList: ${anilistUser.name}`;
  } else {
    btn.className = "signin-cta";
    btn.textContent = "SIGN IN";
  }
}

const handleAuthButtonClick = () => supabaseUser ? openProfileModal() : openAuthModal();
const openAuthModal = () => {
  authModalTab = "signin";
  renderAuthModalBody();
  $("auth-modal").style.display = "flex";
};
const closeAuthModal = () => { $("auth-modal").style.display = "none"; };
const switchAuthModalTab = (t) => {
  authModalTab = t;
  renderAuthModalBody();
};
const showAuthModalError = (m) => {
  const e = $("auth-modal-err");
  if (e) {
    e.textContent = m;
    e.style.display = m ? "block" : "none";
  }
};

function renderAuthModalBody() {
  const body = $("modal-body");
  const title = $("modal-title");
  const desc = $("modal-desc");
  if (!isSupabaseConfigured()) {
    title.textContent = "Connect VexinStream Cloud";
    desc.textContent = "Add your Supabase URL and Anon Key in app.js to enable Sign-In, XP Leveling, Cosmetics, and Global Leaderboards.";
    body.innerHTML = [
      `<div class="ios-step"><strong>1.</strong> Create a free project at <strong>supabase.com</strong> and run <code>supabase/schema.sql</code>.</div>`,
      `<div class="ios-step"><strong>2.</strong> Paste your Project URL and Anon Key into <code>app.js</code>.</div>`,
      `<button class="secondary" onclick="closeAuthModal()">Close</button>`
    ].join("");
    return;
  }
  title.textContent = authModalTab === "signin" ? "Sign In to VexinStream" : "Create VexinStream Account";
  desc.textContent = "Earn +50 XP per episode, unlock level-gated titles, colors, frames & banners, and climb the Global Leaderboard.";
  body.innerHTML = [
    `<div class="auth-tabs">`,
    `<button type="button" class="auth-tab ${authModalTab === "signin" ? "active" : ""}" onclick="switchAuthModalTab('signin')">Sign In</button>`,
    `<button type="button" class="auth-tab ${authModalTab === "signup" ? "active" : ""}" onclick="switchAuthModalTab('signup')">Create Account</button>`,
    `</div>`,
    `<div class="auth-error" id="auth-modal-err"></div>`,
    `<form onsubmit="submitEmailAuth(event)" style="display:flex;flex-direction:column;gap:.65rem;">`,
    authModalTab === "signup" ? `<input type="text" id="auth-name-input" maxlength="28" placeholder="Display Name (shown on Leaderboard)" required/>` : "",
    `<input type="email" id="auth-email-input" placeholder="Email address" required autocomplete="email"/>`,
    `<input type="password" id="auth-pass-input" placeholder="Password (min 6 characters)" minlength="6" required/>`,
    `<button type="submit" id="auth-submit-btn">${authModalTab === "signin" ? "Sign In with Email" : "Create Account"}</button>`,
    `</form>`,
    `<div class="auth-divider">or continue with</div>`,
    `<button type="button" class="btn-google" onclick="signInWithGoogle()">Continue with Google</button>`,
    `<button type="button" class="secondary" onclick="closeAuthModal()">Cancel</button>`
  ].join("");
}

async function submitEmailAuth(e) {
  e.preventDefault();
  if (!supabaseClient) return;
  const email = $("auth-email-input").value.trim();
  const password = $("auth-pass-input").value;
  const btn = $("auth-submit-btn");
  btn.disabled = true;
  showAuthModalError("");
  try {
    if (authModalTab === "signup") {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { display_name: $("auth-name-input").value.trim().slice(0, 28) } }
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
      pushToast(`👋 Welcome back, <strong>${escapeHtml(supabaseProfile?.display_name || "Viewer")}</strong>!`);
    }
  } catch (err) {
    showAuthModalError(err.message || "Authentication failed.");
  } finally {
    btn.disabled = false;
  }
}

async function signInWithGoogle() {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) showAuthModalError(error.message);
}

async function signOutSupabase() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  supabaseUser = supabaseProfile = null;
  closeProfileModal();
  updateAuthUI();
  pushToast("Signed out of VexinStream.");
}

function startAniListOAuth() {
  const cid = $("anilist-client-id-input")?.value?.trim() || ANILIST_CLIENT_ID;
  if (!cid) return pushToast("Enter your AniList App Client ID first.");
  localStorage.setItem("vexin_anilist_client_id", cid);
  window.location.href = `https://anilist.co/api/v2/oauth/authorize?client_id=${encodeURIComponent(cid)}&response_type=token`;
}

function disconnectAniList() {
  anilistToken = "";
  anilistUser = null;
  localStorage.removeItem("vexin_anilist_token");
  localStorage.removeItem("vexin_anilist_user");
  updateAuthUI();
  if (supabaseUser) renderProfileModal();
}

async function openProfileModal() {
  if (!supabaseUser) return openAuthModal();
  if (!supabaseProfile) await loadOrCreateSupabaseProfile();
  renderProfileModal();
  $("profile-modal").style.display = "flex";
}
const closeProfileModal = () => {
  resetBannerCropState();
  $("profile-modal").style.display = "none";
};
const switchProfileCosmeticTab = (c) => {
  profileCosmeticTab = c;
  renderProfileModal();
};

function renderProfileModal() {
  const body = $("profile-modal-body");
  if (!body || !supabaseUser) return;
  const p = supabaseProfile || {
    display_name: supabaseUser.email?.split("@")[0] || "Viewer",
    xp: 0,
    episodes_watched: 0,
    is_public: true,
    equipped_title: "newcomer",
    equipped_name_color: "default",
    equipped_name_effect: "none",
    equipped_avatar_frame: "none",
    equipped_banner: "sunset-drift"
  };
  const xp = Number(p.xp) || 0;
  const lvl = levelFromXp(xp);
  const cur = xpForLevel(lvl);
  const nxt = xpForLevel(lvl + 1);
  const pct = Math.min(100, Math.max(0, Math.round(((xp - cur) / Math.max(1, nxt - cur)) * 100)));
  const name = p.display_name || "Viewer";
  const nv = getCustomNameVisuals(p);
  const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
  const tabs = [
    ["titles", "🏷️ Titles"],
    ["nameColors", "🎨 Name Colors"],
    ["nameEffects", "✨ Name Effects"],
    ["avatarFrames", "🖼️ Frames"],
    ["banners", "🌌 Banners"]
  ];
  const eqMap = {
    titles: p.equipped_title,
    nameColors: p.equipped_name_color,
    nameEffects: p.equipped_name_effect,
    avatarFrames: p.equipped_avatar_frame,
    banners: p.equipped_banner
  };

  const customBannerUrl = getCustomBannerUrl(p);
  const customBannerCardHtml = (profileCosmeticTab === "banners" && customBannerUrl) ? [
    `<button type="button" class="cos-item ${p.equipped_banner === "custom" ? "equipped" : ""}" onclick="equipCustomBanner()">`,
    `<div class="cos-item-top"><span class="cos-item-label">✨ Custom Upload</span>`,
    `<span class="cos-item-tag">${p.equipped_banner === "custom" ? "Equipped" : "Equip"}</span></div>`,
    `<div class="cos-banner-swatch" style="background:linear-gradient(90deg,var(--accent),#ec4899);"></div></button>`
  ].join("") : "";

  const itemsHtml = customBannerCardHtml + (COSMETICS_CATALOG[profileCosmeticTab] || []).map((it) => {
    const unl = lvl >= it.requiredLevel;
    const eq = it.id === eqMap[profileCosmeticTab];
    const pCls = (profileCosmeticTab === "nameColors" || profileCosmeticTab === "nameEffects") ? it.css : "";
    const clickAttr = unl ? `onclick="equipCosmeticItem('${profileCosmeticTab}','${it.id}')"` : "disabled";
    const tagTxt = eq ? "Equipped" : (unl ? "Equip" : `🔒 Lv ${it.requiredLevel}`);
    const bannerSwatch = profileCosmeticTab === "banners" ? `<div class="cos-banner-swatch ${it.css}"></div>` : "";
    return [
      `<button type="button" class="cos-item ${eq ? "equipped" : ""} ${unl ? "" : "locked"}" ${clickAttr}>`,
      `<div class="cos-item-top"><span class="cos-item-label ${pCls}">${it.icon ? it.icon + " " : ""}${escapeHtml(it.label)}</span>`,
      `<span class="cos-item-tag">${tagTxt}</span></div>${bannerSwatch}</button>`
    ].join("");
  }).join("");

  const customBannerStudioHtml = profileCosmeticTab === "banners" ? renderCustomBannerStudio(lvl, p) : "";

  const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
  const anilistRowHtml = !anilistUser
    ? `<div class="profile-inline-row"><input type="text" id="anilist-client-id-input" placeholder="AniList OAuth Client ID" value="${escapeHtml(ANILIST_CLIENT_ID)}"/><button type="button" onclick="startAniListOAuth()">Connect</button></div>`
    : "";

  body.innerHTML = [
    `<div class="profile-card-preview">`,
    renderProfileBannerBg(p),
    `<div class="profile-card-main"><div class="profile-identity">`,
    `<div class="profile-avatar-wrap ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
    `<div class="profile-name-block"><div class="profile-name-row">`,
    `<div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</div>`,
    `${renderTitleBadge(p, "pc-title-pill")}</div>`,
    `<div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div></div></div>`,
    `<div style="display:flex;gap:.45rem;flex-wrap:wrap;">`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .72rem;" onclick="copyUserProfileLink('${escapeHtml(supabaseUser.id)}')">🔗 Share Profile</button>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .78rem;" onclick="closeProfileModal();switchTab('LEADERBOARD');">🏆 Ranks</button>`,
    `</div></div>`,
    `<div class="xp-bar-box"><div class="xp-bar-labels"><span>Level ${lvl}</span>`,
    `<span>${(xp - cur).toLocaleString()} / ${(nxt - cur).toLocaleString()} XP to Lv ${lvl + 1}</span></div>`,
    `<div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div></div></div>`,
    `<div class="profile-edit-grid"><div class="profile-field">`,
    `<label for="profile-display-name">Display Name (1–28 characters)</label>`,
    `<input type="text" id="profile-display-name" maxlength="28" value="${escapeHtml(name)}"/></div>`,
    `<button type="button" onclick="saveProfileDisplayName()">Save Name</button></div>`,
    `<div class="setting-row"><div><div class="setting-label">🌐 Public Profile &amp; Leaderboard Visibility</div>`,
    `<div class="setting-sub">Allow other viewers to view your profile card and rank</div></div>`,
    `<button type="button" class="secondary" onclick="toggleProfilePublic()">${p.is_public !== false ? "Public: ON" : "Public: OFF"}</button></div>`,
    `<div class="cosmetic-section"><div class="cosmetic-tabs">`,
    tabs.map(([k, l]) => `<button type="button" class="cos-tab ${profileCosmeticTab === k ? "active" : ""}" onclick="switchProfileCosmeticTab('${k}')">${l}</button>`).join(""),
    `</div><div class="cosmetic-grid">${itemsHtml}</div>${customBannerStudioHtml}</div>`,
    `<div class="setting-row" style="flex-direction:column;align-items:stretch;">`,
    `<div style="display:flex;justify-content:space-between;align-items:center;gap:.75rem;">`,
    `<div><div class="setting-label">🔗 AniList Auto-Sync (Optional)</div>`,
    `<div class="setting-sub">${anilistUser ? `Connected as ${escapeHtml(anilistUser.name)} — syncs at 82% watched` : "Connect AniList to auto-update episode progress"}</div></div>`,
    anilistUser ? `<button type="button" class="secondary" onclick="disconnectAniList()">Disconnect</button>` : "",
    `</div>${anilistRowHtml}</div>`,
    `<div class="profile-footer-actions">`,
    p.is_dev ? `<button type="button" class="secondary" onclick="closeProfileModal();openDevModal();">🛠️ Open Dev Panel</button>` : `<span></span>`,
    `<button type="button" class="secondary" onclick="signOutSupabase()">Sign Out</button></div>`
  ].join("");
}

async function saveProfileDisplayName() {
  const clean = ($("profile-display-name")?.value || "").trim().slice(0, 28);
  if (!clean) return pushToast("Display name cannot be empty.");
  const { data, error } = await supabaseClient.from("profiles").update({ display_name: clean }).eq("id", supabaseUser.id).select("*").single();
  if (error) return pushToast("Failed to update name: " + escapeHtml(error.message));
  supabaseProfile = data;
  updateAuthUI();
  renderProfileModal();
  pushToast("✓ Display name updated!");
}

async function toggleProfilePublic() {
  const next = !(supabaseProfile?.is_public !== false);
  const { data, error } = await supabaseClient.from("profiles").update({ is_public: next }).eq("id", supabaseUser.id).select("*").single();
  if (error) return pushToast("Failed to update visibility: " + escapeHtml(error.message));
  supabaseProfile = data;
  renderProfileModal();
  pushToast(next ? "🌐 Profile is now public!" : "🔒 Profile set to private.");
}

async function equipCosmeticItem(cat, id) {
  const map = { titles: "title", nameColors: "name_color", nameEffects: "name_effect", avatarFrames: "avatar_frame", banners: "banner" };
  const { data, error } = await supabaseClient.rpc("equip_cosmetic", { p_category: map[cat] || cat, p_value: id });
  if (error) return pushToast("⚠️ " + escapeHtml(error.message));
  supabaseProfile = data || await loadOrCreateSupabaseProfile();
  updateAuthUI();
  renderProfileModal();
  if (currentTab === "LEADERBOARD") loadLeaderboard();
}

function copyUserProfileLink(uid) {
  const u = new URL(window.location.origin + window.location.pathname);
  u.searchParams.set("user", uid);
  navigator.clipboard?.writeText(u.toString())
    .then(() => pushToast("🔗 <strong>Profile link copied!</strong>"))
    .catch(() => pushToast(escapeHtml(u.toString())));
}

async function viewPublicProfile(uid, knownRank = null) {
  if (!uid) return;
  if (supabaseUser?.id === uid) return openProfileModal();
  const modal = $("public-profile-modal");
  const body = $("public-profile-body");
  modal.style.display = "flex";
  body.innerHTML = `<div class="loader">Loading viewer profile...</div>`;
  const cached = leaderboardCache.find((r) => r.id === uid);
  if (cached) renderPublicProfileCard(cached, knownRank);
  if (!isSupabaseConfigured()) return;
  try {
    const rows = await fetchProfilesRest(`id=eq.${encodeURIComponent(uid)}&limit=1`);
    const data = rows[0] || null;
    if (!data || data.is_public === false) {
      $("pub-profile-heading").textContent = "👤 Private or Unknown Profile";
      body.innerHTML = `<div class="loader">This profile is private or does not exist.</div>`;
      return;
    }
    const idx = leaderboardCache.findIndex((r) => r.id === data.id);
    renderPublicProfileCard(data, knownRank || (idx !== -1 ? idx + 1 : null));
  } catch (e) {
    if (!cached) body.innerHTML = `<div class="loader">Unable to load profile: ${escapeHtml(e.message)}</div>`;
  }
}

function renderPublicProfileCard(p, rank) {
  const xp = Number(p.xp) || 0;
  const lvl = levelFromXp(xp);
  const cur = xpForLevel(lvl);
  const nxt = xpForLevel(lvl + 1);
  const pct = Math.min(100, Math.max(0, Math.round(((xp - cur) / Math.max(1, nxt - cur)) * 100)));
  const name = p.display_name || "Viewer";
  const nv = getCustomNameVisuals(p);
  const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
  const bCss = cosmeticCss("banners", p.equipped_banner);
  $("pub-profile-heading").textContent = `👤 ${name}'s Profile`;
  const tObj = cosmeticLabel("titles", p.equipped_title);
  const cObj = cosmeticLabel("nameColors", p.equipped_name_color);
  const eObj = cosmeticLabel("nameEffects", p.equipped_name_effect);
  const fObj = cosmeticLabel("avatarFrames", p.equipped_avatar_frame);
  const bObj = cosmeticLabel("banners", p.equipped_banner);
  const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
  const hasCustomBanner = p.equipped_banner === "custom" && Boolean(getCustomBannerUrl(p));

  $("public-profile-body").innerHTML = [
    `<div class="profile-card-preview">${renderProfileBannerBg(p)}`,
    `<div class="profile-card-main"><div class="profile-identity">`,
    `<div class="profile-avatar-wrap ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
    `<div class="profile-name-block"><div class="profile-name-row">`,
    `<div class="pc-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</div>`,
    `${renderTitleBadge(p, "pc-title-pill")}`,
    rank ? `<span class="pc-title-pill" style="color:#fbbf24;border-color:rgba(251,191,36,.4);">🏆 Rank #${rank}</span>` : "",
    `</div><div class="pc-stats">Level ${lvl} • ${xp.toLocaleString()} XP • ${p.episodes_watched || 0} Episodes Watched</div></div></div>`,
    `<button type="button" class="secondary" style="font-size:.78rem;padding:.42rem .78rem;" onclick="copyUserProfileLink('${escapeHtml(p.id)}')">🔗 Share Link</button></div>`,
    `<div class="xp-bar-box"><div class="xp-bar-labels"><span>Level ${lvl}</span>`,
    `<span>${(xp - cur).toLocaleString()} / ${(nxt - cur).toLocaleString()} XP to Lv ${lvl + 1}</span></div>`,
    `<div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div></div></div>`,
    `<div><div class="label-sm" style="margin-bottom:.55rem;">✨ Equipped Loadout</div>`,
    `<div class="pub-loadout-grid">`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Title</span><span class="pub-loadout-v">${escapeHtml(p.custom_title?.trim() || (tObj ? `${tObj.icon || ""} ${tObj.label}` : "Newcomer"))}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Color</span><span class="pub-loadout-v ${nv.css}" style="${nv.style}">${escapeHtml(p.custom_name_color?.trim() ? "Custom Owner Palette" : (cObj?.label || "Default"))}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Name Effect</span><span class="pub-loadout-v">${escapeHtml(eObj?.label || "None")}</span></div>`,
    `<div class="pub-loadout-card"><span class="pub-loadout-k">Avatar Frame</span><span class="pub-loadout-v">${escapeHtml(fObj?.label || "None")}</span></div>`,
    `<div class="pub-loadout-card" style="grid-column:1/-1;"><span class="pub-loadout-k">Profile Banner</span>`,
    `<div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-top:.2rem;">`,
    `<span class="pub-loadout-v">${escapeHtml(hasCustomBanner ? "✨ Custom Banner" : (bObj?.label || "Sunset Drift"))}</span>`,
    `<span class="cos-banner-swatch ${hasCustomBanner ? "" : bCss}" style="width:120px;height:18px;margin:0;${hasCustomBanner ? "background:linear-gradient(90deg,var(--accent),#ec4899);" : ""}"></span></div></div>`,
    `</div></div>`
  ].join("");
}
const closePublicProfileModal = () => { $("public-profile-modal").style.display = "none"; };

function handleLeaderboardPlayerSearch(q) {
  clearTimeout(lbSearchTimer);
  lbSearchTimer = setTimeout(() => loadLeaderboard((q || "").trim()), 280);
}

async function loadLeaderboard(filter = "") {
  const listEl = $("lb-list");
  const meSlot = $("lb-me-slot");
  if (!listEl) return;
  if (!isSupabaseConfigured()) {
    meSlot.innerHTML = "";
    listEl.innerHTML = `<div class="loader">Connect Supabase in <code>app.js</code> to enable the Global XP Leaderboard.</div>`;
    return;
  }
  listEl.innerHTML = `<div class="loader">${filter ? `Searching players matching "${escapeHtml(filter)}"...` : "Loading global rankings..."}</div>`;
  try {
    const f = filter ? `&display_name=ilike.*${encodeURIComponent(filter)}*` : "";
    let rows = [];
    try {
      rows = await fetchProfilesRest(`is_public=eq.true${f}&order=xp.desc&limit=50`);
    } catch {
      rows = (await fetchProfilesRest(`${filter ? `display_name=ilike.*${encodeURIComponent(filter)}*&` : ""}order=xp.desc&limit=50`))
        .filter((r) => r.is_public !== false);
    }
    if (!filter) leaderboardCache = rows || [];
    if (supabaseUser && supabaseProfile) {
      const idx = leaderboardCache.findIndex((r) => r.id === supabaseUser.id);
      meSlot.innerHTML = [
        `<div class="lb-me-card"><div><strong>Your Standing:</strong> ${idx !== -1 ? `#${idx + 1}` : "Unranked"} • Level ${levelFromXp(supabaseProfile.xp)} (${(supabaseProfile.xp || 0).toLocaleString()} XP)</div>`,
        `<button type="button" class="secondary" style="padding:.35rem .7rem;font-size:.78rem;" onclick="openProfileModal()">Customize Card</button></div>`
      ].join("");
    } else {
      meSlot.innerHTML = [
        `<div class="lb-me-card"><div>Sign in to track your XP and appear on the Global Leaderboard.</div>`,
        `<button type="button" style="padding:.35rem .75rem;font-size:.78rem;" onclick="openAuthModal()">Sign In</button></div>`
      ].join("");
    }
    if (!rows.length) {
      listEl.innerHTML = `<div class="loader">${filter ? `No public players found matching "${escapeHtml(filter)}".` : "No public profiles ranked yet — watch an episode to claim #1!"}</div>`;
      return;
    }
    listEl.innerHTML = rows.map((p, i) => {
      const gIdx = leaderboardCache.findIndex((r) => r.id === p.id);
      const rank = gIdx !== -1 ? gIdx + 1 : i + 1;
      const isMe = Boolean(supabaseUser && p.id === supabaseUser.id);
      const xp = Number(p.xp) || 0;
      const name = p.display_name || "Viewer";
      const nv = getCustomNameVisuals(p);
      const ef = cosmeticCss("nameEffects", p.equipped_name_effect);
      const rankBadge = rank === 1 ? "🥇 #1" : (rank === 2 ? "🥈 #2" : (rank === 3 ? "🥉 #3" : `#${rank}`));
      const avatarHtml = p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt=""/>` : escapeHtml(name[0].toUpperCase());
      return [
        `<div class="lb-row clickable ${isMe ? "is-me" : ""}" onclick="viewPublicProfile('${escapeHtml(p.id)}',${rank})">`,
        `<div class="lb-rank ${rank <= 3 ? `top-${rank}` : ""}">${rankBadge}</div>`,
        `<div class="lb-avatar ${cosmeticCss("avatarFrames", p.equipped_avatar_frame)}">${avatarHtml}</div>`,
        `<div class="lb-info"><div class="lb-name-line">`,
        `<span class="lb-name ${nv.css} ${ef}" style="${nv.style}">${escapeHtml(name)}</span>`,
        `${renderTitleBadge(p, "lb-title-pill")}`,
        isMe ? `<span class="lb-title-pill" style="color:var(--accent);border-color:var(--accent);">You</span>` : "",
        `</div><div class="lb-sub">${p.episodes_watched || 0} episodes watched • <span class="lb-view-hint">View Profile →</span></div></div>`,
        `<div class="lb-xp-col"><div class="lb-lvl-badge">Lv ${levelFromXp(xp)}</div>`,
        `<div class="lb-xp-val">${xp.toLocaleString()} XP</div></div></div>`
      ].join("");
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Unable to load leaderboard (${escapeHtml(e.message)}).<br/><button style="margin-top:.65rem;" onclick="loadLeaderboard()">Retry</button></div>`;
  }
}

function openDevModal() {
  if (!supabaseUser || !supabaseProfile) {
    pushToast("<strong>Sign in first</strong> to open the Dev Panel.");
    return openAuthModal();
  }
  // Authorization is enforced server-side by dev_update_profile(), which checks
  // profiles.is_dev. This guard only stops the panel opening for non-developers.
  // There is deliberately no client-side secret.
  if (supabaseProfile.is_dev !== true) {
    pushToast("<strong>Unauthorized:</strong> the Dev Panel is limited to verified developer accounts.");
    return;
  }
  const p = supabaseProfile;
  const xp = Number(p.xp) || 0;
  const hex = (p.custom_name_color || "").match(/#[0-9a-f]{6}/gi) || [];
  $("dev-xp-input").value = xp;
  $("dev-level-input").value = levelFromXp(xp);
  $("dev-eps-input").value = Number(p.episodes_watched) || 0;
  $("dev-title-input").value = p.custom_title || "";
  $("dev-use-custom-color").checked = hex.length > 0;
  $("dev-color-1").value = hex[0] || "#fbbf24";
  $("dev-use-gradient").checked = hex.length > 1;
  $("dev-color-2").value = hex[1] || "#ec4899";
  $("dev-modal").style.display = "flex";
}

const closeDevModal = () => { $("dev-modal").style.display = "none"; };
const syncDevLevelFromXp = () => { $("dev-level-input").value = levelFromXp(Math.max(0, parseInt($("dev-xp-input").value, 10) || 0)); };
const syncDevXpFromLevel = () => { $("dev-xp-input").value = Math.pow(Math.max(1, parseInt($("dev-level-input").value, 10) || 1) - 1, 2) * 100; };
const addDevXp = (d) => {
  $("dev-xp-input").value = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0) + d;
  syncDevLevelFromXp();
};
const setDevLevel = (l) => {
  $("dev-level-input").value = l;
  syncDevXpFromLevel();
};
const setDevColorPreset = (c1, c2) => {
  $("dev-use-custom-color").checked = true;
  $("dev-color-1").value = c1;
  $("dev-use-gradient").checked = Boolean(c2);
  if (c2) $("dev-color-2").value = c2;
};

async function saveDevProfile() {
  if (!supabaseClient || !supabaseUser) return;
  const xp = Math.max(0, parseInt($("dev-xp-input").value, 10) || 0);
  const eps = Math.max(0, parseInt($("dev-eps-input").value, 10) || 0);
  const title = $("dev-title-input").value.trim() || null;
  const color = $("dev-use-custom-color").checked
    ? ($("dev-use-gradient").checked ? `linear-gradient(90deg, ${$("dev-color-1").value}, ${$("dev-color-2").value})` : $("dev-color-1").value)
    : null;
  try {
    const { data, error } = await supabaseClient.rpc("dev_update_profile", {
      p_xp: xp,
      p_episodes_watched: eps,
      p_custom_title: title,
      p_custom_name_color: color
    });
    if (error) throw error;
    if (data) supabaseProfile = data;
    updateAuthUI();
    if (currentTab === "LEADERBOARD") loadLeaderboard();
    closeDevModal();
    pushToast("<strong>🛠️ Owner Dev Panel updated!</strong>");
  } catch (e) {
    pushToast(`<strong>Dev update blocked:</strong> ${escapeHtml(e.message)}`);
  }
}

function togglePlayerFullscreen() {
  const wrap = $("player-wrapper");
  const video = $("hls-video");
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    if (exit) { try { const p = exit.call(document); p?.catch?.(() => {}); } catch {} }
    return;
  }
  // iOS Safari has no element fullscreen — it can only fullscreen the video element.
  if (currentServerType === "api" && video && video.style.display !== "none"
      && typeof video.webkitEnterFullscreen === "function" && !wrap?.requestFullscreen) {
    try { video.webkitEnterFullscreen(); return; } catch {}
  }
  const req = wrap?.requestFullscreen || wrap?.webkitRequestFullscreen;
  if (req) { try { const p = req.call(wrap); p?.catch?.(() => {}); } catch {} }
}

function showSeekFeedback(text) {
  const pill = $("seek-feedback-pill");
  if (!pill) return;
  pill.textContent = text;
  pill.classList.add("show");
  clearTimeout(pill._t);
  pill._t = setTimeout(() => pill.classList.remove("show"), 650);
}

// Double-tap the left/right third of the player to jump ±10 seconds.
function initPlayerTouchGestures() {
  const wrap = $("player-wrapper");
  if (!wrap || wrap.dataset.touchBound) return;
  wrap.dataset.touchBound = "1";
  let lastTapTime = 0;
  let lastTapSide = "";
  wrap.addEventListener("touchend", (e) => {
    if (currentServerType !== "api" || !currentAnime || e.touches.length > 0) return;
    const video = $("hls-video");
    if (!video || video.style.display === "none" || !video.duration) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const rect = wrap.getBoundingClientRect();
    const relX = (touch.clientX - rect.left) / Math.max(1, rect.width);
    const side = relX < 0.35 ? "left" : (relX > 0.65 ? "right" : "");
    if (!side) return;
    const now = Date.now();
    if (now - lastTapTime < 300 && lastTapSide === side) {
      e.preventDefault();
      const delta = side === "left" ? -10 : 10;
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
      showSeekFeedback(delta < 0 ? "⏪ -10s" : "⏩ +10s");
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      lastTapSide = side;
    }
  }, { passive: false });
}

// Loads the full media record so a schedule row opens the real player view
// (same pattern checkDeepLinkOnLoad uses).
async function openAnimeById(id, ep = 1) {
  const animeId = Number(id);
  if (!Number.isInteger(animeId) || animeId <= 0) return;
  try {
    const data = await fetchAniList(`query($id:Int){Media(id:$id,type:ANIME){${MEDIA_FIELDS}}}`, { id: animeId });
    if (data?.Media) openAnime(data.Media, Math.max(1, parseInt(ep, 10) || 1));
  } catch {}
}

async function initSidebarSchedule(dayOffset = 0) {
  const daysEl = $("sched-mini-days");
  const listEl = $("sched-mini-list");
  if (!daysEl || !listEl) return;

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  daysEl.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label = i === 0 ? "Today" : dayNames[d.getDay()];
    return `<button type="button" class="sched-mini-day ${i === dayOffset ? "active" : ""}" onclick="initSidebarSchedule(${i})">${label}</button>`;
  }).join("");

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);

  try {
    const data = await fetchAniList(`
      query ($s: Int, $e: Int) {
        Page(page: 1, perPage: 7) {
          airingSchedules(airingAt_greater: $s, airingAt_lesser: $e, sort: TIME) {
            airingAt
            episode
            media {
              id
              idMal
              isAdult
              title { romaji english }
              coverImage { medium large }
            }
          }
        }
      }
    `, { s: Math.floor(start.getTime() / 1000), e: Math.floor(end.getTime() / 1000) });

    const items = (data?.Page?.airingSchedules || []).filter((x) => x?.media && !x.media.isAdult);
    if (!items.length) {
      listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;padding:0.4rem 0;">No scheduled releases for this day.</div>`;
      return;
    }
    listEl.innerHTML = items.map((item) => {
      const m = item.media;
      const title = escapeHtml(m.title?.english || m.title?.romaji || "Untitled");
      const time = new Date(item.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const epNum = Number(item.episode) || 1;
      return `
        <div class="sched-mini-row" onclick="openAnimeById(${Number(m.id)}, ${epNum})">
          <span style="color:var(--muted);font-variant-numeric:tabular-nums;flex-shrink:0;">${escapeHtml(time)}</span>
          <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;">${title}</span>
          <span style="background:var(--accent-soft);color:var(--accent);padding:1px 6px;border-radius:6px;font-size:0.7rem;font-weight:700;flex-shrink:0;">EP ${epNum}</span>
        </div>
      `;
    }).join("");
  } catch {
    listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;">Unable to load schedule.</div>`;
  }
}

/* --------------------------------------------------------------------------
   Lite FX performance mode — trims shadows/transitions for low-end GPUs and
   TV boxes. Stored as `vexin_lite_fx` ("auto" | "on" | "off").
   -------------------------------------------------------------------------- */
let liteFxMode = localStorage.getItem("vexin_lite_fx") || "auto";

function applyLiteFxMode() {
  const isLowEnd =
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.body.classList.contains("tv-mode");
  const active = liteFxMode === "on" || (liteFxMode === "auto" && isLowEnd);
  document.body.classList.toggle("lite-fx", active);
  const btn = $("setting-litefx-btn");
  if (btn) btn.textContent = liteFxMode.toUpperCase();
}

function cycleLiteFxMode() {
  const order = ["auto", "on", "off"];
  liteFxMode = order[(order.indexOf(liteFxMode) + 1) % order.length];
  localStorage.setItem("vexin_lite_fx", liteFxMode);
  applyLiteFxMode();
}

/* --------------------------------------------------------------------------
   Rail drawer / sidebar collapse
   -------------------------------------------------------------------------- */
let _heroActiveLayer = "b"; // "b" so the first render writes into #hero-layer-a (already .active in markup → no first-paint flash)
let _currentNewsCat = "all";
let _cachedNewsItems = [];
let _showSpoilerTags = false;
let _lastDetailsMedia = null;

function toggleRailMoreDrawer() {
  const drawer = $("rail-more-drawer");
  const btn = $("rail-more-btn");
  if (!drawer) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

function toggleSidebarHidden(hide) {
  document.body.classList.toggle("sidebar-hidden", hide);
  localStorage.setItem("vexin_sidebar_hidden", hide ? "1" : "0");
  const fab = $("rail-show-fab");
  if (fab) fab.hidden = !hide;
}

/* --------------------------------------------------------------------------
   Anime Details view + chronologically ordered franchise strip
   -------------------------------------------------------------------------- */
// "ⓘ Details" button inside the player: remember what is playing, shut the
// player down cleanly (closePlayer() restores #player-section's inline
// display and clears currentAnime), then open the Details view for it.
function openCurrentAnimeDetails() {
  const anime = currentAnime;
  if (!anime?.id) return;
  closePlayer();
  openAnimeDetails(anime);
}

async function openAnimeDetails(anime) {
  if (!anime?.id) return;
  // Entering the Details view must not leave a stream playing (with audio)
  // behind it: setWatchingMode(false) only un-hides the catalog, and
  // #player-section's inline display is restored solely by closePlayer().
  if (currentAnime) closePlayer();
  switchTab("details");
  // The Details view is its own page: name it in the tab title and the
  // OG/Twitter tags. No episode is in context here, so this call sets only the
  // series-level metadata (closePlayer() has just reset the title to generic).
  updatePageMetadata(anime);
  _showSpoilerTags = false;
  const box = $("details-container");
  if (!box) return;
  box.innerHTML = `<div class="details-card">Loading anime details &amp; related seasons...</div>`;

  const query = `query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id idMal title { romaji english native } synonyms
      bannerImage coverImage { extraLarge large }
      description(asHtml: false) format episodes duration status season seasonYear
      startDate { year month day } averageScore genres
      studios(isMain: true) { nodes { name } }
      tags { name rank isMediaSpoiler }
      relations {
        edges {
          relationType
          node {
            id idMal type format episodes seasonYear
            startDate { year month day }
            title { romaji english native }
            bannerImage coverImage { extraLarge large }
          }
        }
      }
    }
  }`;

  try {
    const data = await fetchJsonWithTimeout(ANILIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables: { id: Number(anime.id) } })
    }, 12000);
    _lastDetailsMedia = data?.data?.Media || data?.Media || anime;
    renderAnimeDetailsHTML(_lastDetailsMedia);
  } catch {
    _lastDetailsMedia = anime;
    renderAnimeDetailsHTML(anime);
  }
}

function buildChronologicalFranchise(m) {
  const allowed = new Set(["PREQUEL", "SEQUEL", "PARENT", "SIDE_STORY", "SPIN_OFF", "ALTERNATIVE", "SUMMARY"]);
  const dateNum = (d, y) => ((d?.year || y || 9999) * 10000) + ((d?.month || 1) * 100) + (d?.day || 1);
  const items = [{
    id: m.id, idMal: m.idMal, title: m.title, format: m.format || "TV",
    seasonYear: m.seasonYear, startDate: m.startDate, episodes: m.episodes,
    bannerImage: m.bannerImage, coverImage: m.coverImage,
    relationType: "SEASON 1 / CURRENT", isCurrent: true
  }];
  const seen = new Set([m.id]);
  for (const edge of m.relations?.edges || []) {
    const n = edge?.node;
    if (!n || n.type !== "ANIME" || !allowed.has(edge.relationType) || seen.has(n.id)) continue;
    seen.add(n.id);
    items.push({ ...n, relationType: edge.relationType.replace("_", " "), isCurrent: false });
  }
  return items.sort((a, b) => dateNum(a.startDate, a.seasonYear) - dateNum(b.startDate, b.seasonYear));
}

function renderAnimeDetailsHTML(m) {
  const box = $("details-container");
  if (!box) return;
  const banner = sanitizeUrl(m.bannerImage) || sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "";
  const poster = sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "";
  const title = getDisplayTitle(m);
  const altTitles = [m.title?.romaji, m.title?.native, ...(m.synonyms || []).slice(0, 3)].filter(Boolean);
  const studios = (m.studios?.nodes || []).map((s) => s.name);
  const tags = (m.tags || []).slice().sort((a, b) => (b.rank || 0) - (a.rank || 0));
  const spoilerCount = tags.filter((t) => t.isMediaSpoiler).length;
  const franchise = buildChronologicalFranchise(m);
  const startStr = m.startDate?.year
    ? `${m.startDate.year}-${String(m.startDate.month || 1).padStart(2, "0")}-${String(m.startDate.day || 1).padStart(2, "0")}`
    : "TBA";

  box.innerHTML = `
    <div class="details-hero-banner" style="background-image:url('${banner.replace(/'/g, "%27")}')"></div>
    <div class="details-header-grid">
      <img class="details-poster" src="${escapeHtml(poster)}" alt="${escapeHtml(title)}" />
      <div>
        <h1 style="margin:0;font-size:1.85rem;">${escapeHtml(title)}</h1>
        <div class="details-subtitle">${escapeHtml(m.title?.romaji || "")}</div>
        <p style="color:#cbd5e1;font-size:0.9rem;line-height:1.55;">${escapeHtml((m.description || "No synopsis available.").replace(/<[^>]+>/g, ""))}</p>
        <div class="details-chips">
          ${(m.genres || []).map((g) => `<span class="details-chip">${escapeHtml(g)}</span>`).join("")}
        </div>
        <div class="hero-actions" style="margin-top:0.8rem;">
          <button class="primary" id="details-watch-btn">▶ Watch Now</button>
          <button class="secondary" id="details-list-btn">+ Add to List</button>
          <button class="secondary" onclick="switchTab('home')">← Back</button>
        </div>
        <div class="details-chips">
          <span class="details-chip">${escapeHtml(m.format || "TV")}</span>
          <span class="details-chip">${m.episodes || "?"} episodes</span>
          <span class="details-chip">${m.duration || 24} min</span>
          <span class="details-chip">${escapeHtml(m.status || "RELEASING")}</span>
          <span class="details-chip">${escapeHtml((m.season || "") + " " + (m.seasonYear || ""))}</span>
        </div>
      </div>
    </div>
    <div class="details-body-grid">
      <aside class="details-meta-sidebar">
        <div class="details-meta-item"><span>Type</span><strong>${escapeHtml(m.format || "ANIME")}</strong></div>
        <div class="details-meta-item"><span>Episodes</span><strong>${m.episodes || "?"}</strong></div>
        <div class="details-meta-item"><span>Duration</span><strong>${m.duration || 24} min</strong></div>
        <div class="details-meta-item"><span>Status</span><strong>${escapeHtml(m.status || "Unknown")}</strong></div>
        <div class="details-meta-item"><span>Start Date</span><strong>${startStr}</strong></div>
        <div class="details-meta-item"><span>Season</span><strong>${escapeHtml((m.season || "") + " " + (m.seasonYear || ""))}</strong></div>
        <a href="https://anilist.co/anime/${Number(m.id)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;color:var(--accent);">AniList ↗</a>
        ${m.idMal ? `<a href="https://myanimelist.net/anime/${Number(m.idMal)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;color:var(--accent);">MyAnimeList ↗</a>` : ""}
      </aside>
      <div>
        <div class="details-card">
          <h3 style="margin:0 0 0.5rem;font-size:0.95rem;">Alternative Titles</h3>
          <div class="details-chips">${altTitles.map((t) => `<span class="details-chip">${escapeHtml(t)}</span>`).join("")}</div>
          <h3 style="margin:0.9rem 0 0.5rem;font-size:0.95rem;">Studios</h3>
          <div class="details-chips">${(studios.length ? studios : ["TBA"]).map((s) => `<span class="details-chip">${escapeHtml(s)}</span>`).join("")}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.9rem;">
            <h3 style="margin:0;font-size:0.95rem;">Tags</h3>
            ${spoilerCount ? `<button class="secondary" style="font-size:0.75rem;padding:0.2rem 0.55rem;" onclick="toggleDetailsSpoilers()">${_showSpoilerTags ? "Hide" : "Show"} ${spoilerCount} spoiler tags</button>` : ""}
          </div>
          <div class="tag-pill-grid">
            ${tags.filter((t) => _showSpoilerTags || !t.isMediaSpoiler).slice(0, 22).map((t) => `<span class="tag-pill ${t.isMediaSpoiler ? "spoiler" : ""}">${escapeHtml(t.name)}<b>${t.rank}%</b></span>`).join("")}
          </div>
        </div>
        <div class="details-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;font-size:0.95rem;">📺 RELATED SEASONS &amp; SERIES</h3>
            <span style="font-size:0.75rem;color:#94a3b8;">${franchise.length} ENTRIES</span>
          </div>
          <div class="franchise-grid">
            ${franchise.map((f) => {
              const fBg = sanitizeUrl(f.bannerImage) || sanitizeUrl(f.coverImage?.extraLarge) || sanitizeUrl(f.coverImage?.large) || "";
              return `<div class="franchise-card ${f.isCurrent ? "current" : ""}" onclick="openAnimeDetails({id:${Number(f.id)}})">
                <div class="franchise-card-bg" style="background-image:url('${fBg.replace(/'/g, "%27")}')"></div>
                <div class="franchise-card-rel">${escapeHtml(f.relationType)}</div>
                <div class="franchise-card-title">${escapeHtml(getDisplayTitle(f))}</div>
                <div class="franchise-card-sub">${escapeHtml(f.format || "TV")} • ${f.seasonYear || "TBA"}</div>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>
    </div>`;

  const watchBtn = $("details-watch-btn");
  if (watchBtn) watchBtn.onclick = () => openAnime(m, 1);
  const listBtn = $("details-list-btn");
  if (listBtn) listBtn.onclick = () => {
    currentAnime = m;
    if (typeof toggleWatchlist === "function") toggleWatchlist();
  };
}

function toggleDetailsSpoilers() {
  _showSpoilerTags = !_showSpoilerTags;
  if (_lastDetailsMedia) renderAnimeDetailsHTML(_lastDetailsMedia);
}

/* --------------------------------------------------------------------------
   Live web & server status
   -------------------------------------------------------------------------- */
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
async function loadAnimeNewsFeed() {
  const grid = $("news-grid");
  if (!grid) return;

  const cached = readStoredJson(sessionStorage, "vexin_news_cache_v2", null, "array");
  if (cached?.length) {
    _cachedNewsItems = cached;
    return renderNewsGrid();
  }

  const releaseAnnouncements = [
    {
      id: "vexin-release", category: "Announcement",
      title: "VexinStream Live: Ad-Free Direct HLS, Franchise Strip & Performance Overhaul",
      excerpt: "Zero backdrop-filter GPU pass, instant live status telemetry, chronological franchise order, and AnimeGG direct HLS priority.",
      date: new Date().toISOString(), author: "VexinStream Team",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/269-0836966634.jpg",
      animeId: 269
    },
    {
      id: "vexin-guide-hls", category: "Community",
      title: "How to Watch Ad-Free on Any Browser with Auto HLS",
      excerpt: "VexinStream starts episodes in native Direct HLS automatically — 1080p playback without pop-up ads.",
      date: new Date(Date.now() - 86400000).toISOString(), author: "VexinStream Guide",
      image: "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-wf37VakJmZqs.jpg",
      animeId: 21
    }
  ];

  // Show the release notes immediately instead of a blank grid.
  _cachedNewsItems = [...releaseAnnouncements];
  renderNewsGrid();

  try {
    const query = `{
      Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: [TRENDING_DESC, POPULARITY_DESC], isAdult: false) {
          id status season seasonYear episodes
          title { english romaji }
          bannerImage coverImage { extraLarge large }
          description(asHtml: false)
          nextAiringEpisode { episode airingAt }
        }
      }
    }`;
    const json = await fetchJsonWithTimeout(ANILIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query })
    }, 10000);
    const mediaList = json?.data?.Page?.media || [];
    const dynamicNews = mediaList.map((m, i) => {
      const title = getDisplayTitle(m);
      const epInfo = m.nextAiringEpisode
        ? `Episode ${m.nextAiringEpisode.episode} airs ${new Date(m.nextAiringEpisode.airingAt * 1000).toLocaleDateString()}`
        : `${m.status || "RELEASING"} • ${m.season || ""} ${m.seasonYear || "TBA"}`;
      return {
        id: `ani-${m.id}`,
        category: m.nextAiringEpisode ? "Seasonal" : "Community",
        title: m.nextAiringEpisode ? `${title} — Episode ${m.nextAiringEpisode.episode} Broadcast Update` : `${title} Trending in ${m.seasonYear || "TBA"}`,
        excerpt: `${epInfo}. ${(m.description || "").replace(/<[^>]+>/g, "").slice(0, 120)}`,
        date: new Date(Date.now() - (i + 1) * 3600000 * 6).toISOString(),
        author: "AniList Seasonal",
        image: sanitizeUrl(m.bannerImage) || sanitizeUrl(m.coverImage?.extraLarge) || sanitizeUrl(m.coverImage?.large) || "",
        animeId: m.id
      };
    });
    if (dynamicNews.length) {
      _cachedNewsItems = [...releaseAnnouncements, ...dynamicNews];
      try { sessionStorage.setItem("vexin_news_cache_v2", JSON.stringify(_cachedNewsItems)); } catch {}
      renderNewsGrid();
    }
  } catch {}
}

function setNewsCategory(cat) {
  _currentNewsCat = cat;
  document.querySelectorAll("#news-cat-pills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
  renderNewsGrid();
}

// Placeholder for news thumbs whose upstream CDN image 404s (the release-note
// banner points at an AniList CDN file that can be retired without notice).
function newsImageFallback() {
  const box = document.createElement("div");
  box.className = "news-thumb-fallback";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="180" fill="#111524"/><g fill="none" stroke="#7c5cff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M96 50h32l10 15h86a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8V58a8 8 0 0 1 8-8Z"/><circle cx="160" cy="100" r="19"/></g><text x="160" y="158" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="17" font-weight="700" letter-spacing="2.5" fill="#8b93a7">VEXINSTREAM</text></svg>`;
  return box;
}

function renderNewsGrid() {
  const grid = $("news-grid");
  if (!grid) return;
  const q = ($("news-search-input")?.value || "").trim().toLowerCase();
  const sort = $("news-sort-select")?.value || "newest";
  const items = _cachedNewsItems
    .filter((n) => (_currentNewsCat === "all" || n.category === _currentNewsCat) && (!q || n.title.toLowerCase().includes(q) || (n.excerpt || "").toLowerCase().includes(q)))
    .sort((a, b) => (sort === "newest" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date)));

  if (!items.length) {
    grid.innerHTML = `<div class="loader">No news articles match this filter.</div>`;
    return;
  }
  grid.innerHTML = items.map((n) => `<article class="news-card" data-url="${escapeHtml(n.url || "")}" data-anime-id="${n.animeId ? Number(n.animeId) : ""}">
    <div class="news-thumb-wrap">
      ${n.image ? `<img src="${escapeHtml(n.image)}" alt="" loading="lazy" />` : ""}
      <span class="news-cat-badge">${escapeHtml(n.category)}</span>
    </div>
    <div class="news-card-body">
      <div class="news-card-title">${escapeHtml(n.title)}</div>
      <div class="news-card-excerpt">${escapeHtml(n.excerpt || "")}</div>
      <div class="news-card-footer"><span>${new Date(n.date).toLocaleDateString()}</span><span>${escapeHtml(n.author)}</span></div>
    </div>
  </article>`).join("");
  grid.querySelectorAll(".news-thumb-wrap img").forEach((img) => {
    img.addEventListener("error", () => { img.replaceWith(newsImageFallback()); }, { once: true });
  });
  grid.querySelectorAll(".news-card").forEach((el) => {
    el.onclick = () => {
      // Internal AniList-sourced cards open the in-app details view; external ones open a tab.
      const animeId = Number(el.dataset.animeId);
      if (Number.isInteger(animeId) && animeId > 0) return openAnimeDetails({ id: animeId });
      const u = el.dataset.url || "";
      if (u && u !== "#") window.open(u, "_blank", "noopener");
    };
  });
}

if (localStorage.getItem("vexin_sidebar_hidden") === "1") {
  toggleSidebarHidden(true);
}

(async function init() {
  fetch(`${ANIVEXA_API_URL}/`, { mode: "no-cors", cache: "no-store" }).catch(() => {});
  detectSupportedCodecs();
  applyLiteFxMode();
  initPlayerTouchGestures();
  initSidebarSchedule();
  await loadCatalogConfig();
  armStatusHeartbeat();
  syncOptimizerUI();
  applySavedAppearance();
  initMaturityPrompt();
  initFilterDropdowns();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  detectBrowserEnvironment();
  renderContinueWatching();
  await loadCatalog("TRENDING");
  initSupabase().then(() => handleAuthCallback()).catch(() => {});
  await checkDeepLinkOnLoad();
})();