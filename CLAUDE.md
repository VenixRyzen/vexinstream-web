# CLAUDE.md — VexinStream
## Master Project Context, Design Philosophy, Feature Inventory & Development Roadmap

**Project:** VexinStream  
**Creator / Maintainer:** VenixRyzen  
**Project Nature:** Personal passion project (non-commercial)  
**Current Release:** `vexin-v1.0.6` (rebirthed — see §0)  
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

# 0. VERSION REBIRTH — READ THIS FIRST

VexinStream's release identifier has been **rebirthed**. The earlier identifiers are retired and must not be reused.

| Phase | Identifier | Status |
|---|---|---|
| Internal upgrade label | `vexinstream-web V9.1` | **Retired** |
| Interim project naming | `vexinstream-V7` | **Retired** |
| First rebirthed release | `vexin-v1.0.3` | **Superseded** |
| **Current release** | **`vexin-v1.0.6`** | **Active** |

**Lineage:** `vexinstream-web V9.1` → `vexinstream-V7` → `vexin-v1.0.3` → **`vexin-v1.0.6`** (current)

`vexin-v1.0.6` is currently the service-worker cache identifier, set in exactly one place: `sw.js:1` (`const CACHE_NAME = "vexin-v1.0.6";`). The activation handler evicts only this app's own obsolete caches (`keys.filter((k) => k !== CACHE_NAME && /^vexin/i.test(k))`), so earlier identifiers (`vexin-v7.3`, `vexinstream-shell-v8.1`, `vexin-v1.0.1`, `vexin-v1.0.2`, `vexin-v1.0.3`, `vexin-v1.0.5`) are matched by that filter and cleared on activation.

**Labels aligned at v1.0.6:** the `index.html` announcement strip, `catalog.json`'s `version` field and `sw.js`'s `CACHE_NAME` all read v1.0.6. Per §7.1, keep them in step — when the release identifier changes, update every occurrence together (announcement strip, `catalog.json`, `CACHE_NAME`, this document) so returning users actually receive the new build.

---

# 1. PROJECT IDENTITY & DESIGN PHILOSOPHY

VexinStream is a **personal passion project** created and maintained by **VenixRyzen**. It is **not** a commercial frontier web product, ad-monetized portal, or enterprise SaaS platform.

Every architectural, visual, and engineering decision should serve the project's core creative and technical pillars:

1. **Web Design & Aesthetic Craft:** Cinema-grade dark/light visual hierarchy inspired by modern anime platforms (such as Re:Anime), featuring full-bleed hero artwork with smooth directional vignettes, borderless rounded poster cards, curated discovery shelves, crisp typography, and custom accent themes.
2. **Performance & Optimization:** Zero-build static delivery, lazy-loaded heavy media engines (`hls.js` and `dash.js` loaded only when needed), request deduplication, bounded `sessionStorage` caches with TTL eviction, and fast startup responsiveness.
3. **Multi-Source Server Support:** Resilience through redundancy—combining 25 Anivexa direct HLS/DASH/MP4 server entries across 12 provider families with 21 curated third-party embed servers, automatic provider racing, and fallback chains.
4. **HLS, DASH & Connection Control:** Native browser playback powered by `HLS.js`, `DASH.js`, a hardened Cloudflare Worker `Referer` proxy, on-the-fly `.srt` to WebVTT subtitle conversion, stall recovery watchdogs, and connection-saver modes (`Auto`, `2G/3G Saver`, `Balanced`, `Max Quality`).
5. **Anime Discovery & Metadata:** Rich AniList GraphQL integration with Jikan fallback, airing schedules, sidebar release timetables, smart randomizer, maturity preferences, Continue Watching timestamps, My List, and optional AniList OAuth progress sync.
6. **Deep Personalization & Progression:** Account profiles, XP and leveling (`+50 XP` per episode), 5 unlockable cosmetic slots (Titles, Name Colors, Name Effects, Avatar Frames, Banners), a Level 50+ Custom & Animated Banner Studio (`WebP`, `GIF`, `MP4`, `WebM` with pan/zoom crop), public profiles, and a global leaderboard.

