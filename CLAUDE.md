# CLAUDE.md — VexinStream
## Master Project Context, Design Philosophy, Feature Inventory & Development Roadmap

**Project:** VexinStream  
**Creator / Maintainer:** VenixRyzen  
**Project Nature:** Personal passion project (non-commercial)  
**Current Release:** `vexin-v1.2.6`  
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
| `index.html` | All markup: left rail, header, hero, player, modals, views (details/news/status), footer |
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
3. **Multi-Source Server Support:** Resilience through redundancy—combining 31 Anivexa direct HLS/DASH/MP4 server entries across 15 provider families with 13 curated third-party embed servers, automatic provider racing, and fallback chains.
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
- Provide complete files or exact `FIND` → `REPLACE` patches rather than vague instructions.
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
│   └── vexin-reanime-theme.css  # Obsidian surface system, liquid nav pill, timeline, guides & settings styling
│
└── js/
    ├── app-core.js           # Combined bundle 1 — config, state, utils, catalog-config, cosmetics, Supabase, app-shell (was 00-06)
    ├── app-player.js         # Combined bundle 2 — discovery, schedule-sandbox, player-shell, stream-utils, streaming, hls-player, navigation (was 07-13)
    ├── app-account.js        # Combined bundle 3 — account, player-extras, rail-litefx, details, status, news, init (was 14-20)
    ├── hls-tv-addon.js       # TV Remote Mode, D-Pad nav, PWA install modal, HLS/ranking overrides
    └── vexin-reanime-ui.js   # Week schedule timeline, Guides view, Preferences view, dice launcher, custom palette
```

_(Note: uploaded workspace snapshots sometimes arrive with version suffixes in their filenames — always map them to the canonical names above.)_

### 3.2.1 Authoritative file inventory

| File / Folder | Status |
|---|---|
| `CLAUDE.md`, `index.html`, `catalog.json`, `sw.js`, `styles.css`, `manifest.json` | **Present** |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | **Present** (all 3 precached in `sw.js`, all tagged in `index.html`) — this is the whole of the former `app.js`, first sliced into 21 `js/NN-*.js` chunks (v1.2.5) and then consolidated 1:1 into these 3 bundles (v1.2.6) with no code change. `app.js` itself is **gone**; do not recreate it |
| `supabase/schema.sql` | **Present** — its own header is dated and still lags the live database, which has additive limits the file does not yet reflect |
| `js/hls-tv-addon.js`, `js/vexin-reanime-ui.js`, `css/vexin-reanime-theme.css` | **Present** (precached in `sw.js`) |
| `js/security.js`, `js/player.js`, `js/cloud.js` | **Not started** — the old planned split is superseded by the 21 ordered chunks, themselves now merged into the 3 bundles above; those three names are not used |
| `wrangler.jsonc`, `Referer.js` | Separate Cloudflare Worker deployment (not stored inside the static frontend repo) |
| `Anivexa-API/index.js` | **Separate repository** — the Node.js streaming aggregator (`VenixRyzen/Anivexa-API`) deployed on Render as `anivexa-api-55v6.onrender.com`. Not present in this static frontend workspace, so its source cannot be inspected or verified from here. |

### 3.2.2 File responsibilities & runtime override order

| File | Responsibility | Notes that bite |
|---|---|---|
| `index.html` | Semantic shell: rail, header, hero billboard, player, modals, views, footer, mobile nav | ~114 inline `onclick=` handlers; IDs are referenced directly from JS, so renaming an `id` breaks behaviour silently |
| `styles.css` | Themes (6 accents + dark/light), layout, rail, hero, details/news/status panels, TV mode, Lite FX | Later additions live at the **end** of the file and intentionally win by cascade order — append new rules there |
| `js/app-core.js`, `js/app-player.js`, `js/app-account.js` | Catalog, AniList/Jikan, player + HLS/DASH, XP, auth, watchlist/history, views — the former `app.js`, now in 3 bundles | 3 plain classic scripts loaded in that exact order. Each bundle is a byte-exact concatenation of the `js/NN-*.js` chunks it replaces (app-core = 00-06, app-player = 07-13, app-account = 14-20); together they remain byte-identical to the old `app.js`. Top-level `function` declarations still become `window` properties (so the addon can override them); top-level `let`/`const` land in the **shared global lexical scope**, so the bundles read each other's bindings. **Hoisting does not cross the script boundaries** — a top-level call in an earlier bundle to a function declared in a *later* bundle would throw, so new code goes in the bundle that owns it, never in an earlier one |
| `js/hls-tv-addon.js` | Overrides `window.getStreamType`, `getStreamReferer`, `getActiveHlsProxy`, `rankAnivexaStreams`; adds TV Remote Mode, D-pad nav, install modal | **Loaded after all 3 bundles, so its overrides win.** Any change to stream ranking/kind detection must go here, not in `js/app-player.js` — editing that copy has no runtime effect. `detectStreamKind` returns `"subtitle"` for caption tracks and `rankAnivexaStreams(streams, expectedLang)` is language-aware; keep both in sync with any new provider |
| `css/vexin-reanime-theme.css` | Obsidian surface system, liquid `#vexin-nav-pill`, week-timeline, Guides, Preferences, swatch and dice styling | Loaded after `styles.css`, so its rules win on equal specificity; it must **not** redefine `--accent`, `--accent-rgb` or `--accent-soft` — those live in `styles.css` and inline `--accent*` on `<html>` is what the custom palette writes |
| `js/vexin-reanime-ui.js` | Global functions: `applyCustomPaletteHex`, `renderFastReanimeSchedule`, `renderGuidesView`, `renderSettingsView`, `triggerRandomAnimeDice`, `initLiquidSidebar` | Loaded **after** the addon and deferred; drives `switchTab("guides"/"settings")` branches. The week timeline mounts only into `#schedule-container` and adds `re-schedule-active` to `#schedule-section`; without that mount it returns and leaves the legacy schedule untouched |
| `catalog.json` | Provider lists + genres/accents/cosmetics, fetched at startup and used in place of `DEFAULT_CATALOG` | Must stay in exact parity with `DEFAULT_CATALOG.embedServers` / `.apiServers` in `js/app-core.js` |
| `sw.js` | Offline shell + network-first asset refresh | `CACHE_NAME` = cache buster; activation evicts only `/^vexin/i` caches |
| `manifest.json` | PWA identity | `id`, `scope`, `start_url`, `display` affect installability |
| `supabase/schema.sql` | DB tables, RLS, column grants, RPCs | Repo copy is dated; the live DB is ahead of it |

**Order of execution on load:** `index.html` parses → the 3 `<script src="./js/app-core.js">` / `app-player.js` / `app-account.js` tags at the end of `<body>` run **immediately and in that order** (no `defer`, matching the timing of the old single `app.js`) → `<script src="./js/hls-tv-addon.js" defer>` → `<script src="./js/vexin-reanime-ui.js" defer>` (both run after parsing, before `DOMContentLoaded`) → `js/app-account.js`'s `init()` IIFE completes its `await`s. `vexin-reanime-ui.js` wraps `window.setAccent` at `DOMContentLoaded` so choosing a named preset clears any stored custom hex.

## 3.3 Verified external service endpoints

| Service | Verified Active Endpoint / Configuration | Notes |
|---|---|---|
| **Frontend Hosting** | `https://vexinstream-web.onrender.com` | Static site hosted on Render |
| **AniList GraphQL** | `https://graphql.anilist.co` | Primary metadata, search, schedule & user progress sync |
| **Jikan REST API** | `https://api.jikan.moe/v4` | Metadata fallback when AniList fails |
| **Anivexa API v2.3** | `https://anivexa-api-55v6.onrender.com` | Active endpoint (supersedes legacy `anivexa-api.onrender.com` references) |
| **Supabase Project** | `https://vcluslrajxsgwkporcqq.supabase.co` | Auth, PostgreSQL profiles/XP/cosmetics, Storage (`banners` bucket) |
| **Cloudflare Worker** | `https://referercloudflarevexin.venix-ryzen.workers.dev` | HLS `Referer` header & `.m3u8` segment/key rewriting proxy |

