import { clientsClaim } from 'workbox-core'
import { matchPrecache, precacheAndRoute } from 'workbox-precaching'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<string | { url: string, revision: string | null }> }

const manifest = self.__WB_MANIFEST
const assets = manifest.map(asset => typeof asset === 'string' ? asset : asset.url)
precacheAndRoute(manifest)
clientsClaim()

// Check actual cached responses. A controlling worker alone cannot prove readiness.
self.addEventListener('message', event => {
  if (event.data !== 'verify-shell') return
  const reply = event.ports[0]
  event.waitUntil(Promise.all(assets.map(asset => matchPrecache(asset)))
    .then(responses => reply?.postMessage(
      assets.some(asset => asset === 'index.html') &&
      assets.some(asset => asset.endsWith('.js')) &&
      assets.some(asset => asset.endsWith('.css')) &&
      responses.every((response, index) => {
        if (response?.status !== 200) return false
        const type = response.headers.get('Content-Type')?.split(';')[0]?.trim()
        const asset = assets[index]!
        if (asset.endsWith('.js')) return type === 'text/javascript' || type === 'application/javascript'
        if (asset.endsWith('.css')) return type === 'text/css'
        return asset !== 'index.html' || type === 'text/html'
      })
    ))
    .catch(() => reply?.postMessage(false)))
})
