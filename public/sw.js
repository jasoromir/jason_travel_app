/*
 * Ruta Salvaje — offline shell.
 * App shell: cache-first with background refresh, so the itinerary opens with
 * no signal. Map tiles: cache-first with a hard cap, so panning around Minca
 * on wifi means you still have those tiles in the Sierra.
 */
const SHELL = 'rs-shell-v2'
const TILES = 'rs-tiles-v1'
const TILE_CAP = 1200

const TILE_HOSTS = [
  'basemaps.cartocdn.com',
  'tile.opentopomap.org',
  'server.arcgisonline.com',
  'demotiles.maplibre.org',
]

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './compass.svg'])),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== TILES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function trimTiles() {
  const cache = await caches.open(TILES)
  const keys = await cache.keys()
  if (keys.length <= TILE_CAP) return
  await Promise.all(keys.slice(0, keys.length - TILE_CAP).map((k) => cache.delete(k)))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // map tiles + glyphs
  if (TILE_HOSTS.some((h) => url.hostname.endsWith(h))) {
    event.respondWith(
      caches.open(TILES).then(async (cache) => {
        const hit = await cache.match(request)
        if (hit) return hit
        try {
          const res = await fetch(request)
          if (res.ok || res.type === 'opaque') {
            cache.put(request, res.clone()).then(trimTiles)
          }
          return res
        } catch {
          return new Response('', { status: 504 })
        }
      }),
    )
    return
  }

  // fonts: cache-first, they never change
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    event.respondWith(
      caches.open(SHELL).then(async (cache) => {
        const hit = await cache.match(request)
        if (hit) return hit
        try {
          const res = await fetch(request)
          cache.put(request, res.clone())
          return res
        } catch {
          return new Response('', { status: 504 })
        }
      }),
    )
    return
  }

  // the page itself: network first (3 s), so a new deploy shows up on the first
  // open instead of the second; fall back to the cached copy with no signal
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      caches.open(SHELL).then(async (cache) => {
        try {
          const res = await Promise.race([
            fetch(request),
            new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 3000)),
          ])
          if (res.ok) cache.put(request, res.clone())
          return res
        } catch {
          return (await cache.match(request)) ?? (await cache.match('./index.html')) ?? new Response('Offline', { status: 503 })
        }
      }),
    )
    return
  }

  // same-origin hashed assets: cache-first, refresh in the background
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(SHELL).then(async (cache) => {
        const hit = await cache.match(request, { ignoreSearch: false })
        const fresh = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone())
            return res
          })
          .catch(() => null)
        if (hit) return hit
        const res = await fresh
        if (res) return res
        // SPA fallback
        return (await cache.match('./index.html')) ?? new Response('Offline', { status: 503 })
      }),
    )
  }
})
