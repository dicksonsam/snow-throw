// Keeps a complete copy of the game on the phone so that it opens without a signal.
// The build fills in VERSION and FILES (see vite.config.ts). A new version is stored in full before the old one is thrown
// away, so an update that is cut off part-way leaves the old copy working.
const VERSION = 'fb34615b2bbd'
const FILES = ["./","./assets/bundler-CXrpJKHY.js","./assets/clip-maker-B7poO6Cx.js","./assets/fredoka-latin-wght-normal-COjSTQuZ.woff2","./assets/index-DHzRYtFx.js","./assets/index-uShJ8Tsu.css","./assets/lilita-one-latin-400-normal-DJTEF1DC.woff2","./icon-192.png","./icon-512.png","./manifest.webmanifest"]
const STORE = `snow-contest-${VERSION}`

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STORE).then((store) => store.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith('snow-contest-') && name !== STORE).map((name) => caches.delete(name))))
      .catch(() => undefined)
      .then(() => self.clients.claim()),
  )
})

/** A stored copy, or undefined. Trouble with storage never stops the game loading from the network. */
const kept = (request) => caches.open(STORE).then((store) => store.match(request, { ignoreSearch: true, ignoreVary: true })).catch(() => undefined)

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith((async () => {
    // The page itself comes from the network when there is one, so that new versions show up straight away.
    if (request.mode === 'navigate') {
      try {
        // Asks the site every time, because the browser's own cache can hold an old version for several minutes.
        return await fetch(request.url, { cache: 'no-cache' })
      } catch (error) {
        const page = await kept('./')
        if (page) return page
        throw error
      }
    }
    return (await kept(request)) ?? fetch(request)
  })())
})
