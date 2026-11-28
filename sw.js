// Imon service worker: app shell works offline (prayer times, qibla, tasbih, names are computed locally).
const CACHE = "imon-v2";
const SHELL = [
  "/", "/index.html", "/css/style.css", "/manifest.webmanifest",
  "/icons/icon.svg", "/icons/icon-192.png", "/icons/icon-512.png",
  "/js/app.js", "/js/i18n.js", "/js/store.js", "/js/praytimes.js", "/js/hijri.js", "/js/data.js",
  "/js/prayer.js", "/js/qibla.js", "/js/mosques.js", "/js/tasbih.js", "/js/names.js", "/js/sheets.js",
  "/js/i18n-extra.js", "/js/duas.js", "/js/track.js", "/js/more.js",
];
const CDN = ["cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // Network first so updates show up immediately; cache as offline fallback.
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("/index.html"))));
  } else if (CDN.some((h) => url.hostname.endsWith(h))) {
    // Static third-party assets: cache first.
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => {
    const c = cs.find((x) => "focus" in x);
    return c ? c.focus() : self.clients.openWindow("/#prayer");
  }));
});
