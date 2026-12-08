# CLAUDE.md — VexinStream
## Master Project Context, Design Philosophy, Feature Inventory & Development Roadmap

**Project:** VexinStream  
**Creator / Maintainer:** VenixRyzen  
**Project Nature:** Personal passion project (non-commercial)  
**Current Release:** `vexin-v1.1.0` (rebirthed — see §0)  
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

# 0. VERSION REBIRTH & BUMP RULES — READ THIS FIRST

> **MANDATORY VERSIONING RULE:**  
> **If the target version is unclear, ask the user first and do NOT apply changes yet. Bump `sw.js` (`CACHE_NAME`) every single time code is edited or added.**

VexinStream's release identifier has been **rebirthed**. Earlier identifiers are retired and must not be reused.

| Phase | Identifier | Status |
|---|---|---|
| Internal upgrade label | `vexinstream-web V9.1` | **Retired** |
| Interim project naming | `vexinstream-V7` | **Retired** |
| First rebirthed release | `vexin-v1.0.3` | **Superseded** |
| Prior release (no `/js` folder) | `vexin-v1.0.5` | **Superseded** |
| Prior UI & HLS addon release | `vexin-v1.0.6` | **Superseded** |
| **Current release** | **`vexin-v1.1.0`** | **Active** |

**Lineage:** `vexinstream-web V9.1` → `vexinstream-V7` → `vexin-v1.0.3` → `vexin-v1.0.5` → `vexin-v1.0.6` → **`vexin-v1.1.0`** (current)

