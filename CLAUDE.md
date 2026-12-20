# CLAUDE.md — VexinStream

## Master Project Context, Design Philosophy, Feature Inventory & Development Roadmap

**Project:** VexinStream  
**Creator / Maintainer:** VenixRyzen  
**Project Nature:** Personal passion project (non-commercial)  
**Current Release:** `vexin-v1.2.9`  
**Application Type:** Zero-build static web application / Progressive Web App (PWA)  
**Frontend Hosting:** Render (`https://vexinstream-web.onrender.com`)  
**Primary Frontend:** HTML, CSS, Vanilla JavaScript  
**Backend & Auth:** Supabase  
**Primary Metadata Provider:** AniList GraphQL (`https://graphql.anilist.co`)  
**Fallback Metadata Provider:** Jikan REST API (`https://api.jikan.moe/v4`)  
**Streaming Aggregator:** Anivexa API v2.3 (`https://anivexa-api-55v6.onrender.com`)  
**Streaming Playback:** HLS.js (`1.7.4`), DASH.js (`4.7.4`), HTML5 `<video>`, Multi-Source Iframe Embeds  
**Referer Proxy Worker:** Cloudflare Workers (`https://referercloudflarevexin.venix-ryzen.workers.dev`)

---

# 0. READ THIS FIRST — 60-SECOND ORIENTATION

**What this is.** VexinStream is a personal, non-commercial anime streaming web app. It is a **zero-build static frontend** — plain HTML, CSS and vanilla JavaScript, no bundler, no npm, no TypeScript. It is hosted on Render, uses **Supabase** for auth/XP/cosmetics, **AniList GraphQL** for metadata, **Anivexa** for stream resolution, and a **Cloudflare Worker** as a Referer proxy. There is no server of our own; every file you edit is shipped as-is.

**Where things live — canonical paths, use these exactly:**

| Path | Role |
|---|---|
| `index.html` | All markup: left rail, header, hero, player, modals, views (details/news/status/guides/settings-preferences), footer, mobile nav |
| `styles.css` | All styling: themes, rail, hero billboard, views, TV mode, Lite FX |
| `app.js` | **Gone as of v1.2.5** — split into the 21 ordered `js/NN-*.js` chunks, then re-consolidated into 3 bundles as of v1.2.6. Do not recreate it; edit the bundle that owns the code |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | **All** application logic, 3 combined classic scripts loaded in that order. Each bundle is a byte-exact concatenation of the former `js/NN-*.js` chunks it replaces, which together were byte-identical to the old `app.js`. Order and grouping: §3.2.2 |
| `js/hls-tv-addon.js` | Classic script loaded *after* the bundles; overrides the HLS stream-kind/ranking helpers and adds TV Remote Mode. See §3.2.2 — it wins at runtime |
| `catalog.json` | Provider definitions (`embedServers`, `apiServers`), genres, accent hex map, cosmetics |
| `sw.js` | Service worker. `CACHE_NAME` is the release cache-buster — bump it on every code edit |
| `manifest.json` | PWA manifest (install metadata, icons) |
| `supabase/schema.sql` | DB tables, RLS, column grants, RPCs — **the repo copy lags the live database** (§3.2.1) |

**How to place things.** Everything ships from the repository root. New JavaScript goes in `js/` **and** must be added to `sw.js`'s `STATIC_ASSETS` plus a `<script>` tag in `index.html`. New CSS goes in `styles.css`. New providers must be added to **both** `catalog.json` and `js/app-core.js`'s `DEFAULT_CATALOG` — they are validated for exact parity, so editing one alone silently breaks playback. Deployment is: commit, push, and (because `CACHE_NAME` changed) returning users clear the old shell on next load.

**The four rules that matter most:** (1) never remove or degrade a working feature; (2) never introduce a build step or framework; (3) bump `sw.js` `CACHE_NAME` on every code edit and keep the four version labels in step (§0); (4) verify against the real files — never from a summary, patch, or earlier session's claim.

**Read next:** §1 (identity & design), §3.2.2 (file responsibilities & runtime override order), §5 (full feature inventory — what must keep working), §7 (how to respond), §8 (done vs outstanding).

---

# 0.1 VERSION & CACHE-BUMP RULES

> **MANDATORY VERSIONING RULE:**  
> **If the target version is unclear, ask the user first and do NOT apply changes yet. Bump `sw.js` (`CACHE_NAME`) every single time code is edited or added.**

The release identifier is declared in exactly one place — the `Current Release` line at the top of this document — and mirrored into three others.

