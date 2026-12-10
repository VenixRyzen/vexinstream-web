/* ==========================================================================
   VexinStream — Liquid Sidebar Rail, Instant SWR Schedule Timeline,
   Ranked Top Trending Widget, Advanced Palette Studio, Guides & 3D Dice
   Loads after js/hls-tv-addon.js. Writes into #view-guides / #view-settings /
   #schedule-container; reads the settings state owned by the bundles.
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
      title: "Getting In & Fast Playback",
      tag: "ACCESS",
      summary: "How VexinStream streams anime directly via Auto HLS or Embed servers, and how to fix slow ISP DNS or cache issues.",
      body: "Use <strong>⚡ Auto HLS (Best • Sub)</strong> for zero-ad direct video with native speed controls and keyboard shortcuts. If a stream stalls, click <strong>Next Server</strong> or toggle <strong>Ad-Shield Sandbox</strong> in the player toolbar. For slow ISP routing, switch your device DNS to <code>1.1.1.1</code> or <code>8.8.8.8</code>."
    },
    {
      title: "Subtitles, Dubs & Language Lock",
      tag: "PLAYER",
      summary: "How Sub/Dub audio selection stays locked during server fallback and how soft-subtitles work.",
      body: "Use the <strong>SUB / DUB / ALL</strong> pills above the server list to control which audio sources are shown, and <strong>Next Server</strong> stays inside the audio language you picked so a Sub stream never silently turns into a Dub. Soft-subtitle tracks are converted on the fly and your chosen subtitle language is remembered between episodes."
    },
    {
      title: "Level System, XP & Cosmetics",
      tag: "PROFILE",
      summary: "How levels, +50 XP episode rewards, rank colors, animated name effects, and custom banners work.",
      body: "Watching at least <strong>82%</strong> of an episode awards <strong>+50 XP</strong> (once per unique episode) and syncs your progress if AniList is linked. Leveling up unlocks exclusive <strong>Titles</strong>, <strong>Gradient Name Colors</strong>, <strong>Animated Name Effects</strong>, <strong>Avatar Frames</strong>, and custom banner uploads."
    },
    {
      title: "Weekly Schedule & Instant Cache",
      tag: "SCHEDULE",
      summary: "How the alternating vertical timeline tracks local airing times with zero loading delay.",
      body: "Each day of the <strong>MON–SUN</strong> strip is fetched and cached separately in your browser, so switching days renders instantly and every day stays populated. Times are shown in your local timezone; tap any card to jump straight into that episode."
    },
    {
      title: "TV Remote Mode & App Install",
      tag: "SMART TV & PWA",
      summary: "How to install VexinStream on Sony BRAVIA / Google TV, Android, or iOS and navigate with a D-pad.",
      body: "Click <strong>📺 TV Mode</strong> in the header (auto-enabled on BRAVIA / Android TV / Google TV) to navigate every card and button with D-pad arrows + Enter. Click <strong>📲 Install App</strong> to add VexinStream to your home screen as a full-screen Progressive Web App."
    }
  ];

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
    return hit ? hit.hex : "#84cc16";
  }

  window.applyCustomPaletteHex = function (hex, persist = true) {
    if (!/^#[0-9a-f]{3,6}$/i.test(String(hex || "").trim())) return;
    const rgb = hexToRgbTuple(hex);
    const root = document.documentElement;
    root.style.setProperty("--accent", hex);
    root.style.setProperty("--accent-rgb", rgb);
    root.style.setProperty("--accent-soft", `rgba(${rgb}, 0.14)`);
    root.style.setProperty("--accent-glow", `rgba(${rgb}, 0.36)`);
    if (persist) localStorage.setItem("vexin_custom_hex", hex);
    document.querySelectorAll(".re-swatch").forEach((el) => {
      el.classList.toggle("active", el.dataset.hex?.toLowerCase() === hex.toLowerCase());
    });
  };

  // Inline --accent* on <html> outranks the html[data-accent="…"] presets in
  // styles.css, so picking a preset must first drop the custom override or the
  // preset would appear to do nothing.
  function clearCustomPaletteHex() {
    const root = document.documentElement;
    ["--accent", "--accent-rgb", "--accent-soft", "--accent-glow"].forEach((prop) =>
      root.style.removeProperty(prop)
    );
    try { localStorage.removeItem("vexin_custom_hex"); } catch {}
    document.querySelectorAll(".re-swatch").forEach((el) => el.classList.remove("active"));
  }

  // --------------------------------------------------------------------------
  // 2. LIQUID SLIDING SIDEBAR INDICATOR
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
    if (!active) {
      pill.style.opacity = "0";
      return;
    }
    const railRect = rail.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    const offsetY = (btnRect.top - railRect.top) + (btnRect.height - 26) / 2 + rail.scrollTop;
    pill.style.opacity = "1";
    pill.style.transform = `translateY(${Math.round(offsetY)}px)`;
  }

  function initLiquidSidebar() {
    const rail = document.querySelector(".side-rail");
    if (!rail) return;
    rail.addEventListener("click", (e) => {
      const btn = e.target.closest(".rail-item, button");
      if (btn && rail.contains(btn)) {
        requestAnimationFrame(() => updateLiquidNavPill(btn));
      }
    });
    window.addEventListener("resize", () => updateLiquidNavPill());
    setTimeout(() => updateLiquidNavPill(), 120);
  }

  // --------------------------------------------------------------------------
  // 3. INSTANT SWR WEEKLY SCHEDULE (ALTERNATING VERTICAL TIMELINE)
  // --------------------------------------------------------------------------
  // One cache entry per calendar day. A single 7-day window query would return
  // at most the 50 soonest broadcasts (AniList pages by 50), so days 2-7 would
  // always render empty; asking for one day at a time keeps every day populated.
  const SCHED_CACHE_PREFIX = "vexin_re_sched_day_";
  const SCHED_TTL_MS = 30 * 60 * 1000;
  let selectedDayOffset = 0; // 0 = Today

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
    // Without the dedicated mount, leave the legacy schedule markup untouched
    // rather than overwriting #schedule-section's toolbar and #schedule-list.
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
      // Stale-while-revalidate: paint the cached day immediately, then refresh.
      const cached = readDayCache(day);
      paintRows(cached || [], cached ? null : "loading");
      let fresh = null;
      try {
        fresh = await fetchDaySchedule(day);
      } catch (e) {
        fresh = null;
      }
      if (seq !== requestSeq) return; // another day was picked while this was in flight
      if (fresh) paintRows(fresh, null);
      else if (!cached) paintRows([], "error");
    };

    paintShell();
    await loadDay();
  };

  // --------------------------------------------------------------------------
  // 4. GUIDES & INTRODUCTIONS VIEW
  // --------------------------------------------------------------------------
  window.renderGuidesView = function () {
    const box = document.getElementById("guides-container");
    if (!box) return;
    const renderCards = (q = "") => {
      const term = q.trim().toLowerCase();
      const filtered = GUIDES_DATA.filter(
        (g) => !term || g.title.toLowerCase().includes(term) || g.summary.toLowerCase().includes(term) || g.tag.toLowerCase().includes(term)
      );
      box.innerHTML = `
        <div class="re-guides-wrap">
          <div class="re-guides-head">
            <div class="re-guides-crumb">HOME &nbsp;/&nbsp; GUIDES</div>
            <h1>GUIDES</h1>
            <p>How VexinStream works and how to get the most out of every feature. Search below or click any guide.</p>
          </div>
          <input type="search" class="re-guides-search" id="re-guide-search-input" placeholder="Search guides..." value="${q.replace(/"/g, "&quot;")}" />
          <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.1em;color:#64748b;margin-bottom:0.85rem;">${filtered.length} GUIDES</div>
          ${filtered.map((g) => `
            <div class="re-guide-card" onclick="this.classList.toggle('open')">
              <div class="re-guide-top">
                <span class="re-guide-slash"></span>
                <div style="flex:1;">
                  <div style="font-weight:800;font-size:0.98rem;color:#f8fafc;">
                    ${g.title} <span class="re-guide-tag">${g.tag}</span>
                  </div>
                  <div style="font-size:0.8rem;color:#94a3b8;margin-top:0.25rem;">${g.summary}</div>
                </div>
                <span style="color:#64748b;font-weight:800;">›</span>
              </div>
              <div class="re-guide-body">${g.body}</div>
            </div>
          `).join("")}
        </div>
      `;
      const inp = document.getElementById("re-guide-search-input");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        inp.oninput = (e) => {
          const pos = e.target.selectionStart;
          renderCards(e.target.value);
          // Repainting swallows the caret; put it back where it was so typing
          // in the middle of a query doesn't jump to the end every keystroke.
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
  // 5. DEDICATED SETTINGS / PREFERENCES VIEW
  // --------------------------------------------------------------------------
  // Accent presets that styles.css and app-core.js's ACCENT_HEX already own. Choosing
  // one of these goes through setAccent() so the app's own accent system stays
  // the source of truth; lime/sky have no preset, so they use the inline engine.
  const APP_PRESET_IDS = new Set(["purple", "cyan", "crimson", "emerald", "amber", "pink"]);

  window.renderSettingsView = function () {
    const box = document.getElementById("settings-container");
    if (!box) return;
    const savedHex = currentAccentHex();
    // These read the exact keys app-core.js writes: "true"/"false" strings and a
    // tri-state Lite FX value ("auto" | "on" | "off").
    const autoNext = localStorage.getItem("vexin_autonext") !== "false";
    const preferHls = localStorage.getItem("vexin_prefer_hls") !== "false";
    const liteFxMode = localStorage.getItem("vexin_lite_fx") || "auto";
    const liteFx = liteFxMode !== "off";
    const tvMode = document.body.classList.contains("tv-mode");
    const sandboxMode = typeof defaultSandboxMode === "function" ? defaultSandboxMode() : "auto";
    const savedProxy = localStorage.getItem("vexin_hls_proxy") || "";

    box.innerHTML = `
      <div class="re-settings-wrap">
        <h2 style="font-size:1.75rem;font-weight:900;margin:0 0 1.5rem;">Preferences</h2>

        <div class="re-settings-section">
          <h3>Playback</h3>
          <div class="re-settings-grid">
            <div class="re-setting-item">
              <h4>Auto next episode</h4>
              <p>Automatically play the next episode when the current one finishes.</p>
              <div class="re-toggle-box ${autoNext ? "on" : ""}" id="set-autonext">
                <span style="font-size:0.83rem;font-weight:700;">Auto next episode</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>Ad-Free Direct HLS first</h4>
              <p>Start episodes in native ad-free HLS, falling back to embeds automatically.</p>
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
              <p>Sandbox rule for embed servers that have no saved per-server rule yet. Cycles AUTO → ON → OFF.</p>
              <div class="re-toggle-box ${sandboxMode === "on" ? "on" : ""}" id="set-sandbox">
                <span style="font-size:0.83rem;font-weight:700;">Ad-Shield: ${sandboxMode.toUpperCase()}</span>
                <span class="re-switch"></span>
              </div>
            </div>
            <div class="re-setting-item">
              <h4>Cloudflare HLS proxy</h4>
              <p>The Referer proxy used for Referer-locked HLS streams. Leave it empty to use the built-in Worker, or type <code>off</code> to disable proxying.</p>
              <div style="display:flex;gap:0.5rem;">
                <input type="url" id="set-hls-proxy" value="${esc(savedProxy)}" placeholder="https://…workers.dev" style="flex:1;min-width:0;padding:0.5rem 0.6rem;border-radius:8px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);font-size:0.82rem;" />
                <button type="button" class="secondary" id="set-hls-proxy-save">Save</button>
              </div>
            </div>
          </div>
        </div>

        <div class="re-settings-section" style="border-bottom:none;">
          <h3>Advanced Color Palette</h3>
          <p style="color:#94a3b8;font-size:0.82rem;margin:-0.5rem 0 1rem;">Choose a signature obsidian-neon preset or pick any custom hex accent.</p>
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

    const autoNextEl = document.getElementById("set-autonext");
    if (autoNextEl) autoNextEl.onclick = () => { toggleAutoNext(); window.renderSettingsView(); };
    const preferEl = document.getElementById("set-preferhls");
    if (preferEl) preferEl.onclick = () => { togglePreferDirectHls(); window.renderSettingsView(); };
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
      // Empty = built-in Worker, "off"/"disabled" = no proxy (getActiveHlsProxy
      // reads exactly these three shapes), anything else must be an http(s) URL.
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
        // A preset must clear the inline override first, otherwise the inline
        // --accent* on <html> would keep winning and the preset looks dead.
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
  // 6. 3D TUMBLING DICE RANDOM ANIME LAUNCHER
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
      // AniList unreachable — fall back to the app's own randomizer so the dice
      // button never dead-ends on a network hiccup.
      playRandomAnime();
    } else if (typeof pushToast === "function") {
      pushToast("🎲 Couldn't reach AniList for a random pick. Check your connection and roll again.");
    }
  };

  // --------------------------------------------------------------------------
  // 7. INIT ON DOM READY
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    const savedHex = localStorage.getItem("vexin_custom_hex");
    if (savedHex) applyCustomPaletteHex(savedHex, false);
    initLiquidSidebar();

    // Reapply the custom accent on every load, but never let it shadow the
    // preset system: the moment app-core.js switches to a named preset, drop the
    // inline --accent* override so the preset actually takes effect.
    if (typeof window.setAccent === "function") {
      const originalSetAccent = window.setAccent;
      window.setAccent = function () {
        const result = originalSetAccent.apply(this, arguments);
        clearCustomPaletteHex();
        return result;
      };
    }
  });
})();
