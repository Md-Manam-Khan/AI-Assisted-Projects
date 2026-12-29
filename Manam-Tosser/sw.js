const CACHE_NAME = "manam-tosser-v3";
const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith("manam-tosser") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) {
    return;
  }

  const networkRequest = fetch(request).then((response) => {
    if (response.ok) {
      const responseCopy = response.clone();
      return caches.open(CACHE_NAME)
        .then((cache) => cache.put(request, responseCopy))
        .then(() => response);
    }
    return response;
  });

  event.waitUntil(networkRequest.catch(() => undefined));

  // Network first, so an update never mixes new and old files. Cache when offline.
  event.respondWith(
    networkRequest.catch(() =>
      caches.open(CACHE_NAME)
        .then((cache) => cache.match(request))
        .then((cached) => cached || Response.error())
    )
  );
});