- **Bump `sw.js` (`CACHE_NAME`) on every code edit or addition.** Changing the cache name is what invalidates the old shell for returning users; nothing else is required.
- **Keep the labels in step.** When the version changes, update it **only** in these four places: the `Current Release` line at the top of this document, `sw.js` (`CACHE_NAME`), `catalog.json` (`"version"`), and the `index.html` announcement strip.
- **Do not write version numbers anywhere else.** No version strings in file comments, section headings, history tables, or URLs / query strings (`?v=…`). The cache name already busts stale assets, and version-stamped text goes stale the moment the version changes.
- **Never reuse a retired identifier.** The service worker activation handler evicts only this app's own caches (`keys.filter((k) => k !== CACHE_NAME && /^vexin/i.test(k))`), so any `vexin*` cache name is safe to retire.
- **Use accurate canonical filenames only:** Always refer to files by their exact repository names (`index.html`, `styles.css`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/app-core.js`, `js/app-player.js`, `js/app-account.js`, `js/hls-tv-addon.js`). Never use numbered upload suffixes like `app7.js` or `CLAUDE_3.md`. The old `app.js` no longer exists — naming it sends the reader to a deleted file.

---

# 1. PROJECT IDENTITY & DESIGN PHILOSOPHY

VexinStream is a **personal passion project** created and maintained by **VenixRyzen**. It is **not** a commercial frontier web product, ad-monetized portal, or enterprise SaaS platform.

Every architectural, visual, and engineering decision should serve the project's core creative and technical pillars:

1. **Web Design & Aesthetic Craft:** Cinema-grade dark/light visual hierarchy inspired by modern anime platforms (such as Re:Anime), featuring full-bleed hero artwork with smooth directional vignettes, borderless rounded poster cards, curated discovery shelves, crisp typography, TV Big-Screen Remote Mode, and custom accent themes.
2. **Performance & Optimization:** Zero-build static delivery, lazy-loaded heavy media engines (`hls.js` and `dash.js` loaded only when needed), request deduplication, bounded `sessionStorage` caches with TTL eviction, and hardware-friendly playback on budget and TV devices.
3. **Multi-Source Server Support:** Resilience through redundancy—combining 29 Anivexa direct HLS/DASH/MP4 server entries across 14 provider families with 13 curated third-party embed servers, automatic provider racing, and fallback chains.
4. **HLS, DASH & Connection Control:** Native browser playback powered by `HLS.js`, `DASH.js`, a hardened Cloudflare Worker `Referer` proxy, on-the-fly `.srt` to WebVTT subtitle conversion, stall recovery watchdogs, and connection-saver modes (`Auto`, `2G/3G Saver`, `Balanced`, `Max Quality`).
5. **Anime Discovery & Metadata:** Rich AniList GraphQL integration with Jikan fallback, airing schedules, sidebar release timetables, smart randomizer, maturity preferences, Continue Watching timestamps, My List, and optional AniList OAuth progress sync.
6. **Deep Personalization & Progression:** Account profiles, XP and leveling (`+50 XP` per episode, `1,500 XP/day` cap), 5 unlockable cosmetic slots (Titles, Name Colors, Name Effects, Avatar Frames, Banners), a Level 50+ Custom & Animated Banner Studio (`WebP`, `GIF`, `MP4`, `WebM` with pan/zoom crop), public profiles, and a global leaderboard.

---

# 2. IMPORTANT: READ THIS BEFORE MODIFYING ANYTHING

This document is the central source of project context for VexinStream. Any AI assistant, coding agent, or new session working on this repository must read this document completely before modifying project files.

VexinStream is an established, feature-rich application—not a blank prototype to be rebuilt from scratch. The objective is to refine, harden, optimize, and elevate the existing application while preserving all working functionality.

## 2.1 Non-negotiable development principles

1. **Version clarity first:** If the next version number is unclear, ask the user before making edits. Every time code is edited or added, bump `sw.js` (`CACHE_NAME`) and align version strings across `index.html`, `catalog.json`, and `CLAUDE.md`.
2. **Use exact filenames:** Always use canonical names (`index.html`, `styles.css`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/...`), never suffixed snapshot names.
3. Preserve all existing working features unless the project owner explicitly authorizes their removal.
4. Never replace a functioning feature with a placeholder, mock implementation, simplified stub, or fake success message.
5. Never assume a feature is unused simply because its implementation is detailed.
6. Inspect the actual source files before making changes, and inspect related files whenever a change affects cross-file behavior (HTML IDs, CSS classes, JS handlers, `catalog.json` schemas, `sw.js` cache lists, SQL RPC signatures, or Worker routes).
7. Do not invent database tables, RPC functions, API endpoints, configuration values, or existing functionality.
8. Do not claim a feature works, is secure, or has been tested unless there is concrete verification evidence.
9. Never silently discard existing user data, `localStorage` keys, `sessionStorage` keys, Supabase records, or uploaded files.
10. Prefer targeted, backward-compatible modifications over unnecessary rewrites.
11. When a feature or deployment step cannot be verified from the workspace alone, explicitly identify the limitation.
12. Never sacrifice security to preserve an insecure implementation.
13. If a security fix changes legacy behavior (such as removing hardcoded frontend secrets), preserve the legitimate owner workflow through server-verified authorization.
14. Do not expose secrets, access tokens, private credentials, service-role keys, or OAuth client secrets in frontend code, logs, or documentation.
15. Do not modify production database policies without inspecting existing schema definitions.

