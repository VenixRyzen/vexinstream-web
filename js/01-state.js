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

