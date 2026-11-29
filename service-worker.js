const CACHE_NAME = "nuri-iman-pwa-v7";
const CORE_FILES = [
  "./",
  "./index.html",
  "./app.css",
  "./app.js",
  "./menu.js",
  "./manifest.webmanifest",
  "./service-worker.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./about.html",
  "./acadimyayislam.html",
  "./add-image-to-prayer-times.html",
  "./calculator.html",
  "./chirokPexambaran.html",
  "./dastnwezh.html",
  "./du3a.html",
  "./dua.html",
  "./duayDastpek.html",
  "./ebadat.html",
  "./ferbwni-nwez.html",
  "./hadith.html",
  "./hajj.html",
  "./jorakanynwezh.html",
  "./katakanyBang.html",
  "./library.html",
  "./mezhuwi-islam.html",
  "./nameMnal.html",
  "./naw.html",
  "./nawPexambaran.html",
  "./nwezh.html",
  "./nyatwDastnwezh.html",
  "./payekaniBawar.html",
  "./qiblanma.html",
  "./quiz.html",
  "./quran.html",
  "./takbirwDastpekrdnyNwezh.html",
  "./talaq.html",
  "./taqweem.html",
  "./tasbih.html",
  "./umrah.html",
  "./zakat.html",
  "./zhyanyRozhana.html",
  "./zikrBaynyan.html",
  "./balen.jpg",
  "./boss.jpeg",
  "./icon_transparent.png",
  "./prayer-times-design.png"
]

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML pages: network first, so updated pages appear after deployment.
  if (request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() =>
        caches.match(request).then(cached => cached || caches.match("./index.html"))
      )
    );
    return;
  }

  // Other assets: cache first, then network.
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