---

# 2. IMPORTANT: READ THIS BEFORE MODIFYING ANYTHING

This document is the central source of project context for VexinStream. Any AI assistant, coding agent, or new session working on this repository must read this document completely before modifying project files.

VexinStream is an established, feature-rich application—not a blank prototype to be rebuilt from scratch. The objective is to refine, harden, optimize, and elevate the existing application while preserving all working functionality.

## 2.1 Non-negotiable development principles

1. Preserve all existing working features unless the project owner explicitly authorizes their removal.
2. Never replace a functioning feature with a placeholder, mock implementation, simplified stub, or fake success message.
3. Never assume a feature is unused simply because its implementation is detailed.
4. Inspect the actual source files before making changes.
5. Inspect related files whenever a change affects cross-file behavior (HTML IDs, CSS classes, JS handlers, `catalog.json` schemas, `sw.js` cache lists, SQL RPC signatures, or Worker routes).
6. Do not invent database tables, RPC functions, API endpoints, configuration values, or existing functionality.
7. Do not claim a feature works, is secure, or has been tested unless there is concrete verification evidence.
8. Never silently discard existing user data, `localStorage` keys, `sessionStorage` keys, Supabase records, or uploaded files.
9. Prefer targeted, backward-compatible modifications over unnecessary rewrites.
10. When a feature or deployment step cannot be verified from the workspace alone, explicitly identify the limitation.
11. Never sacrifice security to preserve an insecure implementation.
12. If a security fix changes legacy behavior (such as removing hardcoded frontend secrets), preserve the legitimate owner workflow through server-verified authorization.
13. Do not expose secrets, access tokens, private credentials, service-role keys, or OAuth client secrets in frontend code, logs, or documentation.
14. Do not modify production database policies without inspecting existing schema definitions.
15. Do not claim the entire vexin-v1.0.6 upgrade is complete until all implementation, deployment, and regression checks are actually finished.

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

## 3.2 Canonical repository structure

```text
VexinStream/
│
├── CLAUDE.md                 # Master project context, standards, status & roadmap
├── index.html                # Main semantic HTML shell, player, modals, navigation
├── styles.css                # Themes, responsive layout, Re:Anime-style UI & cosmetics
├── app.js                    # Core application logic, catalog, player, auth & personalization
├── catalog.json              # vexin-v1.0.6 canonical server definitions, genres, accent hex map & cosmetics
├── manifest.json             # PWA manifest, icons, display & theme metadata
├── sw.js                     # Service worker for offline shell & smart asset caching
│
├── wrangler.jsonc            # Cloudflare Workers config (for Referer proxy deployment)
├── Referer.js                # Cloudflare Worker HLS Referer & playlist rewriting proxy
│
├── js/
│   ├── hls-tv-addon.js       # TV Remote Mode, D-Pad nav, PWA install modal, stream-kind/ranking overrides
│   ├── security.js           # Planned modular split (not yet extracted from app.js)
│   ├── player.js
│   └── cloud.js
│
└── supabase/
    └── schema.sql            # PostgreSQL tables, RLS policies, column grants & RPCs
```

_(Note: uploaded workspace snapshots sometimes arrive with version suffixes in their filenames. Always rename them to the canonical names above before applying or comparing patches.)_

### 3.2.1 Files present in this workspace

| File | Status |
|---|---|
| `CLAUDE.md`, `index.html`, `styles.css`, `app.js`, `catalog.json`, `manifest.json`, `sw.js` | **Present** |
| `supabase/schema.sql` | **Present** (headed "v8.0" internally — may lag the live database) |
| `wrangler.jsonc`, `Referer.js`, `AnivexaGuide.txt` | **Not in this repository.** The Cloudflare Worker is deployed separately and its source has never been supplied. §4.4 and §8 items describing Worker hardening come from an external snapshot, not from code here. |
| `js/security.js`, `js/player.js`, `js/cloud.js` | **Not started** — `app.js` is still monolithic |
| `supabase/migrations/`, `supabase/tests/` | **Not present** — a migration and its test file were authored and reviewed during earlier v1.0.x work, then deleted at the owner's request |