**Keep-alive note (owner-documented):** both Render services — the frontend and the Anivexa API — are free-tier instances that spin down after roughly 15 minutes idle. The first request after a spin-down can take 30–60 seconds, which is the most common cause of a "first episode timeout" report. UptimeRobot monitors keep both warm. Treat a slow *first* resolution as a cold start before treating it as a broken provider.

---

# 4. FEATURE HISTORY & CURRENT PROGRESS

## 4.1 Core application baseline

- Static PWA architecture with dark/light mode and 6 accent themes.
- AniList GraphQL catalog + Jikan fallback + airing schedule + randomizer.
- Multi-source embed player with per-server Ad-Shield sandbox memory (`vexin_sandbox_prefs`).
- Anivexa HLS.js / DASH.js player with stall recovery and diagnostics console.
- Supabase email/password & Google PKCE OAuth, XP/leveling, preset cosmetics, and global leaderboard.

## 4.2 Custom & animated banner studio

- Custom profile banner studio (later raised to Level 50+ and verified developers).
- Client-side HTML5 `<canvas>` pan & zoom (`1.0x–3.0x`) crop exporting `1200px` WebP (`0.9` quality).
- Animated `GIF`, `MP4`, and `WebM` banner upload (capped at `4 MB` in Supabase Storage) with old-file cleanup.

## 4.3 First deployed baseline (superseded)

- Active UI and `catalog.json` version `9.0` (`+50 XP` per episode, 21 embed servers, 25 Anivexa API server entries, 5 cosmetic categories).

## 4.4 Current release progress

**Modular JS Consolidation** (`index.html`, `js/app-core.js`, `js/app-player.js`, `js/app-account.js`, `sw.js`):

- The 21 ordered `js/NN-*.js` chunks were merged 1:1 into **3 combined classic scripts** with no code change: `app-core.js` (was `00`–`06`), `app-player.js` (was `07`–`13`) and `app-account.js` (was `14`–`20`). Each source chunk is preserved verbatim between `// ===== [START] <chunk> =====` / `// ===== [END] <chunk> =====` banners, so the concatenation order inside every bundle is exactly the old filename order.
- `index.html` now loads the 3 bundles **without `defer`**, in order (`app-core` → `app-player` → `app-account`), where the 21 chunk tags used to sit at the end of `<body>`, so execution timing is unchanged. `js/hls-tv-addon.js` and `js/vexin-reanime-ui.js` keep their `defer` and still run after all 3, so the addon's overrides still win.
- The load-bearing scoping rule is unchanged: top-level `function` declarations become `window` properties (so the addon can still override them) and top-level `let`/`const` land in the **shared global lexical scope**, which the bundles read across files. **Hoisting does not cross the script boundaries** — a top-level call in an earlier bundle to a function declared in a later one would throw, so new code goes in the bundle that owns it. ES modules stay rejected for this reason.
- `sw.js` `CACHE_NAME` bumped to `vexin-v1.2.6` and `STATIC_ASSETS` now precaches the 3 bundles; the 21 `js/NN-*.js` files were deleted. `catalog.json` and the `index.html` announcement strip are aligned to the same release.
- **Verified:** every one of the 21 source bodies was confirmed present inside its target bundle by exact substring match, and all 3 bundles pass `node --check`.
- **Unverified:** no browser run for this release — playback, XP and cosmetics have not been exercised in a browser since the consolidation.

**Modular JS Split** (`index.html`, `js/00-config.js` … `js/20-init.js`, `sw.js`, `js/14-account.js`) — *superseded by the consolidation above*:

- The 4,280-line `app.js` was sliced into 21 ordered classic scripts in `js/`, cut only on top-level boundaries with no code change: `00-config`, `01-state`, `02-utils`, `03-catalog-config`, `04-cosmetics`, `05-supabase`, `06-app-shell`, `07-discovery`, `08-schedule-sandbox`, `09-player-shell`, `10-stream-utils`, `11-streaming`, `12-hls-player`, `13-navigation`, `14-account`, `15-player-extras`, `16-rail-litefx`, `17-details`, `18-status`, `19-news`, `20-init`. Concatenated in filename order they reproduce the old file exactly, apart from one inert trailing newline.
- `index.html` loads the 21 chunks **without `defer`**, in filename order, where the single `app.js` tag used to sit at the end of `<body>`, so execution timing is unchanged. `js/hls-tv-addon.js` and `js/vexin-reanime-ui.js` keep their `defer` and still run after all 21, so the addon's overrides still win.
- Scoping rule that makes the split safe and is now load-bearing: top-level `function` declarations become `window` properties (so the addon can still override them) and top-level `let`/`const` land in the **shared global lexical scope**, which chunks read across files. **Hoisting does not cross files** — a top-level call in an earlier chunk to a function declared in a later one would throw, so new code goes in the chunk that owns it. ES modules were rejected outright for this reason (isolated module scope would break both halves).
- `js/14-account.js` had three user-visible setup strings ("Add your Supabase URL and Anon Key in `app.js`…") repointed at `js/00-config.js`; left as-is they would have sent the owner to a deleted file.
- `sw.js` `CACHE_NAME` bumped and `STATIC_ASSETS` now precaches all 21 chunks with `./app.js` removed; `NETWORK_FIRST_PATHS` widened to `js\/.+\.js` so every chunk stays network-first. Root `app.js` deleted after a backup was taken outside the deploy root.
- **Unverified:** no browser run for this release. All 21 chunks parse, the concatenation identity was proven against the backup, no forward cross-chunk calls exist, and every `sw.js` asset path and `index.html` script path resolves on disk — but playback, XP and cosmetics have not been exercised in a browser since the split.

**Streaming Reliability & Anivexa v2.3 Fixes** (`app.js`, `js/hls-tv-addon.js`, `Referer.js`):

