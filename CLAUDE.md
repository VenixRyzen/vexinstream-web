# CLAUDE.md — VexinStream
## Master Project Context, Feature Inventory, Engineering Standards & Development Roadmap

**Project:** VexinStream  
**Creator / Developer:** VenixRyzen  
**Current UI / Catalog Release:** v9.0  
**Next Planned Release:** v9.1  
**Application Type:** Zero-build static web application / Progressive Web App (PWA)  
**Hosting:** Render  
**Primary Frontend:** HTML, CSS, Vanilla JavaScript  
**Backend:** Supabase  
**Primary Metadata Provider:** AniList GraphQL  
**Streaming Infrastructure:** Multiple third-party embed providers, Anivexa API, HLS.js, DASH.js, and a Cloudflare Worker Referer proxy.

---

# 1. IMPORTANT: READ THIS BEFORE MODIFYING ANYTHING

This document is the central source of project context for VexinStream.

Any AI assistant, coding agent, developer, or new conversation working on this project must read this document before modifying project files.

VexinStream is an existing application with many interconnected features. It is NOT a blank project, a prototype, or an application that should be rebuilt from scratch.

The primary objective is to improve and maintain the existing application without sacrificing its existing functionality.

## 1.1 Non-negotiable development principles

1. Preserve all existing working features unless the project owner explicitly authorizes their removal.
2. Never replace a functioning feature with a placeholder, mock implementation, simplified version, or fake success message.
3. Never assume that a feature is unused simply because its implementation is complicated.
4. Inspect the actual source files before making changes.
5. Inspect related files whenever a change affects their functionality.
6. Do not invent database tables, RPC functions, API endpoints, configuration values, or existing functionality.
7. Do not claim that a feature works, is secure, or has been tested unless there is evidence.
8. Never silently discard existing user data, localStorage values, sessionStorage values, Supabase records, or uploaded files.
9. Prefer targeted, backward-compatible modifications over unnecessary rewrites.
10. When a feature cannot be verified, explicitly identify the limitation.
11. Never sacrifice security to preserve an insecure implementation.
12. If a security fix requires changing an existing feature's behavior, explain the impact and preserve the intended functionality through a safer implementation.
13. Do not expose secrets, access tokens, private credentials, service-role keys, or OAuth tokens in frontend code, logs, or documentation.
14. Do not modify production database policies or deploy backend changes without inspecting the existing backend definitions.
15. Do not claim that the entire v9.1 upgrade is complete simply because the frontend changes have been written.

## 1.2 Project owner's technical experience

The project owner does not personally write or maintain the application's code.

AI coding assistants are responsible for performing the actual implementation.

Therefore:

- Explain technical decisions in understandable language.
- Do not require the project owner to manually write complex code.
- Provide complete files or practical patches when requested.
- Explain which files need to be replaced or uploaded.
- Clearly identify actions that require access to Supabase, Render, Cloudflare, or another external dashboard.
- Never assume that the project owner knows how to resolve a database migration or deployment problem manually.
- Do not hide unresolved issues behind technical jargon.

The project owner should be able to understand the current development state without needing to read thousands of lines of JavaScript.

---

# 2. PROJECT OVERVIEW

VexinStream is an anime discovery and streaming web application developed by VenixRyzen.

It combines anime metadata discovery, multiple streaming sources, playback optimization, watch history, user authentication, XP progression, profile customization, leaderboards, and PWA functionality.

The application is designed around a static frontend with external APIs and a Supabase backend.

## 2.1 Main services and integrations

### AniList GraphQL

Primary metadata provider:

https://graphql.anilist.co

Used for:

- Anime metadata.
- Anime titles in English, Romaji, and Japanese.
- Cover images and banner images.
- Descriptions and genres.
- Episode counts and duration.
- Release year and season.
- Anime format and release status.
- Average scores.
- Trending and popular anime.
- Airing schedules.
- Next airing episode information.
- Anime search.
- AniList watch-progress synchronization.

### Jikan REST API

Fallback metadata provider:

https://api.jikan.moe/v4

Used when AniList requests fail for supported catalog operations.

Jikan is a metadata fallback, not a replacement for every AniList capability.

### Anivexa API

The inspected application inventory references:

https://anivexa-api-55v6.onrender.com

The original documentation also referenced:

https://anivexa-api.onrender.com

**Important:** These endpoint references conflict. Inspect the actual active application configuration before changing or standardizing the endpoint.

Anivexa is used for:

- Episode stream resolution.
- Multiple anime streaming providers.
- HLS stream retrieval.
- DASH stream retrieval.
- Provider availability checking.
- Stream ranking.
- Subtitles and WebVTT tracks.
- Automatic provider fallback.
- Parallel stream resolution.

### Supabase

Used for:

- Email/password authentication.
- Google OAuth authentication.
- User profiles.
- XP and leveling.
- XP transaction history.
- Cosmetic ownership and equipment.
- Public profiles.
- Global leaderboard.
- Custom profile banners.
- Storage uploads.
- Server-side privileged operations.

### Cloudflare Worker

The project uses a Referer proxy associated with:

https://referercloudflarevexin.venix-ryzen.workers.dev

Used to route certain Referer-restricted streaming requests.

The actual Worker source code has not yet been supplied for inspection.

Do not assume the Worker has SSRF protection, a provider allowlist, authentication, or other security controls until its implementation has been inspected.

---

# 3. PROJECT ARCHITECTURE

## 3.1 Zero-build architecture

VexinStream currently uses a static frontend architecture.

The application runs directly in the browser without a bundler or compilation pipeline.

The existing architecture is based on:

- HTML.
- CSS.
- Vanilla JavaScript.
- JSON configuration.
- External JavaScript libraries.
- External APIs.
- Supabase.

### Hard architectural constraint

Do NOT introduce the following without explicit permission:

- React.
- Vue.
- Angular.
- Next.js.
- Nuxt.
- Vite.
- Webpack.
- Parcel.
- Node.js build pipelines.
- TypeScript compilation.
- Mandatory package installation.
- A development server required to build the application.

Do not turn this project into a framework-based application simply because doing so would make a particular implementation easier.

The existing static architecture must remain deployable on Render.

**Important exception:** Splitting JavaScript into ordinary browser-compatible ES modules is allowed. It does not inherently require a build system.

## 3.2 Expected project file structure

The original project documentation describes:

```text
VexinStream/
│
├── CLAUDE.md
├── index.html
├── styles.css
├── app.js
├── catalog.json
├── manifest.json
├── sw.js
│
├── js/
│   ├── security.js
│   ├── player.js
│   └── cloud.js
│
└── supabase/
    └── schema.sql
```

This is an intended logical structure, not proof that every file currently exists.