_This table is the authoritative file inventory. It exists so no future session mistakes a described file for a present one; delete it only if you no longer want that distinction._

## 3.3 Verified external service endpoints

|Service|Verified Active Endpoint / Configuration|Notes|
|---|---|---|
|**Frontend Hosting**|`https://vexinstream-web.onrender.com`|Static site hosted on Render|
|**AniList GraphQL**|`https://graphql.anilist.co`|Primary metadata, search, schedule & user progress sync|
|**Jikan REST API**|`https://api.jikan.moe/v4`|Metadata fallback when AniList fails|
|**Anivexa API v2.3**|`https://anivexa-api-55v6.onrender.com`|Active endpoint (supersedes legacy `anivexa-api.onrender.com` references)|
|**Supabase Project**|`https://vcluslrajxsgwkporcqq.supabase.co`|Auth, PostgreSQL profiles/XP/cosmetics, Storage (`banners` bucket)|
|**Cloudflare Worker**|`https://referercloudflarevexin.venix-ryzen.workers.dev`|HLS `Referer` header & `.m3u8` segment/key rewriting proxy|

# 4. VERSION HISTORY & CURRENT PROGRESS (v8.0 → vexin-v1.0.6)

## 4.1 v8.0 — Core application baseline

- Static PWA architecture with dark/light mode and 6 accent themes.
    
- AniList GraphQL catalog + Jikan fallback + airing schedule + randomizer.
    
- Multi-source embed player with per-server Ad-Shield sandbox memory (`vexin_sandbox_prefs`).
    
- Anivexa HLS.js / DASH.js player with stall recovery and diagnostics console.
    
- Supabase email/password & Google PKCE OAuth, XP/leveling, preset cosmetics, and global leaderboard.
    

## 4.2 v8.1 — Custom & animated banner studio

- Level 50+ (and verified developer) custom profile banner studio.
    
- Client-side HTML5 `<canvas>` pan & zoom (`1.0x–3.0x`) crop exporting `1200px` WebP (`0.9` quality).
    
- Animated `GIF`, `MP4`, and `WebM` banner upload up to `4 MB` via Supabase Storage with old-file cleanup.
    

## 4.3 v9.0 — Previous deployed baseline (superseded by `vexin-v1.0.6`)

- Active UI and `catalog.json` version `9.0` (`+50 XP` per episode, 21 embed servers, 25 Anivexa API server entries, 5 cosmetic categories).
    
- Inspected database schema (`supabase/schema.sql`), service worker (`sw.js`), and Cloudflare Worker (`Referer.js`).
    

## 4.4 vexin-v1.0.6 — Security, streaming reliability, performance & Re:Anime UI upgrade (In Progress)

*(Rebirthed from `vexinstream-web V9.1` → `vexinstream-V7`; see §0.)*

The following improvements have been **designed and drafted in patches** during recent sessions (see §8 for exact deployment and verification status):

