"use client"
import { useEffect } from "react"

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then(async (registrations) => {
        await Promise.all(registrations.map((registration) => registration.unregister()))
        const cacheNames = await caches.keys()
        await Promise.all(
          cacheNames
            .filter((cacheName) => cacheName.startsWith("notacal-"))
            .map((cacheName) => caches.delete(cacheName))
        )
      }).catch(() => undefined)
      return
    }
    navigator.serviceWorker.register("/sw.js").then(async () => {
      const registration = await navigator.serviceWorker.ready
      const urls = Array.from(document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src], link[rel="stylesheet"][href]'))
        .map((element) => element instanceof HTMLScriptElement ? element.src : element.href)
        .filter((url) => new URL(url).origin === window.location.origin && new URL(url).pathname.startsWith("/_next/"))
      registration.active?.postMessage({ type: "CACHE_APP_ASSETS", urls })
    }).catch(() => undefined)
  }, [])
  return null
}