A previous inspection used these workspace filenames:

```text
CLAUDE_5.md
index_3.html
manifest_2.json
styles_3.css
sw_2.js
app_3.js
catalog_2.json
```

These filenames may be workspace-generated variants or uploaded copies.

Always inspect the actual current workspace before assuming the filenames or file structure.

## 3.3 File responsibilities

| File | Responsibility |
|---|---|
| `index.html` | Application structure, navigation, modals, controls, player containers and semantic markup |
| `styles.css` | Themes, responsive layout, visual design, animations, player styling and cosmetics |
| `app.js` | Main application initialization and feature orchestration |
| `catalog.json` | Anime-related configuration, provider definitions, genres and cosmetic catalogs |
| `manifest.json` | PWA identity, icons, theme and installation configuration |
| `sw.js` | Service worker, application shell caching and cache invalidation |
| `js/security.js` | Planned security and validation utilities |
| `js/player.js` | Planned streaming and playback functionality |
| `js/cloud.js` | Planned Supabase, authentication and cloud functionality |
| `supabase/schema.sql` | Database tables, RPCs, permissions, triggers and policies |

The modular JavaScript files are part of the proposed v9.1 architecture. Do not assume they already exist.

---

# 4. VERSION HISTORY AND CURRENT DEVELOPMENT STATE

## 4.1 v8.0 — Core application

The v8.0 baseline included:

- Static PWA architecture.
- AniList GraphQL integration.
- Anime catalog.
- Multi-source embed player.
- Per-server Ad-Shield sandbox memory.
- Anivexa HLS.js fallback.
- Supabase authentication.
- XP and leveling.
- Preset cosmetics.
- Global leaderboard.
- Original Owner Dev modal.

## 4.2 v8.1 — Custom profile banners

The v8.1 development added:

- Level 30+ custom banner functionality.
- Static image upload.
- Client-side HTML5 canvas crop and zoom.
- PNG, JPG and WebP support.
- Animated GIF support.
- MP4 and WebM support.
- Supabase Storage integration.
- Custom banner preview.
- Automatic cleanup of the previous custom banner.

## 4.3 v9.0 — Current UI/catalog release

The inspected HTML and catalog contain v9.0 release identifiers.

Observed examples:

- Announcement strip: `VEXINSTREAM v9.0 • XP & RANKINGS LIVE`.
- Footer version identifier: `v9.0`.
- `catalog.json` version: `9.0`.

However, service worker cache identifiers are inconsistent.

The inspected service worker uses:

`vexin-v7.3`

Other historical documentation references:

- `vexin-v6`
- `vexinstream-shell-v8.1`
- `vexinstream-shell-v9.0`

Do not assume any of these historical identifiers are the correct active cache name.

Inspect the actual `sw.js` before making changes.

## 4.4 v9.1 — Planned security, reliability and performance upgrade

v9.1 is intended to improve the existing application while preserving all established features.

The planned scope includes:

1. Full restoration of the intended streaming provider list.
2. Embed catalog compatibility fixes.
3. HLS proxy URL correction.
4. Removal of the frontend developer secret.
5. Server-verified developer authorization.
6. Server-side XP validation and anti-replay protection.
7. Stronger Supabase RLS and Storage policies.
8. XSS prevention.
9. Removal of inline event handlers.
10. Stronger URL and iframe validation.
11. Safer localStorage and sessionStorage access.
12. Improved network timeout handling.
13. Lazy loading of HLS.js and DASH.js.
14. Parallelized non-dependent startup tasks.
15. Modular JavaScript architecture.
16. Improved error handling and diagnostics.
17. Regression testing of all existing features.

**v9.1 is a target specification. It must not be described as completed until implementation and testing are actually finished.**

---

# 5. COMPLETE FEATURE INVENTORY

The following features are part of the established VexinStream product scope.

They must be preserved during maintenance and upgrades unless the owner explicitly requests otherwise.

## 5.1 Application shell and navigation

### Desktop navigation

- Fixed left navigation rail.
- Brand logo button.
- Home / Trending navigation.
- Airing navigation.
- Popular navigation.
- Movies navigation.
- Schedule navigation.
- Rankings navigation.
- My List navigation.
- Random anime button.
- Developer navigation button.
- Settings button.

The rail uses the existing `resetHome()`, `playRandomAnime()`, and navigation functionality.

Preserve existing behavior and identifiers where possible.

### Header

- VexinStream brand.
- VenixRyzen attribution.
- Brave browser detection badge.
- EN / JP title language toggle.
- PWA installation button.
- Maturity filter control.
- Settings shortcut.
- Dynamic authentication/profile button.
- Anime search field.
- Search submission.

### Mobile navigation

- Responsive mobile navigation tabs.
- Horizontal navigation scrolling.
- Fixed six-column bottom navigation.
- Home.
- Airing.
- Schedule.
- Rankings.
- My List.
- Dynamic Profile / Level button.

### Announcement strip

- Dismissible release announcement.
- Leaderboard shortcut.
- Dismiss button.

Do not remove the announcement functionality when updating the version identifier.

## 5.2 Anime metadata and catalog

### AniList GraphQL metadata

The application retrieves information including:

- AniList ID.
- MyAnimeList ID.
- Adult-content indicator.
- English title.
- Romaji title.
- Native title.
- Synonyms.
- Cover image.
- Extra-large cover image.
- Banner image.
- Episode count.
- Duration.
- Release status.
- Format.
- Season year.
- Average score.
- Genres.
- Description.
- Next airing episode.

The description should remain plain text where possible, rather than injecting untrusted HTML.

### Request handling

The existing application inventory describes:

- 12-second request timeout.
- One automatic retry.
- 650ms retry delay.
- Jikan fallback for supported failed requests.
- Session-based GraphQL response caching.
- FNV-1a hashing for cache keys.

Preserve the intended fallback and caching behavior when improving network code.

### Hero Spotlight

- Trending anime carousel.
- Up to six anime.
- Banner image or cover fallback.
- Average score.
- Format.
- Release year.
- Episode count.
- Top three genres.
- Anime synopsis.
- Watch Now action.
- My List toggle.
- Carousel dots.
- Previous and next controls.
- Automatic carousel advancement.

The carousel should only advance when appropriate, including when the player is closed and the active tab is Trending.

### Top Trending sidebar

- Ranked top ten list.
- Rank styling for the top three.
- Anime cover thumbnail.
- Score.
- Format.
- Episode count.
- NOW tab.
- AIRING tab.
- ALL-TIME tab.

### Catalog tabs

- Trending Now.
- Top Airing.
- Most Popular.
- Anime Movies.
- My Saved List.
- Search Results.

### Filters