1. **Streaming Reliability & Anivexa v2.3 Fixes (`app.js`, `Referer.js`):**
    
    - Added request sequence tracking (`apiLoadSeq`) + `AbortController` cancellation (`activeApiAbortCtrl`) on server switch, episode change, and player close to eliminate race conditions.
        
    - Fixed `rankAnivexaStreams()` to detect `DEFAULT_HLS_PROXY` via `getActiveHlsProxy()` instead of checking only `localStorage`.
        
    - Downranked IP-locked `?for=` MP4 URLs (e.g., AnimeGG links bound to Render's outbound IP) and shortened signed stream `sessionStorage` cache TTL to 3 minutes so expiring CDN tokens (`media.settlar.io`) refresh reliably.
        
    - Updated Reanime resolution to call `/stream/reanime/:id/:lang/:ep` before `/watch/reanime/...`, normalized relative episode IDs from `/episodes/:anilistId`, and avoided blind `/watch/mkissa/...` guessing when an episode ID is absent.
        
    - Stopped mounting raw `.m3u8` manifest URLs into `#video-frame` `<iframe>` on `manifestParsingError` and added direct unproxied retry fallback when proxied playback fails.
        
    - Added on-the-fly `.srt` → WebVTT `Blob` conversion, `Blob` URL cleanup (`revokeSubtitleBlobs()`), and persistent subtitle language selection (`vexin_sub_lang`).
        
    - Added full-body timeout coverage (`fetchJsonWithTimeout`) and external `AbortSignal` composition.
        
2. **Cloudflare Referer Proxy Hardening & Deployment (`Referer.js`, `wrangler.jsonc`):**
    
    - Added `wrangler.jsonc` (`main: "Referer.js"`) to resolve Wrangler v4 deployment failure.
        
    - Wrapped Worker `fetch()` in `try/catch` returning guaranteed `Access-Control-Allow-Origin: *` headers on upstream errors (preventing masked CORS errors when upstream CDNs return 502/errors).
        
    - Extended `.m3u8` rewriting to rewrite `#EXT-X-KEY`, `#EXT-X-MAP`, and `#EXT-X-MEDIA` `URI="..."` attributes, normalize CRLF line endings, forward `Range` and `User-Agent` headers, and strip stale `Content-Length` / `Content-Encoding` headers on rewritten playlists.
        
    - Added SSRF protection blocking non-HTTP(S) protocols, `localhost`, loopback, link-local (`169.254.0.0/16`), and private RFC1918 IP ranges.
        
3. **Performance & PWA Caching (`index.html`, `app.js`, `sw.js`):**
    
    - Removed eager render-blocking `<script>` tags for `hls.js` and `dash.js` from `<head>` and implemented lazy on-demand loading (`ensureHlsLibrary`, `ensureDashLibrary`) with shared in-flight promises.
        
    - Added in-flight request deduplication (`inflightRequests` map) for `fetchAniList()` and `fetchAllProviderEpisodesCached()`.
        
    - Added bounded `sessionStorage` caching (`readSessionCache` / `writeSessionCache`) with TTL expiration and oldest-entry eviction on `QuotaExceededError`.
        
    - Upgraded `sw.js` (`vexin-v1.0.6`) to include `styles.css` in network-first updates, cache only `res.ok` responses, and fall back to `./index.html` on navigation requests with query parameters (`?anime=...&ep=...`) so offline/cold-start loads never reject with `TypeError: Failed to convert value to 'Response'`.
        
4. **Re:Anime-Inspired Visual Design & Mobile UX (`index.html`, `styles.css`, `app.js`):**
    
    - Full-bleed edge-to-edge Hero Spotlight banner with directional gradient vignettes and widened desktop container (`1660px`) aligned beside the fixed `56px` left rail.
        
    - Borderless `10px` rounded poster cards with cleaner metadata hierarchy and a full-height flex shell with an anchored multi-column footer.
        
    - Compact `SUB / DUB / ALL` audio filter pills + `+ More Servers` toggle in the player so 46 server buttons do not overwhelm the player layout.
        
    - Sidebar **Estimated Schedule** mini-widget (`initSidebarSchedule()`) beneath Top Trending.
        
    - Mobile improvements: streamlined top mobile tabs, `scroll-margin-top: 76px` on `#player-section`, `>= 38px–44px` touch targets, dedicated `⛶ Fullscreen` button (supporting iOS `webkitEnterFullscreen`), and left/right double-tap `±10s` seek gestures with visual feedback pill.
        
5. **Security & Database Hardening (`app.js`, `index.html`, `supabase/schema.sql`):**
    
    - Removed hardcoded `DEV_SECRET_CODE` (`"venixdev"`) from `app.js` and guarded `openDevModal()` with `supabaseProfile.is_dev === true`.
        
    - Added `sanitizeUrl()` (`http:`/`https:` allowlist, `blob:` only for local crop previews) across avatars, custom banners, covers, and subtitle URLs.
        
    - Cleaned up `#video-frame` attributes (`allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *; screen-wake-lock *"`, removed duplicate `allowfullscreen` and invalid `allow-encrypted-media` sandbox flag) and added `rel="noopener noreferrer"` on external links.
        
    - Drafted additive PostgreSQL migration for `custom_banner_url` HTTP(S) constraints, `'custom'` banner support in `equip_cosmetic`, and valid ID bounds + hourly burst rate limiting (25 awards/hour) in `award_watch_xp`.
        

# 5. COMPLETE FEATURE INVENTORY (MUST PRESERVE)

All features listed below are active parts of VexinStream and must remain functional across all updates.

## 5.1 Application shell, navigation & aesthetics

- **Fixed Left Navigation Rail (Desktop):** Brand logo button (`resetHome()`), Home/Trending, Top Airing, Popular, Movies, Schedule, Rankings, My List, Random Anime (`playRandomAnime()`), Dev Panel (shown for `is_dev`), Settings.
    
- **Sticky Top Header:** Brand attribution, Brave browser badge, `EN / JP` title language toggle, PWA install button, Maturity filter selector, Settings shortcut, dynamic Auth/Profile badge, and live Anime Search bar.
    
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

- **21 Embed Servers (`catalog.json`):**
    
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
        
- **25 Anivexa API v2.3 Server Entries (`catalog.json`):**
    
    - `Auto HLS (Best • Sub / Dub)` parallel provider race
        
    - 12 provider families: `Senshi`, `Reanime`, `AniWaves`, `KickAssAnime (kaa)`, `MKissa`, `Ani.pm (anipm)`, `AnimeDunya`, `AniZone`, `Anikoto`, `AnimeGG`, `AnimeNoSub` (Raw), `AnimeOnsen` (DASH)
        
- **Per-Server Ad-Shield (`vexin_sandbox_prefs`):** Per-key iframe `sandbox` toggle (`allow-scripts allow-same-origin allow-forms allow-presentation`) with individual ON/OFF and reset controls.
    
- **Player Controls & Connection Modes:**
    
    - `SUB / DUB / ALL` server filter, `+ More Servers` expand/collapse, Prev/Next episode, episode grid with watched markers, Auto-Next toggle, diagnostics console (`Logs`).
        
    - Playback speed (`0.25x–2.0x`), Quality cap (`Auto`, `1080p`, `720p`, `480p`, `360p`, `240p`, `144p`), Codec support check (`AV1`, `HEVC`, `VP9`, `H.264`), Connection modes (`Auto`, `Ultra-Low Internet / 2G-3G Saver`, `Balanced`, `Max Quality`), stall watchdog, and keyboard shortcuts (`Space`, `F`, `M`, `N`, `[`, `]`) + mobile double-tap `±10s` seek.
        

## 5.4 Supabase accounts, XP, cosmetics & Dev panel

- **Auth:** Email/password + Google OAuth (PKCE callback), auto-profile creation trigger (`handle_new_user`).
    
- **XP & Leveling (`award_watch_xp`):** `+50 XP` per unique `(user_id, anime_id, episode_num)`, level formula `floor(sqrt(xp / 100)) + 1`. A server-side daily cap applies (currently 1,500 XP/day). Once it is hit, the client writes a per-user UTC-day lock to `localStorage` (`vexin_xp_cap_<user_id>_<YYYY-MM-DD>`) and stops sending further award RPCs until the day rolls over.
    
- **5 Cosmetic Slots (`equip_cosmetic`):**
    
    - **Titles:** `newcomer` (L1), `sub-enjoyer` (L2), `binge-watcher` (L4), `night-owl` (L6), `sakuga-hunter` (L9), `vexin-vanguard` (L12), `anime-archivist` (L16), `venix-elite` (L20).
        
    - **Name Colors:** `default` (L1), `cyber-cyan` (L2), `sakura-pink` (L3), `emerald-mint` (L5), `royal-gold` (L7), `sunset-gradient` (L10), `nebula-gradient` (L13), `prismatic-rgb` (L18).
        
    - **Name Effects:** `none` (L1), `soft-glow` (L6), `neon-pulse` (L11), `shimmer-sweep` (L15), `chromatic-wave` (L20).
        
    - **Avatar Frames:** `none` (L1), `accent-ring` (L3), `gold-crest` (L8), `cyber-pulse` (L14), `legendary-aura` (L20).
        
    - **Preset Banners:** `sunset-drift` (L1), `sakura-night` (L4), `neon-city` (L8), `aurora-sky` (L12), `starlight-void` (L17), plus `custom` (Level 50+ / Dev).
        
- **Leaderboard & Public Profiles:** Top 50 public profiles (`is_public = true`), search filter, rank display, and `?user=<uid>` deep links.
    
- **Owner / Developer Panel (`dev_update_profile`):** Server-enforced via `profiles.is_dev = true`; allows XP, episodes watched, custom title, and custom hex/gradient color updates.
    

# 6. DATABASE & CLOUDFLARE WORKER SPECIFICATIONS

## 6.1 Supabase PostgreSQL (`supabase/schema.sql`)

- **Tables:** `public.profiles`, `public.watch_xp_log`, `public.cosmetics`.
    
- **Row-Level Security:** Enabled on all 3 tables. `profiles` readable when `is_public = true OR auth.uid() = id`; `watch_xp_log` readable only by `auth.uid() = user_id`; `cosmetics` publicly readable.
    
- **Column-Level Privileges:** `REVOKE UPDATE ON public.profiles FROM authenticated; GRANT UPDATE (display_name, avatar_url, custom_banner_url, is_public, updated_at) ON public.profiles TO authenticated;` prevents direct client tampering with `xp`, `level`, or `is_dev`.
    
- **Pending Additive Migration (to execute in Supabase SQL Editor):**
    
    - Add `custom_banner_url text` column to `public.profiles` with `^https?://` `CHECK` constraints on `avatar_url` and `custom_banner_url`.
        
    - Allow `p_category = 'banner' AND p_value = 'custom'` inside `public.equip_cosmetic`.
        
    - Enforce `p_anime_id > 0`, `1 <= p_episode_num <= 5000`, and a 25-awards/hour burst limit inside `public.award_watch_xp`.
        

## 6.2 Cloudflare Worker (`Referer.js` + `wrangler.jsonc`)

- **Entrypoint config (`wrangler.jsonc`):**
    
    ```
    {
      "name": "referercloudflarevexin",
      "main": "Referer.js",
      "compatibility_date": "2026-12-01"
    }
    ```
    
- **Responsibilities:** Validates `url` and optional `referer` against HTTP(S) and private/loopback IP blocklists, forwards `Range` and `User-Agent`, rewrites `.m3u8` segment lines and `#EXT-X-KEY` / `#EXT-X-MAP` / `#EXT-X-MEDIA` `URI="..."` attributes, and guarantees CORS headers even on `502` upstream failures.
    

# 7. MANDATORY DEVELOPMENT WORKFLOW & RESPONSE FORMAT

## 7.1 Six-stage workflow

1. **Inspect:** Read `CLAUDE.md` and the actual current source files (`index.html`, `styles.css`, `app.js`, `catalog.json`, `sw.js`, `Referer.js`, `supabase/schema.sql`).
    
2. **Plan:** Outline affected files, compatibility impact, security/database implications, and rollback notes.
    
3. **Preserve:** Keep existing storage keys (`vexin_history`, `vexin_watchlist`, `vexin_sandbox_prefs`, `vexin_hls_proxy`, `vexin_anilist_*`), database records, and working features intact.
    
4. **Implement:** Deliver exact `FIND` → `REPLACE` patches or complete drop-in files with consistent version identifiers across `index.html`, `catalog.json`, and `sw.js`.
    
5. **Verify:** Check syntax, DOM IDs, URL validation, CORS headers, mobile layout, and database/RPC permissions; never claim unexecuted live tests succeeded.
    
6. **Report:** Clearly separate **Completed / Applied**, **Ready to Deploy**, and **Remaining / Unverified**.
    

## 7.2 Standard code-modification response format

1. **What I found** — Root cause in the inspected files.
    
2. **What I will change** — Specific fix and rationale.
    
3. **Files affected** — Exact filenames.
    
4. **Implementation** — Exact `FIND` → `REPLACE` blocks or complete drop-in files.
    
5. **Verification** — What was verified vs. what requires live runtime/dashboard action.
    
6. **Remaining issues** — Open items and next priorities.
    

# 8. CURRENT STATUS & REMAINING vexin-v1.0.6 CHECKLIST

## 8.1 Completed & drafted so far

- [x] Inspected full frontend (`index.html`, `styles.css`, `app.js`, `catalog.json`, `sw.js`), database schema (`schema.sql`), Cloudflare Worker (`Referer.js`), and Anivexa v2.3 API guide.
    
- [x] Resolved `wrangler.jsonc` Worker deployment configuration (`main: "Referer.js"`).
    
- [x] Drafted hardened `Referer.js` with guaranteed CORS headers on error, `.m3u8` `URI="..."` key/map rewriting, and SSRF IP filtering.
    
- [x] Drafted `sw.js` (`vexin-v1.0.6`) fixing `styles.css` cache updates and offline/cold-start query-string navigation (`?anime=...&ep=...`).
    
- [x] Drafted `app.js`, `index.html`, and `styles.css` patches for HLS race-condition cancellation, Reanime `/stream/` route priority, IP-locked MP4 downranking, `.srt` → WebVTT conversion, lazy-loaded `HLS.js`/`DASH.js`, `DEV_SECRET_CODE` removal, `sanitizeUrl()`, mobile touch gestures/fullscreen, and Re:Anime-inspired full-bleed hero + compact server filter + sidebar mini-schedule + anchored footer.
    
- [x] Drafted additive Supabase SQL migration for `custom_banner_url` constraints, `'custom'` banner equip support, and `award_watch_xp` rate/bounds protection.
    

## 8.2 Pending deployment & remaining vexin-v1.0.6 tasks

- [ ] **Deploy Cloudflare Worker:** Commit `wrangler.jsonc` + updated `Referer.js` and verify `200`/`502` responses include `Access-Control-Allow-Origin: *`.
    
- [ ] **Deploy Frontend to Render:** Apply the Re:Anime layout + HLS reliability patches to `index.html`, `styles.css`, `app.js`, `js/hls-tv-addon.js`, and `sw.js` (`vexin-v1.0.6`), push to Render, and clear old browser Service Worker cache once.
    
- [ ] **Run Supabase SQL Migration:** Execute the additive migration in Supabase SQL Editor and confirm `is_dev = true` is set on VenixRyzen's row in `public.profiles`.
    
- [ ] **Replace Inline HTML Event Handlers:** Migrate remaining `onclick=` / `onchange=` attributes in `index.html` to delegated `addEventListener` bindings and add a compatible Content Security Policy (CSP).
    
- [ ] **Pin Subresource Integrity (SRI):** Add `integrity` and `crossorigin="anonymous"` hashes to external CDN script tags.
    
- [ ] **Incremental ES Module Split (Optional):** Extract `js/security.js`, `js/player.js`, and `js/cloud.js` from `app.js` once vexin-v1.0.6 runtime changes are verified in production.
    
- [ ] **Full Regression Pass:** Verify all 25 Anivexa server entries, 21 embed servers, mobile iOS/Android playback, and Supabase auth/XP/banner flows end-to-end.
    

**Maintained by VenixRyzen — Personal Passion Project (`vexin-v1.0.6`)**
