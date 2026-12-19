const version = 'petal-isles-03'
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(['./', './game.js', './game.css', './latin.woff2', './arabic.woff2']))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('petal-isles-') && k !== version).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin)
    e.respondWith(
      fetch(e.request)
        .then((r) => (r.ok ? r : caches.match(e.request).then((x) => x || r)))
        .catch(() =>
          caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match('./')),
        ),
    )
})
