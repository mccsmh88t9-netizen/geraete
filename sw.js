// Offline-Speicher für die Seiten (v1797452317861)
const CACHE = "baumpflege-v1797452317861";
const DATEIEN = ["./", "index.html", "handy.html", "manifest.webmanifest", "manifest-handy.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
// Erst Netz (damit Updates ankommen), ohne Netz aus dem Speicher
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(res => { const k = res.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