## 2.2 Project owner's technical workflow

The project owner directs the creative vision, design taste, feature goals, and testing feedback, while AI coding assistants handle code implementation, patches, SQL migrations, and Worker configurations.

Therefore:

- Explain technical concepts in clear, straightforward language.
- Provide complete files for files under 1,000 lines, and exact `FIND` → `REPLACE` patches for files of 1,000+ lines.
- Clearly specify which files need to be updated and any manual steps needed in Render, Supabase, or Cloudflare dashboards.
- Never hide unresolved bugs or deployment gaps behind jargon.

---

# 3. PROJECT ARCHITECTURE & VERIFIED FILE INVENTORY

## 3.1 Zero-build static architecture

VexinStream runs directly in the browser without a bundler or build step:

- **Allowed:** HTML5, CSS3, Vanilla JavaScript (including browser-native ES modules if modularized), JSON configuration, pinned CDN libraries (`hls.js`, `dash.js`, `@supabase/supabase-js`), external APIs, Supabase, and Cloudflare Workers.
- **Prohibited without explicit owner approval:** React, Vue, Angular, Next.js, Nuxt, Vite, Webpack, Parcel, TypeScript compilation pipelines, or mandatory Node.js build steps for the frontend.

## 3.2 Canonical repository file hierarchy

```text
VexinStream/
│
├── CLAUDE.md                 # Master project context, standards, status & roadmap
├── index.html                # Main semantic HTML shell, player, modals, navigation
├── catalog.json              # Canonical server definitions, genres, accent hex map & cosmetics
├── sw.js                     # Service worker for offline shell & smart asset caching (bump on every code edit)
├── styles.css                # Themes, responsive layout, Re:Anime-style UI, TV Mode & cosmetics
├── manifest.json             # PWA manifest, icons, display & theme metadata
│
├── supabase/
│   └── schema.sql            # PostgreSQL tables, RLS policies, column grants & RPCs
│
├── css/
│   └── vexin-reanime-theme.css  # Obsidian surface system, liquid nav pill, mobile bar, timeline, guides & settings styling
│
└── js/
    ├── app-core.js           # Combined bundle 1 — config, state, utils, catalog-config, cosmetics, Supabase, app-shell (was 00-06)
    ├── app-player.js         # Combined bundle 2 — discovery, schedule-sandbox, player-shell, stream-utils, streaming, hls-player, navigation (was 07-13)
    ├── app-account.js        # Combined bundle 3 — account, player-extras, rail-litefx, details, status, news, init (was 14-20)
    ├── hls-tv-addon.js       # TV Remote Mode, D-Pad nav, PWA install modal, HLS/ranking overrides
    └── vexin-reanime-ui.js   # Week schedule timeline, Guides view, Settings & Preferences view, dice launcher, custom palette
```

### 3.2.1 Authoritative file inventory

| File / Folder | Status |
|---|---|
| `CLAUDE.md`, `index.html`, `catalog.json`, `sw.js`, `styles.css`, `manifest.json` | Present |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | Present (all 3 precached in `sw.js`, all tagged in `index.html`) — consolidated 1:1 from the 21 `js/NN-*.js` chunks |
| `supabase/schema.sql` | Present — repo copy lags the live database |
| `js/hls-tv-addon.js`, `js/vexin-reanime-ui.js`, `css/vexin-reanime-theme.css` | Present (precached in `sw.js`) |
| `wrangler.jsonc`, `Referer.js` | Separate Cloudflare Worker deployment (not stored inside the static frontend repo) |
| `Anivexa-API/index.js` | Separate repository — Node.js streaming aggregator (VenixRyzen/Anivexa-API) deployed on Render as `anivexa-api-55v6.onrender.com` |

