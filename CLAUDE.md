# CLAUDE.md — VexinStream Project Context & Engineering Guidelines

## Project Overview
**VexinStream** (created & developed by **VenixRyzen**) is a zero-build static web application and Progressive Web App (PWA) hosted on **Render** for streaming anime.
- **Metadata & Sync:** Public **AniList GraphQL API** (`https://graphql.anilist.co`) for anime metadata, cover art, airing schedules, and user watch-progress sync.
- **Video Sources:** Multi-source embed players as primary video sources, with an **Anivexa-API** (`https://anivexa-api.onrender.com`) HLS.js player as fallback.
- **Backend & Storage:** **Supabase** for authentication, PostgreSQL database (XP leveling, level-gated cosmetics, `venixdev` Owner Dev controls, global leaderboards), and **Supabase Storage** (`banners` bucket) for Level 30+ custom static & animated profile banners.

## Architecture & File Map
- `index.html` — Semantic HTML layout (slim left icon rail, top search & EN/JP header, full-bleed hero spotlight, 2-column catalog + Top Trending ranked sidebar, watch player, settings, profile/cosmetics modal with Level 30 custom banner uploader/cropper, and `venixdev` Owner Dev modal).
- `styles.css` — Modular stylesheet containing all CSS custom properties, 6 accent color themes (`purple`, `cyan`, `crimson`, `emerald`, `amber`, `pink`), Dark/Light modes, responsive grids, cosmetic animations, and custom/animated banner styles.
- `app.js` — Modular vanilla JavaScript engine handling AniList queries, hero carousel, Top Trending sidebar, player & per-server Ad-Shield sandbox memory, Anivexa HLS.js fallback, Supabase Auth/XP/Cosmetics, Level 30 custom banner cropping/uploading/cleanup, and the `venixdev` Owner Dev panel.
- `catalog.json` — Declarative JSON configuration for level-gated cosmetics (`titles`, `nameColors`, `nameEffects`, `avatarFrames`, `banners`), embed/API server definitions, and base genres.
- `manifest.json` — PWA Web App Manifest (`display: "standalone"`).
- `sw.js` — Service worker (`vexinstream-shell-v8.1`) caching app-shell assets while bypassing cross-origin APIs (AniList, Anivexa, Supabase) and video streams.
- `supabase/schema.sql` — PostgreSQL tables (`profiles`, `watch_xp_log`, `cosmetics`), Row-Level Security (RLS) policies, column-level security grants, Storage policies for the `banners` bucket, and `SECURITY DEFINER` RPCs (`award_watch_xp`, `equip_cosmetic`, `save_custom_banner`, `dev_update_profile`).

## Current Progress & Roadmap
- **Completed (v8.0):** Core static PWA on Render, AniList GraphQL integration, multi-embed player with per-server Ad-Shield sandbox memory, Anivexa-API HLS.js fallback, Supabase Auth + XP/Leveling (`floor(sqrt(xp / 100)) + 1`), preset cosmetics, leaderboard, and `venixdev` Owner Dev modal.
- **In Progress (v8.1):** Level 30+ Custom & Animated Profile Banners:
  - Static images (PNG/JPG/WebP) cropped/zoomed client-side on an HTML5 `<canvas>` before upload.
  - Animated banners (GIF, MP4, WebM) uploaded directly and rendered via `<img>` or `<video autoplay loop muted playsinline>`.
  - Automatic Storage cleanup: whenever a user uploads a new banner, the old file in Supabase Storage (`custom_banner_path`) is deleted immediately after saving the new URL.
-Anivexa API is "https://anivexa-api-55v6.onrender.com"

## Hard Constraints
1. **Zero-Build Static Setup (Render):** Do NOT introduce bundlers (Webpack, Vite, Parcel), React/Vue/Next.js, Node build steps, or TypeScript compilation. Everything must run directly in the browser from `index.html` with linked `styles.css`, `app.js`, and `catalog.json`.
2. **Per-Server Sandbox Memory:** Never apply a blanket `sandbox` attribute blindly to all embed servers—preserve per-server toggle memory (`localStorage["vexin_sandbox_prefs"]`) so Ad-Shield stays ON for compatible servers and can be toggled OFF individually if a specific embed refuses to play.
3. **Cache Busting:** Whenever modifying `index.html`, `styles.css`, `app.js`, or `catalog.json`, increment `CACHE_NAME` in `sw.js` so Render users receive updated files immediately.
4. **Database Security:** `authenticated` users do NOT have direct `UPDATE` rights on cosmetic/level columns in `public.profiles`—all cosmetic equips, XP awards, dev edits, and custom banner saves must go through `SECURITY DEFINER` RPC functions.
5. **Compact Patch-Only Replies:** When editing existing code files, output targeted `FIND -> REPLACE` blocks unless full step-by-step explanations are requested.
// FIND:
- `sw.js` — Service worker (`vexinstream-shell-v9.0`) caching app-shell assets while bypassing cross-origin APIs (AniList, Anivexa, Supabase) and video streams.

// REPLACE WITH:
- `sw.js` — Service worker (`vexin-v6`) caching app-shell assets while bypassing cross-origin APIs (AniList, Anivexa, Supabase) and video streams.