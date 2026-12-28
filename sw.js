const CACHE = 'maqad-v1';
const PAGES = [
  "./",
  "./index.html",
  "./about.html",
  "./chapters.html",
  "./contact.html",
  "./quotes.html"
];
const ASSETS = [
  "./apple-touch-icon.png",
  "./css/fonts/ibm-plex-sans-arabic-300-arabic.woff2",
  "./css/fonts/ibm-plex-sans-arabic-300-latin.woff2",
  "./css/fonts/ibm-plex-sans-arabic-400-arabic.woff2",
  "./css/fonts/ibm-plex-sans-arabic-400-latin.woff2",
  "./css/fonts/ibm-plex-sans-arabic-500-arabic.woff2",
  "./css/fonts/ibm-plex-sans-arabic-500-latin.woff2",
  "./css/fonts/ibm-plex-sans-arabic-600-arabic.woff2",
  "./css/fonts/ibm-plex-sans-arabic-600-latin.woff2",
  "./css/fonts/reem-kufi-400-700-arabic.woff2",
  "./css/fonts/reem-kufi-400-700-latin.woff2",
  "./css/style.css",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./images/favicon.svg",
  "./images/hero.svg",
  "./images/icon-lantern.svg",
  "./images/icon-notebook.svg",
  "./images/icon-seat.svg",
  "./images/library.svg",
  "./images/notebook.svg",
  "./js/form.js",
  "./js/main.js",
  "./manifest.webmanifest"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(PAGES.concat(ASSETS)); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const accept = request.headers.get('accept') || '';
  const isPage = request.mode === 'navigate' || accept.indexOf('text/html') !== -1;
  if (isPage) {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          const copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          return response;
        })
        .catch(function () {
          return caches.match(request, { ignoreSearch: true })
            .then(function (hit) { return hit || caches.match('./index.html'); });
        })
    );
    return;
  }
  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (response) {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        });
      })
  );
});
