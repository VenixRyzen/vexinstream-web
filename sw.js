const CACHE_NAME = "vexin-v1.2.5";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./css/vexin-reanime-theme.css",
  "./js/00-config.js",
  "./js/01-state.js",
  "./js/02-utils.js",
  "./js/03-catalog-config.js",
  "./js/04-cosmetics.js",
  "./js/05-supabase.js",
  "./js/06-app-shell.js",
  "./js/07-discovery.js",
  "./js/08-schedule-sandbox.js",
  "./js/09-player-shell.js",
  "./js/10-stream-utils.js",
  "./js/11-streaming.js",
  "./js/12-hls-player.js",
  "./js/13-navigation.js",
  "./js/14-account.js",
  "./js/15-player-extras.js",
  "./js/16-rail-litefx.js",
  "./js/17-details.js",
  "./js/18-status.js",
  "./js/19-news.js",
  "./js/20-init.js",
  "./js/hls-tv-addon.js",
  "./js/vexin-reanime-ui.js",
  "./catalog.json",
  "./manifest.json"
];
const NETWORK_FIRST_PATHS = /\/(index\.html|styles\.css|catalog\.json|js\/.+\.js|css\/vexin-reanime-theme\.css)?$/;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME && /^vexin/i.test(k)).map((k) => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  if (event.request.mode === "navigate" || NETWORK_FIRST_PATHS.test(reqUrl.pathname)) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(async () =>
          (await caches.match(event.request)) ||
          (event.request.mode === "navigate" ? await caches.match("./index.html") : null) ||
          new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
      }
      return res;
    }).catch(() => new Response("", { status: 504 })))
  );
});