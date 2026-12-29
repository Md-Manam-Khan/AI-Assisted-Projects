const CACHE = "orbit-hopper-v5";
const FILES = [
  "./",
  "index.html",
  "css/style.css",
  "js/core.js",
  "js/game.js",
  "js/input.js",
  "js/update.js",
  "js/render.js",
  "js/shop.js",
  "js/main.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith("orbit-hopper-") && key !== CACHE)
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
      return caches.open(CACHE)
        .then((cache) => cache.put(request, responseCopy))
        .then(() => response);
    }
    return response;
  });

  event.waitUntil(networkRequest.catch(() => undefined));

  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request).then((cachedResponse) =>
        cachedResponse || networkRequest.catch(() => Response.error())
      )
    )
  );
});
