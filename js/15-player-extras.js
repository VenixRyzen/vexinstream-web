function togglePlayerFullscreen() {
  const wrap = $("player-wrapper");
  const video = $("hls-video");
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    if (exit) { try { const p = exit.call(document); p?.catch?.(() => {}); } catch {} }
    return;
  }
  // iOS Safari has no element fullscreen — it can only fullscreen the video element.
  if (currentServerType === "api" && video && video.style.display !== "none"
      && typeof video.webkitEnterFullscreen === "function" && !wrap?.requestFullscreen) {
    try { video.webkitEnterFullscreen(); return; } catch {}
  }
  const req = wrap?.requestFullscreen || wrap?.webkitRequestFullscreen;
  if (req) { try { const p = req.call(wrap); p?.catch?.(() => {}); } catch {} }
}

function showSeekFeedback(text) {
  const pill = $("seek-feedback-pill");
  if (!pill) return;
  pill.textContent = text;
  pill.classList.add("show");
  clearTimeout(pill._t);
  pill._t = setTimeout(() => pill.classList.remove("show"), 650);
}

// Double-tap the left/right third of the player to jump ±10 seconds.
function initPlayerTouchGestures() {
  const wrap = $("player-wrapper");
  if (!wrap || wrap.dataset.touchBound) return;
  wrap.dataset.touchBound = "1";
  let lastTapTime = 0;
  let lastTapSide = "";
  wrap.addEventListener("touchend", (e) => {
    if (currentServerType !== "api" || !currentAnime || e.touches.length > 0) return;
    const video = $("hls-video");
    if (!video || video.style.display === "none" || !video.duration) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const rect = wrap.getBoundingClientRect();
    const relX = (touch.clientX - rect.left) / Math.max(1, rect.width);
    const side = relX < 0.35 ? "left" : (relX > 0.65 ? "right" : "");
    if (!side) return;
    const now = Date.now();
    if (now - lastTapTime < 300 && lastTapSide === side) {
      e.preventDefault();
      const delta = side === "left" ? -10 : 10;
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
      showSeekFeedback(delta < 0 ? "⏪ -10s" : "⏩ +10s");
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      lastTapSide = side;
    }
  }, { passive: false });
}

// Loads the full media record so a schedule row opens the real player view
// (same pattern checkDeepLinkOnLoad uses).
async function openAnimeById(id, ep = 1) {
  const animeId = Number(id);
  if (!Number.isInteger(animeId) || animeId <= 0) return;
  try {
    const data = await fetchAniList(`query($id:Int){Media(id:$id,type:ANIME){${MEDIA_FIELDS}}}`, { id: animeId });
    if (data?.Media) openAnime(data.Media, Math.max(1, parseInt(ep, 10) || 1));
  } catch {}
}

async function initSidebarSchedule(dayOffset = 0) {
  const daysEl = $("sched-mini-days");
  const listEl = $("sched-mini-list");
  if (!daysEl || !listEl) return;

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  daysEl.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label = i === 0 ? "Today" : dayNames[d.getDay()];
    return `<button type="button" class="sched-mini-day ${i === dayOffset ? "active" : ""}" onclick="initSidebarSchedule(${i})">${label}</button>`;
  }).join("");

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);

  try {
    const data = await fetchAniList(`
      query ($s: Int, $e: Int) {
        Page(page: 1, perPage: 7) {
          airingSchedules(airingAt_greater: $s, airingAt_lesser: $e, sort: TIME) {
            airingAt
            episode
            media {
              id
              idMal
              isAdult
              title { romaji english }
              coverImage { medium large }
            }
          }
        }
      }
    `, { s: Math.floor(start.getTime() / 1000), e: Math.floor(end.getTime() / 1000) });

    const items = (data?.Page?.airingSchedules || []).filter((x) => x?.media && !x.media.isAdult);
    if (!items.length) {
      listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;padding:0.4rem 0;">No scheduled releases for this day.</div>`;
      return;
    }
    listEl.innerHTML = items.map((item) => {
      const m = item.media;
      const title = escapeHtml(m.title?.english || m.title?.romaji || "Untitled");
      const time = new Date(item.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const epNum = Number(item.episode) || 1;
      return `
        <div class="sched-mini-row" onclick="openAnimeById(${Number(m.id)}, ${epNum})">
          <span style="color:var(--muted);font-variant-numeric:tabular-nums;flex-shrink:0;">${escapeHtml(time)}</span>
          <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;">${title}</span>
          <span style="background:var(--accent-soft);color:var(--accent);padding:1px 6px;border-radius:6px;font-size:0.7rem;font-weight:700;flex-shrink:0;">EP ${epNum}</span>
        </div>
      `;
    }).join("");
  } catch {
    listEl.innerHTML = `<div style="color:var(--muted);font-size:0.78rem;">Unable to load schedule.</div>`;
  }
}

/* --------------------------------------------------------------------------
   Lite FX performance mode — trims shadows/transitions for low-end GPUs and
   TV boxes. Stored as `vexin_lite_fx` ("auto" | "on" | "off").
   -------------------------------------------------------------------------- */
