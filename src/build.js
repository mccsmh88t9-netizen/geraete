// Baut die Offline-Datei und den Webseiten-Ordner.
const fs = require("fs"), path = require("path");
const r = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const haupt = r("haupt.html"), handy = r("handy-vorlage.html");
const json = JSON.stringify(handy).replace(/</g, "\\u003c");
const komplett = haupt.replace("__HANDY_VORLAGE__", () => json);
const root = path.join(__dirname, "..");
const web = root;
fs.writeFileSync(path.join(web, "index.html"), komplett);
fs.writeFileSync(path.join(web, "handy.html"), handy);
const version = "v" + Date.now();
fs.writeFileSync(path.join(web, "sw.js"), `// Offline-Speicher für die Seiten (${version})
const CACHE = "baumpflege-${version}";
const DATEIEN = ["./", "index.html", "handy.html", "manifest.webmanifest", "manifest-handy.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
// Erst Netz (damit Updates ankommen), ohne Netz aus dem Speicher
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(res => { const k = res.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
`);
const mf = (name, kurz, start) => JSON.stringify({ name, short_name: kurz, start_url: start, scope: "./", display: "standalone",
  background_color: "#f6f7f5", theme_color: "#2f5d3a", lang: "de",
  icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2);
fs.writeFileSync(path.join(web, "manifest.webmanifest"), mf("Maschinen & Fahrzeuge", "Geräte", "index.html"));
fs.writeFileSync(path.join(web, "manifest-handy.webmanifest"), mf("Geräte zuordnen", "Zuordnen", "handy.html"));
console.log("ok");