### 3.2.2 File responsibilities & runtime override order

| File | Responsibility | Notes that bite |
|---|---|---|
| `index.html` | Semantic shell: rail, header, hero billboard, player, modals, views, footer, mobile nav | Inline `onclick=` handlers; IDs are referenced directly from JS, so renaming an id breaks behaviour silently |
| `styles.css` | Themes (6 accents + dark/light), layout, rail, hero, details/news/status panels, TV mode, Lite FX | Later additions live at the end of the file and intentionally win by cascade order |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | Catalog, AniList/Jikan, player + HLS/DASH, XP, auth, watchlist/history, views | 3 plain classic scripts loaded in that exact order. Top-level function declarations become window properties; top-level `let`/`const` share the global lexical scope |
| `js/hls-tv-addon.js` | Overrides `window.getStreamType`, `getStreamReferer`, `getActiveHlsProxy`, `rankAnivexaStreams`; adds TV Remote Mode, D-pad nav, install modal | Loaded after all 3 bundles, so its overrides win |
| `css/vexin-reanime-theme.css` | Obsidian surface system, liquid `#vexin-nav-pill`, Re:Anime obsidian mobile bottom bar, week-timeline, Guides, Settings & Preferences, swatch and dice styling | Loaded after `styles.css`, so its rules win on equal specificity |
| `js/vexin-reanime-ui.js` | Global functions: `applyCustomPaletteHex`, `renderFastReanimeSchedule`, `renderGuidesView`, `renderSettingsView`, `triggerRandomAnimeDice`, `initLiquidSidebar` | Loaded after the addon and deferred; drives `switchTab("guides"/"settings")` branches |
| `catalog.json` | Provider lists + genres/accents/cosmetics, fetched at startup and used in place of `DEFAULT_CATALOG` | Must stay in exact parity with `DEFAULT_CATALOG.embedServers` / `.apiServers` in `js/app-core.js` |
| `sw.js` | Offline shell + network-first asset refresh | `CACHE_NAME` = cache buster; activation evicts only `/^vexin/i` caches |
| `manifest.json` | PWA identity | `id`, `scope`, `start_url`, `display` affect installability |
| `supabase/schema.sql` | DB tables, RLS, column grants, RPCs | Repo copy is dated; the live DB is ahead of it |

---

# 4. FEATURE HISTORY & CURRENT PROGRESS

## v1.2.9 (Current Release)

- **Unified Settings & Preferences (`#view-settings`):** Merged VexinStream Settings (PWA Install, Content & Maturity Filter, Anime Title Language, Per-Server Sandbox Memory, Dark/Light Appearance, Accent Swatches) above Preferences (Playback, Display & Performance, Streaming & Proxy, Advanced Color Palette) inside `#view-settings` instead of a separate popout modal, deduplicating shared controls and routing header ⚙️ directly to `#view-settings`.
- **Re:Anime Obsidian Mobile Navigation Bar:** Upgraded the mobile bottom bar to the Re:Anime obsidian design with SVG icons, active pill indicator, and an expandable mobile More sheet for News, Status, Guides, Leaderboard, Random, TV Mode, and Profile.
- **Removed AnimeHeaven:** Removed `animeheaven-sub` and `animeheaven-dub` from `catalog.json`, `js/app-core.js`, `js/app-player.js`, and `js/app-account.js` because upstream returns a commercial placeholder instead of anime episodes; preserved domain-level block in `isBlockedStreamHost()`.
- **Fixed Jikan / MAL Fallback:** Fixed POPULAR query (`filter=bypopularity`), added in-flight deduplication + 10-minute `sessionStorage` caching + 429/503 backoff retry, respected `maturityMode` (`sfw`, `isAdult`, `explicit_genres`), deduplicated by `mal_id`, removed fabricated 24 episode counts when unknown, applied active filters on fallback items, and added AniList `idMal` resolution before playback/details.

## v1.2.6–v1.2.8

- Consolidated 21 `js/NN-*.js` chunks into `js/app-core.js`, `js/app-player.js`, and `js/app-account.js`; added 12s Auto HLS two-stage race ceiling (anikoto, mmani), `tryWorkingHlsFailover()`, Settlar/Cno IP-locked 403 fast-fail, and cross-origin `.vtt`/`.srt` WebVTT Blob conversion.

---

