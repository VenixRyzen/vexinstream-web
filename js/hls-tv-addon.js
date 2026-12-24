/* ==========================================================================
   VexinStream — HLS stream-kind/ranking fixes, TV Remote Mode
   and the PWA TV/App install modal. Subtitle-playlist filtering, Sub/Dub-locked
   ranking, animegg direct-first routing, broken-playlist and IP-bound-CDN
   down-ranking.

   Loaded after the three js/app-*.js bundles (see index.html). They are
   classic scripts, so their top-level `function` declarations are properties
   of `window` and can be overridden here; their `let` state (hlsInstance,
   apiLoadSeq, currentAnime, currentEpisode, watchHistory, playbackSpeed,
   API_SERVERS, currentServerIndex, activeStreamUrl, dashInstance) is NOT on
   window.

   DELIBERATELY NOT OVERRIDDEN HERE — see CLAUDE.md §2.1(4):

   * window.attachHlsStream
     app-player.js's version also wires video.ontimeupdate / video.onended and the
     stall watchdog, which drive saveWatchHistory(), syncEpisodeToAniList(),
     awardWatchXp() at 82% and Auto-Next. A drop-in replacement that only sets
     onloadedmetadata/onerror silently disables all of those, and it reads
     window.apiLoadSeq / window.currentAnime, which are undefined for `let`
     state — so it would bail out before playing anything at all.
     Any change to HLS playback belongs inside app-player.js's attachHlsStream.

   * window.resolveAnivexaWatchPayload
     app-player.js already does reanime-first, relative-episode-id normalisation and
     the MKissa guard. Overriding it swaps working code for an equivalent copy.
   ========================================================================== */
