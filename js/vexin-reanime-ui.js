/* ==========================================================================
   VexinStream — Liquid Sidebar Rail, Instant SWR Schedule Timeline,
   Expanded Guides, Unified Settings & Preferences, Credits Hub & 3D Dice
   Loads after js/hls-tv-addon.js. Writes into #view-guides / #view-settings /
   #view-credits / #schedule-container; reads settings state from core bundles.
   ========================================================================== */
(function () {
  const PALETTES = [
    { id: "lime",    name: "Re:Anime Lime",  hex: "#84cc16" },
    { id: "purple",  name: "Cyber Violet",   hex: "#7c5cff" },
    { id: "cyan",    name: "Tokyo Cyan",     hex: "#06b6d4" },
    { id: "crimson", name: "Crimson Oni",    hex: "#ef4444" },
    { id: "pink",    name: "Sakura Rose",    hex: "#ec4899" },
    { id: "amber",   name: "Solar Amber",    hex: "#f59e0b" },
    { id: "emerald", name: "Emerald Matrix", hex: "#10b981" },
    { id: "sky",     name: "Arctic Frost",   hex: "#38bdf8" }
  ];

  const GUIDES_DATA = [
    {
      title: "Getting Started & Choosing the Best Server",
      tag: "ACCESS",
      summary: "How Auto HLS, Direct HLS providers, and Embed servers differ — and what to do if a stream buffers.",
      body: "<strong>⚡ Auto HLS (Best • Sub/Dub)</strong> races our fastest ad-free providers in parallel and plays whichever answers first with native speed, quality lock, and hotkeys. If a specific episode is missing or stalls, tap <strong>⚡ Next Server</strong> or pick a single provider from the <strong>Direct HLS</strong> or <strong>Multi-Source Embed</strong> bars below the player. For slow ISP routing, switch your device DNS to <code>1.1.1.1</code> or <code>8.8.8.8</code>."
    },
    {
      title: "Why the First Episode Can Take 15–30s (Cold Starts)",
      tag: "STREAMING",
      summary: "Understanding Anivexa API wake-up time, filtered provider lookups, and why later episodes load faster.",
      body: "The <strong>Anivexa API</strong> runs on free cloud hosting that sleeps after inactivity. Your very first Direct HLS play of the session wakes the server up (typically 15–30 seconds). Once awake, VexinStream uses Anivexa v2.3's filtered single-provider route (<code>/episodes/:provider/:id?map=false</code>) and caches stream data in your session so switching episodes is much faster. If you don't want to wait during a cold start, tap any <strong>Embed Server</strong> (like MegaPlay or Vidnest) for instant playback."
    },
    {
      title: "Subtitles, Dubs, Sub-Only Providers & Language Lock",
      tag: "PLAYER",
      summary: "How SUB/DUB/ALL filters stay locked on failover, how soft-subs load, and which providers are Sub-only.",
      body: "Use the <strong>SUB / DUB / ALL</strong> pills above the server list to filter sources. Tapping <strong>⚡ Next Server</strong> always stays inside your selected language so a Sub stream never silently turns into a Dub. External <code>.vtt</code> and <code>.srt</code> subtitles are converted on the fly into WebVTT and your chosen track language is remembered across episodes. Note that <strong>MMani</strong> and <strong>AnimeOnsen (DASH)</strong> are Sub-only catalogs, and <strong>AnimeNoSub</strong> provides raw (unsubtitled) streams."
    },
    {
      title: "Ad-Shield Sandbox & Blocking Embed Pop-Ups",
      tag: "SAFETY",
      summary: "How per-server Ad-Shield memory works and when to leave it ON or OFF.",
      body: "Direct HLS servers have <strong>zero pop-up ads</strong>. Third-party Embed servers sometimes open pop-up tabs when you click play. Toggling <strong>🛡️ Ad-Shield</strong> sandboxes that embed iframe to block pop-ups and redirects, and VexinStream remembers your choice per server. Because a few embed hosts refuse to load inside a sandbox, Ad-Shield defaults to OFF — if a sandboxed embed shows a black screen, turn Ad-Shield OFF for that server or use <strong>Brave Browser</strong> / <strong>uBlock Origin</strong>."
    },
    {
      title: "Connection Saver, Quality Lock & Custom Proxy",
      tag: "OPTIMIZER",
      summary: "How to save mobile data (144p–480p), pick codecs, or override the Cloudflare Referer Proxy.",
      body: "In the player optimizer bar, choose <strong>Ultra-Low Internet (2G/3G Saver)</strong> to cap playback at 240p with fast-start buffers, or pick a resolution manually (<strong>144p–1080p</strong>) on Direct HLS streams. The <strong>Codec</strong> picker checks your device's hardware support for AV1, HEVC, VP9, and H.264. In <strong>Settings &amp; Preferences → Streaming &amp; Proxy</strong>, you can also configure a custom Cloudflare Worker URL or type <code>off</code> to test direct playback without proxying."
    },
    {
      title: "Keyboard Shortcuts & Mobile Touch Gestures",
      tag: "CONTROLS",
      summary: "Fast playback hotkeys on desktop and double-tap seeking on phones & tablets.",
      body: "While watching on the Direct HLS player, press <code>Space</code> to Play/Pause, <code>F</code> for Fullscreen, <code>M</code> to Mute, <code>N</code> to jump to the Next Episode, and <code>[</code> / <code>]</code> to decrease or increase playback speed (0.25x–2.0x). On phones and tablets, <strong>double-tap the left or right third</strong> of the video player to jump <strong>-10s / +10s</strong>."
    },
    {
      title: "Level System, Daily XP Cap & Level 50 Banners",
      tag: "PROFILE",
      summary: "How +50 XP rewards, the 1,500 XP daily cap, cosmetics, and custom animated banners work.",
      body: "Sign in with Email or Google to earn <strong>+50 XP</strong> once you watch at least <strong>82%</strong> of a unique episode (with a 90-second anti-spam cooldown and a <strong>1,500 XP/day</strong> UTC cap). Leveling up unlocks <strong>Titles</strong>, <strong>Gradient Name Colors</strong>, <strong>Animated Name Effects</strong>, <strong>Avatar Frames</strong>, and <strong>Preset Banners</strong>. Reaching <strong>Level 50</strong> unlocks the Custom &amp; Animated Banner Studio supporting cropped PNG/JPG/WebP and looping GIF/MP4/WebM uploads (up to 4 MB)."
    },
    {
      title: "AniList Sync, Maturity Filters & Jikan Fallback",
      tag: "DISCOVERY",
      summary: "Auto-syncing episodes to AniList, switching EN/JP titles, and what happens if AniList goes down.",
      body: "Open <strong>Profile &amp; Cosmetics</strong> to connect an optional AniList OAuth Client ID — episodes will automatically update your AniList watching progress at 82% watched. Use the header <strong>EN / JP</strong> switch to toggle English vs Romaji titles, and choose <strong>SFW</strong>, <strong>Standard</strong>, or <strong>18+ Mature</strong> in Settings. If AniList ever experiences downtime, VexinStream seamlessly switches catalog discovery to the <strong>Jikan (MyAnimeList)</strong> fallback API."
    },
    {
      title: "Weekly Schedule, TV Remote Mode & PWA Install",
      tag: "SMART TV & PWA",
      summary: "How the instant cached MON–SUN timeline works, plus Sony BRAVIA / Google TV & app install tips.",
      body: "Each day on the <strong>Weekly Schedule</strong> timeline is fetched and cached locally for 30 minutes so day switching feels instant, with broadcast times automatically converted to your local timezone. On smart TVs (Sony BRAVIA, Android TV, Google TV), enable <strong>📺 TV Mode</strong> for 2D spatial D-pad navigation and <strong>Lite FX</strong> for smooth performance. Tap <strong>📲 Install</strong> (or Safari Share → Add to Home Screen on iOS) to run VexinStream as a full-screen app."
    }
  ];

  const CREDITS_DATA = {
    apis: [
      {
        name: "Anivexa API (v2.3)",
        role: "Unified Streaming Aggregator",
        desc: "Resolves episode lists, filtered provider routes, decrypted HLS/DASH manifests, subtitle tracks, and ID mappings across our direct streaming providers.",
        url: "https://anivexa-api-55v6.onrender.com",
        badge: "STREAMING API"
      },
      {
        name: "AniList GraphQL API",
        role: "Primary Metadata, Schedule & Sync",
        desc: "Powers anime search, trending & seasonal catalogs, high-resolution artwork, franchise relations, broadcast schedules, and optional OAuth watch-progress sync.",
        url: "https://anilist.co",
        badge: "METADATA"
      },
      {
        name: "Jikan REST API (MyAnimeList)",
        role: "Automatic Metadata Fallback",
        desc: "Open-source MyAnimeList REST API providing resilient catalog browsing, search, and metadata continuity whenever AniList is unavailable.",
        url: "https://jikan.moe",
        badge: "FALLBACK API"
      }
    ],
    directProviders: [
      { name: "AnimeGG", note: "Direct / HLS • Sub & Dub" },
      { name: "Anikoto", note: "HLS • Sub & Dub" },
      { name: "Reanime", note: "Decrypted HLS • Sub & Dub" },
      { name: "AniHQ", note: "HLS • Sub & Dub" },
      { name: "PahE Anime (Pahenime)", note: "Unwrapped HLS • Sub & Dub" },
      { name: "MMani", note: "Multi-Quality HLS • Sub Only" },
      { name: "AnimeSalt", note: "Ravok HLS • Sub & Multi-Dub" },
      { name: "KickAssAnime (KAA)", note: "CatStream HLS • Sub & Dub" },
      { name: "AnimeDunya", note: "Direct HLS + Subs • Sub & Dub" },
      { name: "AniZone", note: "HLS • Sub & Dub" },
      { name: "Ani.pm", note: "Softsub & Hardsub HLS • Sub & Dub" },
      { name: "AnimeNoSub", note: "Raw HLS • Sub & Dub" },
      { name: "AnimeOnsen", note: "DASH + Bearer Auth • Sub Only" }
    ],
    embedProviders: [
      { name: "MegaPlay", note: "MAL Embed • Sub & Dub" },
      { name: "Vidnest", note: "AniList Embed • Sub & Dub" },
      { name: "AnimePahe Embed", note: "MAL Embed • Sub & Dub" },
      { name: "VidLink Pro", note: "Accent-Themed Embed • Sub & Dub" },
      { name: "MultiEmbed", note: "MAL Embed • Sub" },
      { name: "ZokoAnime", note: "AniList Embed • Sub & Dub" }
    ],
    stack: [
      {
        name: "HLS.js & DASH.js",
        role: "Adaptive Media Playback",
        desc: "Open-source MSE engines powering native browser HLS (v1.7.4) and MPEG-DASH (v4.7.4) streaming, ABR quality capping, and stall recovery.",
        url: "https://github.com/video-dev/hls.js",
        badge: "PLAYER"
      },
      {
        name: "Supabase",
        role: "Auth, Database & Storage",
        desc: "Handles Email & Google PKCE sign-in, PostgreSQL user profiles, XP/Level RPCs, Global Leaderboard rankings, and Level 50+ custom banner storage.",
        url: "https://supabase.com",
        badge: "BACKEND"
      },
      {
        name: "Cloudflare Workers",
        role: "Referer Proxy & Manifest Relay",
        desc: "Edge worker proxy securely injecting required upstream Referer headers and rewriting M3U8 playlists & subtitles for cross-origin playback.",
        url: "https://workers.cloudflare.com",
        badge: "EDGE PROXY"
      },
      {
        name: "Render",
        role: "Cloud Hosting",
        desc: "Hosts both the zero-build VexinStream PWA frontend and the Anivexa API backend.",
        url: "https://render.com",
        badge: "HOSTING"
      }
    ]
  };

  // --------------------------------------------------------------------------
  // 1. ADVANCED COLOR PALETTE ENGINE
  // --------------------------------------------------------------------------
  function hexToRgbTuple(hex) {
    const clean = String(hex || "#84cc16").replace("#", "").trim();
    const full = clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean.padEnd(6, "0").slice(0, 6);
    const num = parseInt(full, 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  function currentAccentHex() {
    const custom = localStorage.getItem("vexin_custom_hex");
    if (custom) return custom;
    const preset = document.documentElement.getAttribute("data-accent");
    const hit = PALETTES.find((p) => p.id === preset);
    return hit ? hit.hex : "#7c5cff";
  }

  window.applyCustomPaletteHex = function (hex, persist = true) {
    if (!/^#[0-9a-f]{3,6}$/i.test(String(hex || "").trim())) return;
    const rgb = hexToRgbTuple(hex);
    const root = document.documentElement;
    root.style.setProperty("--accent", hex);
    root.style.setProperty("--accent-rgb", rgb);
    root.style.setProperty("--accent-soft", `rgba(${rgb}, 0.14)`);
    root.style.setProperty("--accent-glow", `rgba(${rgb}, 0.36)`);
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", hex);
    if (persist) localStorage.setItem("vexin_custom_hex", hex);
    document.querySelectorAll(".re-swatch").forEach((el) => {
      el.classList.toggle("active", el.dataset.hex?.toLowerCase() === hex.toLowerCase());
    });
  };

  function clearCustomPaletteHex() {
    const root = document.documentElement;
    ["--accent", "--accent-rgb", "--accent-soft", "--accent-glow"].forEach((prop) =>
      root.style.removeProperty(prop)
    );
    try { localStorage.removeItem("vexin_custom_hex"); } catch {}
    document.querySelectorAll(".re-swatch").forEach((el) => el.classList.remove("active"));
  }

  // --------------------------------------------------------------------------
  // 2. LIQUID SLIDING SIDEBAR INDICATOR & MOBILE MORE SHEET
  // --------------------------------------------------------------------------
  function updateLiquidNavPill(targetBtn) {
    const rail = document.querySelector(".side-rail");
    if (!rail) return;
    let pill = document.getElementById("vexin-nav-pill");
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "vexin-nav-pill";
      rail.appendChild(pill);
    }
    const active = targetBtn || rail.querySelector(".rail-item.active");
    if (!active || active.offsetParent === null) {
      pill.style.opacity = "0";
      return;
    }
    const railRect = rail.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    const offsetY = (btnRect.top - railRect.top) + (btnRect.height - 26) / 2 + rail.scrollTop;
    pill.style.opacity = "1";
    pill.style.transform = `translateY(${Math.round(offsetY)}px)`;
  }

  window.toggleMobileMoreSheet = function (force) {
    const sheet = document.getElementById("mobile-more-sheet");
    if (!sheet) return;
    const shouldOpen = typeof force === "boolean" ? force : sheet.hidden;
    sheet.hidden = !shouldOpen;
  };

  function initLiquidSidebar() {
    const rail = document.querySelector(".side-rail");
    if (!rail) return;
    rail.addEventListener("click", (e) => {
      const btn = e.target.closest(".rail-item, button");
      if (btn && rail.contains(btn)) {
        requestAnimationFrame(() => updateLiquidNavPill());
      }
    });
    window.addEventListener("resize", () => updateLiquidNavPill());
    setTimeout(() => updateLiquidNavPill(), 120);
  }

  // --------------------------------------------------------------------------
  // 3. INSTANT SWR WEEKLY SCHEDULE (ALTERNATING VERTICAL TIMELINE)
  // --------------------------------------------------------------------------
  const SCHED_CACHE_PREFIX = "vexin_re_sched_day_";
  const SCHED_TTL_MS = 30 * 60 * 1000;
  let selectedDayOffset = 0;

  function getWeekDays() {
    const names = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base.getTime() + i * 86400000);
      return {
        offset: i,
        dow: names[d.getDay()],
        dom: d.getDate(),
        startSec: Math.floor(d.getTime() / 1000),
        endSec: Math.floor((d.getTime() + 86400000) / 1000) - 1
      };
    });
  }

  const dayCacheKey = (day) => `${SCHED_CACHE_PREFIX}${day.dom}_${day.startSec}`;

  function readDayCache(day) {
    try {
      const raw = JSON.parse(localStorage.getItem(dayCacheKey(day)) || "null");
      if (raw && Array.isArray(raw.items) && Date.now() - raw.ts < SCHED_TTL_MS) {
        return raw.items;
      }
    } catch {}
    return null;
  }

  async function fetchDaySchedule(day) {
    const query = `
      query ($start: Int, $end: Int) {
        Page(page: 1, perPage: 50) {
          airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
            id
            airingAt
            episode
            media {
              id
              idMal
              isAdult
              episodes
              genres
              description(asHtml: false)
              title { romaji english }
              coverImage { large medium }
            }
          }
        }
      }`;

    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query,
        variables: { start: day.startSec, end: day.endSec }
      })
    });
    if (!res.ok) throw new Error("AniList HTTP " + res.status);
    const json = await res.json();
    const items = (json?.data?.Page?.airingSchedules || []).filter((s) => s?.media && !s.media.isAdult);
    try {
      localStorage.setItem(dayCacheKey(day), JSON.stringify({ ts: Date.now(), items }));
    } catch {}
    return items;
  }

  const esc = (s) =>
    String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  window.renderFastReanimeSchedule = async function () {
    const host = document.getElementById("schedule-container");
    if (!host) return;
    const section = document.getElementById("schedule-section");
    if (section) section.classList.add("re-schedule-active");
    const days = getWeekDays();
    let requestSeq = 0;

    const bindCards = (dayItems) => {
      host.querySelectorAll(".re-tl-card").forEach((card) => {
        card.onclick = () => {
          const mid = Number(card.dataset.mediaId);
          const ep = Number(card.dataset.ep) || 1;
          const found = dayItems.find((x) => x.media && x.media.id === mid)?.media;
          if (found && typeof openAnime === "function") openAnime(found, ep);
        };
      });
    };

    const emptyNote = (text) =>
      `<div style="text-align:center;color:#64748b;padding:2.5rem;">${text}</div>`;

    const paintRows = (dayItems, state) => {
      const slot = document.getElementById("re-timeline-slot");
      if (!slot) return;
      if (state === "loading") {
        slot.innerHTML = emptyNote("Loading schedule...");
        return;
      }
      if (state === "error") {
        slot.innerHTML = emptyNote("Couldn't load the schedule. Check your connection and try again.");
        return;
      }
      if (!dayItems.length) {
        slot.innerHTML = emptyNote("No scheduled broadcasts for this day.");
        return;
      }
      slot.innerHTML = dayItems.map((item, idx) => {
        const m = item.media;
        const title = esc(m.title?.english || m.title?.romaji || "Untitled");
        const desc = esc(String(m.description || "").replace(/<[^>]+>/g, "").slice(0, 170));
        const timeStr = new Date(item.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const epNum = item.episode || 1;
        const totalEp = m.episodes || "?";
        const tags = (m.genres || []).slice(0, 3).map(esc);
        const side = idx % 2 === 0 ? "left" : "right";
        return `
          <div class="re-tl-row ${side}" style="animation-delay:${Math.min(idx * 35, 280)}ms">
            <div class="re-tl-card" data-media-id="${m.id}" data-ep="${epNum}">
              <img src="${esc(m.coverImage?.large || m.coverImage?.medium || "")}" alt="" loading="lazy" />
              <div class="re-tl-body">
                <h4>${title}</h4>
                <p>${desc}</p>
                <div class="re-tl-tags">${tags.map((g) => `<span class="re-tl-tag">${g}</span>`).join("")}</div>
              </div>
            </div>
            <span class="re-tl-node"></span>
            <div class="re-tl-time">
              <span class="clock">${timeStr}</span>
              <span class="ep-sub">EPISODE ${epNum} OF ${esc(totalEp)}</span>
            </div>
          </div>
        `;
      }).join("");
      bindCards(dayItems);
    };

    const paintShell = () => {
      host.innerHTML = `
        <div class="re-sched-wrap">
          <div class="re-sched-hero">
            <h2>Weekly Schedule</h2>
            <p>Keep track of your favorite anime airing times in your local timezone</p>
          </div>
          <div class="re-day-strip">
            ${days.map((d) => `
              <button type="button" class="re-day-card ${d.offset === selectedDayOffset ? "active" : ""}" data-day="${d.offset}">
                <span class="dow">${d.dow}</span>
                <span class="dom">${d.dom}</span>
              </button>
            `).join("")}
          </div>
          <div class="re-timeline" id="re-timeline-slot"></div>
        </div>
      `;
      host.querySelectorAll(".re-day-card").forEach((btn) => {
        btn.onclick = () => {
          selectedDayOffset = Number(btn.dataset.day) || 0;
          host.querySelectorAll(".re-day-card").forEach((b) => b.classList.toggle("active", b === btn));
          loadDay();
        };
      });
    };

    const loadDay = async () => {
      const day = days[selectedDayOffset] || days[0];
      const seq = ++requestSeq;
      const cached = readDayCache(day);
      paintRows(cached || [], cached ? null : "loading");
      let fresh = null;
      try {
        fresh = await fetchDaySchedule(day);
      } catch {
        fresh = null;
      }
      if (seq !== requestSeq) return;
      if (fresh) paintRows(fresh, null);
      else if (!cached) paintRows([], "error");
    };

    paintShell();
    await loadDay();
  };

  // --------------------------------------------------------------------------
  // 4. EXPANDED GUIDES VIEW
  // --------------------------------------------------------------------------
  window.renderGuidesView = function () {
    const box = document.getElementById("guides-container");
    if (!box) return;
    const renderCards = (q = "") => {
      const term = q.trim().toLowerCase();
      const filtered = GUIDES_DATA.filter(
        (g) =>
          !term ||
          g.title.toLowerCase().includes(term) ||
          g.summary.toLowerCase().includes(term) ||
          g.body.toLowerCase().includes(term) ||
          g.tag.toLowerCase().includes(term)
      );
      box.innerHTML = `
        <div class="re-guides-wrap">
          <div class="re-guides-head">
            <div class="re-guides-crumb">HOME &nbsp;/&nbsp; GUIDES</div>
            <h1>GUIDES</h1>
            <p>Everything you need to know about streaming, cold starts, subtitles, Ad-Shield, XP, and TV Mode. Click any card to expand.</p>
          </div>
          <input type="search" class="re-guides-search" id="re-guide-search-input" placeholder="Search guides (e.g. cold start, subtitles, proxy, XP, TV)..." value="${q.replace(/"/g, "&quot;")}" />
          <div class="re-guides-meta-row">
            <span>${filtered.length} ${filtered.length === 1 ? "GUIDE" : "GUIDES"}</span>
            <button type="button" class="re-guides-expand-btn" id="re-guides-toggle-all">Expand All</button>
          </div>
          ${filtered.map((g, idx) => `
            <div class="re-guide-card ${idx === 0 && !term ? "open" : ""}" onclick="this.classList.toggle('open')">
              <div class="re-guide-top">
                <span class="re-guide-slash"></span>
                <div style="flex:1;">
                  <div style="font-weight:800;font-size:0.98rem;color:#f8fafc;">
                    ${g.title} <span class="re-guide-tag">${g.tag}</span>
                  </div>
                  <div style="font-size:0.8rem;color:#94a3b8;margin-top:0.25rem;">${g.summary}</div>
                </div>
                <span class="re-guide-chev">›</span>
              </div>
              <div class="re-guide-body">${g.body}</div>
            </div>
          `).join("")}
        </div>
      `;

      const toggleAllBtn = document.getElementById("re-guides-toggle-all");
      if (toggleAllBtn) {
        toggleAllBtn.onclick = () => {
          const cards = [...box.querySelectorAll(".re-guide-card")];
          const allOpen = cards.every((c) => c.classList.contains("open"));
          cards.forEach((c) => c.classList.toggle("open", !allOpen));
          toggleAllBtn.textContent = allOpen ? "Expand All" : "Collapse All";
        };
      }

      const inp = document.getElementById("re-guide-search-input");
      if (inp) {
        inp.oninput = (e) => {
          const pos = e.target.selectionStart;
          renderCards(e.target.value);
          const again = document.getElementById("re-guide-search-input");
          if (again) {
            again.focus();
            again.setSelectionRange(pos, pos);
          }
        };
      }
    };
    renderCards();
  };

  // --------------------------------------------------------------------------
  // 5. UNIFIED SETTINGS & PREFERENCES VIEW (NO OVERLAPPING THEME PICKERS)
  // --------------------------------------------------------------------------
  const APP_PRESET_IDS = new Set(["purple", "cyan", "crimson", "emerald", "amber", "pink"]);

  window.renderSettingsView = function () {
    const box = document.getElementById("settings-container");
    if (!box) return;
    const savedHex = currentAccentHex();
    const autoNext = localStorage.getItem("vexin_autonext") !== "false";
    const preferHls = localStorage.getItem("vexin_prefer_hls") !== "false";
    const liteFxMode = localStorage.getItem("vexin_lite_fx") || "auto";
    const liteFx = liteFxMode !== "off";
    const tvMode = document.body.classList.contains("tv-mode");
    const currentTheme = localStorage.getItem("vexin_theme") || "dark";
    const currentMaturity = localStorage.getItem("vexin_maturity") || "SFW";
    const currentLang = localStorage.getItem("vexin_title_lang") || "ENGLISH";
    const sandboxMode = typeof defaultSandboxMode === "function" ? defaultSandboxMode() : "auto";
    const savedProxy = localStorage.getItem("vexin_hls_proxy") || "";
    const sandboxCount = Object.keys(typeof sandboxPrefs !== "undefined" && sandboxPrefs ? sandboxPrefs : {}).length;
    const canInstall = Boolean(typeof deferredInstallPrompt !== "undefined" && deferredInstallPrompt);

    box.innerHTML = `
      <div class="re-settings-wrap">
        <div class="re-guides-head" style="margin-bottom:2rem;">
          <div class="re-guides-crumb">HOME &nbsp;/&nbsp; SETTINGS &amp; PREFERENCES</div>
          <h1>SETTINGS</h1>
          <p>Content filters, playback defaults, performance, proxy, and one unified theme studio.</p>
        </div>

        <div class="re-settings-section">
          <h3>App &amp; Content</h3>
          <div class="re-settings-grid">
            <div class="re-setting-item">
              <h4>Content &amp; Maturity Filter</h4>
              <p>Control whether Ecchi or 18+ mature titles appear in search and discovery feeds.</p>
              <select class="re-setting-select" id="set-maturity">
                <option value="SFW" ${currentMaturity === "SFW" ? "selected" : ""}>🛡️ Safe / SFW (No Ecchi)</option>
                <option value="STANDARD" ${currentMaturity === "STANDARD" ? "selected" : ""}>🎭 Standard (Allow Ecchi)</option>
                <option value="MATURE" ${currentMaturity === "MATURE" ? "selected" : ""}>🔞 18+ Mature (All)</option>
              </select>
            </div>
            <div class="re-setting-item">
              <h4>Anime Title Language</h4>
              <p>Switch catalog, hero, and player titles between English and Japanese Romaji.</p>
              <select class="re-setting-select" id="set-title-lang">
                <option value="ENGLISH" ${currentLang === "ENGLISH" ? "selected" : ""}>English (Default)</option>
                <option value="ROMAJI" ${currentLang === "ROMAJI" ? "selected" : ""}>Japanese Romaji</option>
              </select>
            </div>
            ${canInstall ? `
              <div class="re-setting-item">
                <h4>Install VexinStream App</h4>
                <p>Add VexinStream to your home screen or desktop as a standalone full-screen PWA.</p>
                <button type="button" class="re-action-btn" id="set-install-pwa">📲 Install App</button>
              </div>
            ` : ""}
            <div class="re-setting-item">
              <h4>Per-Server Sandbox Memory</h4>
              <p>${sandboxCount ? `${sandboxCount} custom embed Ad-Shield rule(s) saved.` : "Using fast unlocked embed defaults."}</p>
              <button type="button" class="secondary" id="set-reset-sandbox" style="width:100%;">🛡️ Reset Saved Sandbox Rules</button>
            </div>
          </div>
        </div>

        <div class="re-settings-section">
          <h3>Playback</h3>
          <div class="re-settings-grid">
            <div class="re-setting-item">
              <h4>Auto next episode</h4>
              <p>Automatically play the next episode when the current HLS episode finishes.</p>
              <div class="re-toggle-box ${autoNext ? "on" : ""}" id="set-autonext">
                <span style="font-size:0.83rem;font-weight:700;">Auto next episode</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>Ad-Free Direct HLS first</h4>
              <p>Start episodes in native ad-free Direct HLS, falling back to embeds automatically.</p>
              <div class="re-toggle-box ${preferHls ? "on" : ""}" id="set-preferhls">
                <span style="font-size:0.83rem;font-weight:700;">Ad-Free HLS first</span>
                <span class="re-switch"></span>
              </div>
            </div>
          </div>
        </div>

        <div class="re-settings-section">
          <h3>Display &amp; Performance</h3>
          <div class="re-settings-grid">
            <div class="re-setting-item">
              <h4>Appearance Mode</h4>
              <p>Switch the entire interface between Obsidian Dark and clean Light mode.</p>
              <div class="re-toggle-box ${currentTheme === "dark" ? "on" : ""}" id="set-thememode">
                <span style="font-size:0.83rem;font-weight:700;">${currentTheme === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode"}</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>TV Remote Mode (D-Pad)</h4>
              <p>Enable 2D spatial D-pad navigation for Sony BRAVIA &amp; Google TV.</p>
              <div class="re-toggle-box ${tvMode ? "on" : ""}" id="set-tvmode">
                <span style="font-size:0.83rem;font-weight:700;">TV Remote Mode</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>Lite FX Mode</h4>
              <p>Reduce blur and heavy GPU shadows on TV browsers and low-RAM devices. Cycles AUTO → ON → OFF.</p>
              <div class="re-toggle-box ${liteFx ? "on" : ""}" id="set-litefx">
                <span style="font-size:0.83rem;font-weight:700;">Lite FX: ${liteFxMode.toUpperCase()}</span>
                <span class="re-switch"></span>
              </div>
            </div>
          </div>
        </div>

        <div class="re-settings-section">
          <h3>Streaming &amp; Proxy</h3>
          <div class="re-settings-grid">
            <div class="re-setting-item">
              <h4>Embed Ad-Shield default</h4>
              <p>Sandbox rule for embed servers without a saved per-server preference. Cycles AUTO → ON → OFF.</p>
              <div class="re-toggle-box ${sandboxMode === "on" ? "on" : ""}" id="set-sandbox">
                <span style="font-size:0.83rem;font-weight:700;">Ad-Shield: ${sandboxMode.toUpperCase()}</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>Cloudflare HLS Proxy</h4>
              <p>Referer proxy for locked HLS streams. Leave blank for the built-in Worker, or type <code>off</code> to disable.</p>
              <div style="display:flex;gap:0.5rem;">
                <input type="url" id="set-hls-proxy" class="re-setting-input" value="${esc(savedProxy)}" placeholder="https://…workers.dev" />
                <button type="button" class="secondary" id="set-hls-proxy-save">Save</button>
              </div>
            </div>
          </div>
        </div>

        <div class="re-settings-section" style="border-bottom:none;">
          <h3>Theme &amp; Accent Palette</h3>
          <p style="color:#94a3b8;font-size:0.82rem;margin:-0.5rem 0 1rem;">Pick a signature obsidian-neon preset or dial in any custom hex accent — updates the entire app instantly.</p>
          <div class="re-palette-grid">
            ${PALETTES.map((p) => `
              <button type="button" class="re-swatch ${savedHex.toLowerCase() === p.hex ? "active" : ""}" data-hex="${p.hex}" data-preset="${p.id}">
                <span class="re-swatch-dot" style="background:${p.hex};color:${p.hex};"></span>
                ${p.name}
              </button>
            `).join("")}
            <label class="re-swatch" style="cursor:pointer;">
              <input type="color" id="re-custom-hex-picker" value="${savedHex}" style="width:20px;height:20px;border:none;background:transparent;cursor:pointer;" />
              Custom Hex
            </label>
          </div>
        </div>
      </div>
    `;

    const matSel = document.getElementById("set-maturity");
    if (matSel) matSel.onchange = (e) => { if (typeof updateMaturitySetting === "function") updateMaturitySetting(e.target.value); };
    const langSel = document.getElementById("set-title-lang");
    if (langSel) langSel.onchange = (e) => { if (typeof updateTitleLang === "function") updateTitleLang(e.target.value); };
    const instBtn = document.getElementById("set-install-pwa");
    if (instBtn) instBtn.onclick = () => { if (typeof triggerInstallPWA === "function") triggerInstallPWA(); };
    const resetSandboxBtn = document.getElementById("set-reset-sandbox");
    if (resetSandboxBtn) resetSandboxBtn.onclick = () => { if (typeof resetSandboxMemory === "function") resetSandboxMemory(); window.renderSettingsView(); };

    const autoNextEl = document.getElementById("set-autonext");
    if (autoNextEl) autoNextEl.onclick = () => { toggleAutoNext(); window.renderSettingsView(); };
    const preferEl = document.getElementById("set-preferhls");
    if (preferEl) preferEl.onclick = () => { togglePreferDirectHls(); window.renderSettingsView(); };
    const themeEl = document.getElementById("set-thememode");
    if (themeEl) themeEl.onclick = () => { if (typeof toggleTheme === "function") toggleTheme(); window.renderSettingsView(); };
    const tvEl = document.getElementById("set-tvmode");
    if (tvEl) tvEl.onclick = () => { if (typeof toggleTvMode === "function") toggleTvMode(); window.renderSettingsView(); };
    const liteEl = document.getElementById("set-litefx");
    if (liteEl) liteEl.onclick = () => { if (typeof cycleLiteFxMode === "function") cycleLiteFxMode(); window.renderSettingsView(); };
    const sandboxEl = document.getElementById("set-sandbox");
    if (sandboxEl) sandboxEl.onclick = () => { if (typeof cycleDefaultSandbox === "function") cycleDefaultSandbox(); window.renderSettingsView(); };
    const proxySave = document.getElementById("set-hls-proxy-save");
    if (proxySave) proxySave.onclick = () => {
      const raw = (document.getElementById("set-hls-proxy")?.value || "").trim();
      const lowered = raw.toLowerCase();
      const ok = !raw || lowered === "off" || lowered === "disabled" || /^https?:\/\/\S+$/i.test(raw);
      if (!ok) {
        if (typeof pushToast === "function") pushToast("⚠️ Proxy URL must start with http:// or https://", "levelup");
        return;
      }
      localStorage.setItem("vexin_hls_proxy", raw);
      if (typeof pushToast === "function") pushToast("✅ HLS proxy saved — reload a stream to apply it");
    };

    box.querySelectorAll(".re-swatch[data-hex]").forEach((btn) => {
      btn.onclick = () => {
        const preset = btn.dataset.preset;
        if (APP_PRESET_IDS.has(preset) && typeof setAccent === "function") {
          clearCustomPaletteHex();
          setAccent(preset);
        } else {
          applyCustomPaletteHex(btn.dataset.hex, true);
        }
        window.renderSettingsView();
      };
    });
    const picker = document.getElementById("re-custom-hex-picker");
    if (picker) picker.oninput = (e) => applyCustomPaletteHex(e.target.value, true);
  };

  // --------------------------------------------------------------------------
  // 6. CREDITS & PROVIDERS VIEW (#view-credits)
  // --------------------------------------------------------------------------
  window.renderCreditsView = function () {
    const box = document.getElementById("credits-container");
    if (!box) return;

    const renderCards = (items) => items.map((item) => `
      <a class="re-credit-card" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
        <div class="re-credit-card-top">
          <span class="re-credit-badge">${esc(item.badge)}</span>
          <span class="re-credit-ext" aria-hidden="true">↗</span>
        </div>
        <h4>${esc(item.name)}</h4>
        <div class="re-credit-role">${esc(item.role)}</div>
        <p>${esc(item.desc)}</p>
      </a>
    `).join("");

    const renderChips = (items) => items.map((p) => `
      <div class="re-provider-chip">
        <span class="re-provider-dot"></span>
        <div>
          <div class="re-provider-name">${esc(p.name)}</div>
          <div class="re-provider-note">${esc(p.note)}</div>
        </div>
      </div>
    `).join("");

    box.innerHTML = `
      <div class="re-credits-wrap">
        <div class="re-guides-head" style="margin-bottom:2.1rem;">
          <div class="re-guides-crumb">HOME &nbsp;/&nbsp; CREDITS</div>
          <h1>CREDITS</h1>
          <p>VexinStream is a personal, non-commercial passion project by <strong>VenixRyzen</strong>. Huge appreciation to the APIs, streaming providers, and open-source tools that power it.</p>
        </div>

        <div class="re-credits-section">
          <h3>Core Data &amp; Streaming APIs</h3>
          <div class="re-credits-grid">${renderCards(CREDITS_DATA.apis)}</div>
        </div>

        <div class="re-credits-section">
          <h3>Direct Stream Providers <span class="re-credits-count">${CREDITS_DATA.directProviders.length} ACTIVE VIA ANIVEXA v2.3</span></h3>
          <div class="re-provider-grid">${renderChips(CREDITS_DATA.directProviders)}</div>
        </div>

        <div class="re-credits-section">
          <h3>Multi-Source Embed Providers <span class="re-credits-count">${CREDITS_DATA.embedProviders.length} ACTIVE</span></h3>
          <div class="re-provider-grid">${renderChips(CREDITS_DATA.embedProviders)}</div>
        </div>

        <div class="re-credits-section">
          <h3>Playback Engines &amp; Infrastructure</h3>
          <div class="re-credits-grid">${renderCards(CREDITS_DATA.stack)}</div>
        </div>

        <div class="re-credits-note">
          <div>
            <strong>Design Inspiration &amp; Disclaimer</strong>
            <p>Interface craftsmanship inspired by modern obsidian anime platforms including <strong>Re:Anime</strong>. VexinStream does not host, upload, or store any video files on its own servers — all streams and metadata are resolved in real time from external third-party APIs and providers listed above.</p>
          </div>
        </div>
      </div>
    `;
  };

  // --------------------------------------------------------------------------
  // 7. 3D TUMBLING DICE RANDOM ANIME LAUNCHER
  // --------------------------------------------------------------------------
  window.triggerRandomAnimeDice = async function () {
    let overlay = document.getElementById("vexin-dice-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "vexin-dice-overlay";
      overlay.innerHTML = `
        <div class="re-dice-scene">
          <div class="re-dice-cube">
            <div class="re-dice-face f1">⚀</div>
            <div class="re-dice-face f2">⚅</div>
            <div class="re-dice-face f3">⚂</div>
            <div class="re-dice-face f4">⚃</div>
            <div class="re-dice-face f5">⚄</div>
            <div class="re-dice-face f6">⚁</div>
          </div>
        </div>
        <div class="re-dice-shadow"></div>
        <div class="re-dice-label">ROLLING A PICK FOR YOU</div>
      `;
      document.body.appendChild(overlay);
    }
    overlay.style.display = "flex";

    const minAnim = new Promise((r) => setTimeout(r, 950));
    const randomPage = Math.floor(Math.random() * 18) + 1;
    const fetchPick = fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($p:Int){ Page(page:$p,perPage:20){ media(type:ANIME,sort:POPULARITY_DESC,isAdult:false){ id idMal episodes title{romaji english} coverImage{extraLarge large} bannerImage description averageScore format seasonYear genres } } }`,
        variables: { p: randomPage }
      })
    }).then((r) => r.json()).catch(() => null);

    const [, data] = await Promise.all([minAnim, fetchPick]);
    overlay.style.display = "none";

    const list = data?.data?.Page?.media || [];
    if (list.length) {
      const pick = list[Math.floor(Math.random() * list.length)];
      if (typeof openAnimeDetails === "function") openAnimeDetails(pick);
      else if (typeof openAnime === "function") openAnime(pick, 1);
    } else if (typeof playRandomAnime === "function") {
      playRandomAnime();
    } else if (typeof pushToast === "function") {
      pushToast("🎲 Couldn't reach AniList for a random pick. Check your connection and roll again.");
    }
  };

  // --------------------------------------------------------------------------
  // 8. INIT ON DOM READY
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    const savedHex = localStorage.getItem("vexin_custom_hex");
    if (savedHex) applyCustomPaletteHex(savedHex, false);
    initLiquidSidebar();

    if (typeof window.setAccent === "function") {
      const originalSetAccent = window.setAccent;
      window.setAccent = function () {
        const result = originalSetAccent.apply(this, arguments);
        clearCustomPaletteHex();
        return result;
      };
    }

    if (typeof window.switchTab === "function") {
      const originalSwitchTab = window.switchTab;
      window.switchTab = function () {
        const result = originalSwitchTab.apply(this, arguments);
        requestAnimationFrame(() => updateLiquidNavPill());
        return result;
      };
    }
  });
})();