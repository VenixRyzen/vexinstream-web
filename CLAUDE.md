# CLAUDE.md — VexinStream

## Master Project Context, Design Philosophy, Feature Inventory & Development Roadmap

**Project:** VexinStream  
**Creator / Maintainer:** VenixRyzen  
**Project Nature:** Personal passion project (non-commercial)  
**Current Release:** `vexin-v1.3.2`  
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
| `index.html` | All markup: left rail (with animated `.rail-more-group`), decluttered header, hero, player, modals, views (details/news/status/guides/settings/credits), footer, mobile nav & More sheet |
| `styles.css` | Base styling: themes, rail, hero billboard, views, TV mode, Lite FX |
| `css/vexin-reanime-theme.css` | Obsidian surface system, liquid nav pill, News search/controls, week timeline, Guides, unified Settings, Credits hub, Avatar Crop Studio, responsive header/level protection & smooth rail More drawer |
| `app.js` | **Gone as of v1.2.5** — split into the 21 ordered `js/NN-*.js` chunks, then re-consolidated into 3 bundles as of v1.2.6. Do not recreate it; edit the bundle that owns the code |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | **All** core application logic, 3 combined classic scripts loaded in that order. Each bundle is a byte-exact concatenation of the former `js/NN-*.js` chunks it replaces. Order and grouping: §3.2.2 |
| `js/hls-tv-addon.js` | Classic script loaded *after* the bundles; overrides the HLS stream-kind/ranking helpers and adds TV Remote Mode. See §3.2.2 — it wins at runtime |
| `js/vexin-reanime-ui.js` | Classic deferred script loaded *after* the addon; renders the week timeline, expanded Guides, unified Settings & Preferences, Credits hub, 3D dice launcher, and custom hex palette |
| `catalog.json` | Provider definitions (`embedServers`, `apiServers`), genres, accent hex map, cosmetics |
| `sw.js` | Service worker. `CACHE_NAME` is the release cache-buster — bump it on every code edit |
| `manifest.json` | PWA manifest (install metadata, icons) |
| `supabase/schema.sql` | DB tables, RLS, column grants, RPCs — **the repo copy lags the live database** (§3.2.1) |