# 5. COMPLETE FEATURE INVENTORY (MUST PRESERVE)

All features listed below are active parts of VexinStream and must remain functional across all updates.

## 5.1 Application shell, navigation & aesthetics

- **Collapsible Left Icon Rail (Desktop):** Home (`resetHome()`), Search (focuses the header input), Random (`triggerRandomAnimeDice()`, falling back to `playRandomAnime()`), Schedule, Leaderboard, News, Status, Guides (`#view-guides`), Settings & Preferences (`#view-settings`), plus a More (⌄) drawer holding My List, TV Mode, and Dev Panel (`#rail-dev-btn`, revealed only when `is_dev`). A hide control collapses it via `body.sidebar-hidden`; the floating `#rail-show-fab` restores it. Persisted in `vexin_sidebar_hidden`. A liquid `#vexin-nav-pill` slides behind the active item (`initLiquidSidebar()`).
- **Re:Anime Obsidian Mobile Navigation Bar:** Bottom obsidian bar with SVG icons, active accent indicator, and expandable More drawer for all secondary views, Profile, TV Mode, and Randomizer.
- **Unified Settings & Preferences View (`#view-settings`):** Top Settings section (Install VexinStream App, Content & Maturity Filter, Anime Title Language, Per-Server Sandbox Memory, Appearance Mode, Theme Accent Swatches) above Preferences (Playback, Display & Performance, Streaming & Proxy, Advanced Color Palette).
- **Lite FX performance mode:** settings toggle cycling AUTO / ON / OFF (`vexin_lite_fx`) that drops shadows and transitions for low-end GPUs; AUTO detects `deviceMemory`, `hardwareConcurrency`, `prefers-reduced-motion`, and TV mode.
- **Sticky Top Header:** Brand attribution, Brave browser badge, EN / JP title language toggle, 📺 TV Mode toggle, 📲 TV / App PWA install modal button, Maturity filter selector, Settings & Preferences shortcut, dynamic Auth/Profile badge, and live Anime Search bar.
- **Announcement Strip:** Dismissible release banner with Leaderboard shortcut.
- **Themes & Personalization:** Dark & Light modes + 6 accent themes (purple: `#7c5cff`, cyan: `#06b6d4`, crimson: `#ef4444`, emerald: `#10b981`, amber: `#f59e0b`, pink: `#ec4899`) + custom hex palette.

## 5.2 Anime metadata, discovery & sync

- **AniList GraphQL + Jikan Fallback:** Titles (english, romaji, native, synonyms), cover/banner art, plain-text synopsis, episode count, duration, format, status, season year, score, genres, next airing countdown, 12s timeout + 1 retry (650ms delay), FNV-1a hashed `sessionStorage` cache, and deduplicated/cached Jikan v4 fallback with `idMal` resolution.
- **Hero Billboard:** up to 6 trending titles with a two-layer opacity-only crossfade, always-visible `<` / `>` arrows, dots, and WATCH NOW / DETAILS / + My List actions.
- **Anime Details view (`#view-details`):** full AniList record (with Jikan fallback rendering when AniList is offline) — banner, poster, synopsis, genres, studios, ranked tags with spoiler gating — plus a chronologically sorted franchise strip (prequels → current → sequels).
- **News view (`#view-news`):** release notes paint immediately, then an AniList trending/airing feed fills the grid.
- **Status view (`#view-status`):** live latency telemetry for the app, AniList, Jikan, Anivexa and the Referer proxy, with 24-slot uptime bars persisted in `vexin_status_history`.
- **Top Trending Sidebar & Estimated Schedule:** Top 10 ranked list (NOW, AIRING, ALL-TIME) + 7-day broadcast timeline.
- **Catalog Tabs & Filters:** TRENDING, AIRING, POPULAR, MOVIES, SCHEDULE, LEADERBOARD, WATCHLIST, SEARCH, filtered by Genre, Year, Format, Status, and Audio (Sub/Dub/All).
- **Continue Watching (`vexin_history`) & My List (`vexin_watchlist`):** Up to 20 resume entries with playback timestamp, duration bar, individual delete, and clear all.
- **Optional AniList OAuth (`vexin_anilist_*`):** Watch progress sync via `SaveMediaListEntry`.

## 5.3 Streaming engine, servers & player controls

**13 Embed Servers (`catalog.json`):** MegaPlay (Sub/Dub), Vidnest (Sub/Dub), AnimePahe Embed (Sub/Dub), VidLink Pro (Sub/Dub), VidSrc.cc (Sub/Dub), MultiEmbed (Sub), ZokoAnime (Sub/Dub).

