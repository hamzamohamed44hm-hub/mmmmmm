/* PWA Service Worker - Tahady El 3eila */
const CACHE_VERSION = "v1.0.0"; // كل ما تحدث اللعبة غيّر الرقم ده
const CACHE_NAME = `family-game-${CACHE_VERSION}`;

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./players.html",
  "./mode.html",
  "./game.html",
  "./result.html",
  "./imposter_setup.html",
  "./offline.html",
  "./manifest.json",

  "./css/style.css",

  "./js/app.js",
  "./js/data.js",
  "./js/players.js"
];

// Install: cache core
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_ASSETS);
    self.skipWaiting();
  })());
});

// Activate: clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : Promise.resolve()))
    );
    self.clients.claim();
  })());
});

// Fetch strategy:
// - HTML: Network-first (عشان التحديثات) + fallback للكاش + offline page
// - Assets: Cache-first
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // نفس الدومين بس
  if (url.origin !== location.origin) return;

  const accept = req.headers.get("accept") || "";
  const isHTML = accept.includes("text/html");

  if (isHTML) {
    event.respondWith((async () => {
      try {
        // Network first
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, fresh.clone());
        return fresh;
      } catch (e) {
        // fallback cache
        const cached = await caches.match(req);
        return cached || caches.match("./offline.html");
      }
    })());
    return;
  }

  // Assets: cache first
  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;

    try {
      const fresh = await fetch(req);
      const cache = await caches.open(CACHE_NAME);
      cache.put(req, fresh.clone());
      return fresh;
    } catch (e) {
      return cached; // لو مفيش نت ومفيش كاش
    }
  })());
});
