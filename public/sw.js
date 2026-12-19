const CACHE_NAME = "notacal-v3"
const APP_SHELL = ["/", "/favicon.svg", "/icons/icon-192.png", "/icons/icon-512.png", "/manifest.webmanifest"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => Promise.all(
      cacheNames
        .filter((cacheName) => cacheName !== CACHE_NAME)
        .map((cacheName) => caches.delete(cacheName))
    )).then(() => self.clients.claim())
  )
})

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_APP_ASSETS" || !Array.isArray(event.data.urls)) return
  const urls = event.data.urls.filter((value) => {
    try {
      const url = new URL(value, self.location.origin)
      return url.origin === self.location.origin && url.pathname.startsWith("/_next/")
    } catch {
      return false
    }
  })
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => Promise.allSettled(urls.map((url) => cache.add(url)))))
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok && new URL(request.url).pathname === "/") {
            try {
              const cache = await caches.open(CACHE_NAME)
              await cache.put("/", response.clone())
            } catch {
              // Navigation should still work if the cache is unavailable.
            }
          }
          return response
        })
        .catch(() => caches.match("/"))
    )
    return
  }

  if (new URL(request.url).pathname.startsWith("/_next/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseCopy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy))
          }
          return response
        })
        .catch(() => caches.match(request))
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse
      return fetch(request).then((response) => {
        if (response.ok) {
          const responseCopy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy))
        }
        return response
      })
    })
  )
})

self.addEventListener("push", (event) => {
  let payload = {}
  try {
    payload = event.data?.json() || {}
    if (typeof payload !== "object") payload = {}
  } catch {
    payload = {}
  }
  event.waitUntil(self.registration.showNotification(payload.title || "Recordatorio de NotaCal", {
    body: payload.body || "Tenés una actividad pendiente.",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: payload.tag,
    data: { noteId: payload.noteId, occurrenceDate: payload.occurrenceDate },
  }))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const [tagNoteId, tagDate] = (event.notification.tag || "").split("_")
    const noteId = event.notification.data?.noteId || tagNoteId
    const occurrenceDate = event.notification.data?.occurrenceDate || tagDate
    const target = new URL("/", self.location.origin)
    if (typeof noteId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(noteId) &&
        typeof occurrenceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate)) {
      target.searchParams.set("date", occurrenceDate)
      target.searchParams.set("note", noteId)
    }
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
    const existingWindow = windows.find((client) => new URL(client.url).origin === self.location.origin)
    if (existingWindow) {
      try {
        const navigated = await existingWindow.navigate(target.href)
        if (navigated) return navigated.focus()
      } catch {
        // Open a new window if the existing one cannot be navigated.
      }
    }
    return self.clients.openWindow(target.href)
  })())
})