- Genre filters.
- Release year.
- Anime format.
- Release status.
- Audio preference.
- Sub.
- Dub.
- All.

Genres include:

- Action.
- Adventure.
- Comedy.
- Drama.
- Fantasy.
- Horror.
- Mecha.
- Music.
- Mystery.
- Psychological.
- Romance.
- Sci-Fi.
- Slice of Life.
- Sports.
- Supernatural.
- Thriller.
- Ecchi when allowed by the maturity setting.

### Randomizer

- Surprise anime selection.
- Random page selection from popular anime.
- Minimum average score filter.
- Maturity-aware results.

### Maturity filter

Existing modes:

- SFW.
- Standard.
- Mature / 18+.

The first-visit selection is persisted.

Existing filtering behavior includes:

- Hentai exclusion.
- Adult-content filtering.
- Ecchi filtering depending on the selected mode.

**Security rule:** Maturity filtering is a frontend content preference, not access control or a reliable age-verification system.

Never describe a client-side maturity filter as a security boundary.

### Airing schedule

- Local-timezone schedule.
- 24-hour date window.
- Previous day.
- Today.
- Next day.
- Date picker.
- Localized airing time.
- Anime cover.
- Episode number.
- Format.
- Genres.
- Aired/upcoming status.
- Click-to-play action.

### Deep links and metadata

Existing deep-link patterns include:

- `?anime=<id>&ep=<ep>`
- `?user=<uid>`

The application also updates:

- Document title.
- OpenGraph title.
- OpenGraph description.
- OpenGraph image.
- Twitter title.
- Twitter description.
- Twitter image.
- Browser history state.

Validate IDs and values before using them in requests or DOM updates.

---

# 6. STREAMING ENGINE AND PLAYER

The streaming system is one of the most important parts of VexinStream.

Do not simplify it into a single video player.

VexinStream intentionally supports multiple providers because provider availability and reliability vary.

## 6.1 Embed streaming providers

The intended v9.1 priority list includes:

1. MegaPlay — Sub/Dub.
2. Vidnest — Sub/Dub.
3. AnimePahe Embed — Sub/Dub.
4. VidLink Pro — Sub/Dub.
5. Videasy HD — Sub/Dub.
6. VidSrc.cc — Sub/Dub.
7. VidSrc.icu — Sub/Dub.
8. AutoEmbed.
9. Embed.su.
10. MultiEmbed.
11. RiveStream.
12. 2Embed Anime.
13. ZokoAnime.

Provider availability and language support must be checked against the actual catalog configuration.

The inspected files contain conflicting provider definitions and schemas.

Do not silently assume the manifest's intended list matches the active runtime list.

### Critical provider schema discrepancy

The inspected `app_3.js` uses an embed server configuration resembling:

- `id`.
- `idMal`.
- `ep`.
- `accent`.
- `template`.

The inspected `catalog_2.json` instead defines:

- `url`.
- `malId`.
- `anilistId`.

This mismatch can break playback if the catalog is loaded into code expecting `s.template`.

**Required action:** Establish one consistent schema and update both the catalog and player implementation together.

Do not remove existing providers while resolving this problem.

## 6.2 Per-server Ad-Shield sandbox memory

Existing storage key:

`vexin_sandbox_prefs`

The player remembers sandbox preferences separately for each server.

The existing sandbox configuration includes:

- `allow-scripts`.
- `allow-same-origin`.
- `allow-forms`.
- `allow-presentation`.
- `allow-encrypted-media`.

The Ad-Shield control must remain available.

Requirements:

- Preserve per-server preferences.
- Preserve individual ON/OFF controls.
- Preserve the reset option.
- Do not blindly apply one sandbox configuration to every provider.
- Test embeds individually.
- Never weaken iframe restrictions without a documented reason.

Important: Combining `allow-scripts` and `allow-same-origin` can weaken iframe isolation, especially for same-origin content. Evaluate the actual provider origin and required functionality before retaining this combination.

## 6.3 Anivexa API providers

The inspected inventory describes 12 provider families:

- Senshi.
- Reanime.
- AniWaves.
- KickAssAnime / KAA.
- MKissa.
- Ani.pm.
- AnimeDunya.
- AniZone.
- Anikoto.
- AnimeGG.
- AnimeNoSub.
- AnimeOnsen.

The API configuration also contains Sub and Dub variants, with AnimeOnsen described as a DASH source.

There are 25 server entries in the inspected implementation inventory, including Auto HLS Sub/Dub race modes and individual provider entries.

### Anivexa functionality

- API warm-up request.
- Episode map retrieval.
- Provider availability indicators.
- Stream payload retrieval.
- Session caching.
- Stream ranking.
- HLS support.
- DASH support.
- MP4 fallback.
- Embed fallback.
- Subtitle attachment.
- Provider retry.
- Same-language fallback.
- Parallel provider resolution.

### Stream ranking

The inspected implementation describes ranking preferences including:

- HLS.
- DASH.
- MP4.
- Embed.
- Referer availability.
- Active status.
- Soft subtitles.
- Provider priority.

Do not change ranking behavior without considering the effect on playback quality and compatibility.

## 6.4 Auto HLS parallel race

The intended system supports:

- Auto HLS Best Sub.
- Auto HLS Best Dub.
- Parallel provider resolution.
- Selection of an available result.

Reliability requirements:

- Bound the number of concurrent requests.
- Cancel or abandon unnecessary losing requests where possible.
- Avoid unnecessary duplicate resolution.
- Handle rejected providers without breaking the entire race.
- Distinguish provider failure from network failure.
- Avoid excessive API requests.
- Preserve a usable fallback when the preferred provider fails.

## 6.5 Cloudflare Referer proxy

Configured proxy:

`https://referercloudflarevexin.venix-ryzen.workers.dev`

Existing storage key:

`vexin_hls_proxy`

The application can rewrite certain stream URLs through the proxy.

### Known proxy configuration issue

The inspected `app_3.js` defines:

`referercloudflarevexin.venix-ryzen.workers.dev`

without the `https://` scheme.

This can result in an incorrect relative URL.

The active proxy configuration must be validated using the URL API.

### Required proxy security

The Cloudflare Worker must independently enforce:

- HTTPS destination requirements where applicable.
- Strict destination hostname allowlisting.
- Private and reserved IP rejection.
- DNS resolution and redirect protections.
- Safe redirect handling.
- Request method restrictions.
- Reasonable response-size limits.
- Abuse and rate limiting.
- Appropriate CORS behavior.
- No arbitrary URL proxying.

Frontend URL validation does not replace Worker-side validation.

Do not turn this Worker into a general-purpose open proxy.

The Worker source has not yet been supplied, so its current protections are unknown.

## 6.6 HLS.js and DASH.js

Existing inspected library versions:

- HLS.js 1.5.17.
- DASH.js 4.7.4.

The player supports:

- HLS playback.
- DASH playback.
- MP4 fallback.
- Subtitle tracks.
- Playback recovery.
- Quality selection.
- Playback speed.

### Planned optimization

Lazy-load HLS.js and DASH.js only when a stream actually needs them.

Requirements:

- Prevent duplicate script loading.
- Share an in-progress library loading promise.
- Handle script load failures.
- Check browser playback compatibility.
- Preserve a fallback.
- Do not load a library unnecessarily for ordinary embed playback.

## 6.7 Player controls

Preserve:

- Sub/Dub switching.
- Episode navigation.
- Previous episode.
- Next episode.
- Direct episode jump.
- Watched episode markers.
- Auto-Next.
- My List shortcut.
- Next Server.
- Primary Server.
- Diagnostics console.
- Playback speed.
- Quality selection.
- Codec selection.
- Connection mode.
- Ad-Shield toggle.
- Keyboard shortcuts.

### Keyboard shortcuts

- Space: Play/Pause.
- F: Fullscreen.
- M: Mute.
- N: Next episode.
- `[`: Decrease speed.
- `]`: Increase speed.

Shortcuts must not interfere with normal typing inside inputs, textareas, or editable elements.

## 6.8 Connection modes

Existing modes:

**Auto**
- Fast-start adaptive bitrate behavior.

**Ultra-Low Internet / 2G-3G Saver**
- Lower quality.
- Reduced buffering.
- Intended 240p cap.
- Reduced initial loading cost.

**Balanced**
- Intended 480p cap.

**Max Quality**
- Intended 1080p or higher when available.

These names must correspond to actual playback behavior.

Do not claim a bitrate or resolution cap is enforced unless it is implemented and verified.

## 6.9 Quality and codec selection

Quality options:

- Auto.
- 1080p.
- 720p.
- 480p.
- 360p.
- 240p.
- 144p.

Codec options:

- Auto.
- AV1.
- HEVC / H.265.
- VP9.
- H.264 / AVC.

Browser codec support must be checked.

A codec selector cannot force a provider or embedded player to deliver a codec that it does not offer.

Likewise, quality controls may not be available for third-party embeds.

Clearly distinguish between:

- Controls supported by the internal HLS/DASH player.
- Controls supported by a third-party embed.
- Controls that are unavailable for a specific provider.

## 6.10 Stall recovery watchdog

The existing implementation describes:

- One-second polling.
- Four-second stall threshold.
- Quality downgrade.
- HLS loading recovery.

Improve this carefully.

Prevent:

- Infinite recovery loops.
- Excessive quality downgrades.
- Repeated reloads.
- Interruptions during ordinary buffering.
- Recovery attempts after the player is destroyed.

---

# 7. WATCH HISTORY, WATCHLIST AND ANILIST SYNC

## 7.1 Continue Watching

Existing storage key:

`vexin_history`

Features:

- Stores up to 20 items.
- Anime ID.
- Episode.
- Playback timestamp.
- Duration.
- Updated timestamp.
- Progress bar.
- Formatted playback time.
- Resume playback.
- Individual removal.
- Clear history.

Resume should only occur when the timestamp is valid and the video has enough remaining duration.

## 7.2 My List

Existing storage key:

`vexin_watchlist`

Features:

- Add anime.
- Remove anime.
- Hero integration.
- Player integration.
- My List catalog tab.
- Persistent local storage.

Preserve existing saved entries during migrations or storage changes.

## 7.3 AniList OAuth

Optional AniList OAuth synchronization.

Existing described storage keys:

- `vexin_anilist_client_id`.
- `vexin_anilist_token`.
- `vexin_anilist_user`.

The inspected implementation uses an implicit-grant-style authorization URL.

The existing feature can synchronize playback progress using `SaveMediaListEntry`.

### Security improvements required

- Prefer an appropriate modern OAuth flow where feasible.
- Validate OAuth state.
- Validate callback parameters.
- Protect access tokens.
- Handle expiration and revocation.
- Avoid exposing tokens in logs.
- Avoid treating localStorage as a secure secret vault.
- Never place private OAuth credentials in public frontend code.

Preserve optional AniList synchronization as a feature.

---

# 8. SUPABASE AUTHENTICATION, XP AND LEVELING

## 8.1 Authentication

Existing functionality:

- Email/password registration.
- Email/password sign-in.
- Google OAuth.
- PKCE-based Google OAuth callback exchange.
- Profile lookup.
- Profile creation.

Preserve existing account compatibility.

Do not reset or recreate user accounts during the upgrade.

## 8.2 XP system

Existing XP award:

`+50 XP per episode`

The existing level formula:

`floor(sqrt(xp / 100)) + 1`

The equivalent XP threshold for a level:

`(level - 1)^2 * 100`

XP is awarded through the Supabase RPC:

`award_watch_xp`

The inspected frontend calls the RPC with anime and episode information.

Existing award triggers include:

- Playback reaching approximately 82%.
- HLS video ending.
- Advancing to the next episode.

Existing frontend session deduplication uses:

`xpSessionAwarded`

This is a user-interface optimization, not a security boundary.

## 8.3 Required XP security

The database must independently verify:

- Authenticated user identity.
- Valid anime identifier.
- Valid episode number.
- Allowed XP amount.
- Duplicate awards.
- Replay attempts.
- Daily award limits.
- Concurrent requests.
- Transaction consistency.

The planned 90-second cooldown and daily cap must be implemented atomically.

The daily XP cap has not yet been specified numerically.

Do not invent a cap.

Ask the owner or propose a value for approval before implementing it.

A browser-side cooldown must never be treated as authoritative.

## 8.4 Global leaderboard

Existing features:

- Top 50 public profiles.
- XP ordering.
- Current-user standing.
- Player search.
- Approximately 280ms search debounce.
- Display names.
- Level.
- XP.
- Profile navigation.

Preserve leaderboard behavior while enforcing privacy rules.

---

# 9. COSMETICS AND PROFILE CUSTOMIZATION

## 9.1 Level calculation

Use the existing XP formula.

Cosmetic unlocks must be calculated and validated on the server.

Never rely on a browser-side level value for authorization.

## 9.2 Cosmetic slots

The existing application contains five cosmetic slots:

1. Titles.
2. Name Colors.
3. Name Effects.
4. Avatar Frames.
5. Banners.

### Titles

- Newcomer — Level 1.
- Sub Enjoyer — Level 2.
- Binge Watcher — Level 4.
- Night Owl — Level 6.
- Sakuga Hunter — Level 9.
- Vexin Vanguard — Level 12.
- Anime Archivist — Level 16.
- Venix Elite — Level 20.