**How to place things.** Everything ships from the repository root. New JavaScript goes in `js/` **and** must be added to `sw.js`'s `STATIC_ASSETS` plus a `<script>` tag in `index.html`. New CSS goes in `styles.css` or `css/vexin-reanime-theme.css`. New providers must be added to **both** `catalog.json` and `js/app-core.js`'s `DEFAULT_CATALOG` (plus `VALID_ANIVEXA_PROVIDERS` for API providers) — they are validated for exact parity, so editing one alone silently breaks playback. Deployment is: commit, push, and (because `CACHE_NAME` changed) returning users clear the old shell on next load.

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
- **Use accurate canonical filenames only:** Always refer to files by their exact repository names (`index.html`, `styles.css`, `css/vexin-reanime-theme.css`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/app-core.js`, `js/app-player.js`, `js/app-account.js`, `js/hls-tv-addon.js`, `js/vexin-reanime-ui.js`). Never use numbered upload suffixes like `app7.js` or `CLAUDE_3.md`. The old `app.js` no longer exists — naming it sends the reader to a deleted file.

---

# 1. PROJECT IDENTITY & DESIGN PHILOSOPHY

VexinStream is a **personal passion project** created and maintained by **VenixRyzen**. It is **not** a commercial frontier web product, ad-monetized portal, or enterprise SaaS platform.

Every architectural, visual, and engineering decision should serve the project's core creative and technical pillars:

1. **Web Design & Aesthetic Craft:** Cinema-grade dark/light visual hierarchy inspired by modern anime platforms (such as Re:Anime), featuring full-bleed hero artwork with smooth directional vignettes, borderless rounded poster cards, curated discovery shelves, crisp typography, TV Big-Screen Remote Mode, and custom accent themes.
2. **Performance & Optimization:** Zero-build static delivery, lazy-loaded heavy media engines (`hls.js` and `dash.js` loaded only when needed), request deduplication, filtered single-provider Anivexa lookups, bounded `sessionStorage` caches with TTL eviction, and hardware-friendly playback on budget and TV devices.
3. **Multi-Source Server Support:** Resilience through redundancy—combining 26 Anivexa v2.3 direct HLS/DASH server entries across 13 active provider families with 11 curated third-party embed servers, automatic provider racing, and fallback chains.
4. **HLS, DASH & Connection Control:** Native browser playback powered by `HLS.js`, `DASH.js`, a hardened Cloudflare Worker `Referer` proxy, on-the-fly `.srt` to WebVTT subtitle conversion, stall recovery watchdogs, and connection-saver modes (`Auto`, `2G/3G Saver`, `Balanced`, `Max Quality`).
5. **Anime Discovery & Metadata:** Rich AniList GraphQL integration with Jikan fallback, airing schedules, sidebar release timetables, smart randomizer, maturity preferences, Continue Watching timestamps, My List, and optional AniList OAuth progress sync.
6. **Deep Personalization & Progression:** Account profiles with custom interactive Avatar Crop Studio, live duplicate-username protection, XP and leveling (`+50 XP` per episode, `1,500 XP/day` cap), 5 unlockable cosmetic slots (Titles, Name Colors, Name Effects, Avatar Frames, Banners), a Level 50+ Custom & Animated Banner Studio (`WebP`, `GIF`, `MP4`, `WebM` with pan/zoom crop), public profiles, and a global leaderboard.

---

# 2. IMPORTANT: READ THIS BEFORE MODIFYING ANYTHING

This document is the central source of project context for VexinStream. Any AI assistant, coding agent, or new session working on this repository must read this document completely before modifying project files.

VexinStream is an established, feature-rich application—not a blank prototype to be rebuilt from scratch. The objective is to refine, harden, optimize, and elevate the existing application while preserving all working functionality.

## 2.1 Non-negotiable development principles

1. **Version clarity first:** If the next version number is unclear, ask the user before making edits. Every time code is edited or added, bump `sw.js` (`CACHE_NAME`) and align version strings across `index.html`, `catalog.json`, and `CLAUDE.md`.
2. **Use exact filenames:** Always use canonical names (`index.html`, `styles.css`, `css/vexin-reanime-theme.css`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/...`), never suffixed snapshot names.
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
├── index.html                # Main semantic HTML shell, player, modals, navigation & views
├── catalog.json              # Canonical server definitions, genres, accent hex map & cosmetics
├── sw.js                     # Service worker for offline shell & smart asset caching (bump on every code edit)
├── styles.css                # Base themes, responsive layout, Re:Anime-style UI, TV Mode & cosmetics
├── manifest.json             # PWA manifest, icons, display & theme metadata
│
├── supabase/
│   └── schema.sql            # PostgreSQL tables, RLS policies, column grants & RPCs
│
├── css/
│   └── vexin-reanime-theme.css  # Obsidian surface system, liquid nav pill, News search, timeline, Guides, Settings, Credits, Avatar Crop Studio, responsive header & smooth rail drawer
│
└── js/
    ├── app-core.js           # Combined bundle 1 — config, state, utils, catalog-config, cosmetics, Supabase, app-shell (was 00-06)
    ├── app-player.js         # Combined bundle 2 — discovery, schedule-sandbox, player-shell, stream-utils, streaming, hls-player, navigation (was 07-13)
    ├── app-account.js        # Combined bundle 3 — account, Avatar Crop Studio, username checker, player-extras, rail-litefx, details, status, news, init (was 14-20)
    ├── hls-tv-addon.js       # TV Remote Mode, D-Pad nav, PWA install modal, HLS/ranking overrides
    └── vexin-reanime-ui.js   # Week schedule timeline, expanded Guides, unified Settings & Preferences, Credits hub, dice launcher, custom palette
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
| `index.html` | Semantic shell: rail (with `.rail-more-group`), header, hero billboard, player, modals, views (`#view-details`, `#view-news`, `#view-status`, `#view-guides`, `#view-settings`, `#view-credits`), footer, mobile nav & More sheet | Inline `onclick=` handlers; IDs are referenced directly from JS, so renaming an id breaks behaviour silently |
| `styles.css` | Themes (6 accents + dark/light), layout, rail, hero, details/news/status panels, TV mode, Lite FX | Later additions live at the end of the file and intentionally win by cascade order |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | Catalog, AniList/Jikan, player + HLS/DASH, XP, auth, Avatar Crop Studio, username checker, watchlist/history, views | 3 plain classic scripts loaded in that exact order. Top-level function declarations become window properties; top-level `let`/`const` share the global lexical scope |
| `js/hls-tv-addon.js` | Overrides `window.getStreamType`, `getStreamReferer`, `getActiveHlsProxy`, `rankAnivexaStreams`; adds TV Remote Mode, D-pad nav, install modal | Loaded after all 3 bundles, so its overrides win |
| `css/vexin-reanime-theme.css` | Obsidian surface system, liquid `#vexin-nav-pill`, News toolbar/search bar, week timeline, Guides, Settings, Credits hub, Avatar Crop Studio, responsive header/level protection, smooth rail More drawer, swatch and dice styling | Loaded after `styles.css`, so its rules win on equal specificity |
| `js/vexin-reanime-ui.js` | Global functions: `applyCustomPaletteHex`, `renderFastReanimeSchedule`, `renderGuidesView`, `renderSettingsView`, `renderCreditsView`, `toggleMobileMoreSheet`, `triggerRandomAnimeDice`, `initLiquidSidebar` | Loaded after the addon and deferred; drives `switchTab("guides"/"settings"/"credits")` branches and keeps `#vexin-nav-pill` synced on `switchTab()` |
| `catalog.json` | Provider lists + genres/accents/cosmetics, fetched at startup and used in place of `DEFAULT_CATALOG` | Must stay in exact parity with `DEFAULT_CATALOG.embedServers` / `.apiServers` and `VALID_ANIVEXA_PROVIDERS` in `js/app-core.js` |
| `sw.js` | Offline shell + network-first asset refresh | `CACHE_NAME` = cache buster; activation evicts only `/^vexin/i` caches |
| `manifest.json` | PWA identity | `id`, `scope`, `start_url`, `display` affect installability |
| `supabase/schema.sql` | DB tables, RLS, column grants, RPCs | Repo copy is dated; the live DB is ahead of it |

