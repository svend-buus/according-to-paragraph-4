const CACHE = "paragraph4-app-v1";
const start = new URL("./", self.registration.scope);
const index = new URL("index.html", start);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request(start, { cache: "reload" }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== start.origin || ![start.pathname, index.pathname].includes(url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
        await cache.put(start, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(start)) || response;
    } catch (error) {
      return (await cache.match(start)) || Response.error();
    }
  })());
});