### Name colors

- Default — Level 1.
- Cyber Cyan — Level 2.
- Sakura Pink — Level 3.
- Emerald Mint — Level 5.
- Royal Gold — Level 7.
- Sunset Gradient — Level 10.
- Nebula Gradient — Level 13.
- Prismatic RGB — Level 18.

### Name effects

- None — Level 1.
- Soft Glow — Level 6.
- Neon Pulse — Level 11.
- Shimmer Sweep — Level 15.
- Chromatic Wave — Level 20.

### Avatar frames

- None — Level 1.
- Accent Ring — Level 3.
- Gold Crest — Level 8.
- Cyber Pulse — Level 14.
- Legendary Aura — Level 20.

### Preset banners

- Sunset Drift — Level 1.
- Sakura Night — Level 4.
- Neon City — Level 8.
- Aurora Sky — Level 12.
- Starlight Void — Level 17.

Do not remove or rename cosmetic identifiers without checking existing database records.

## 9.3 Custom and animated banner studio

Unlock requirement:

- Level 30+.
- Developer account may also have access.

Supported formats:

- PNG.
- JPEG.
- WebP.
- GIF.
- MP4.
- WebM.

Original described upload limit:

15 MB.

### Static image workflow

- Select image.
- Preview image.
- Drag to pan.
- Zoom from 1.0x to 3.0x.
- Crop using HTML canvas.
- Export at 1200px width.
- Export WebP at approximately 0.9 quality.
- Upload to Supabase Storage.

### Animated media workflow

- Upload GIF.
- Upload MP4.
- Upload WebM.
- Preview using animated image or video.
- Autoplay.
- Loop.
- Muted.
- Plays inline.

### Required upload security

Validate:

- File size.
- MIME type.
- File signature where possible.
- File extension.
- Ownership.
- Storage path.
- Upload permissions.
- Resource usage.

Never trust the browser-provided MIME type alone.

The server and storage policies must prevent users from replacing or deleting files belonging to other accounts.

### Automatic cleanup

Existing behavior deletes the old `custom_banner_path` after saving the new banner.

Improve this carefully:

1. Upload the new banner.
2. Validate the upload.
3. Save the new banner reference.
4. Confirm the database update succeeded.
5. Only then attempt to delete the previous file.
6. Handle deletion failures without losing the new banner.
7. Never delete another user's file.

## 9.4 Public profiles

Existing functionality:

- Public profile viewer.
- User ID deep link.
- Banner.
- Avatar.
- Avatar frame.
- Custom title.
- Name color.
- Leaderboard rank.
- XP progress.
- Cosmetic loadout.
- Profile visibility setting.

The profile visibility setting must be enforced by the backend.

Private profile fields must not be exposed simply because the frontend hides them.

---

# 10. OWNER / DEVELOPER PANEL

The original implementation contains a developer modal and a hardcoded frontend secret.

The old secret:

`venixdev`

**This is a legacy insecure implementation and must be removed. Do not restore it.**

## 10.1 Intended v9.1 developer authorization

The planned authorization mechanism uses:

`profiles.is_dev = true`

This must be verified server-side.

The frontend may hide the developer button for ordinary users, but frontend visibility is not authorization.

## 10.2 Developer operations

The existing developer panel is described as supporting:

- XP editing.
- Level editing.
- Episodes watched editing.
- Custom title editing.
- Custom name color editing.

Preset developer titles include:

- The Owner.
- Creator.
- Architect.

The existing RPC:

`dev_update_profile`

must enforce developer authorization independently of frontend checks.

## 10.3 Required developer security

- Only authorized developers may perform privileged actions.
- Ordinary users cannot set their own `is_dev` value.
- Ordinary users cannot modify another user's profile.
- The RPC must validate permitted fields.
- The RPC must validate values and types.
- The RPC must record an audit event.
- Audit records must not be editable or deletable by ordinary users.
- Developer authorization must not depend on a secret embedded in JavaScript.

An audit table alone does not make a log immutable. Database grants, policies, and privileged-role behavior must enforce its integrity.

---

# 11. APPEARANCE, THEMES AND PWA

## 11.1 Themes

Existing modes:

- Dark.
- Light.

Existing accent themes:

- Purple.
- Cyan.
- Crimson.
- Emerald.
- Amber.
- Pink.

Preserve theme persistence and the existing CSS custom-property architecture.

## 11.2 PWA

Existing functionality:

- Web app manifest.
- Standalone display.
- Application icons.
- Android installation prompt.
- Desktop installation support.
- iOS Safari installation guidance.
- Service worker.
- Application shell caching.

The service worker must not accidentally cache private authentication responses or streaming content.

It should bypass relevant cross-origin API and video requests.

## 11.3 Cache versioning

Whenever a change modifies an application-shell asset, inspect whether the service worker cache must be invalidated.

Update `CACHE_NAME` appropriately.

Do not blindly copy an old cache identifier from this document.

Ensure the updated cache list matches the actual file structure.

Test that a returning user receives the new application version.

---

# 12. KNOWN BUGS AND INSPECTION FINDINGS

The following findings were reported by an earlier inspection of the workspace files.

They are important starting points, but each must be checked against the actual current source before being changed.

Do not blindly apply fixes based solely on this list.

## 12.1 Embed catalog schema mismatch

**Reported severity: Critical for embed playback**

The inspected application code expects:

- `s.template`.
- `{idMal}`.
- `{id}`.

The inspected catalog uses:

- `url`.
- `{malId}`.
- `{anilistId}`.

This can produce a runtime error when the catalog replaces the default configuration.

Required fix:

- Establish one canonical schema.
- Validate the JSON configuration.
- Update the application and catalog together.
- Preserve all intended provider definitions.
- Test every configured provider.

## 12.2 Incorrect default HLS proxy URL

**Reported severity: High**

The inspected default proxy hostname lacks `https://`.

This can cause relative URL construction.

Required fix:

- Use a validated absolute HTTPS URL.
- Parse it with `new URL()`.
- Validate the hostname.
- Ensure proxy settings are handled consistently.
- Check stream ranking and active proxy selection use the same resolved configuration.

## 12.3 Legacy developer secret

**Reported severity: Critical**

The inspected frontend contains:

`DEV_SECRET_CODE = "venixdev"`

This must be removed.

Required fix:

- Remove the secret check.
- Remove the secret from the search input flow.
- Enforce `profiles.is_dev` through server-side authorization.
- Protect the RPC.
- Protect the database column.
- Add audit logging.

## 12.4 XSS and unsafe HTML

**Reported severity: High**

The inspected application contains numerous `innerHTML` operations and dynamic HTML interpolation.

Reported examples include error messages in:

- `saveCustomBanner`.
- `equipCosmeticItem`.
- `saveProfileDisplayName`.
- `toggleProfilePublic`.

The inspection also reported an unvalidated avatar URL.

Required fix:

- Prefer `document.createElement`.
- Use `textContent` for ordinary text.
- Validate URLs before assigning them to URL-bearing attributes.
- Use safe DOM helper functions where appropriate.
- Audit every dynamic HTML sink.
- Avoid assuming that escaping HTML automatically validates URLs or CSS.

Do not blindly remove every `innerHTML` operation without preserving its intended functionality.

## 12.5 Inline HTML event handlers

**Reported count: 114**

The inspected HTML contains approximately 114 inline event handler attributes.

The v9.1 target is to replace them with event listeners.

Use:

- `addEventListener`.
- Delegated event handling where appropriate.
- Stable selectors or `data-action` attributes.
- Listener lifecycle management.

A strict CSP should not be introduced until every required inline script and handler has been addressed.

## 12.6 Unsafe localStorage and sessionStorage parsing

The inspected JavaScript contains unguarded JSON parsing.

Malformed stored JSON may crash initialization.

Required fix:

- Add safe storage parsing.
- Validate the parsed type and structure.
- Use defaults when data is invalid.
- Preserve valid existing data.
- Handle storage quota and access failures.
- Avoid overwriting user preferences unnecessarily.

Reported storage areas include:

- Sandbox preferences.
- Watchlist.
- Watch history.
- Provider caches.
- Episode maps.

## 12.7 Fetch timeout implementation

The inspected `fetchWithTimeout()` reportedly:

- Replaces an existing caller-provided AbortSignal.
- Clears its timeout after response headers arrive.

This may leave body consumption outside the intended timeout.

Required fix:

- Preserve caller cancellation.
- Combine signals where supported.
- Provide a compatibility fallback.
- Keep the timeout active for the complete operation, including response body consumption.
- Clean up listeners and timers.
- Abort unnecessary work.

## 12.8 External script loading

The inspected HTML loads HLS.js, DASH.js, and other external libraries.

Reported issues:

- Eager loading.
- Missing SRI attributes.
- Version inconsistency.

Required fix:

- Pin dependency versions.
- Add SRI and appropriate CORS attributes where supported.
- Use lazy loading for playback libraries.
- Avoid duplicate downloads.
- Verify CSP compatibility.
- Keep a tested fallback for failed script loading.

## 12.9 Service worker version drift

Several historical cache identifiers exist.

Required fix:

- Inspect the active service worker.
- Establish one current cache identifier.
- Invalidate old application-shell caches.
- Preserve appropriate offline behavior.
- Verify the deployment actually serves the new version.

---

# 13. SECURITY REQUIREMENTS FOR v9.1

Security is a core requirement, not an optional enhancement.

## 13.1 Frontend security

- Remove hardcoded privileged secrets.
- Avoid unsafe HTML interpolation.
- Validate URL schemes.
- Validate external origins.
- Restrict iframe sources.
- Use safe DOM APIs.
- Remove inline event handlers.
- Implement an appropriate CSP.
- Pin external dependencies.
- Use SRI where feasible.
- Avoid logging private credentials or tokens.

## 13.2 URL validation

Use a centralized validation strategy.

The application should reject:

- `javascript:` URLs.
- `data:` URLs where not explicitly required.
- Unexpected schemes.
- Invalid hostnames.
- Unexpected origins.
- Private or reserved network destinations where applicable.
- Unapproved iframe destinations.

Use `URL` parsing rather than simple string-prefix checks.

Browser validation is not a replacement for backend or Worker validation.

## 13.3 Supabase security

Required inspection areas:

- Table ownership.
- RLS enablement.
- FORCE ROW LEVEL SECURITY where appropriate.
- Column privileges.
- RPC permissions.
- Function ownership.
- SECURITY DEFINER usage.
- `search_path` safety.
- Authenticated-user identity checks.
- Storage object policies.
- Service-role access.
- Audit log protections.

Do not assume `FORCE ROW LEVEL SECURITY` automatically secures every privileged database operation.

Do not introduce policies without examining the existing database.

## 13.4 Storage security

The `banners` bucket must enforce:

- User ownership.
- Valid storage paths.
- Upload limits where supported.
- Correct read permissions.
- Correct update permissions.
- Correct deletion permissions.

The frontend must not be trusted to enforce storage ownership.

## 13.5 Content safety

Maturity filtering is a preference system, not a security mechanism.

Do not misrepresent the maturity filter as an age-verification or access-control system.

---

# 14. PERFORMANCE AND RELIABILITY REQUIREMENTS

## 14.1 Startup optimization

The inspected application performs catalog loading and other initialization tasks.

The v9.1 target is to parallelize independent initialization tasks where appropriate.

Use `Promise.allSettled` when partial failures should not stop unrelated initialization.

However:

- Critical failures must be visible.
- Initialization errors must be logged.
- Dependent operations must wait for their prerequisites.
- The application must not silently continue in a broken state.

## 14.2 Lazy loading

Load expensive libraries only when necessary.

Priorities:

- HLS.js.
- DASH.js.
- Optional features that are not needed during initial catalog rendering.

Prevent duplicate library downloads.

## 14.3 Cache management

Implement bounded caching.

Requirements:

- Expiration.
- Maximum entry count or size.
- Cache invalidation.
- Malformed data recovery.
- Correct separation between public metadata and private account information.

Do not cache private user data in a public application-shell cache.

## 14.4 DOM performance

Avoid rebuilding large UI sections unnecessarily.

Prefer targeted DOM updates.

Preserve event listener behavior when rendering dynamic content.

Avoid memory leaks from:

- Timers.
- Intervals.
- Event listeners.
- Video instances.
- HLS instances.
- DASH instances.
- Iframes.
- Abandoned requests.

## 14.5 Request management

- Add reasonable timeouts.
- Support cancellation.
- Prevent stale requests from overwriting newer results.
- Avoid duplicate requests.
- Handle API rate limits.
- Distinguish network errors from provider errors.
- Avoid infinite retry loops.

---

# 15. MODULAR JAVASCRIPT MIGRATION

The proposed v9.1 architecture separates the main JavaScript responsibilities.

Intended files:

```text
js/
├── security.js
├── player.js
└── cloud.js

app.js
```

## 15.1 security.js

Intended responsibilities:

- Safe DOM helpers.
- HTML-safe text handling.
- URL validation.
- Embed URL validation.
- Safe storage parsing.
- Storage wrappers.
- Request timeout utilities.
- Shared security helpers.

## 15.2 player.js

Intended responsibilities:

- Embed player.
- HLS.js integration.
- DASH.js integration.
- Stream resolution.
- Provider selection.
- Auto HLS.
- Playback controls.
- Episode navigation.
- Playback recovery.
- Subtitles.
- Stream diagnostics.

## 15.3 cloud.js

Intended responsibilities:

- Supabase initialization.
- Authentication.
- Profile retrieval.
- XP operations.
- Cosmetic operations.
- Custom banner operations.
- Leaderboard.
- Public profiles.
- Developer operations.

## 15.4 app.js

Intended responsibilities:

- Main application initialization.
- Navigation.
- Catalog orchestration.
- Hero carousel.
- Search.
- Filters.
- Schedule.
- Watchlist.
- Watch history.
- Theme settings.
- Feature integration.

These boundaries are logical guidelines, not permission to duplicate existing functions or state.

Before splitting files:

1. Inspect all current functions.
2. Map dependencies.
3. Identify shared state.
4. Identify global variables.
5. Identify event listeners.
6. Identify initialization order.
7. Identify circular dependencies.
8. Design module interfaces.
9. Migrate incrementally.
10. Test after each migration stage.

Do not split the entire application in one unverified operation.

---

# 16. DATABASE AND CLOUDFLARE WORKER DEPENDENCIES

Two important backend components were missing from the earlier inspected workspace.

## 16.1 Supabase schema

Expected path:

`supabase/schema.sql`

Expected contents include:

- `profiles`.
- `watch_xp_log`.
- `cosmetics`.
- Relevant indexes.
- Triggers.
- RLS policies.
- Column grants.
- Storage bucket configuration.
- Storage policies.
- `award_watch_xp`.
- `equip_cosmetic`.
- `save_custom_banner`.
- `dev_update_profile`.

These are expected project components based on the existing application documentation.

Their actual definitions have not yet been verified.

### Mandatory rule

Do not write a replacement schema or destructive migration based on assumptions.

First obtain and inspect the actual database definitions.

If the schema file is unavailable, request a live DDL export or the necessary SQL definitions.

Database changes must be backward-compatible unless the owner explicitly approves a breaking migration.

## 16.2 Cloudflare Worker source

Expected purpose:

Referer proxy for supported streaming sources.

The actual Worker implementation has not yet been inspected.

Before modifying it:

- Obtain the current source.
- Inspect its request routing.
- Inspect destination validation.
- Inspect redirects.
- Inspect DNS and private-address handling.
- Inspect CORS.
- Inspect abuse prevention.
- Inspect caching behavior.

Do not claim the proxy is secure until its actual source has been reviewed and tested.

---

# 17. MANDATORY DEVELOPMENT WORKFLOW

Every substantial task must follow this process.

## Stage 1 — Inspect

Before changing files:

1. Read this document.
2. Inspect the complete current project structure.
3. Read all relevant source files.
4. Identify actual filenames.
5. Identify existing functionality.
6. Identify dependencies.
7. Identify database requirements.
8. Identify external service requirements.
9. Identify risks to existing user data.
10. Report discrepancies between this document and the actual files.

Do not start implementing based on assumptions.

## Stage 2 — Plan

Produce a short technical plan describing:

- Files to modify.
- Files to add.
- Files to remove, if any.
- Existing features affected.
- Dependencies.
- Security considerations.
- Database changes.
- Testing requirements.
- Rollback considerations.

Wait for approval when the change is destructive, breaks compatibility, affects production data, or removes a feature.

## Stage 3 — Back up

Before major modifications:

- Preserve original files.
- Avoid overwriting the only working version.
- Preserve the original database state before migrations.
- Preserve relevant configuration.
- Never include private credentials in backups shared with the frontend.

## Stage 4 — Implement

Make changes incrementally.

Prioritize:

1. Critical security vulnerabilities.
2. Data integrity.
3. Application reliability.
4. Playback functionality.
5. Performance.
6. Code organization.
7. Cosmetic improvements.

Do not rewrite unrelated code.

## Stage 5 — Verify

Run all applicable checks.

### Static checks

- JavaScript syntax validation.
- JSON parsing.
- HTML validation.
- Duplicate ID checks.
- Missing file reference checks.
- Import/export checks.
- CSP compatibility checks.

### Functional checks

- Application startup.
- Catalog loading.
- AniList fallback.
- Search.
- Filters.
- Hero carousel.
- Schedule.
- My List.
- Watch history.
- Authentication.
- XP.
- Cosmetics.
- Banner uploads.
- Leaderboard.
- Public profiles.
- Developer authorization.
- PWA installation.
- Offline shell behavior.

### Streaming checks

Test every intended provider individually.

Test:

- Sub.
- Dub.
- HLS.
- DASH.
- MP4 fallback.
- Embed fallback.
- Subtitle loading.
- Episode navigation.
- Auto-Next.
- Quality selection.
- Playback speed.
- Connection modes.
- Ad-Shield.
- Recovery after a stream failure.

Do not report a provider as working based solely on the presence of its name in the configuration.

### Security checks

Test both authorized and unauthorized operations.

Examples:

- Ordinary user attempts developer RPC.
- Ordinary user attempts to modify another profile.
- User attempts to award XP repeatedly.
- User attempts to equip a locked cosmetic.
- User attempts to upload an oversized file.
- User attempts to delete another user's banner.
- Invalid iframe destination.
- Malformed storage data.
- Malformed provider response.

Do not perform destructive tests against production user data.

## Stage 6 — Report

After implementation, provide:

1. Summary of changes.
2. Every modified file.
3. Every newly created file.
4. Every removed file, if applicable.
5. Database migrations.
6. Security improvements.
7. Performance improvements.
8. Features tested.
9. Tests that passed.
10. Tests that failed.
11. Features that could not be tested.
12. Known limitations.
13. Required deployment steps.
14. Rollback instructions.

Never claim complete success when important checks remain unperformed.

---

# 18. REGRESSION TESTING CHECKLIST

Use this checklist after substantial changes.

## Application

- [ ] Application starts without JavaScript errors.
- [ ] Desktop layout works.
- [ ] Mobile layout works.
- [ ] Navigation works.
- [ ] Search works.
- [ ] Settings work.
- [ ] Theme switching works.
- [ ] EN/JP switching works.

## Catalog

- [ ] AniList requests work.
- [ ] Jikan fallback works.
- [ ] Trending loads.
- [ ] Airing loads.
- [ ] Popular loads.
- [ ] Movies load.
- [ ] Filters work.
- [ ] Randomizer works.
- [ ] Schedule works.
- [ ] Hero carousel works.
- [ ] Top Trending sidebar works.

## Streaming