---

# 4. FEATURE HISTORY & CURRENT PROGRESS

## v1.3.2 (Current Release)

- **Header Declutter & Single Compact Install Button:** Removed the duplicate TV / App install button from the top header (relocated cleanly into the left rail's More drawer preserving `#tv-install-btn`), compacted `#header-install-btn` (icon-only below 1200px), and hid redundant desktop-rail items on narrower viewports.
- **Responsive Profile Level Badge Protection:** Prevented `.search-box` and `.nav-right` overflow on smaller monitors and laptops, locking `#auth-btn` avatar and level badge (`flex-shrink: 0`) while long display names gracefully truncate with ellipsis.
- **Smooth Animated Sidebar More Drawer:** Wrapped `#rail-more-drawer` above `#rail-more-btn` inside `.rail-more-group` using CSS Grid `0fr → 1fr` animation so the More button glides smoothly down to the bottom of the drawer and rotates its chevron 180deg to point upward to close, honoring Lite FX and `prefers-reduced-motion`.

## v1.3.1

- **Profile Picture Upload & Interactive Crop/Zoom Studio:** Added an interactive circular avatar cropper inside Profile & Cosmetics supporting JPG/PNG/WebP/GIF uploads, mouse & touch drag-to-pan, 100%–300% zoom, 512×512 WebP export to the Supabase `avatars` bucket, automatic cleanup of the user's previous avatar file, and Remove Current Photo.
- **Live Username Availability Checker:** Added real-time availability checks on Create Account and Profile Rename backed by `public.is_display_name_available(text)` + case-insensitive unique index, blocking account creation or rename with "Name already used".
- **Custom & Animated Banner Studio Gate Raised to Level 50:** Locked Custom & Animated Banner Studio below Level 50 (`CUSTOM_BANNER_UNLOCK_LEVEL = 50`) and normalized UI messaging to Level 50+.
- **Dev Panel Storage Maintenance:** Added 🧹 Scan & Clean Duplicate / Orphan Media in `#dev-modal`, calling `public.get_storage_cleanup_targets()` and deleting flagged orphan/duplicate objects via Supabase Storage API.

## v1.3.0

- **Anivexa API v2.3 Upgrade & Dead Server Cleanup:** Adopted filtered `/episodes/:provider/:anilistId?map=false` for single-provider and Auto HLS Stage 2 lookups (avoiding full-catalog scrapes); removed dead VidSrc.cc (`vidsrccc-sub`, `vidsrccc-dub`), retired AniWaves (`aniwaves-sub`, `aniwaves-dub`), AnimeHeaven (`animeheaven-sub`, `animeheaven-dub`), and sub-only MMani-Dub (`mmani-dub`). Now 11 Embed Servers and 26 Anivexa API entries across 13 active provider families.
- **New Credits Hub (`#view-credits`):** Added a dedicated Credits sidebar icon, mobile More sheet entry, footer link, and `#view-credits` view crediting Anivexa API v2.3, AniList GraphQL, Jikan (MyAnimeList), all 13 active direct providers, all 6 active embed providers, HLS.js / DASH.js, Supabase, Cloudflare Workers, and Render.
- **Unified Settings & Theme Fix:** Eliminated duplicate theme accent controls and double headers inside `#view-settings` (one single unified Theme & Accent Palette studio), routed header Settings directly to `#view-settings`, and updated the announcement banner to v1.3.0.
- **News & Announcements Polish:** Added v1.3.0 and v1.2.9 release announcements (with direct in-app tab navigation) and restyled the News toolbar, search bar (with search icon + obsidian focus ring), and sort selector.
- **Expanded Guides (`#view-guides`):** Expanded from 5 to 9 searchable, collapsible guides covering server selection, Anivexa cold starts, subtitles & Sub/Dub lock, Ad-Shield sandbox, data-saver/proxy controls, hotkeys & touch gestures, XP & Level 50 banners, AniList sync / Jikan fallback, and Weekly Schedule / TV Mode / PWA install.

## v1.2.9

- **Unified Settings & Preferences (`#view-settings`), Re:Anime Mobile Navigation Bar, Removed AnimeHeaven, and Jikan / MAL Fallback Fix:** Fixed POPULAR query (`filter=bypopularity`), added in-flight deduplication + 10-minute `sessionStorage` caching + 429/503 backoff retry, respected `maturityMode` (`sfw`, `isAdult`, `explicit_genres`), deduplicated by `mal_id`, and added AniList `idMal` resolution before playback/details.

## v1.2.6–v1.2.8

- Consolidated 21 `js/NN-*.js` chunks into `js/app-core.js`, `js/app-player.js`, and `js/app-account.js`; added 12s Auto HLS two-stage race ceiling (anikoto, mmani), `tryWorkingHlsFailover()`, Settlar/Cno IP-locked 403 fast-fail, and cross-origin `.vtt`/`.srt` WebVTT Blob conversion.

---

# 5. COMPLETE FEATURE INVENTORY (MUST PRESERVE)

All features listed below are active parts of VexinStream and must remain functional across all updates.

## 5.1 Application shell, navigation & aesthetics

- **Collapsible Left Icon Rail (Desktop):** Home (`resetHome()`), Search (focuses the header input), Random (`triggerRandomAnimeDice()`, falling back to `playRandomAnime()`), Schedule, Leaderboard, News, Status, Guides (`#view-guides`), Credits (`#view-credits`), Settings & Preferences (`#view-settings`), plus an animated bottom-sliding More drawer holding My List, TV Mode, TV/Mobile Install (`#tv-install-btn`), and Dev Panel (`#rail-dev-btn`, revealed only when `is_dev`). A hide control collapses it via `body.sidebar-hidden`; the floating `#rail-show-fab` restores it. Persisted in `vexin_sidebar_hidden`. A liquid `#vexin-nav-pill` slides behind the active item (`initLiquidSidebar()` + `switchTab()` hook).
- **Mobile Bottom Navigation Bar & More Sheet:** Bottom bar (Home, Schedule, My List, Profile, More) plus `#mobile-more-sheet` giving quick mobile access to Top Airing, Ranks, News, Status, Guides, Credits, Settings, Random, and TV Mode.
- **Unified Settings & Preferences View (`#view-settings`):** App & Content (Maturity Filter, Title Language, PWA Install, Sandbox Memory reset), Playback (Auto-Next, Direct HLS first), Display & Performance (Dark/Light Mode, TV Mode, Lite FX), Streaming & Proxy (Embed Ad-Shield default, Cloudflare HLS Proxy), and a single unified Theme & Accent Palette studio (8 presets + Custom Hex picker).
- **Credits & Providers View (`#view-credits`):** Categorized credits for Anivexa API v2.3, AniList GraphQL, Jikan (MyAnimeList), all 13 active direct providers, all 6 active embed providers, HLS.js / DASH.js, Supabase, Cloudflare Workers, and Render.
- **Lite FX performance mode:** settings toggle cycling AUTO / ON / OFF (`vexin_lite_fx`) that drops shadows and transitions for low-end GPUs; AUTO detects `deviceMemory`, `hardwareConcurrency`, `prefers-reduced-motion`, and TV mode.
- **Decluttered Sticky Top Header & Responsive Profile Level Badge:** Brand attribution, Brave browser badge, EN / JP title language toggle, 📺 TV Mode toggle, single compact PWA install button (`#header-install-btn`), Maturity filter selector, Settings & Preferences shortcut, dynamic Auth/Profile badge with protected avatar/level badge, and live Anime Search bar.
- **Announcement Strip:** Dismissible release banner with News & Credits shortcuts.
- **Themes & Personalization:** Dark & Light modes + 8 obsidian-neon accent presets + custom hex color picker.

## 5.2 Anime metadata, discovery & sync

- **AniList GraphQL + Jikan Fallback:** Titles (english, romaji, native, synonyms), cover/banner art, plain-text synopsis, episode count, duration, format, status, season year, score, genres, next airing countdown, 12s timeout + 1 retry (650ms delay), FNV-1a hashed `sessionStorage` cache, and deduplicated/cached Jikan v4 fallback with `idMal` resolution.
- **Hero Billboard:** up to 6 trending titles with a two-layer opacity-only crossfade, always-visible `<` / `>` arrows, dots, and WATCH NOW / DETAILS / + My List actions.
- **Anime Details view (`#view-details`):** full AniList record (with Jikan fallback rendering when AniList is offline) — banner, poster, synopsis, genres, studios, ranked tags with spoiler gating — plus a chronologically sorted franchise strip (prequels → current → sequels).
- **News view (`#view-news`):** release notes (v1.3.2, v1.3.1, v1.3.0, v1.2.9, Guides spotlight) paint immediately, then an AniList trending/airing feed fills the grid; obsidian search bar, category pills, and sort control.
- **Status view (`#view-status`):** live latency telemetry for the app, AniList, Jikan, Anivexa, Cloudflare proxy, and every active Direct HLS & Embed server, with 24-slot uptime bars persisted in `vexin_status_history`.
- **Guides view (`#view-guides`):** 9 searchable, collapsible guides with Expand/Collapse All toggle.
- **Top Trending Sidebar & Estimated Schedule:** Top 10 ranked list (NOW, AIRING, ALL-TIME) + 7-day SWR cached broadcast timeline.
- **Catalog Tabs & Filters:** TRENDING, AIRING, POPULAR, MOVIES, SCHEDULE, LEADERBOARD, WATCHLIST, SEARCH, filtered by Genre, Year, Format, Status, and Audio (Sub/Dub/All).
- **Continue Watching (`vexin_history`) & My List (`vexin_watchlist`):** Up to 20 resume entries with playback timestamp, duration bar, individual delete, and clear all.
- **Optional AniList OAuth (`vexin_anilist_*`):** Watch progress sync via `SaveMediaListEntry`.

## 5.3 Streaming engine, servers & player controls

**11 Embed Servers (`catalog.json`):** MegaPlay (Sub/Dub), Vidnest (Sub/Dub), AnimePahe Embed (Sub/Dub), VidLink Pro (Sub/Dub), MultiEmbed (Sub), ZokoAnime (Sub/Dub).

**26 Anivexa API v2.3 Server Entries (`catalog.json`):**

- Auto HLS (Best • Sub / Dub) parallel provider race (anikoto, mmani fast stage + filtered Stage 2 fallback wave)
- 13 active provider families: AnimeGG (direct-first), Anikoto, Reanime, AniHQ, PahE Anime (pahenime), MMani (Sub-only), AnimeSalt, KickAssAnime (kaa), AnimeDunya, AniZone, Ani.pm (anipm), AnimeNoSub (Raw), AnimeOnsen (DASH, Sub-only)

**Player Controls & Connection Modes:**

- SUB / DUB / ALL server filter, + More Servers expand/collapse, Prev/Next episode, episode grid with watched markers, Auto-Next toggle, diagnostics console (Logs).
- Playback speed (0.25x–2.0x), Quality cap (Auto, 1080p, 720p, 480p, 360p, 240p, 144p), Codec support check (AV1, HEVC, VP9, H.264), Connection modes (Auto, Ultra-Low Internet / 2G-3G Saver, Balanced, Max Quality), stall watchdog, keyboard shortcuts (Space, F, M, N, [, ]), TV D-pad remote keys, and mobile double-tap ±10s seek.

## 5.4 Supabase accounts, XP, cosmetics & Dev panel

- **Auth & Unique Usernames:** Email/password with live "Name already used" availability guard + Google OAuth (PKCE callback), auto-profile creation trigger (`handle_new_user`).
- **Profile Picture Crop/Zoom Studio:** Interactive circular pan/zoom cropper uploading 512×512 WebP to `avatars/<uid>/` and cleaning up old avatar files automatically.
- **XP & Leveling (`award_watch_xp`):** +50 XP per unique (`user_id`, `anime_id`, `episode_num`), level formula `floor(sqrt(xp / 100)) + 1`, server-enforced 1,500 XP/day UTC cap + 90s cooldown, and client-side UTC-day lock.
- **5 Cosmetic Slots (`equip_cosmetic`):** Titles, Name Colors, Name Effects, Avatar Frames, Preset Banners + Level 50+ Custom & Animated Banner Studio.
- **Leaderboard & Public Profiles:** Top 50 public profiles (`is_public = true`), search filter, rank display, and `?user=<uid>` deep links.
- **Owner / Developer Panel (`dev_update_profile` & `get_storage_cleanup_targets`):** Server-enforced via `profiles.is_dev = true`, including duplicate/orphan media scanner & cleaner.

---

# 6. DATABASE & CLOUDFLARE WORKER SPECIFICATIONS

## 6.1 Supabase PostgreSQL (`supabase/schema.sql`)

- **Tables:** `public.profiles` (with case-insensitive unique index `profiles_display_name_unique_ci`), `public.watch_xp_logs`.
- **RPCs:** `award_watch_xp`, `equip_cosmetic`, `dev_update_profile`, `is_display_name_available`, `get_storage_cleanup_targets`.
- **Row-Level Security & Column-Level Privileges:** Enabled on all tables; `REVOKE UPDATE ON public.profiles FROM authenticated;` `GRANT UPDATE (display_name, avatar_url, custom_banner_url, is_public, updated_at) ON public.profiles TO authenticated;`.
- **Storage Buckets:** `avatars` (2 MB max, images only, user manages `<uid>/`), `banners` & `profile-banners` (4 MB max, Level 50+ or `is_dev = true`), plus Dev delete policy for maintenance cleanup.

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

- [x] v1.3.2 Decluttered Header, Single Compact Install Button, Protected Level Badges & Smooth Bottom-Sliding Rail More Drawer
- [x] v1.3.1 Profile Picture Interactive Crop/Zoom Studio, Live "Name already used" Username Checker, Level 50 Banner Gate & Dev Media Cleanup
- [x] v1.3.0 Anivexa API v2.3 Filtered Lookups, Credits Hub (`#view-credits`), Expanded Guides, News Search Polish, Unified Settings/Themes & VidSrc/AniWaves/MMani-Dub Cleanup
- [x] v1.2.9 Unified Settings & Preferences, Re:Anime Mobile Nav, Jikan Fallback Fix & AnimeHeaven Removal
- [ ] Sync `supabase/schema.sql` in repo & verify banners storage RLS policy checks `level >= 50`
- [ ] Verify HLS, Avatar Crop Studio & TV Mode live on Render and Sony BRAVIA / Google TV
- [ ] Replace Inline HTML Event Handlers & Add CSP
- [ ] Pin Subresource Integrity (SRI) hashes on CDN scripts

---

Maintained by VenixRyzen — Personal Passion Project