**29 Anivexa API v2.3 Server Entries (`catalog.json`):**

- Auto HLS (Best • Sub / Dub) parallel provider race (anikoto, mmani fast stage + fallback wave)
- 14 provider families: AnimeGG (direct-first), Anikoto, Reanime, AniHQ, PahE Anime (pahenime), Mmani, AnimeSalt, AniWaves, KickAssAnime (kaa), AnimeDunya, AniZone, Ani.pm (anipm), AnimeNoSub (Raw), AnimeOnsen (DASH)

**Player Controls & Connection Modes:**

- SUB / DUB / ALL server filter, + More Servers expand/collapse, Prev/Next episode, episode grid with watched markers, Auto-Next toggle, diagnostics console (Logs).
- Playback speed (0.25x–2.0x), Quality cap (Auto, 1080p, 720p, 480p, 360p, 240p, 144p), Codec support check (AV1, HEVC, VP9, H.264), Connection modes (Auto, Ultra-Low Internet / 2G-3G Saver, Balanced, Max Quality), stall watchdog, keyboard shortcuts (Space, F, M, N, [, ]), TV D-pad remote keys, and mobile double-tap ±10s seek.

## 5.4 Supabase accounts, XP, cosmetics & Dev panel

- **Auth:** Email/password + Google OAuth (PKCE callback), auto-profile creation trigger (`handle_new_user`).
- **XP & Leveling (`award_watch_xp`):** +50 XP per unique (`user_id`, `anime_id`, `episode_num`), level formula `floor(sqrt(xp / 100)) + 1`, server-enforced 1,500 XP/day UTC cap + 90s cooldown, and client-side UTC-day lock.
- **5 Cosmetic Slots (`equip_cosmetic`):** Titles, Name Colors, Name Effects, Avatar Frames, Preset Banners + Custom/Animated Banner Studio (Level 50+ / Dev).
- **Leaderboard & Public Profiles:** Top 50 public profiles (`is_public = true`), search filter, rank display, and `?user=<uid>` deep links.
- **Owner / Developer Panel (`dev_update_profile`):** Server-enforced via `profiles.is_dev = true`.

---

# 6. DATABASE & CLOUDFLARE WORKER SPECIFICATIONS

## 6.1 Supabase PostgreSQL (`supabase/schema.sql`)

- **Tables:** `public.profiles`, `public.watch_xp_logs`.
- **Row-Level Security & Column-Level Privileges:** Enabled on all tables; `REVOKE UPDATE ON public.profiles FROM authenticated;` `GRANT UPDATE (display_name, avatar_url, custom_banner_url, is_public, updated_at) ON public.profiles TO authenticated;`.
- **Storage Buckets (`banners`, `profile-banners`):** 4 MB max upload size; INSERT gated to `is_dev = true` or `level >= 50` with max 2 uploads per 24 hours.

## 6.2 Cloudflare Worker (`Referer.js` + `wrangler.jsonc`)

Validates destination `url` and optional `referer`, allows VexinStream origins and direct media/TV requests, rewrites `.m3u8` segments/keys/maps, caches media segments at the edge, and supports edge relay mode.

---

# 7. MANDATORY DEVELOPMENT WORKFLOW & RESPONSE FORMAT

- **Check Version First:** If the target version number is unclear or unspecified, ask the user and do not apply changes yet. Whenever editing or adding code, bump `sw.js` (`CACHE_NAME`) and keep `index.html`, `catalog.json`, and `CLAUDE.md` aligned.
- **Inspect:** Read `CLAUDE.md` and the actual canonical source files before editing.
- **File Size Output Rule:** Output full updated files for files under 1,000 lines, and exact `FIND` → `REPLACE` patches for files of 1,000+ lines.
- **Preserve:** Keep existing storage keys, database records, and working features intact.

---

# 8. CURRENT STATUS & REMAINING CHECKLIST

- [x] v1.2.9 Unified Settings & Preferences, Re:Anime Obsidian Mobile Bar, Jikan Fallback Fix & AnimeHeaven Removal
- [ ] Sync `supabase/schema.sql` in repo & verify `award_watch_xp` RPC live
- [ ] Verify HLS & TV Mode live on Render and Sony BRAVIA / Google TV
- [ ] Replace Inline HTML Event Handlers & Add CSP
- [ ] Pin Subresource Integrity (SRI) hashes on CDN scripts

---

Maintained by VenixRyzen — Personal Passion Project
