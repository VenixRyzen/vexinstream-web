(async function init() {
  fetch(`${ANIVEXA_API_URL}/`, { mode: "no-cors", cache: "no-store" }).catch(() => {});
  detectSupportedCodecs();
  applyLiteFxMode();
  initPlayerTouchGestures();
  initSidebarSchedule();
  await loadCatalogConfig();
  armStatusHeartbeat();
  syncOptimizerUI();
  applySavedAppearance();
  initMaturityPrompt();
  initFilterDropdowns();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  detectBrowserEnvironment();
  renderContinueWatching();
  await loadCatalog("TRENDING");
  initSupabase().then(() => handleAuthCallback()).catch(() => {});
  await checkDeepLinkOnLoad();
})();
