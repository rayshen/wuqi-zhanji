// Immutable art, sound and code are shared by both editions. The three entry
// pages and the landing page screenshots expire together on each deployment.
const allowed = new Set(ASSET_PATHS)
const pages = new Set(['/','/play/','/3d/'])
const bucket = 'wuqi-assets-v1'
const shell = 'wuqi-pages-SHELL_REVISION'
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim()
  const previous = (await caches.keys()).filter(k=>k.startsWith('wuqi-pages-') && k!==shell)
  await Promise.all(previous.map(k=>caches.delete(k)))
  const store = await caches.open(bucket)
  for (const key of await store.keys()) {
    if (!allowed.has(new URL(key.url).pathname)) await store.delete(key)
  }
  // The first navigation predates this worker. Save just the open page(s).
  const tabs = await self.clients.matchAll({type:'window'})
  const active = new Set(tabs.map(tab=>new URL(tab.url).pathname))
  const entries = await caches.open(shell)
  for (const path of active) {
    if (!pages.has(path) || await entries.match(path)) continue
    const r = await fetch(path,{priority:'low'}).catch(()=>null)
    if (r?.status===200 && !r.redirected) await entries.put(path,r)
  }
})()))
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin || url.search || req.headers.has('range')) return
  const page = pages.has(url.pathname) && req.mode==='navigate'
  const screenshot = ['/dragon.jpg','/gate-level.jpg'].includes(url.pathname)
  if (!page && !screenshot && !allowed.has(url.pathname)) return
  event.respondWith((async () => {
    const store = await caches.open(page || screenshot ? shell : bucket).catch(() => null)
    const hit = store && await store.match(url.href).catch(() => null)
    if (hit && req.cache !== 'reload' && !(page && req.cache==='no-cache')) return hit
    const response = await (page ? fetch(req) : fetchAsset(req)).catch(err => {
      if (hit) return hit
      throw err
    })
    if (store && response.status === 200 && !response.redirected) {
      event.waitUntil(store.put(url.href, response.clone()).catch(() => {}))
    }
    return response
  })())
})
