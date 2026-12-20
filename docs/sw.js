// Offline-Cache: Die App funktioniert an Bord ohne Internet.
const CACHE = "lotte-wind-202612200925";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Erst Cache (startet an Bord sofort, auch ohne Netz oder in einem WLAN ohne Internet),
  // im Hintergrund aus dem Netz aktualisieren: Updates gelten ab dem nächsten Start.
  const fromCache = caches.match(req, { ignoreSearch: true })
    .then(r => r || (req.mode === "navigate" ? caches.match("index.html") : undefined));
  const fromNet = fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  });
  e.waitUntil(fromNet.then(() => {}, () => {}));
  e.respondWith(fromCache.then(r => r || fromNet).catch(() => fromCache));
});