- [ ] Every intended embed provider has been tested.
- [ ] Sub/Dub switching works where supported.
- [ ] Anivexa API works.
- [ ] Episode map loads.
- [ ] Auto HLS works.
- [ ] HLS.js works.
- [ ] DASH.js works.
- [ ] Subtitle tracks work.
- [ ] Stream fallback works.
- [ ] Episode navigation works.
- [ ] Auto-Next works.
- [ ] Quality selector behaves correctly.
- [ ] Codec selector reflects actual support.
- [ ] Playback speed works.
- [ ] Stall recovery works.
- [ ] Ad-Shield preferences persist.

## User data

- [ ] Watchlist survives refresh.
- [ ] Watch history survives refresh.
- [ ] Resume timestamps work.
- [ ] Existing storage keys remain compatible.
- [ ] Invalid storage data does not crash the app.

## Cloud

- [ ] Email registration works.
- [ ] Email sign-in works.
- [ ] Google sign-in works.
- [ ] Profiles load.
- [ ] XP is awarded correctly.
- [ ] Duplicate XP is prevented.
- [ ] Cosmetic unlocks work.
- [ ] Cosmetic equipment works.
- [ ] Banner upload works.
- [ ] Old banner cleanup works.
- [ ] Public profiles respect privacy.
- [ ] Leaderboard works.
- [ ] Developer permissions are enforced server-side.

## PWA

- [ ] Manifest loads.
- [ ] Icons load.
- [ ] Service worker installs.
- [ ] Cache updates.
- [ ] Old caches are cleaned up.
- [ ] Offline shell behaves correctly.

---

# 19. DEVELOPMENT RESPONSE FORMAT

When asked to modify code, use this response structure:

## 1. What I found

Explain the existing implementation and the relevant issue.

## 2. What I will change

Identify the specific fix and why it is needed.

## 3. Files affected

List the exact files.

## 4. Implementation

Provide the actual code changes or updated files.

## 5. Verification

Explain what was tested and what was not tested.

## 6. Remaining issues

Identify anything unresolved.

### Patch-only preference

For small changes, prefer targeted FIND → REPLACE blocks.

For large changes, provide complete updated files or a clear set of file changes.

Do not produce vague instructions such as "change the relevant function."

The owner should receive practical, usable results.

---

# 20. IMPORTANT VERSION AND CONFIGURATION RULES

Before changing version information, inspect all related files.

The following must remain consistent:

- HTML announcement version.
- HTML footer version.
- Catalog version.
- Service worker cache identifier.
- Documentation version.
- Any displayed release notes.

Do not update only one version identifier.

When moving to v9.1:

- Update the appropriate application release labels.
- Update catalog version if appropriate.
- Update service worker cache version.
- Confirm all referenced assets exist.
- Confirm old cached assets are invalidated.
- Confirm the deployment serves the new release.

Do not reuse old historical cache names without inspection.

---

# 21. CURRENT PRIORITY ROADMAP

The following is the intended v9.1 implementation order.

## Priority 1 — Critical security

- [ ] Remove `DEV_SECRET_CODE`.
- [ ] Implement server-verified developer authorization.
- [ ] Secure `dev_update_profile`.
- [ ] Secure `award_watch_xp`.
- [ ] Inspect Supabase RLS.
- [ ] Protect `is_dev`.
- [ ] Protect audit logs.
- [ ] Validate cosmetic ownership and unlocks.

## Priority 2 — Critical reliability

- [ ] Fix embed catalog schema mismatch.
- [ ] Fix default HLS proxy URL.
- [ ] Harden storage parsing.
- [ ] Fix request cancellation and timeout behavior.
- [ ] Validate provider responses.
- [ ] Fix initialization error handling.

## Priority 3 — Frontend security

- [ ] Audit dynamic HTML.
- [ ] Remove unsafe interpolation.
- [ ] Add centralized DOM helpers.
- [ ] Validate stream URLs.
- [ ] Validate embed URLs.
- [ ] Review iframe sandboxing.
- [ ] Remove inline event handlers.
- [ ] Implement compatible CSP.
- [ ] Add SRI where supported.

## Priority 4 — Performance

- [ ] Lazy-load HLS.js.
- [ ] Lazy-load DASH.js.
- [ ] Improve startup concurrency.
- [ ] Bound session caches.
- [ ] Prevent duplicate requests.
- [ ] Improve DOM update efficiency.
- [ ] Clean up timers and player instances.

## Priority 5 — Architecture

- [ ] Introduce `js/security.js`.
- [ ] Introduce `js/player.js`.
- [ ] Introduce `js/cloud.js`.
- [ ] Refactor `app.js` incrementally.
- [ ] Verify module dependencies.
- [ ] Verify zero-build deployment.

## Priority 6 — Full regression testing

- [ ] Test every catalog feature.
- [ ] Test every streaming provider.
- [ ] Test all player controls.
- [ ] Test all cloud features.
- [ ] Test database authorization.
- [ ] Test PWA installation and caching.
- [ ] Produce final v9.1 verification report.

---

# 22. UNRESOLVED QUESTIONS AND MISSING MATERIALS

The following items must be resolved through actual project inspection.

| Item | Current status |
|---|---|
| Current complete frontend source | Must inspect current workspace |
| Current Supabase schema | Not supplied in earlier inspection |
| Actual RLS policies | Not verified |
| Actual RPC definitions | Not verified |
| Storage bucket policies | Not verified |
| Cloudflare Worker source | Not supplied in earlier inspection |
| Active Anivexa endpoint | Conflicting references |
| Canonical embed server schema | Conflicting definitions |
| Current service worker cache version | Historical identifiers conflict |
| Modular JavaScript files | Planned, existence must be checked |
| Actual v9.1 implementation | Not yet verified |

Do not fill these gaps with guesses.

Request the relevant source material when necessary.

---

# 23. FINAL INSTRUCTION TO EVERY NEW AI SESSION

You are continuing development of an existing application called VexinStream.

You are not being asked to rebuild it.

Your job is to understand the current implementation, preserve its features, identify real problems, and improve it safely.

The project owner wants VexinStream v9.1 to be a more secure, reliable, performant, and maintainable version of the existing v9.0 application.

You must:

1. Read this document completely.
2. Inspect the actual workspace.
3. Confirm which version and files are present.
4. Identify discrepancies between documentation and implementation.
5. Preserve existing working functionality.
6. Prioritize security and data integrity.
7. Make incremental changes.
8. Test your changes.
9. Report incomplete work honestly.
10. Never invent successful test results.

**The most important rule: A feature is not preserved just because its button still exists. It must still perform its intended function.**

**The most important security rule: Frontend restrictions are not backend authorization.**

**The most important development rule: Never sacrifice a functioning VexinStream feature for a cleaner-looking implementation.**

---

**End of VexinStream Master Project Context — v9.1 Development Target**

Maintained by VenixRyzen.