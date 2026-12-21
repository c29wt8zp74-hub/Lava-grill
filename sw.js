const CACHE_NAME = "lava-grill-v1";
const ASSETS = ["/Lava-grill/", "/Lava-grill/index.html", "/Lava-grill/manifest.json"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))));
self.addEventListener("fetch", (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
