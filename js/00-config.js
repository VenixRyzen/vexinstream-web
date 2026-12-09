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

