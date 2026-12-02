const scope = self.registration.scope;
const cachePrefix = `jom-balik:${scope}:`;
const cacheName = `${cachePrefix}v1`;
const home = new URL("./", scope).href;
const index = new URL("./index.html", scope).href;
const files = [
  "./index.html",
  "./manifest.webmanifest",
  "./assets/styles.css",
  "./assets/vocabulary.js",
  "./assets/app.js",
  "./assets/register-sw.js",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
];
const urls = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener("install", event => {
  const requests = [...urls].map(url => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  url.search = "";
  const isAppPage = request.mode === "navigate" && (url.href === home || url.href === index);
  const key = isAppPage ? index : request.url;
  if (!urls.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(request);
  })());
});
