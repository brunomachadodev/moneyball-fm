import { clientsClaim, cacheNames } from 'workbox-core'
import { addPlugins, getCacheKeyForURL, matchPrecache, precacheAndRoute } from 'workbox-precaching'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<string | { url: string, revision: string | null }> }

const manifest = self.__WB_MANIFEST
const assets = manifest.map(asset => typeof asset === 'string' ? asset : asset.url)
// Reject a host's HTML fallback during installation, before activation
// can retire the previously usable cache.
addPlugins([{
  async fetchDidSucceed({request,response}){
    const asset=new URL(request.url).pathname.slice(1)
    if(!valid(asset,response))throw Error('Invalid offline asset: '+asset)
    return response
  },
}])
precacheAndRoute(manifest)
clientsClaim()

function valid(asset:string,response:Response|undefined){
  if(response?.status!==200)return false
  const type=response.headers.get('Content-Type')?.split(';')[0]?.trim()
  if(asset.endsWith('.js'))return type==='text/javascript'||type==='application/javascript'
  if(asset.endsWith('.css'))return type==='text/css'
  return asset!=='index.html'||type==='text/html'
}

async function available(asset:string){
  if(valid(asset,await matchPrecache(asset)))return true
  // Only recover immutable assets belonging to this active release. The HTML
  // entry may already belong to a waiting version and must not be mixed in.
  if(!asset.startsWith('assets/')||!self.navigator.onLine)return false
  const key=getCacheKeyForURL(asset)
  if(!key)return false
  const replacement=await fetch(asset,{cache:'no-store',redirect:'error'})
  if(!valid(asset,replacement))return false
  await (await caches.open(cacheNames.precache)).put(key,replacement)
  return valid(asset,await matchPrecache(asset))
}

self.addEventListener('message', event => {
  if (event.data !== 'verify-shell') return
  const reply = event.ports[0]
  event.waitUntil(Promise.all(assets.map(available))
    .then(results=>reply?.postMessage(assets.includes('index.html') &&
      assets.some(asset=>asset.endsWith('.js')) && assets.some(asset=>asset.endsWith('.css')) &&
      results.every(Boolean)))
    .catch(()=>reply?.postMessage(false)))
})
