const CACHE_NAME = "lava-grill-v4";
const BASE_URL = new URL("./", self.registration.scope);
const ASSETS = [
  new URL("./", BASE_URL).href,
  new URL("./index.html", BASE_URL).href,
  new URL("./manifest.json", BASE_URL).href,
  new URL("./icon-192.PNG", BASE_URL).href,
  new URL("./icon-512.PNG", BASE_URL).href
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("lava-grill-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE_URL.href)) return;

  // Network-first: users receive the latest menu and icons when online,
  // while the cached version remains available offline.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          );
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        const isPage = request.mode === "navigate" ||
                       request.destination === "document";
        if (isPage) {
          return (await caches.match(new URL("./index.html", BASE_URL).href)) ||
                 (await caches.match(BASE_URL.href));
        }

        return new Response("Offline", {
          status: 503,
          statusText: "Service Unavailable"
        });
      })
  );
});