- `vexin-v1.1.0` is set in `sw.js:1` (`const CACHE_NAME = "vexin-v1.1.0";`). The activation handler evicts obsolete app caches (`keys.filter((k) => k !== CACHE_NAME && /^vexin/i.test(k))`), clearing older versions (`vexin-v7.3`, `vexinstream-shell-v8.1`, `vexin-v1.0.1`–`vexin-v1.0.6`) on activation.
- **Keep all version labels in step:** Whenever code is edited or added, bump `sw.js` (`CACHE_NAME`), update `index.html` (announcement strip & footer), update `catalog.json` (`"version"`), and update `CLAUDE.md` together so returning users always receive the new build.
- **Use accurate canonical filenames only:** Always refer to files by their exact repository names (`index.html`, `styles.css`, `app.js`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/hls-tv-addon.js`). Never use numbered upload suffixes like `app7.js` or `CLAUDE_3.md`.

---

# 1. PROJECT IDENTITY & DESIGN PHILOSOPHY

VexinStream is a **personal passion project** created and maintained by **VenixRyzen**. It is **not** a commercial frontier web product, ad-monetized portal, or enterprise SaaS platform.

Every architectural, visual, and engineering decision should serve the project's core creative and technical pillars:

1. **Web Design & Aesthetic Craft:** Cinema-grade dark/light visual hierarchy inspired by modern anime platforms (such as Re:Anime), featuring full-bleed hero artwork with smooth directional vignettes, borderless rounded poster cards, curated discovery shelves, crisp typography, TV Big-Screen Remote Mode, and custom accent themes.
2. **Performance & Optimization:** Zero-build static delivery, lazy-loaded heavy media engines (`hls.js` and `dash.js` loaded only when needed), request deduplication, bounded `sessionStorage` caches with TTL eviction, and hardware-friendly playback on budget and TV devices.
3. **Multi-Source Server Support:** Resilience through redundancy—combining 25 Anivexa direct HLS/DASH/MP4 server entries across 12 provider families with 21 curated third-party embed servers, automatic provider racing, and fallback chains.
4. **HLS, DASH & Connection Control:** Native browser playback powered by `HLS.js`, `DASH.js`, a hardened Cloudflare Worker `Referer` proxy, on-the-fly `.srt` to WebVTT subtitle conversion, stall recovery watchdogs, and connection-saver modes (`Auto`, `2G/3G Saver`, `Balanced`, `Max Quality`).
5. **Anime Discovery & Metadata:** Rich AniList GraphQL integration with Jikan fallback, airing schedules, sidebar release timetables, smart randomizer, maturity preferences, Continue Watching timestamps, My List, and optional AniList OAuth progress sync.
6. **Deep Personalization & Progression:** Account profiles, XP and leveling (`+50 XP` per episode, `1,500 XP/day` cap), 5 unlockable cosmetic slots (Titles, Name Colors, Name Effects, Avatar Frames, Banners), a Level 50+ Custom & Animated Banner Studio (`WebP`, `GIF`, `MP4`, `WebM` with pan/zoom crop), public profiles, and a global leaderboard.

---

# 2. IMPORTANT: READ THIS BEFORE MODIFYING ANYTHING

This document is the central source of project context for VexinStream. Any AI assistant, coding agent, or new session working on this repository must read this document completely before modifying project files.

VexinStream is an established, feature-rich application—not a blank prototype to be rebuilt from scratch. The objective is to refine, harden, optimize, and elevate the existing application while preserving all working functionality.

## 2.1 Non-negotiable development principles

1. **Version clarity first:** If the next version number is unclear, ask the user before making edits. Every time code is edited or added, bump `sw.js` (`CACHE_NAME`) and align version strings across `index.html`, `catalog.json`, and `CLAUDE.md`.
2. **Use exact filenames:** Always use canonical names (`index.html`, `app.js`, `styles.css`, `catalog.json`, `sw.js`, `manifest.json`, `supabase/schema.sql`, `js/...`), never suffixed snapshot names.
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
├── catalog.json              # vexin-v1.1.0 canonical server definitions, genres, accent hex map & cosmetics
├── app.js                    # Core application logic, catalog, player, auth & personalization
├── sw.js                     # Service worker for offline shell & smart asset caching (bump on every code edit)
├── styles.css                # Themes, responsive layout, Re:Anime-style UI, TV Mode & cosmetics
├── manifest.json             # PWA manifest, icons, display & theme metadata
│
├── supabase/
│   └── schema.sql            # PostgreSQL tables, RLS policies, column grants & RPCs
│
└── js/
    ├── hls-tv-addon.js       # Active (added in v1.0.6): TV Remote Mode, D-Pad nav, PWA install modal, HLS/ranking fixes
    ├── security.js           # Planned modular split (not yet extracted from app.js)
    ├── player.js             # Planned modular split (not yet extracted from app.js)
    └── cloud.js              # Planned modular split (not yet extracted from app.js)
```

_(Note: Previously, v1.0.5 had no separate `/js` folder. `/js` was introduced in vexin-v1.0.6 with `js/hls-tv-addon.js`. Uploaded workspace snapshots sometimes arrive with version suffixes in their filenames—always map them to the canonical names above.)_

### 3.2.1 Authoritative file inventory

| File / Folder | Status |
|---|---|
| `CLAUDE.md`, `index.html`, `catalog.json`, `app.js`, `sw.js`, `styles.css`, `manifest.json` | **Present** |
| `supabase/schema.sql` | **Present** (headed "v8.0" internally — live database has additive v1.0.x limits applied) |
| `js/hls-tv-addon.js` | **Present** (added in vexin-v1.0.6, precached in `sw.js`) |
| `js/security.js`, `js/player.js`, `js/cloud.js` | **Not started** — planned modular split; logic still lives in `app.js` |
| `wrangler.jsonc`, `Referer.js` | Separate Cloudflare Worker deployment (not stored inside the static frontend repo) |

## 3.3 Verified external service endpoints

| Service | Verified Active Endpoint / Configuration | Notes |
|---|---|---|
| **Frontend Hosting** | `https://vexinstream-web.onrender.com` | Static site hosted on Render |
| **AniList GraphQL** | `https://graphql.anilist.co` | Primary metadata, search, schedule & user progress sync |
| **Jikan REST API** | `https://api.jikan.moe/v4` | Metadata fallback when AniList fails |
| **Anivexa API v2.3** | `https://anivexa-api-55v6.onrender.com` | Active endpoint (supersedes legacy `anivexa-api.onrender.com` references) |
| **Supabase Project** | `https://vcluslrajxsgwkporcqq.supabase.co` | Auth, PostgreSQL profiles/XP/cosmetics, Storage (`banners` bucket) |
| **Cloudflare Worker** | `https://referercloudflarevexin.venix-ryzen.workers.dev` | HLS `Referer` header & `.m3u8` segment/key rewriting proxy |

---

# 4. VERSION HISTORY & CURRENT PROGRESS (v8.0 → vexin-v1.1.0)

## 4.1 v8.0 — Core application baseline

- Static PWA architecture with dark/light mode and 6 accent themes.
- AniList GraphQL catalog + Jikan fallback + airing schedule + randomizer.
- Multi-source embed player with per-server Ad-Shield sandbox memory (`vexin_sandbox_prefs`).
- Anivexa HLS.js / DASH.js player with stall recovery and diagnostics console.
- Supabase email/password & Google PKCE OAuth, XP/leveling, preset cosmetics, and global leaderboard.

## 4.2 v8.1 — Custom & animated banner studio

- Custom profile banner studio (later raised to Level 50+ and verified developers).
- Client-side HTML5 `<canvas>` pan & zoom (`1.0x–3.0x`) crop exporting `1200px` WebP (`0.9` quality).
- Animated `GIF`, `MP4`, and `WebM` banner upload (capped at `4 MB` in Supabase Storage) with old-file cleanup.

## 4.3 v9.0 — Previous deployed baseline (superseded by rebirth lineage)

- Active UI and `catalog.json` version `9.0` (`+50 XP` per episode, 21 embed servers, 25 Anivexa API server entries, 5 cosmetic categories).

## 4.4 vexin-v1.0.3 → vexin-v1.1.0 — Current release progress

_(Rebirthed from `vexinstream-web V9.1` → `vexinstream-V7` → `vexin-v1.0.3` → `vexin-v1.0.5` → `vexin-v1.0.6` → `vexin-v1.1.0`; see §0.)_

**Streaming Reliability & Anivexa v2.3 Fixes** (`app.js`, `js/hls-tv-addon.js`, `Referer.js`):

- Added request sequence tracking (`apiLoadSeq`) + `AbortController` cancellation (`activeApiAbortCtrl`) on server switch, episode change, and player close to eliminate race conditions.
- Fixed `rankAnivexaStreams()` and `js/hls-tv-addon.js` to resolve `DEFAULT_HLS_PROXY` with URL validation, extract Referer from both `stream.referer` and `stream.headers.Referer`, try direct playback first when no Referer is needed (e.g., Ani.pm, Senshi) with automatic proxy fallback, and try proxy first when Referer is required (e.g., KickAssAnime, AnimeDunya) with automatic direct fallback.
- Added extensionless HLS URL detection (`stream.type === "hls"` / `/v1/object/`) so signed CDN URLs (`media.settlar.io`) route through HLS.js instead of failing in native `<video>`.
- Downranked IP-locked `?for=` MP4 URLs (AnimeGG links bound to Render's outbound IP) and shortened signed stream `sessionStorage` cache TTL to 3 minutes.
- Updated Reanime resolution to try `/stream/reanime/:id/:lang/:ep` before `/watch/reanime/...`, normalized relative episode IDs from `/episodes/:anilistId`, and avoided blind `/watch/mkissa/...` guessing when an episode ID is absent.
- Stopped mounting raw `.m3u8` manifest URLs into `#video-frame` `<iframe>` on `manifestParsingError`.
- Added on-the-fly `.srt` → WebVTT `Blob` conversion, `Blob` URL cleanup (`revokeSubtitleBlobs()`), and persistent subtitle language selection (`vexin_sub_lang`).

**TV Remote Mode & PWA TV Install** (`js/hls-tv-addon.js`, `styles.css`, `index.html`, `manifest.json`):

- Created `/js` folder and `js/hls-tv-addon.js` in vexin-v1.0.6.
- Added auto-detected + manually toggleable 📺 TV Remote Mode (`body.tv-mode`) with D-pad spatial focus navigation (`ArrowUp`/`Down`/`Left`/`Right` + `Enter` + `Backspace`/`Escape`), glowing focus rings, `scrollIntoView`, and TV media remote keys (`MediaPlayPause`, `MediaFastForward`, `MediaRewind`, `MediaTrackNext`, `MediaTrackPrevious`).
- Added 📲 TV / App Install Modal with native `beforeinstallprompt` support, one-click URL copy, and step-by-step Sony BRAVIA / Google TV (TV Bro), Android, and iOS instructions.

**Performance & PWA Caching** (`index.html`, `app.js`, `sw.js`):

- Lazy-loaded `hls.js` (`1.7.4`) and `dash.js` (`4.7.4`) on demand instead of render-blocking `<head>` tags.
- Added in-flight request deduplication (`inflightRequests`) and bounded `sessionStorage` caching with TTL eviction.
- Updated `sw.js` (`CACHE_NAME = "vexin-v1.0.6"`) with `./js/hls-tv-addon.js` precaching, network-first updates for `index.html`/`styles.css`/`app.js`/`catalog.json`, and restored the `./index.html` → `503` navigation fallback so query-string deep links (`?anime=...&ep=...`) never crash with `TypeError: Failed to convert value to 'Response'`.

**Re:Anime-Inspired Visual Design & Mobile UX** (`index.html`, `styles.css`, `app.js`):

- Full-bleed edge-to-edge Hero Spotlight banner with directional vignettes and widened desktop container (`1660px`) aligned beside the fixed `56px` left rail.
- Borderless `10px` rounded poster cards, full-height flex shell with anchored multi-column footer, compact `SUB / DUB / ALL` server filter + `+ More Servers` toggle, and sidebar **Estimated Schedule** mini-widget.
- Mobile improvements: streamlined top mobile tabs, `scroll-margin-top: 76px` on `#player-section`, `>= 38px–44px` touch targets, dedicated `⛶ Fullscreen` button, and double-tap `±10s` seek gestures.

**Supabase Rate Limits & Storage Lockdown** (`supabase/schema.sql`, `app.js`):

- Raised custom banner requirement to Level 50+ (`240,100 XP`, or `is_dev = true`), capped file size at `4 MB`, enforced max 2 banner uploads per 24 hours, and removed broad `SELECT` listing policies on the `banners` bucket.
- Enforced `1,500 XP/day` (30 episodes per UTC day) + 90-second cooldown + `pg_advisory_xact_lock` concurrency protection in `award_watch_xp`, with client-side UTC-day lock (`vexin_xp_cap_<user_id>_<YYYY-MM-DD>`).
- Removed the legacy `DEV_SECRET_CODE` (`"venixdev"`) from `app.js` and gated `openDevModal()` on `supabaseProfile.is_dev !== true`.

---

# 5. COMPLETE FEATURE INVENTORY (MUST PRESERVE)

All features listed below are active parts of VexinStream and must remain functional across all updates.

## 5.1 Application shell, navigation & aesthetics

- **Fixed Left Navigation Rail (Desktop):** Brand logo button (`resetHome()`), Home/Trending, Top Airing, Popular, Movies, Schedule, Rankings, My List, Random Anime (`playRandomAnime()`), Dev Panel (shown for `is_dev`), Settings.
- **Sticky Top Header:** Brand attribution, Brave browser badge, `EN / JP` title language toggle, 📺 TV Mode toggle, 📲 TV / App PWA install modal button, Maturity filter selector, Settings shortcut, dynamic Auth/Profile badge, and live Anime Search bar.
- **Mobile Navigation:** Horizontal catalog filter tabs + fixed 6-column bottom navigation bar (`Home`, `Airing`, `Schedule`, `Ranks`, `My List`, `Profile/Level`).
- **Announcement Strip:** Dismissible release banner with Leaderboard shortcut.
- **Themes & Personalization:** Dark & Light modes + 6 accent themes (`purple: #7c5cff`, `cyan: #06b6d4`, `crimson: #ef4444`, `emerald: #10b981`, `amber: #f59e0b`, `pink: #ec4899`).

## 5.2 Anime metadata, discovery & sync

- **AniList GraphQL + Jikan Fallback:** Titles (`english`, `romaji`, `native`, `synonyms`), cover/banner art, plain-text synopsis, episode count, duration, format, status, season year, score, genres, next airing countdown, 12s timeout + 1 retry (`650ms` delay), FNV-1a hashed `sessionStorage` cache.
- **Hero Spotlight Carousel:** Up to 6 trending titles, auto-advances only when Trending is active and the player is closed, Watch Now + My List buttons, dots, and prev/next arrows.
- **Top Trending Sidebar & Estimated Schedule:** Top 10 ranked list (`NOW`, `AIRING`, `ALL-TIME`) + 7-day mini airing timetable.
- **Catalog Tabs & Filters:** `TRENDING`, `AIRING`, `POPULAR`, `MOVIES`, `SCHEDULE`, `LEADERBOARD`, `WATCHLIST`, `SEARCH`, filtered by Genre, Year, Format, Status, and Audio (`Sub`/`Dub`/`All`).
- **Maturity Preference:** `SFW`, `Standard`, and `Mature / 18+` (client-side content preference; never described as a security control).
- **Continue Watching (`vexin_history`) & My List (`vexin_watchlist`):** Up to 20 resume entries with playback timestamp, duration bar, individual delete, and clear all.
- **Optional AniList OAuth (`vexin_anilist_*`):** Watch progress sync via `SaveMediaListEntry`.
- **Deep Links & OpenGraph Metadata:** `?anime=<id>&ep=<ep>` and `?user=<uid>` with dynamic document title and OG/Twitter meta tags.

## 5.3 Streaming engine, servers & player controls

**21 Embed Servers (`catalog.json`):**

1. `MegaPlay` (Sub/Dub)
2. `Vidnest` (Sub/Dub)
3. `AnimePahe Embed` (Sub/Dub)
4. `VidLink Pro` (Sub/Dub — uses `{accent}`)
5. `Videasy HD` (Sub/Dub — uses `{accent}`)
6. `VidSrc.cc` (Sub/Dub — `defaultSandbox: true`)
7. `VidSrc.icu` (Sub/Dub — `defaultSandbox: true`)
8. `AutoEmbed` (Sub — `defaultSandbox: true`)
9. `Embed.su` (Sub — `defaultSandbox: true`)
10. `MultiEmbed` (Sub — `defaultSandbox: true`)
11. `RiveStream` (Sub)
12. `2Embed Anime` (Sub)
13. `ZokoAnime` (Sub/Dub)

**25 Anivexa API v2.3 Server Entries (`catalog.json`):**

- `Auto HLS (Best • Sub / Dub)` parallel provider race
- 12 provider families: `Senshi`, `Reanime`, `AniWaves`, `KickAssAnime (kaa)`, `MKissa`, `Ani.pm (anipm)`, `AnimeDunya`, `AniZone`, `Anikoto`, `AnimeGG`, `AnimeNoSub` (Raw), `AnimeOnsen` (DASH)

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

---

# 7. MANDATORY DEVELOPMENT WORKFLOW & RESPONSE FORMAT

## 7.1 Six-stage workflow

1. **Check Version First:** If the target version number is unclear or unspecified, ask the user and do not apply changes yet. Whenever editing or adding code, bump `sw.js` (`CACHE_NAME`) and keep `index.html`, `catalog.json`, and `CLAUDE.md` aligned.
2. **Inspect:** Read `CLAUDE.md` and the actual canonical source files (`index.html`, `styles.css`, `app.js`, `catalog.json`, `sw.js`, `manifest.json`, `js/hls-tv-addon.js`, `supabase/schema.sql`).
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

## 8.1 Completed so far (vexin-v1.1.0)

- [x] **v1.1.0 UI & server rework:** added a **⚡ Default to Ad-Free Direct HLS** preference (`vexin_prefer_hls`, `togglePreferDirectHls()`) so episodes start in native ad-free HLS and fall back to embeds automatically; `openAnime()` honours it; `updateAdShieldUI()` surfaces an inline **⚡ Ad-Free HLS** jump button on embed servers.
- [x] **v1.1.0 streaming fixes:** direct↔proxy two-way fallback in `attachHlsStream()` (fixes Origin/Referer 403 on signed CDNs such as Ani.pm / `media.settlar.io`), `MANIFEST_PARSING_ERROR` → MP4 retry for extensionless `/v1/object/` URLs, extra raced-provider fallbacks from Auto HLS (`_extraFallbacks`), and a forced-proxy option in `buildProxiedStreamUrl()`.
- [x] **v1.1.0 server list:** removed `Embed.su` and `2Embed Anime` (both dead servers) — embed providers **21 → 19**; switched all remaining embed servers to `defaultSandbox: false`; reordered `apiServers` so Ani.pm and AnimeGG are tried first after Auto HLS.
- [x] Established `vexin-v1.0.6` version lineage and `sw.js` cache bump rules.
- [x] Added `/js` directory with `js/hls-tv-addon.js` (HLS/DASH direct-vs-proxy routing, extensionless `media.settlar.io` HLS fix, TV Remote Mode D-pad spatial navigation, and PWA/TV install modal).
- [x] Restored `./index.html` → `503` navigation fallback in `sw.js` (`vexin-v1.0.6`) and precached `./js/hls-tv-addon.js`.
- [x] Applied Supabase daily rate limits (`1,500 XP/day`, `90s` cooldown, Level 50+ / 2 banner uploads per 24h) and removed broad bucket-wide `SELECT` listing policies on `banners`.
- [x] Applied Re:Anime-inspired UI layout, audio filter pills, sidebar mini-schedule, and mobile touch/fullscreen improvements.
- [x] Removed the legacy `DEV_SECRET_CODE` (`"venixdev"`) from `app.js` and gated `openDevModal()` on `supabaseProfile.is_dev !== true`.

## 8.2 Remaining tasks (bump the cache version on every code edit)

- [ ] **Sync `supabase/schema.sql` in repo:** Ensure the local `supabase/schema.sql` file matches the live Supabase `award_watch_xp`, `equip_cosmetic`, `custom_banner_url`, and `banners` storage policies.
- [ ] **Verify HLS & TV Mode live:** Confirm Cloudflare Worker `Referer.js` deployment and test Auto HLS, Ani.pm, Senshi, KickAssAnime, and TV D-pad controls on Render and Sony BRAVIA VU3.
- [ ] **Replace Inline HTML Event Handlers & Add CSP:** Migrate inline `onclick=` / `onchange=` attributes in `index.html` to delegated `addEventListener` bindings and add a compatible Content Security Policy.
- [ ] **Pin Subresource Integrity (SRI):** Add `integrity` and `crossorigin="anonymous"` hashes to external CDN script tags.
- [ ] **Incremental ES Module Split:** Extract `js/security.js`, `js/player.js`, and `js/cloud.js` from `app.js` once runtime verification is complete.

---

**Maintained by VenixRyzen — Personal Passion Project (`vexin-v1.1.0`)**
