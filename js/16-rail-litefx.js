let liteFxMode = localStorage.getItem("vexin_lite_fx") || "auto";

function applyLiteFxMode() {
  const isLowEnd =
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.body.classList.contains("tv-mode");
  const active = liteFxMode === "on" || (liteFxMode === "auto" && isLowEnd);
  document.body.classList.toggle("lite-fx", active);
  const btn = $("setting-litefx-btn");
  if (btn) btn.textContent = liteFxMode.toUpperCase();
}

function cycleLiteFxMode() {
  const order = ["auto", "on", "off"];
  liteFxMode = order[(order.indexOf(liteFxMode) + 1) % order.length];
  localStorage.setItem("vexin_lite_fx", liteFxMode);
  applyLiteFxMode();
}

/* --------------------------------------------------------------------------
   Rail drawer / sidebar collapse
   -------------------------------------------------------------------------- */
let _heroActiveLayer = "b"; // "b" so the first render writes into #hero-layer-a (already .active in markup → no first-paint flash)
let _currentNewsCat = "all";
let _cachedNewsItems = [];
let _showSpoilerTags = false;
let _lastDetailsMedia = null;

function toggleRailMoreDrawer() {
  const drawer = $("rail-more-drawer");
  const btn = $("rail-more-btn");
  if (!drawer) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

function toggleSidebarHidden(hide) {
  document.body.classList.toggle("sidebar-hidden", hide);
  localStorage.setItem("vexin_sidebar_hidden", hide ? "1" : "0");
  const fab = $("rail-show-fab");
  if (fab) fab.hidden = !hide;
}

/* --------------------------------------------------------------------------
   Anime Details view + chronologically ordered franchise strip
   -------------------------------------------------------------------------- */
// "ⓘ Details" button inside the player: remember what is playing, shut the
// player down cleanly (closePlayer() restores #player-section's inline
// display and clears currentAnime), then open the Details view for it.