- Added request sequence tracking (`apiLoadSeq`) + `AbortController` cancellation (`activeApiAbortCtrl`) on server switch, episode change, and player close to eliminate race conditions.
- Fixed `rankAnivexaStreams()` and `js/hls-tv-addon.js` to resolve `DEFAULT_HLS_PROXY` with URL validation, extract Referer from both `stream.referer` and `stream.headers.Referer`, try direct playback first when no Referer is needed (e.g., Ani.pm, Senshi) with automatic proxy fallback, and try proxy first when Referer is required (e.g., KickAssAnime, AnimeDunya) with automatic direct fallback.
- Added extensionless HLS URL detection (`stream.type === "hls"` / `/v1/object/`) so signed CDN URLs (`media.settlar.io`) route through HLS.js instead of failing in native `<video>`.
- Downranked IP-locked `?for=` MP4 URLs (AnimeGG links bound to Render's outbound IP) and shortened signed stream `sessionStorage` cache TTL to 3 minutes.
- Updated Reanime resolution to try `/stream/reanime/:id/:lang/:ep` before `/watch/reanime/...`, normalized relative episode IDs from `/episodes/:anilistId`, and avoided blind `/watch/mkissa/...` guessing when an episode ID is absent.
- Stopped mounting raw `.m3u8` manifest URLs into `#video-frame` `<iframe>` on `manifestParsingError`.
- Added on-the-fly `.srt` → WebVTT `Blob` conversion, `Blob` URL cleanup (`revokeSubtitleBlobs()`), and persistent subtitle language selection (`vexin_sub_lang`).

**TV Remote Mode & PWA TV Install** (`js/hls-tv-addon.js`, `styles.css`, `index.html`, `manifest.json`):

- Created the `/js` folder and `js/hls-tv-addon.js`.
- Added auto-detected + manually toggleable 📺 TV Remote Mode (`body.tv-mode`) with D-pad spatial focus navigation (`ArrowUp`/`Down`/`Left`/`Right` + `Enter` + `Backspace`/`Escape`), glowing focus rings, `scrollIntoView`, and TV media remote keys (`MediaPlayPause`, `MediaFastForward`, `MediaRewind`, `MediaTrackNext`, `MediaTrackPrevious`).
- Added 📲 TV / App Install Modal with native `beforeinstallprompt` support, one-click URL copy, and step-by-step Sony BRAVIA / Google TV (TV Bro), Android, and iOS instructions.

**Performance & PWA Caching** (`index.html`, `app.js`, `sw.js`):

- Lazy-loaded `hls.js` (`1.7.4`) and `dash.js` (`4.7.4`) on demand instead of render-blocking `<head>` tags.
- Added in-flight request deduplication (`inflightRequests`) and bounded `sessionStorage` caching with TTL eviction.
- Updated `sw.js` with `./js/hls-tv-addon.js` precaching, network-first updates for `index.html`/`styles.css`/`app.js`/`catalog.json`, and restored the `./index.html` → `503` navigation fallback so query-string deep links (`?anime=...&ep=...`) never crash with `TypeError: Failed to convert value to 'Response'`.

**Re:Anime-Inspired Visual Design & Mobile UX** (`index.html`, `styles.css`, `app.js`):

- Full-bleed edge-to-edge Hero Spotlight banner with directional vignettes and widened desktop container (`1660px`) aligned beside the fixed `56px` left rail.
- Borderless `10px` rounded poster cards, full-height flex shell with anchored multi-column footer, compact `SUB / DUB / ALL` server filter + `+ More Servers` toggle, and sidebar **Estimated Schedule** mini-widget.
- Mobile improvements: streamlined top mobile tabs, `scroll-margin-top: 76px` on `#player-section`, `>= 38px–44px` touch targets, dedicated `⛶ Fullscreen` button, and double-tap `±10s` seek gestures.

**Supabase Rate Limits & Storage Lockdown** (`supabase/schema.sql`, `app.js`):

- Raised custom banner requirement to Level 50+ (`240,100 XP`, or `is_dev = true`), capped file size at `4 MB`, enforced max 2 banner uploads per 24 hours, and removed broad `SELECT` listing policies on the `banners` bucket.
- Enforced `1,500 XP/day` (30 episodes per UTC day) + 90-second cooldown + `pg_advisory_xact_lock` concurrency protection in `award_watch_xp`, with client-side UTC-day lock (`vexin_xp_cap_<user_id>_<YYYY-MM-DD>`).
- Removed the legacy `DEV_SECRET_CODE` (`"venixdev"`) from `app.js` and gated `openDevModal()` on `supabaseProfile.is_dev !== true`.

**Provider Refresh, Sub/Dub Lock & Auto HLS Racing** (`app.js`, `catalog.json`, `js/hls-tv-addon.js`, `styles.css`, `index.html`):

- Provider lineup refreshed: `MKissa` and `Senshi` removed; `AniHQ`, `PahE Anime` (pahenime), `AnimeHeaven`, `Mmani` and `AnimeSalt` added. `VALID_ANIVEXA_PROVIDERS`, `DEFAULT_CATALOG.apiServers` and `catalog.json` `apiServers` all updated together (31 entries / 15 families); embed servers untouched at 19.
- `rankAnivexaStreams(streams, expectedLang)` now takes the requested audio language. It drops entries that explicitly declare the other language, but falls back to the unfiltered list when that would empty the provider, so a mislabelled provider never becomes unplayable. Both call sites (`resolveAutoHlsPayload`, `loadApiServer`) pass the server's `lang`.
- Subtitle tracks are filtered: `isSubtitlePlaylist()` recognizes explicit subtitle types/labels, `.vtt`/`.srt`/`.ass`/`.ssa` URLs, `…/subtitles/…` directories and `sub-1/index.m3u8`-style track playlists; `detectStreamKind()` returns `"subtitle"` for them **before** the `.m3u8` → `hls` rule, so HLS.js never receives a video-less track. A bare `/sub/` segment is deliberately not matched — it usually means subbed audio.
- Ranking penalties rebalanced: `playlist.ok === false` −150, `isActive === false` −60, `media.settlar.io` / `beta.cno.to` −140, animegg.org +55, no-Referer +20, active +5, softsub +3, kinds hls 105 / mp4 95 / dash 75.
- `extractReferer()` reports `""` for `animegg.org` (outer and proxied target URL), so AnimeGG is tried direct-first while the rest of the proxy-first/direct-fallback chain is unchanged.
- `resolveAutoHlsPayload()` races all eligible providers in a single `Promise.any()` with staggered starts (`AUTO_HLS_WAVES` + `AUTO_HLS_STAGGER_MS`, `autoHlsStartDelay()`): preferred providers are asked immediately, the second wave joins ~900 ms later, everything else at ~1.8 s. A slow provider can never head-of-line block the ones behind it.
- `cycleNextServer()` is language-locked: it walks forward within the current audio language (wrapping through the other source type) so Next Server can no longer swap a Sub stream for a Dub one.
- Fixed the Details view page metadata: `openAnimeDetails()` now calls `updatePageMetadata(anime)`, and `updatePageMetadata()` only adds "Episode N" / `?ep=` when it is given a real positive episode number — the old code emitted "Episode undefined" and `?ep=undefined`.
- Removed the dead `body.watching-mode body { overflow: hidden; }` rule from `styles.css`; it could never match (no nested `body`), and scroll-locking the page while the player is in normal flow would clip player controls on short desktop viewports.
- **Unverified:** no browser run was performed for this release. Playback, provider availability and D-pad behaviour are structurally checked only.

**Live-Provider Auto HLS & Cross-Origin Subtitle Fix** (`app.js`, `index.html`, `catalog.json`, `sw.js`):

- `AUTO_HLS_FAST_PROVIDERS` is now `["anikoto", "mmani", "animeheaven"]` — the three providers the owner confirmed resolving live. `AUTO_HLS_WAVES[0]` was reordered to match (`anikoto`, `mmani`, `animeheaven` first, then `animegg`, `reanime`, `anihq`, `pahenime`), because `autoHlsStartDelay()` gives wave-1 members a 900 ms artificial delay: leaving `mmani` and `animeheaven` in the second wave would have staggered two thirds of the "fast three" race and cancelled the speed win. `AUTO_HLS_WAVES` has a single consumer (`autoHlsStartDelay()`), so the reorder changes nothing else.
- `resolveTrackSrc()` now also converts **cross-origin** `.vtt` tracks, not just `.srt`. Browsers enforce CORS on every `<track>` element, so a caption file hosted on another domain fails silently; a same-origin track is still wired up directly and never proxied. A cross-origin track is fetched first, and on failure retried through `buildProxiedStreamUrl(url, "", true)` and re-served from this origin as a WebVTT Blob. Both paths push into the existing `activeSubtitleBlobs` array so `revokeSubtitleBlobs()` still reclaims every Blob URL.
- **Unverified:** no browser run for this release. Caption rendering and the reordered provider race are structurally checked only.

**12s Auto HLS Ceiling, HLS-First Failover & Clean Subtitles** (`app.js`, `index.html`, `catalog.json`, `sw.js`):

- `AUTO_HLS_TIMEOUT_MS` raised to `12000`. `resolveAutoHlsPayload()` now carries one ceiling promise for the whole resolver instead of per-race: whichever stage is running when it fires loses, so Auto HLS cannot hold the player open past the cap. A `timedOut` flag is set by the ceiling's `setTimeout` and rethrown from the outer `catch`, because `Promise.any()` reports `AggregateError("All promises were rejected")` and would otherwise hide the one reason worth logging. The timer is cleared in `finally`.
- The resolver is two-stage. Stage 1 races only `AUTO_HLS_FAST_PROVIDERS` (`anikoto`, `mmani`, `animeheaven`) and skips the episode map, because `/episodes/:id` is the ~19 s cold-start bottleneck and those three answer without it. Stage 2 (reached only when Stage 1 fails) fetches the map and races every other eligible provider, narrowed by the map's per-provider episode availability. `raceProviders(candidates, epMap, skipEpMap)` holds the shared per-candidate logic; on it a delivered winner keeps pushing later resolutions into `_extraFallbacks`, which `loadApiServer` still consumes.
- `resolveAnivexaWatchPayload(srv, anilistId, ep, preloadedEpMap, signal, skipEpMap)` gained the 6th parameter; its map line is now `preloadedEpMap || (skipEpMap ? null : await fetchAllProviderEpisodesCached(anilistId, signal))`, so a caller that needs one provider can opt out of the slow lookup.
- New `tryWorkingHlsFailover(failedProvider, lang, anilistId, ep, outerSignal)`: walks the other fast providers with the same language, resolves each with `skipEpMap` true, ranks with `rankAnivexaStreams(streams, lang)`, drops `embed` kinds and Referer-only streams when no proxy is configured, and returns `{ srv, streams, subtitles }` for the first provider that yields a playable stream, else `null`. It relays the caller's abort signal and arms its own `AUTO_HLS_TIMEOUT_MS` budget, so it cannot outlive the Auto HLS ceiling or hang for `tryFetchJson`'s 45 s timeout.
- `loadApiServer`'s failure tail now calls that failover **before** the `preferDirectHls && EMBED_SERVERS.length` embed fallback, and mounts the result inline — it never re-enters `loadApiServer`, so two failing providers cannot ping-pong (`findNextSameLangApiIndex` only walks forward and `retry` counts only that path). Guards re-check `reqId === apiLoadSeq`, `currentAnime` and `abortCtrl.signal.aborted` before mounting and again after.
- HLS ERROR handler fast-fail for IP-locked CDNs: on `403` from `media.settlar.io` / `beta.cno.to`, `sObj._triedDirect = sObj._triedProxy = true` before `tryNextCandidate`, so the candidate is skipped instead of paying for a direct→proxy→candidate chain that cannot succeed. These URLs are signed to the asking IP, so neither this browser nor the Worker can replay one.
- Caption hygiene: `resolveTrackSrc()` infers the `Referer` from the URL host (`mysubsplay.com`, `emeralddrift.world` → `https://anikoto.to/`) and asks through `buildProxiedStreamUrl(cleanUrl, inferredRef, true)`; the returned WebVTT Blob is unchanged. Subtitle tracks are filtered to those with a `url`, dropping `/thumbnails\.vtt/i` storyboards and `kind === "metadata"` entries, so a thumbnail strip no longer appears as an empty caption track.
- **Unverified:** no browser run for this release. Auto HLS timing at the 12 s ceiling, the failover path and the Settlar fast-fail are structurally checked only. The `.slice(0, 2)` eager-fetch restriction on the preferred-language track was **not** applied (see §8.1), so every filtered track is still resolved eagerly.
- **Deviations from the drafted patch:** the patch's `fetchAnivexaEpisodeMap` does not exist — the real helper is `fetchAllProviderEpisodesCached(anilistId, signal)`; its `onFatalStreamError` does not exist either, so the fast-fail was wired into the real `code === 401 || 403 || 404 || 410` branch by setting the two `tryNextCandidate` guard flags; its `(VALID_ANIVEXA_PROVIDERS || []).filter(...)` would have thrown, because that is a `Set` (the fallback pool is built from `API_SERVERS` instead, which also yields real `.name` labels); its `window._activeSubtitleBlobs` is not the real array (module-scoped `activeSubtitleBlobs`, drained by `revokeSubtitleBlobs()`, is reused so no Blob URL leaks); and its C4 signature `(rawTrackUrl, referer)` collides with the real call site `resolveTrackSrc(sub.url, signal)`, so the referer is inferred from the host and the throw-on-`!res.ok` was dropped — `attachSubtitleTracks` resolves every track inside one `Promise.all`, so a single 404 would have discarded every caption.

---

# 5. COMPLETE FEATURE INVENTORY (MUST PRESERVE)

All features listed below are active parts of VexinStream and must remain functional across all updates.

## 5.1 Application shell, navigation & aesthetics

- **Collapsible Left Icon Rail (Desktop):** Home (`resetHome()`), Search (focuses the header input), Random (`triggerRandomAnimeDice()`, falling back to `playRandomAnime()`), Schedule, Leaderboard, News, Status, Guides (`#view-guides`), Preferences (`#view-settings`), plus a **More (⌄) drawer** holding My List, TV Mode, Dev Panel (`#rail-dev-btn`, revealed only when `is_dev`) and the legacy Settings modal. A hide control collapses it via `body.sidebar-hidden`; the floating `#rail-show-fab` restores it. Persisted in `vexin_sidebar_hidden`. A liquid `#vexin-nav-pill` slides behind the active item (`initLiquidSidebar()`), and every rail item carries `data-tab` so the two rail-highlight passes agree.
- **Lite FX performance mode:** settings toggle cycling `AUTO / ON / OFF` (`vexin_lite_fx`) that drops shadows and transitions for low-end GPUs; AUTO detects `deviceMemory`, `hardwareConcurrency`, `prefers-reduced-motion`, and TV mode.
- **Sticky Top Header:** Brand attribution, Brave browser badge, `EN / JP` title language toggle, 📺 TV Mode toggle, 📲 TV / App PWA install modal button, Maturity filter selector, Settings shortcut, dynamic Auth/Profile badge, and live Anime Search bar.
- **Mobile Navigation:** Horizontal catalog filter tabs + fixed 6-column bottom navigation bar (`Home`, `Airing`, `Schedule`, `Ranks`, `My List`, `Profile/Level`).
- **Announcement Strip:** Dismissible release banner with Leaderboard shortcut.
- **Themes & Personalization:** Dark & Light modes + 6 accent themes (`purple: #7c5cff`, `cyan: #06b6d4`, `crimson: #ef4444`, `emerald: #10b981`, `amber: #f59e0b`, `pink: #ec4899`).

## 5.2 Anime metadata, discovery & sync

- **AniList GraphQL + Jikan Fallback:** Titles (`english`, `romaji`, `native`, `synonyms`), cover/banner art, plain-text synopsis, episode count, duration, format, status, season year, score, genres, next airing countdown, 12s timeout + 1 retry (`650ms` delay), FNV-1a hashed `sessionStorage` cache.
- **Hero Billboard:** up to 6 trending titles with a two-layer opacity-only crossfade, always-visible `<` / `>` arrows, dots, and **WATCH NOW / DETAILS / + My List** actions. Auto-advances only while Trending is active and the player is closed.
- **Anime Details view (`#view-details`):** full AniList record — banner, poster, synopsis, genres, studios, ranked tags with spoiler gating — plus a **chronologically sorted franchise strip** (prequels → current → sequels) whose cards navigate between seasons.
- **News view (`#view-news`):** release notes paint immediately, then an AniList trending/airing feed fills the grid. Category pills, search box and date sort. Internal AniList cards open the Details view; external links open a new tab.
- **Status view (`#view-status`):** live latency telemetry for the app, AniList, Jikan, Anivexa and the Referer proxy. Rows paint progressively as each 3.2s-bounded ping resolves, with 24-slot uptime bars persisted in `vexin_status_history`.
- **Top Trending Sidebar & Estimated Schedule:** Top 10 ranked list (`NOW`, `AIRING`, `ALL-TIME`) + 7-day mini airing timetable.
- **Catalog Tabs & Filters:** `TRENDING`, `AIRING`, `POPULAR`, `MOVIES`, `SCHEDULE`, `LEADERBOARD`, `WATCHLIST`, `SEARCH`, filtered by Genre, Year, Format, Status, and Audio (`Sub`/`Dub`/`All`).
- **Maturity Preference:** `SFW`, `Standard`, and `Mature / 18+` (client-side content preference; never described as a security control).
- **Continue Watching (`vexin_history`) & My List (`vexin_watchlist`):** Up to 20 resume entries with playback timestamp, duration bar, individual delete, and clear all.
- **Optional AniList OAuth (`vexin_anilist_*`):** Watch progress sync via `SaveMediaListEntry`.
- **Deep Links & OpenGraph Metadata:** `?anime=<id>&ep=<ep>` and `?user=<uid>` with dynamic document title and OG/Twitter meta tags.

## 5.3 Streaming engine, servers & player controls

**13 Embed Servers (`catalog.json`):** every entry ships `defaultSandbox: false`; the Ad-Shield default is a user-level preference (`vexin_default_sandbox`, tri-state `auto` / `on` / `off`) read by `isServerSandboxed()`.

1. `MegaPlay` (Sub/Dub)
2. `Vidnest` (Sub/Dub)
3. `AnimePahe Embed` (Sub/Dub)
4. `VidLink Pro` (Sub/Dub — uses `{accent}`)
5. `VidSrc.cc` (Sub/Dub)
6. `MultiEmbed` (Sub)
7. `ZokoAnime` (Sub/Dub)

**31 Anivexa API v2.3 Server Entries (`catalog.json`):**

- `Auto HLS (Best • Sub / Dub)` parallel provider race
- 15 provider families: `AnimeGG` (direct-first), `Anikoto`, `Reanime`, `AniHQ`, `PahE Anime` (pahenime), `AnimeHeaven`, `Mmani`, `AnimeSalt`, `AniWaves`, `KickAssAnime (kaa)`, `AnimeDunya`, `AniZone`, `Ani.pm (anipm)`, `AnimeNoSub` (Raw), `AnimeOnsen` (DASH)
- `MKissa` and `Senshi` were retired; `VALID_ANIVEXA_PROVIDERS` in `js/app-core.js` drops any provider it does not list, so a new provider must be added there **and** to both `catalog.json` and `DEFAULT_CATALOG`.

**Per-Server Ad-Shield (`vexin_sandbox_prefs`):** Per-key iframe `sandbox` toggle (`allow-scripts allow-same-origin allow-forms allow-presentation`) with individual ON/OFF and reset controls.

**Player Controls & Connection Modes:**

- `SUB / DUB / ALL` server filter, `+ More Servers` expand/collapse, Prev/Next episode, episode grid with watched markers, Auto-Next toggle, diagnostics console (`Logs`).
- Playback speed (`0.25x–2.0x`), Quality cap (`Auto`, `1080p`, `720p`, `480p`, `360p`, `240p`, `144p`), Codec support check (`AV1`, `HEVC`, `VP9`, `H.264`), Connection modes (`Auto`, `Ultra-Low Internet / 2G-3G Saver`, `Balanced`, `Max Quality`), stall watchdog, keyboard shortcuts (`Space`, `F`, `M`, `N`, `[`, `]`), TV D-pad remote keys, and mobile double-tap `±10s` seek.

## 5.4 Supabase accounts, XP, cosmetics & Dev panel

- **Auth:** Email/password + Google OAuth (PKCE callback), auto-profile creation trigger (`handle_new_user`).
- **XP & Leveling (`award_watch_xp`):** `+50 XP` per unique `(user_id, anime_id, episode_num)`, level formula `floor(sqrt(xp / 100)) + 1`, server-enforced `1,500 XP/day` UTC cap + 90s cooldown, and client-side UTC-day lock (`vexin_xp_cap_<user_id>_<YYYY-MM-DD>`).
- **5 Cosmetic Slots (`equip_cosmetic`):**
  - **Titles:** `newcomer` (L1), `sub-enjoyer` (L2), `binge-watcher` (L4), `night-owl` (L6), `sakuga-hunter` (L9), `vexin-vanguard` (L12), `anime-archivist` (L16), `venix-elite` (L20).
  - **Name Colors:** `default` (L1), `cyber-cyan` (L2), `sakura-pink` (L3), `emerald-mint` (L5), `royal-gold` (L7), `sunset-gradient` (L10), `nebula-gradient` (L13), `prismatic-rgb` (L18).
  - **Name Effects:** `none` (L1), `soft-glow` (L6), `neon-pulse` (L11), `shimmer-sweep` (L15), `chromatic-wave` (L20).
  - **Avatar Frames:** `none` (L1), `accent-ring` (L3), `gold-crest` (L8), `cyber-pulse` (L14), `legendary-aura` (L20).
  - **Preset Banners:** `sunset-drift` (L1), `sakura-night` (L4), `neon-city` (L8), `aurora-sky` (L12), `starlight-void` (L17), plus `custom` (Level 50+ / Dev).
- **Leaderboard & Public Profiles:** Top 50 public profiles (`is_public = true`), search filter, rank display, and `?user=<uid>` deep links.
- **Owner / Developer Panel (`dev_update_profile`):** Server-enforced via `profiles.is_dev = true`; allows XP, episodes watched, custom title, and custom hex/gradient color updates.

---

# 6. DATABASE & CLOUDFLARE WORKER SPECIFICATIONS

## 6.1 Supabase PostgreSQL (`supabase/schema.sql`)

- **Tables:** `public.profiles`, `public.watch_xp_log`, `public.cosmetics`.
- **Row-Level Security:** Enabled on all 3 tables. `profiles` readable when `is_public = true OR auth.uid() = id`; `watch_xp_log` readable only by `auth.uid() = user_id`; `cosmetics` publicly readable.
- **Column-Level Privileges:** `REVOKE UPDATE ON public.profiles FROM authenticated; GRANT UPDATE (display_name, avatar_url, custom_banner_url, is_public, updated_at) ON public.profiles TO authenticated;` prevents direct client tampering with `xp`, `level`, or `is_dev`.
- **Storage Bucket (`banners`):** `4 MB` max upload size; `INSERT` gated to `is_dev = true` or `level >= 50` with max 2 uploads per 24 hours; `DELETE` scoped to the user's own `auth.uid()` folder; broad bucket-wide `SELECT` listing policies removed.

## 6.2 Cloudflare Worker (`Referer.js` + `wrangler.jsonc`)

**Entrypoint config (`wrangler.jsonc`):**

```json
{
  "name": "referercloudflarevexin",
  "main": "Referer.js",
  "compatibility_date": "2026-12-01"
}
```

**Responsibilities:** Validates destination `url` and optional `referer` against HTTP(S) and private/loopback IP blocklists, allows VexinStream origins (`*.onrender.com`, `localhost`) and direct media/TV requests while rejecting outside leech origins, forwards `Range` and `User-Agent`, rewrites `.m3u8` segment lines and `#EXT-X-KEY` / `#EXT-X-MAP` / `#EXT-X-MEDIA` `URI="..."` attributes, caches media segments at the edge, and guarantees CORS headers even on `502` upstream failures.

**Edge relay mode (`?relay=1`) and fake-extension unwrapping (owner-documented, not verifiable from this repo):** the same Worker doubles as a general edge relay, so a request that the frontend cannot make directly — a cross-origin `.vtt` caption, for instance — can be routed through it and re-served from the Worker's own origin with CORS already attached. When an upstream serves MPEG-TS bytes behind a decoy image extension (`.png`, `.webp`, `.jpg`), the Worker inspects the first byte and, on the MPEG-TS `0x47` sync byte, re-labels the response `video/mp2t` so the player receives a container it can actually demux. The static frontend only ever reaches this mode through `buildProxiedStreamUrl()`; it never constructs a Worker URL by hand.

---

# 7. MANDATORY DEVELOPMENT WORKFLOW & RESPONSE FORMAT

## 7.1 Six-stage workflow

1. **Check Version First:** If the target version number is unclear or unspecified, ask the user and do not apply changes yet. Whenever editing or adding code, bump `sw.js` (`CACHE_NAME`) and keep `index.html`, `catalog.json`, and `CLAUDE.md` aligned.
2. **Inspect:** Read `CLAUDE.md` and the actual canonical source files (`index.html`, `styles.css`, `js/app-core.js`, `js/app-player.js`, `js/app-account.js`, `catalog.json`, `sw.js`, `manifest.json`, `js/hls-tv-addon.js`, `supabase/schema.sql`).
3. **Preserve:** Keep existing storage keys (`vexin_history`, `vexin_watchlist`, `vexin_sandbox_prefs`, `vexin_hls_proxy`, `vexin_tv_mode`, `vexin_anilist_*`), database records, and working features intact.
4. **Implement:** Deliver exact `FIND` → `REPLACE` patches or complete drop-in files using exact canonical filenames.
5. **Verify:** Check syntax, DOM IDs, URL validation, CORS headers, mobile/TV layout, and database/RPC permissions; never claim unexecuted live tests succeeded.
6. **Report:** Clearly separate **Completed / Applied**, **Ready to Deploy**, and **Remaining / Unverified**.

## 7.2 Standard code-modification response format

1. **What I found** — Root cause in the inspected files.
2. **What I will change** — Specific fix and rationale.
3. **Files affected** — Exact canonical filenames.
4. **Implementation** — Exact `FIND` → `REPLACE` blocks or complete drop-in files (including `sw.js` version bump).
5. **Verification** — What was verified vs. what requires live runtime/dashboard action.
6. **Remaining issues** — Open items and next priorities.

---

# 8. CURRENT STATUS & REMAINING CHECKLIST

## 8.1 Completed so far

- [x] **UI/performance overhaul:** replaced the labelled rail with a collapsible **icon rail** (`js`-driven `body.sidebar-hidden`, `#rail-more-drawer` overflow menu holding My List / TV Mode / Dev Panel / Settings, `#rail-show-fab` to restore); two-layer **opacity-only hero billboard** (`#hero-layer-a`/`-b`) with visible `< >` arrows and WATCH NOW / DETAILS / My List; new **Anime Details view** with a chronologically-sorted franchise strip; **News view** (release notes paint instantly, then an AniList seasonal feed fills in — one request, never rate-limited); **Status view** with progressive per-row latency painting and 3.2s-bounded pings; **Lite FX** performance mode (`vexin_lite_fx` — auto-detects `deviceMemory`/`hardwareConcurrency`/reduced-motion/TV mode). Removed all `backdrop-filter` passes, permanent `will-change` layers, hero image `scale()` transitions, and the universal `*` selector in Lite FX; added `content-visibility:auto` to card grids.
- [x] **Rail/hero integration fixes:** Home rail item calls `resetHome()`; `#rail-dev-btn` restored inside the More drawer so `updateAuthUI()` reveals it only for `is_dev`; `#hero-list-btn` re-added and kept in sync with the active slide; card click opens Details while the ▶ overlay still quick-plays; `switchTab()` normalises the rail's lowercase `data-tab` values and drives the new views.
- [x] **Re:Anime-inspired v1.2.0 visual overhaul** (`css/vexin-reanime-theme.css`, `js/vexin-reanime-ui.js`): obsidian surface system, liquid `#vexin-nav-pill`, chamfered hero buttons, trend cards. The **Schedule** view now renders a seven-day broadcast timeline with per-day AniList queries and a 30-minute per-day `localStorage` cache (`vexin_re_sched_day_*`) that paints cached rows first and refreshes in the background; it mounts only into `#schedule-container` and hides the legacy Prev/Today/Next toolbar via `#schedule-section.re-schedule-active`, so a script failure leaves the old schedule usable. **Random Anime** opens a tumbling-dice overlay and falls back to `playRandomAnime()` when AniList is unreachable. New **Guides** (`#view-guides`) and **Preferences** (`#view-settings`) views drive the app's real settings: Auto-Next (`vexin_autonext`), Direct HLS (`vexin_prefer_hls`), TV Mode (`toggleTvMode()`), tri-state Lite FX (`vexin_lite_fx`), the six accent presets via `setAccent()`, and a custom hex picker (`vexin_custom_hex`). Choosing a preset clears the inline `--accent*` override so presets and custom colours cannot shadow each other.
  - **Unverified:** no browser run for this release. Layout, the timeline and the dice overlay are structurally checked only.

- [x] **UI & server rework:** added a **⚡ Default to Ad-Free Direct HLS** preference (`vexin_prefer_hls`, `togglePreferDirectHls()`) so episodes start in native ad-free HLS and fall back to embeds automatically; `openAnime()` honours it; `updateAdShieldUI()` surfaces an inline **⚡ Ad-Free HLS** jump button on embed servers.
- [x] **Streaming fixes:** direct↔proxy two-way fallback in `attachHlsStream()` (fixes Origin/Referer 403 on signed CDNs such as Ani.pm / `media.settlar.io`), `MANIFEST_PARSING_ERROR` → MP4 retry for extensionless `/v1/object/` URLs, extra raced-provider fallbacks from Auto HLS (`_extraFallbacks`), and a forced-proxy option in `buildProxiedStreamUrl()`.
- [x] **Server list:** removed `Embed.su` and `2Embed Anime` (both dead servers) — embed providers **21 → 19**; all remaining embed servers use `defaultSandbox: false`; `apiServers` ordered so AnimeGG and Ani.pm are tried first after Auto HLS.
- [x] Established the `sw.js` cache-bump rules (see §0).
- [x] Added `/js` directory with `js/hls-tv-addon.js` (HLS/DASH direct-vs-proxy routing, extensionless `media.settlar.io` HLS fix, TV Remote Mode D-pad spatial navigation, and PWA/TV install modal).
- [x] Restored the `./index.html` → `503` navigation fallback in `sw.js` and precached `./js/hls-tv-addon.js`.
- [x] Applied Supabase daily rate limits (`1,500 XP/day`, `90s` cooldown, Level 50+ / 2 banner uploads per 24h) and removed broad bucket-wide `SELECT` listing policies on `banners`.
- [x] Applied Re:Anime-inspired UI layout, audio filter pills, sidebar mini-schedule, and mobile touch/fullscreen improvements.
- [x] Removed the legacy `DEV_SECRET_CODE` (`"venixdev"`) from `app.js` and gated `openDevModal()` on `supabaseProfile.is_dev !== true`.
- [x] **Player & watching-mode adaptation:** repaired `attachHlsStream()`'s startup fast-fail block (it referenced undefined `stream`/`rawUrl`/`lowerUrl`, throwing on every call — proxy/direct routing and staged fallbacks live in `useProxyNow` + `tryNextCandidate()`); added the `ⓘ Details` player button (`openCurrentAnimeDetails()`, which `closePlayer()`s first so a stream never keeps playing behind the Details view); pointed `setWatchingMode()` and the `body.watching-mode` CSS at the real selectors (`#content-layout`, `.announce-strip`) and made catalog/strip isolation work at every width; `js/hls-tv-addon.js` now decodes proxied `?url=` targets in `detectStreamKind()` and down-ranks streams whose Anivexa `playlist.ok === false`; `sw.js` serves the addon network-first.
  - **Unverified:** this release has not been exercised in a real browser yet; playback is confirmed structurally, not live.
- [x] **Provider refresh & Sub/Dub lock:** `MKissa`/`Senshi` retired, `AniHQ`/`PahE Anime`/`AnimeHeaven`/`Mmani`/`AnimeSalt` added (31 API entries, 15 families, 19 embed servers); subtitle-playlist filtering and a `"subtitle"` stream kind in `js/hls-tv-addon.js`; language-aware `rankAnivexaStreams(streams, expectedLang)` with a non-destructive fallback; AnimeGG direct-first via `extractReferer()`; Auto HLS staggered racing in one `Promise.any()`; language-locked `cycleNextServer()`; Details-view title/OG metadata fixed (`updatePageMetadata()` now requires a positive episode number); dead `body.watching-mode body` CSS rule removed.
  - **Unverified:** no browser run for this release. Playback and provider health are structurally checked only.
  - **Deliberately not applied** from the drafted patch: the `xhrSetup` segment-rewrite (it referenced an out-of-scope `rawUrl`, and the Cloudflare Worker already rewrites `.m3u8` segments/keys/maps), the `isMediaManifestOrFile` guard inside `loadApiServer` (`detectStreamKind` already keeps `.m3u8`/`.mp4`/`.mpd` out of embeds, and `tryNextCandidate` is not in scope there), and the `runLiveStatusChecks()` rewrite (it probed an unverified `/episodes/:provider/:ep?map=false` shape — CLAUDE.md §2.1(7)).
  - **Left in place:** `js/10-stream-utils.js`'s own one-argument `rankAnivexaStreams()` copy (always overridden at runtime by the addon; changing it would create a second source of truth) and the now-unreachable `mkissa` guard in `resolveAnivexaWatchPayload()` (harmless).
- [x] **Dead-server purge, Ad-Shield default & streaming preferences:** six embed hosts that no longer resolve were deleted from `catalog.json` `embedServers` **and** `DEFAULT_CATALOG.embedServers` in `js/00-config.js` together, so parity holds at 13 entries — `videasy-sub`, `videasy-dub`, `vidsrcicu-sub`, `vidsrcicu-dub`, `autoembed-sub` and `rivestream-sub`. Their `key` values were deliberately kept unchanged for the surviving servers, because those keys are the `vexin_sandbox_prefs` storage keys and a rename would silently discard saved user rules. `VidSrc.cc` was kept: its host resolves but timed out on probe, so it was treated as inconclusive rather than dead. `isServerSandboxed()` now reads a new user-level default (`vexin_default_sandbox`, `defaultSandboxMode()`, `cycleDefaultSandbox()`); the unset value is `"auto"`, which falls through to each provider's catalog `defaultSandbox`, so an untouched profile behaves exactly as before the preference existed. Both are reachable from the **Preferences → Streaming & Proxy** section (`js/vexin-reanime-ui.js`), alongside an editable Cloudflare HLS proxy field writing `vexin_hls_proxy` (empty = built-in Worker, `off`/`disabled` = no proxy, otherwise an `http(s)://` URL — the three shapes `getActiveHlsProxy()` already accepts).
- [x] **Background status pinger:** `armStatusHeartbeat()` warms `vexin_status_history` so the Status view paints real rows on open. It fires 1800 ms after `load`, then every 60 s, and skips any tick where `document.visibilityState !== "visible"` or a check is still in flight (`_statusCheckRunning`), so a backgrounded tab never pings and two runs cannot overlap.
- [x] **News image fallback & hover polish:** `newsImageFallback()` swaps in an inline SVG placeholder when a news thumbnail 404s (the release-note banner points at an AniList CDN file that can be retired without notice) — this is the actual fix rather than a URL swap, since that URL was confirmed 404. `css/vexin-reanime-theme.css` gains hover micro-animations for `button.secondary`, `#hero-details-btn`, `#hero-list-btn` and `.card:hover .card-play-circle`, each cancelled under `body.lite-fx`.
  - **Unverified:** no browser run for this release. The purge was checked by DNS resolution of the six hosts against six live origins as a control; playback, hover feel and the pinger interval are structurally checked only.
  - **Deliberately not applied** from the drafted patch: the Part 1 rewrite of `resolveAnivexaWatchPayload()` / `resolveAutoHlsPayload()` / `logDebug()` (it would have deleted `AUTO_HLS_WAVES`, `AUTO_HLS_STAGGER_MS`, `autoHlsStartDelay()` and `_extraFallbacks`, which `js/11-streaming.js` still consumes — a feature regression under §2.1(3) — and reintroduced the unverified `/episodes/...` probe shape already rejected under §2.1(7)); a runtime `DEAD_EMBED_HOSTS` regex filter (fixing the catalog beats hiding bad entries); the `window.openSettingsModal` redirect to Preferences (`#settings-modal` in `index.html` still owns maturity, title language, accent swatches, sandbox reset and the install row); and the `beforeinstallprompt` change (it targeted `#install-app-btn`, which does not exist — the real ids are `#header-install-btn` and `#settings-install-row`).

- [x] **Auto HLS cap & lighter status probes:** `resolveAutoHlsPayload()` races only `AUTO_HLS_FAST_PROVIDERS` (`animegg`, `reanime`, `anikoto`) and falls back to the full candidate list when none of the three carries the title, so a fast-provider gap never becomes a dead end. A `AUTO_HLS_TIMEOUT_MS` (`8000`) guard promise joins the `Promise.any()` race and its timer is cleared in a `finally`, so a slow provider cannot hold the player open past eight seconds. `AUTO_HLS_WAVES`, `AUTO_HLS_STAGGER_MS`, `autoHlsStartDelay()` and `_extraFallbacks` are all retained. `cycleNextServer()` now detects an Auto HLS server and jumps directly to the same-language MegaPlay embed (`/^megaplay/`) instead of walking the Anivexa provider list. In `runLiveStatusChecks()` the Anivexa core row probes `/map/21` (verified live: `200 application/json`, ~29 KB, ~1.7 s) and all fifteen Direct HLS provider rows share that single probe through `probeKey: "anivexa-map"`, replacing fifteen per-provider `/watch/...` and `/stream/...` calls that asked the API to scrape a provider on every tick. All rows and the 24-slot `vexin_status_history` records are unchanged.
  - **Unverified:** no browser run for this release. Auto HLS timing, the MegaPlay jump and the status rows are structurally checked only.
  - **Deliberately not applied** from the drafted patch: the second `load`-listener status pinger (1500 ms then 90 s) because `armStatusHeartbeat()` already pings 1800 ms after load and every 60 s with the same visibility and overlap guards — two loopers would double the request rate; and the `vexin_status_snapshot` `localStorage` cache, because `vexin_status_history` already paints the previous 24 slots immediately on open.
  - **Rewritten rather than applied verbatim:** the patch's resolver signatures (`resolveAutoHlsPayload(anilistId, lang, ep)` and a four-argument `resolveAnivexaWatchPayload(prov, anilistId, cleanLang, ep)`) do not match the real functions — the real ones are `resolveAutoHlsPayload(lang, anilistId, ep, signal)` and `resolveAnivexaWatchPayload(srv, anilistId, ep, preloadedEpMap, signal)` — and its `cycleNextServer()` referenced `currentEmbedIndex`, which does not exist (the real code uses `currentServerIndex` for both server lists).
- [x] **Live-provider Auto HLS & cross-origin subtitles:** `AUTO_HLS_FAST_PROVIDERS` narrowed to the three live-confirmed providers (`anikoto`, `mmani`, `animeheaven`) with `AUTO_HLS_WAVES[0]` reordered to match so the stagger no longer penalises them; `resolveTrackSrc()` extended to re-serve cross-origin `.vtt` captions as same-origin WebVTT Blobs through the existing `activeSubtitleBlobs` / `revokeSubtitleBlobs()` lifecycle.
  - **Unverified:** no browser run for this release. The provider race and caption rendering are structurally checked only.
  - **Deviations from the drafted patch:** the patch's `toSameOriginVttBlobUrl()` helper was **not** added as a second function — it duplicated the existing `resolveTrackSrc()`, which already performs the identical `.srt` → WebVTT conversion, so the existing function was extended instead. Its `window._activeSubtitleBlobs` does not exist (the real array is the module-scoped `activeSubtitleBlobs`, drained by `revokeSubtitleBlobs()`), so a parallel array would have leaked every Blob URL; the existing array is reused. Its hand-rolled `${proxyBase}/?url=…` string was replaced with the repo's `buildProxiedStreamUrl(url, "", true)`, which also honours `vexin_hls_proxy = "off"`. The patch's wholesale `CLAUDE.md` replacement was **not** applied: it flattened the §3.2.1 and §3.2.2 tables into run-on prose, and §2.1(10) prefers targeted backward-compatible edits, so the deltas were folded into the existing structure instead.
- [x] **12s Auto HLS ceiling, HLS-first failover & clean subtitles:** `AUTO_HLS_TIMEOUT_MS` raised to `12000` and shared by the whole `resolveAutoHlsPayload()` run through a single ceiling promise, with a `timedOut` flag rethrown from the outer `catch` (a bare `Promise.any()` would report only `AggregateError`). The resolver is two-stage: Stage 1 races `AUTO_HLS_FAST_PROVIDERS` with `skipEpMap` so the ~19 s `/episodes/:id` lookup is not paid on the fast path; Stage 2 fetches the map and races the rest, narrowed by per-provider availability. `resolveAnivexaWatchPayload()` gained a `skipEpMap` opt-out. New `tryWorkingHlsFailover()` gives the other fast providers one bounded attempt at the same episode inside `loadApiServer`'s failure tail, before the embed fallback, mounting inline so two failing providers cannot ping-pong. The HLS ERROR handler now fast-fails IP-locked `media.settlar.io` / `beta.cno.to` `403`s by spending both `tryNextCandidate` transport attempts. Caption tracks with no `url`, `/thumbnails\.vtt/i` storyboards and `kind === "metadata"` entries are filtered out of the track list.
  - **Unverified:** no browser run for this release. Auto HLS timing, the failover and the Settlar fast-fail are structurally checked only; nothing was exercised against a live provider.
  - **Deviations from the drafted patch:** `fetchAnivexaEpisodeMap` → `fetchAllProviderEpisodesCached`; `onFatalStreamError` → the real `401/403/404/410` branch plus `_triedDirect`/`_triedProxy`; `(VALID_ANIVEXA_PROVIDERS || []).filter(...)` → an `API_SERVERS` filter (that identifier is a `Set` and would have thrown); `window._activeSubtitleBlobs` → the module-scoped `activeSubtitleBlobs`; C4's `(rawTrackUrl, referer)` signature → `(subUrl, signal)` with host-inferred referer, and its throw-on-`!res.ok` dropped because `attachSubtitleTracks` resolves all tracks in one `Promise.all`; C5's `.slice(0, 2)` eager-fetch restriction **skipped** — `chosenIdx` matches `vexin_sub_lang` by naive string equality against `srclang || lang || label`, so capping eager fetches at two tracks risks dropping the caption language the user actually saved. The filter half of C5 is applied.
- [x] **Modular JS consolidation:** the 21 ordered `js/NN-*.js` chunks (themselves the v1.2.5 slice of the 4,280-line `app.js`) were merged 1:1 into 3 combined classic scripts — `js/app-core.js` (`00`–`06`), `js/app-player.js` (`07`–`13`), `js/app-account.js` (`14`–`20`) — with **no code change**: each source chunk is preserved verbatim inside its bundle between `// ===== [START]/[END] <chunk> =====` banners, in the original filename order. The 21 chunk files were deleted. `index.html` now loads the 3 bundles **non-deferred, in order**, in the same position at the end of `<body>` where the 21 tags sat, so execution timing is unchanged; `js/hls-tv-addon.js` and `js/vexin-reanime-ui.js` keep `defer` and still run after all 3, so the addon's overrides of `getStreamType`, `getStreamReferer`, `getActiveHlsProxy` and `rankAnivexaStreams` still win. Top-level `function` declarations stay `window` properties and top-level `let`/`const` share the global lexical scope, so the bundles read each other exactly as the chunks did; **hoisting does not cross the script boundaries**, so new code must go in the bundle that owns it. `sw.js` `CACHE_NAME` → `vexin-v1.2.6` and `STATIC_ASSETS` precaches the 3 bundles; `catalog.json` and the `index.html` announcement strip are aligned to the same release. The three user-visible setup strings in the account bundle still point at the config bundle for Supabase URL/Anon Key.
  - **Unverified:** no browser run for this release. Every one of the 21 source bodies was confirmed present in its target bundle by exact substring match, and all 3 bundles pass `node --check`; catalogue render, episode resolution, XP award, cosmetics and TV Mode remain structurally checked only.

## 8.2 Remaining tasks (bump the cache version on every code edit)

- [ ] **Sync `supabase/schema.sql` in repo:** Ensure the local `supabase/schema.sql` file matches the live Supabase `award_watch_xp`, `equip_cosmetic`, `custom_banner_url`, and `banners` storage policies.
- [ ] **Verify HLS & TV Mode live:** Confirm Cloudflare Worker `Referer.js` deployment and test Auto HLS, new providers (AniHQ, PahE Anime, AnimeHeaven, Mmani, AnimeSalt, AnimeGG), and TV D-pad controls on Render and Sony BRAVIA VU3.
- [ ] **Replace Inline HTML Event Handlers & Add CSP:** Migrate inline `onclick=` / `onchange=` attributes in `index.html` to delegated `addEventListener` bindings and add a compatible Content Security Policy.
- [ ] **Pin Subresource Integrity (SRI):** Add `integrity` and `crossorigin="anonymous"` hashes to external CDN script tags.
- [ ] **Verify the consolidation live:** the 3 bundles are structurally verified only (all parse, every one of the 21 original chunk bodies is present in its bundle by exact substring match). Load the app once in a real browser and confirm catalogue render, episode resolution, XP award and cosmetics before treating the consolidation as proven. **Do not convert the bundles to ES modules to "finish" this:** modules have isolated scope, which would break the shared global lexical scope the bundles rely on and silently defeat `js/hls-tv-addon.js`'s overrides of `getStreamType`, `getStreamReferer`, `getActiveHlsProxy` and `rankAnivexaStreams`. The classic-script bundles are the intended end state, not a stepping stone.
- [ ] **Fix `award_watch_xp` 404 (owner-reported):** the live Supabase RPC returned 404 during owner testing, so XP is not being credited. Inspect the live function definition and re-apply it from `supabase/schema.sql`; do this together with the schema sync item above.
- [ ] **Anivexa-API `RELAY_HOSTS` (owner-reported):** Reanime resolution returns 403/502 because the backend's relay host allowlist does not cover its CDN hosts. This lives in the separate `VenixRyzen/Anivexa-API` repository, not in this frontend.
- [ ] **Anivexa-API seasonal-title matching (owner-reported):** PahE Anime, AnimeSalt, AniWaves and KickAssAnime failed to match a currently-airing seasonal title because the backend matches on one title form only. Matching should also try the Romaji title and the AniList `synonyms` list. Also in the separate backend repository.

---

**Maintained by VenixRyzen — Personal Passion Project**
