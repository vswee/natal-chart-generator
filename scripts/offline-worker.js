// The build prepends CACHE and SHELL for this release.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('flat18-shell-') && key !== CACHE) await caches.delete(key)
      }
      await self.clients.claim()
    })()
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match('/')))
  } else if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/wasm/') ||
    SHELL.includes(url.pathname)
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        const stored = await cache.match(request, { ignoreVary: true })
        if (stored) return stored
        const response = await fetch(request)
        if (response.ok) await cache.put(request, response.clone()).catch(() => {})
        return response
      })()
    )
  }
})
