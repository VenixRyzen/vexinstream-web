# CLAUDE.md — VexinStream Project Context & Engineering Guidelines

## Project Overview
**VexinStream** (created & developed by **VenixRyzen**) is a zero-build static web application and Progressive Web App (PWA) for streaming anime. It uses the public **AniList GraphQL API** (`https://graphql.anilist.co`) for metadata, cover art, airing schedules, and user progress sync, **Supabase** for authentication, XP leveling, level-gated cosmetics, Owner Dev controls, and global leaderboards, multi-source embed players as primary video sources, and an **Anivexa-API** (`https://anivexa-api.onrender.com`) HLS.js player as a fallback.

## Architecture & File Map
- `index.html` — Semantic HTML layout (slim left icon rail, top search & EN/JP header, full-bleed hero spotlight, 2-column catalog + Top Trending ranked sidebar, watch player, settings, profile/cosmetics modal, and `venixdev` Owner Dev modal).
- `styles.css` — Modular stylesheet containing all CSS custom properties, 6 accent color themes (`purple`, `cyan`, `crimson`, `emerald`, `amber`, `pink`), Dark/Light modes, responsive grids, and cosmetic animations.
- `app.js` — Modular vanilla JavaScript engine handling AniList queries, hero carousel, Top Trending sidebar, player & per-server Ad-Shield sandbox memory, HLS fallback, Supabase Auth/XP/Cosmetics, and the `venixdev` Owner Dev panel.
- `catalog.json` — Declarative JSON configuration for level-gated cosmetics (`titles`, `nameColors`, `nameEffects`, `avatarFrames`, `banners`), embed/API server definitions, and base genres.
- `manifest.json` — PWA Web App Manifest (`display: "standalone"`).
- `sw.js` — Service worker (`vexinstream-shell-v8.0`) caching app-shell assets while bypassing cross-origin APIs and video streams.
- `supabase/schema.sql` — PostgreSQL tables, RLS policies, column grants, `award_watch_xp`, `equip_cosmetic`, and `dev_update_profile` RPCs.

## Hard Constraints
1. **Zero-Build Setup:** Do NOT introduce bundlers (Webpack, Vite, Parcel), Node dependencies, or TypeScript compilation. Everything must run directly in the browser from `index.html` with linked `styles.css`, `app.js`, and `catalog.json`.
2. **Per-Server Sandbox Memory:** Never apply a blanket `sandbox` attribute blindly to all embed servers—preserve per-server toggle memory (`localStorage["vexin_sandbox_prefs"]`) so Ad-Shield stays ON for compatible servers and can be toggled OFF individually if a specific embed refuses to play.
3. **Cache Busting:** Whenever modifying `index.html`, `styles.css`, `app.js`, or `catalog.json`, increment `CACHE_NAME` in `sw.js`.
4. **Compact Patch-Only Replies:** Never re-output full files when making edits. Output only targeted `FIND -> REPLACE` blocks for modified sections so responses stay fast and lag-free on the client.
