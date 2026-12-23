/* Dunk Plan service worker (spec 05 §8): pre-caches the app so it opens with no network.
   Bump VERSION in every commit that changes a cached file. Same-origin GET only; YouTube is never touched. */
const VERSION = "2026-12-23.4";
const CACHE = "dunk-" + VERSION;
const FILES = [
  "./",
  "index.html",
  "styles.css",
  "data.js",
  "app.js",
  "manifest.webmanifest",
  "img/sheet_1.jpeg",
  "img/sheet_2.jpeg",
  "img/sheet_3.jpeg",
  "img/sheet_4.jpeg",
  "img/hero_welcome.jpg",
  "img/hero_setup.jpg",
  "img/hero_today.jpg",
  "img/hero_plan.jpg",
  "img/icon-192.png",
  "img/icon-512.png",
  "fonts/barlow-condensed-700.woff2",
  "fonts/barlow-condensed-800.woff2",
  "fonts/inter-400.woff2",
  "fonts/inter-500.woff2",
  "fonts/inter-600.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("dunk-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.includes("/tests/")) return;
  if (req.mode === "navigate") {
    // Network first so a new version shows up online; the cached shell when offline.
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("index.html", copy));
          return res;
        })
        .catch(() => caches.match("index.html", { ignoreSearch: true })),
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
