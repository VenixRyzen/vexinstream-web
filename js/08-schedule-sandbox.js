const formatDateInput = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function setScheduleToday() {
  activeScheduleDate = new Date();
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

function shiftScheduleDate(delta) {
  activeScheduleDate.setDate(activeScheduleDate.getDate() + delta);
  const s = formatDateInput(activeScheduleDate);
  $("schedule-date-picker").value = s;
  loadScheduleByDate(s);
}

async function loadScheduleByDate(dateStr) {
  if (!dateStr) return;
  const [y, m, d] = dateStr.split("-").map(Number);
  activeScheduleDate = new Date(y, m - 1, d);
  const start = Math.floor(new Date(y, m - 1, d, 0, 0, 0).getTime() / 1000);
  $("schedule-subtitle").textContent = `Schedule for ${activeScheduleDate.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  })}`;
  const listEl = $("schedule-list");
  listEl.innerHTML = '<div class="loader">Loading airing schedule...</div>';
  try {
    const q = `query($s:Int,$e:Int){Page(page:1,perPage:50){airingSchedules(airingAt_greater:$s,airingAt_lesser:$e,sort:TIME){episode airingAt media{${MEDIA_FIELDS}}}}}`;
    const data = await fetchAniList(q, { s: start, e: start + 86400 });
    const raw = data?.Page?.airingSchedules || [];
    const allowed = new Set(filterAnimeByMaturity(raw.map((x) => x.media)).map((x) => x.id));
    const items = raw.filter((x) => x.media && allowed.has(x.media.id));
    if (!items.length) {
      listEl.innerHTML = '<div class="loader">No scheduled episodes found for this date.</div>';
      return;
    }
    const now = Math.floor(Date.now() / 1000);
    listEl.innerHTML = "";
    items.forEach((it) => {
      const a = it.media;
      const aired = it.airingAt <= now;
      const row = document.createElement("div");
      row.className = "sched-item";
      row.innerHTML = [
        `<div class="sched-time">${new Date(it.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>`,
        `<img src="${escapeHtml(getCoverImage(a))}" alt="" loading="lazy"/>`,
        `<div class="sched-info"><div class="sched-title">${escapeHtml(getDisplayTitle(a))}</div>`,
        `<div class="sched-meta">Episode ${it.episode} • ${a.format || "TV"} • ${(a.genres || []).slice(0, 3).join(", ")}</div></div>`,
        `<div class="sched-badge ${aired ? "aired" : ""}">${aired ? "✓ Aired — Watch" : `Ep ${it.episode} Upcoming`}</div>`
      ].join("");
      row.onclick = () => openAnime(a, Math.max(1, aired ? it.episode : it.episode - 1));
      listEl.appendChild(row);
    });
  } catch (e) {
    listEl.innerHTML = `<div class="loader">Failed to load schedule: ${escapeHtml(e.message)}</div>`;
  }
}

// User-level Ad-Shield default for embed servers with no saved per-key rule.
// "auto" (the unset state) keeps each provider's own catalog default, so an
// untouched profile behaves exactly as before this preference existed.
function defaultSandboxMode() {
  const v = localStorage.getItem("vexin_default_sandbox");
  return v === "on" || v === "off" ? v : "auto";
}

const isServerSandboxed = (key) => {
  if (Object.prototype.hasOwnProperty.call(sandboxPrefs, key)) return Boolean(sandboxPrefs[key]);
  const mode = defaultSandboxMode();
  if (mode === "on") return true;
  if (mode === "off") return false;
  return Boolean(EMBED_SERVERS.find((s) => s.key === key)?.defaultSandbox);
};

function cycleDefaultSandbox() {
  const order = ["auto", "on", "off"];
  const next = order[(order.indexOf(defaultSandboxMode()) + 1) % order.length];
  localStorage.setItem("vexin_default_sandbox", next);
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function toggleServerAdShield() {
  if (currentServerType !== "embed") return;
  const k = EMBED_SERVERS[currentServerIndex].key;
  sandboxPrefs[k] = !isServerSandboxed(k);
  localStorage.setItem("vexin_sandbox_prefs", JSON.stringify(sandboxPrefs));
  renderServerButtons();
  loadEmbedServer(currentServerIndex);
  updateAppearanceUI();
}

function resetSandboxMemory() {
  sandboxPrefs = {};
  localStorage.removeItem("vexin_sandbox_prefs");
  updateAppearanceUI();
  if (currentAnime && currentServerType === "embed") {
    renderServerButtons();
    loadEmbedServer(currentServerIndex);
  }
}

function updateAdShieldUI(srv) {
  const btn = $("ad-shield-btn");
  const txt = $("shield-notice-text");
  const rec = $("adblock-recommend");
  if (currentServerType !== "embed") {
    btn.style.display = "none";
    txt.innerHTML = "<strong>⚡ Ad-Free Direct HLS Mode:</strong> Clean native stream with zero pop-ups, 144p–1080p quality, codec &amp; speed controls.";
    rec.style.display = "none";
    return;
  }
  btn.style.display = "inline-block";
  const on = isServerSandboxed(srv.key);
  btn.className = on ? "shield-on" : "shield-off";
  btn.textContent = on ? "🛡️ Ad-Shield: ON" : "⚠️ Ad-Shield: OFF";
  const hlsJumpBtn = API_SERVERS.length
    ? ` <button type="button" style="padding:0.2rem 0.55rem;font-size:0.72rem;margin-left:0.35rem;" onclick="loadApiServer(0)">⚡ Ad-Free HLS</button>`
    : "";
  txt.innerHTML = on
    ? `<strong>🛡️ Ad-Shield ON (${escapeHtml(srv.name)}):</strong> Pop-ups blocked. If video black-screens, tap <strong>Ad-Shield: ON</strong> to turn OFF or switch to${hlsJumpBtn}`
    : `<strong>▶️ Embed Player (${escapeHtml(srv.name)}):</strong> Third-party iframe active. Want zero ads?${hlsJumpBtn}`;
  rec.style.display = !on && !isBraveBrowser ? "block" : "none";
  if (rec && rec.style.display === "block") {
    rec.innerHTML = `💡 <strong>No Ads Tip:</strong> Tap <strong>⚡ Ad-Free HLS</strong> above for native ad-free playback, or use <a href="https://brave.com" target="_blank" rel="noopener noreferrer">Brave Browser</a> / <a href="https://ublockorigin.com" target="_blank" rel="noopener noreferrer">uBlock Origin</a>.`;
  }
}

function setWatchingMode(active) {
  document.body.classList.toggle("watching-mode", Boolean(active));
  const hideSelectors = [
    "#hero-banner",
    ".announce-strip",
    "#continue-section",
    "#content-layout",
    "#schedule-section",
    "#leaderboard-section",
    "#view-details",
    "#view-news",
    "#view-status"
  ];
  for (const sel of hideSelectors) {
    document.querySelectorAll(sel).forEach((el) => {
      el.hidden = Boolean(active);
    });
  }
  const playerSec = $("player-section");
  if (playerSec) playerSec.hidden = !active;
  if (active) window.scrollTo({ top: 0, behavior: "instant" });
}

