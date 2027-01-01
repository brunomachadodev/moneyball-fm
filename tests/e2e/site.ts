import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { test as base } from '@playwright/test'

// Exact paths only. No fallback HTML or HTTP caching to conceal broken precaching.
async function host() {
  const files = new Map(['index.html', 'sw.js', ...readdirSync('dist/assets').map(f => 'assets/' + f)]
    .map(f => ['/' + f, readFileSync('dist/' + f)] as const))
  const original=files.get('/sw.js')!
  const unexpected:string[]=[]
  const server = createServer(({ url,method,headers }, response) => {
    if(method!=='GET'||headers['content-length']||headers['transfer-encoding']||!url||url!=='/'&&!files.has(url))unexpected.push(String(url))
    const path = url === '/' ? '/index.html' : url ?? ''
    const file = path==='/assets/broken.css'?files.get('/index.html'):files.get(path)
    const type = file === files.get('/index.html') ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html'
    response.writeHead(file ? 200 : 404, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    response.end(file)
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing port')
  return {
    unexpected,paths:new Set(['/',...files.keys()]),
    update(fail:boolean){
      if(fail){
        files.set('/sw.js',Buffer.from(original.toString().replace(/assets\/[^"'\s]+\.css/,'assets/broken.css')))
        return
      }
      const extra=
        "self.addEventListener('message', e=>{if(e.data==='revision')e.ports[0].postMessage(2)})"
      files.set('/sw.js',Buffer.concat([original,Buffer.from('\n;'+extra)]))
    },
    changeIndex(){
      const old=files.get('/index.html')!
      files.set('/index.html',Buffer.concat([old,Buffer.from('<!-- next release -->')]))
      return ()=>files.set('/index.html',old)
    },
    replaceCssWithHtml() {
      for (const path of files.keys()) {
        if (path.endsWith('.css')) files.set(path, files.get('/index.html')!)
      }
    },
    url: 'http://127.0.0.1:' + address.port + '/',
    async stop() {
      if (!server.listening) return
      await new Promise<void>(resolve => {
        server.close(() => resolve())
        server.closeAllConnections()
      })
    },
  }
}

type Site=Awaited<ReturnType<typeof host>>
export const test=base.extend<{site:Site}>({
  site:async({},use)=>{
    const site=await host()
    try {await use(site)} finally {await site.stop()}
  }
})