(function () {
  const FALLBACK_PROXY = "https://referercloudflarevexin.venix-ryzen.workers.dev";
  const ANIVEXA_BASE = typeof ANIVEXA_API_URL !== "undefined" ? ANIVEXA_API_URL : "https://anivexa-api-55v6.onrender.com";

  // --------------------------------------------------------------------------
  // 1. PROXY / STREAM-KIND / RANKING HELPERS (pure — safe to override)
  // --------------------------------------------------------------------------

  // Accepts a scheme-less host, a trailing slash, or an explicit off switch.
  function normalizeProxyBase(raw) {
    const val = String(raw || "").trim();
    if (!val) return "";
    const withScheme = /^https?:\/\//i.test(val) ? val : `https://${val.replace(/^\/+/, "")}`;
    try {
      const u = new URL(withScheme);
      return `${u.origin}${u.pathname.replace(/\/+$/, "")}`;
    } catch {
      return "";
    }
  }

  function resolveProxyUrl() {
    const stored = (localStorage.getItem("vexin_hls_proxy") || "").trim();
    if (stored === "off" || stored === "disabled") return "";
    return normalizeProxyBase(stored) || FALLBACK_PROXY;
  }

  function extractReferer(s) {
    if (!s || typeof s !== "object") return "";
    // animegg.org CDN responses are served to us without an Origin/Referer check.
    // Reporting "" makes callers try the direct URL first instead of routing a
    // playable stream through the Worker (which adds latency and can break the
    // signed segments). It is tested on both the outer and proxied target URL.
    const rawUrl = String(s.url || "").toLowerCase();
    if (rawUrl.includes("animegg.org") || unwrapProxyTargetUrl(s.url).includes("animegg.org")) return "";
    if (typeof s.referer === "string" && s.referer.trim()) return s.referer.trim();
    if (s.headers && typeof s.headers === "object") {
      // case-insensitive: the original only matched "Referer"/"referer"
      for (const [k, v] of Object.entries(s.headers)) {
        if (/^referer$/i.test(k) && typeof v === "string" && v.trim()) return v.trim();
      }
    }
    return "";
  }

  // A proxied URL (Cloudflare Worker ?url=<encoded target>) hides the real
  // target's extension behind an encoded query parameter, so a kind check that
  // only reads the outer URL would misfile an .m3u8/.mp4 as "embed". Decode the
  // inner target (one level) and let the caller test it too.
  function unwrapProxyTargetUrl(raw) {
    try {
      const inner = new URL(String(raw || "")).searchParams.get("url");
      return inner ? String(inner).toLowerCase() : "";
    } catch {
      return "";
    }
  }

  // Some Anivexa payloads list a subtitle/caption track alongside the video
  // streams. HLS.js cannot play `.vtt`/`.srt`/`.ass` as media, so such an entry
  // produces a silent black player while the real stream sits further down the
  // list. Detection is deliberately conservative: a bare `/sub/` segment means
  // "subbed audio" on most CDNs and must NOT be skipped, so only explicit
  // subtitle types/labels/extensions and unmistakable subtitle-track paths
  // (`…/subtitles/…`, `…/sub-1/index.m3u8`) count.
  function isSubtitlePlaylist(s) {
    if (!s || typeof s !== "object") return false;
    const type = String(s.type || "").toLowerCase().trim();
    if (["subtitle", "subtitles", "caption", "captions", "vtt", "srt", "ass", "ssa"].includes(type)) return true;
    const label = `${s.label || ""} ${s.name || ""} ${s.title || ""}`.toLowerCase();
    if (/\b(subtitles?|captions?)\b/.test(label)) return true;
    const targets = [s.url, unwrapProxyTargetUrl(s.url)];
    return targets.some((raw) => {
      const v = String(raw || "").trim().toLowerCase();
      if (!v) return false;
      const path = v.split(/[?#]/)[0];
      if (/\.(vtt|srt|ass|ssa)$/.test(path)) return true;
      if (/(^|\/)(subtitles?|captions?)(\/|$)/.test(path)) return true;
      return /(^|\/)subs?[-_]\d+\/(index|playlist|master|media)\.m3u8$/.test(path);
    });
  }

  // Only an explicit "sub"/"dub" declaration is trusted for an audio lock.
  // Provider-native values (`jpn`, `eng`, a language code) return "" so they
  // can never cost a working stream its place in the list.
  function declaredAudioLang(s) {
    if (!s || typeof s !== "object") return "";
    for (const key of ["lang", "language", "audio", "audioLang", "audio_lang"]) {
      const v = String(s[key] ?? "").toLowerCase().trim();
      if (v === "sub" || v === "subbed" || v === "subtitle") return "sub";
      if (v === "dub" || v === "dubbed") return "dub";
    }
    return "";
  }

  function detectStreamKind(s) {
    // Subtitle tracks are their own kind. Checked before the `.m3u8` → hls rule
    // on purpose: a subtitle *playlist* is still an `.m3u8` URL, and filing it
    // as "hls" hands HLS.js a track with no video.
    if (isSubtitlePlaylist(s)) return "subtitle";
    const t = String(s?.type || "").toLowerCase().trim();
    const outer = String(s?.url || "").toLowerCase();
    const inner = unwrapProxyTargetUrl(s?.url || "");
    const u = inner ? `${outer} ${inner}` : outer;
    if (t === "hls" || u.includes(".m3u8")) return "hls";
    if (t === "dash" || u.includes(".mpd")) return "dash";
    if (t === "mp4" || /\.mp4(\?|$)/i.test(u)) return "mp4";
    if (t === "embed") return "embed";
    // Extensionless signed CDN URLs (e.g. Ani.pm media.settlar.io/v1/object/...)
    // are HLS. Without this they fall through to "embed" and get mounted in an
    // <iframe>, which the browser blocks ("Unsafe attempt to load URL").
    if (/\/v1\/object\/|master|playlist|manifest|index\.m3u/i.test(u)) return "hls";
    // Unknown + untyped keeps the previous behaviour ("embed"), not "hls":
    // guessing HLS for a real embed page would break the embed-fallback path.
    return t || "embed";
  }

  // Pure input -> output, so overriding is safe. the bundles call all four of these
  // by bare identifier, and top-level function declarations resolve through the
  // global object, so the overrides take effect.
  window.getActiveHlsProxy = resolveProxyUrl;
  window.getStreamReferer = extractReferer;
  window.getStreamType = detectStreamKind;

  

  function isBlockedStreamHost(rawUrl) {
    const outer = String(rawUrl || "").trim();
    const inner = unwrapProxyTargetUrl(outer);
    return [outer, inner].some((u) => /(?:^|\/\/|\.)animeheaven\./i.test(u));
  }

  window.rankAnivexaStreams = function (streams, expectedLang) {
    if (!Array.isArray(streams)) return [];
    const want = /^(sub|dub)$/i.test(String(expectedLang || "").trim())
      ? String(expectedLang).trim().toLowerCase()
      : "";
    const candidates = streams
      .filter((s) => s && typeof s.url === "string" && /^https?:\/\//i.test(s.url.trim()))
      .filter((s) => !isBlockedStreamHost(s.url))
      .filter((s) => detectStreamKind(s) !== "subtitle");

    let pool = candidates;
    if (want) {
      const matching = candidates.filter((s) => {
        const declared = declaredAudioLang(s);
        return !declared || declared === want;
      });
      if (matching.length) pool = matching;
    }

    const ranked = pool.sort((a, b) => {
      const score = (item) => {
        const u = `${String(item?.url || "")} ${unwrapProxyTargetUrl(item?.url || "")}`.toLowerCase();
        const kind = String(detectStreamKind(item) || "").toLowerCase();
        let pts = kind === "hls" ? 105 : kind === "mp4" ? 95 : kind === "dash" ? 75 : 10;
        if (u.includes("animegg.org")) pts += 55;
        if (u.includes("media.settlar.io") || u.includes("beta.cno.to")) pts -= 140;
        if (u.includes("nexabloom.top")) pts -= 40;
        if (item?.playlist && item.playlist.ok === false) pts -= 150;
        if (item?.isActive === false) pts -= 60;
        if (!extractReferer(item)) pts += 20;
        if (item?.isActive) pts += 5;
        if (item?.subtitleType === "softsub") pts += 3;
        return pts + (Number(item.priority) || 0);
      };
      return score(b) - score(a);
    });

    const seen = new Set();
    return ranked.filter((item) => {
      const target = (unwrapProxyTargetUrl(item.url) || item.url).trim();
      if (!target || seen.has(target)) return false;
      seen.add(target);
      return true;
    });
  };

  // --------------------------------------------------------------------------
  // 2. TV REMOTE MODE (Auto-detect BRAVIA / Google TV + D-Pad spatial nav)
  // --------------------------------------------------------------------------
  const TV_UA_RE = /(BRAVIA|Android TV|GoogleTV|SmartTV|SMART-TV|TV Bro|AFT[A-Z0-9]|Tizen|Web0S|WebOS|NetCast|Viera|CrKey)/i;
  let tvModeActive = false;

  function makeCardsDpadFocusable() {
    if (!tvModeActive) return;
    document.querySelectorAll(".card, .cw-card, .sched-mini-row, .trend-item, .hero-dot").forEach((el) => {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    });
  }

  function applyTvModeState(enabled, persist = true) {
    tvModeActive = Boolean(enabled);
    document.body.classList.toggle("tv-mode", tvModeActive);
    if (persist) localStorage.setItem("vexin_tv_mode", tvModeActive ? "1" : "0");
    const btn = document.getElementById("tv-mode-btn");
    if (btn) {
      btn.classList.toggle("active", tvModeActive);
      btn.textContent = tvModeActive ? "📺 TV Mode: ON" : "📺 TV Mode";
    }
    if (tvModeActive) makeCardsDpadFocusable();
  }

  window.toggleTvMode = function () {
    applyTvModeState(!tvModeActive, true);
    if (typeof pushToast === "function") {
      pushToast(tvModeActive
        ? "<strong>📺 TV Remote Mode ON:</strong> Use D-pad arrows + Enter to browse and control playback."
        : "<strong>TV Remote Mode OFF</strong>");
    }
  };

  function getFocusableElements() {
    const openModal = document.querySelector(".modal-backdrop[style*='flex'], .modal-backdrop.open");
    const root = openModal || document;
    return Array.from(root.querySelectorAll(
      "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])"
    )).filter((el) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden";
    });
  }

  function moveSpatialFocus(direction) {
    const items = getFocusableElements();
    if (!items.length) return;
    const current = document.activeElement;
    if (!current || !items.includes(current)) {
      items[0].focus();
      items[0].scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      return;
    }

    const r1 = current.getBoundingClientRect();
    const cx1 = r1.left + r1.width / 2;
    const cy1 = r1.top + r1.height / 2;
    const horizontal = direction === "ArrowLeft" || direction === "ArrowRight";

    let best = null;
    let bestScore = Infinity;

    for (const candidate of items) {
      if (candidate === current) continue;
      const r2 = candidate.getBoundingClientRect();
      const dx = (r2.left + r2.width / 2) - cx1;
      const dy = (r2.top + r2.height / 2) - cy1;

      if (direction === "ArrowRight" && dx <= 8) continue;
      if (direction === "ArrowLeft" && dx >= -8) continue;
      if (direction === "ArrowDown" && dy <= 8) continue;
      if (direction === "ArrowUp" && dy >= -8) continue;

      const primary = horizontal ? Math.abs(dx) : Math.abs(dy);
      const orthogonal = horizontal ? Math.abs(dy) : Math.abs(dx);
      const score = primary + orthogonal * 2.6;
      if (score < bestScore) { bestScore = score; best = candidate; }
    }

    if (best) {
      best.focus();
      best.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }
  }

  function initDpadNavigation() {
    const obs = new MutationObserver(() => makeCardsDpadFocusable());
    obs.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const video = document.getElementById("hls-video");
      const videoPlaying = video && video.style.display !== "none" && document.activeElement === video;

      // Media-remote keys work whether or not TV Mode is on, as long as a
      // stream is on screen. Arrow keys are only claimed while the <video>
      // itself holds focus, so they still navigate the page otherwise.
      if (video && video.style.display !== "none") {
        if (e.key === "MediaPlayPause") {
          e.preventDefault();
          video.paused ? video.play().catch(() => {}) : video.pause();
          return;
        }
        if (e.key === "MediaFastForward" || (videoPlaying && e.key === "ArrowRight")) {
          e.preventDefault();
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
          return;
        }
        if (e.key === "MediaRewind" || (videoPlaying && e.key === "ArrowLeft")) {
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          return;
        }
        if (e.key === "MediaTrackNext" && typeof changeEpisode === "function") {
          e.preventDefault();
          changeEpisode(1, true);
          return;
        }
        if (e.key === "MediaTrackPrevious" && typeof changeEpisode === "function") {
          e.preventDefault();
          changeEpisode(-1);
          return;
        }
      }

      if (!tvModeActive || isTyping) return;

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        moveSpatialFocus(e.key);
      } else if (e.key === "Enter" && document.activeElement &&
                 document.activeElement.tagName !== "BUTTON" &&
                 document.activeElement.tagName !== "A") {
        e.preventDefault();
        document.activeElement.click();
      } else if ((e.key === "Backspace" || e.key === "Escape") &&
                 typeof currentAnime !== "undefined" && currentAnime &&
                 typeof closePlayer === "function" &&
                 !document.querySelector(".modal-backdrop[style*='flex']")) {
        // Only when no modal is open — otherwise Escape/Backspace must reach the modal.
        e.preventDefault();
        closePlayer();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. PWA / SMART-TV INSTALL MODAL
  // --------------------------------------------------------------------------
  const INSTALL_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

  function syncInstallButtonIcon(installReady = false) {
    const btn = document.getElementById("tv-install-btn");
    if (!btn) return;
    const isRail = btn.classList.contains("rail-btn") || Boolean(btn.closest(".side-rail, .rail-nav, aside"));
    if (isRail) {
      const lblClass = document.querySelector(".rail-btn span")?.className || "";
      const lblText = installReady ? "Install" : "App";
      btn.innerHTML = `${INSTALL_ICON_SVG}<span${lblClass ? ` class="${lblClass}"` : ""}>${lblText}</span>`;
      btn.title = installReady ? "Install VexinStream App" : "Install on TV & Mobile";
      btn.setAttribute("aria-label", btn.title);
    } else if (installReady) {
      btn.textContent = "📲 Install App";
    }
  }

  let savedInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    savedInstallPrompt = e;
    syncInstallButtonIcon(true);
  });

  window.openTvInstallModal = async function () {
    if (savedInstallPrompt) {
      savedInstallPrompt.prompt();
      const choice = await savedInstallPrompt.userChoice.catch(() => null);
      if (choice?.outcome === "accepted") {
        savedInstallPrompt = null;
        return;
      }
    }

    let modal = document.getElementById("tv-install-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tv-install-modal";
      modal.className = "modal-backdrop";
      modal.innerHTML = `
        <div class="modal" style="max-width:540px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
            <h3 style="margin:0;font-size:1.15rem;">📺 Install VexinStream on TV &amp; Mobile</h3>
            <button type="button" class="secondary" onclick="document.getElementById('tv-install-modal').style.display='none'">✕</button>
          </div>
          <p style="color:var(--muted);font-size:0.86rem;line-height:1.5;margin-bottom:0.9rem;">
            VexinStream is an installable Progressive Web App (PWA) with built-in <strong>TV Remote Mode</strong> for Sony BRAVIA / Google TV, Android, iOS, and Desktop.
          </p>
          <div style="display:flex;gap:0.5rem;align-items:center;background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:10px;padding:0.55rem 0.75rem;margin-bottom:1rem;">
            <code id="vexin-share-url" style="flex:1;font-size:0.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">https://vexinstream-web.onrender.com</code>
            <button type="button" id="copy-tv-url-btn" onclick="navigator.clipboard?.writeText('https://vexinstream-web.onrender.com');this.textContent='✓ Copied!';setTimeout(()=>this.textContent='Copy URL',1800)">Copy URL</button>
          </div>
          <div style="display:grid;gap:0.65rem;font-size:0.84rem;line-height:1.45;">
            <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:0.75rem;">
              <strong>📺 Sony BRAVIA / Google TV (TV Bro)</strong><br/>
              Open <strong>TV Bro</strong> from Google Play on your TV → go to <code>vexinstream-web.onrender.com</code> → open the top-right <strong>Menu (⋮)</strong> → select <strong>Add to Speed Dial / Home Screen</strong>. TV Remote Mode activates automatically.
            </div>
            <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:0.75rem;">
              <strong>📱 Android (Chrome / Brave)</strong><br/>
              Tap browser <strong>Menu (⋮)</strong> → <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </div>
            <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:0.75rem;">
              <strong>🍎 iPhone / iPad (Safari)</strong><br/>
              Tap the <strong>Share</strong> button → <strong>Add to Home Screen</strong>.
            </div>
          </div>
        </div>
      `;
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
      });
      document.body.appendChild(modal);
    }
    modal.style.display = "flex";
    const copyBtn = document.getElementById("copy-tv-url-btn");
    if (copyBtn) copyBtn.focus();
  };

  // --------------------------------------------------------------------------
  // 4. INIT
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    const savedPref = localStorage.getItem("vexin_tv_mode");
    const autoDetected = TV_UA_RE.test(navigator.userAgent || "");
    applyTvModeState(savedPref !== null ? savedPref === "1" : autoDetected, false);
    syncInstallButtonIcon(Boolean(savedInstallPrompt));
    initDpadNavigation();
  });
})();
