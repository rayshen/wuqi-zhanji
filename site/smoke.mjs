// Test the actual static build in fresh browser profiles. No existing saves.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve, extname } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
const { chromium } = createRequire(new URL('../work/orbit/package.json',import.meta.url))('playwright')
const root = resolve(process.argv[2] || 'outputs/site')
const usePages = (await readFile(root+'/sw.js','utf8')).includes('wuqi-zhanji-assets.pages.dev')
const types = {'.html':'text/html', '.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.mp3':'audio/mpeg'}
const requests = []
// A separate local origin avoids disabling the browser's caches with routing
// interception. Exercise both the initial document and worker-owned requests.
let holdArt = false, edgeRequests = 0
const edge = createServer((req,res) => {
  edgeRequests++
  res.writeHead(req.url.startsWith('/play/') ? 503 : 200,{'Access-Control-Allow-Origin':'*'})
  res.end('wrong asset')
})
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')
  if (!/^\/(play|3d|art|music)\/[\w.-]+$|^\/sw\.js$/.test(path)) return res.writeHead(404).end()
  try {
    let body = await readFile(root+path)
    if (usePages && (path.endsWith('.html') || path==='/sw.js')) {
      body = body.toString().replaceAll('https://wuqi-zhanji-assets.pages.dev','http://127.0.0.1:'+edge.address().port)
    }
    requests.push(path)
    if (holdArt && path.startsWith('/art/')) await delay(550)
    res.writeHead(200,{'Content-Type':types[extname(path)] || 'application/octet-stream','Cache-Control':'no-cache'})
    res.end(body)
  } catch { res.writeHead(404).end() }
})
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || undefined,args:['--enable-unsafe-swiftshader']})
if (usePages) await new Promise(resolve => edge.listen(0,'127.0.0.1',resolve))
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
try {
  for (const route of ['play','3d']) {
    const ctx = await browser.newContext({hasTouch:true, viewport:{width:1060,height:630}})
    const errors = []
    edgeRequests = 0
    for (const repeat of [false,true]) {
      requests.length = 0
      if (repeat) await ctx.setOffline(true)
      const page = await ctx.newPage()
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('http://127.0.0.1:'+server.address().port+'/'+route+'/')
      await page.tap('#job0')
      if (!repeat) await page.fill('#roleName','试剑')
      await page.tap('#enterWorld')
      await page.waitForFunction(()=>hero?.name==='试剑' && !webArt.paused && zone.id===0)
      if (!repeat) {
        if (usePages) {
          assert(edgeRequests>0,'浏览器未访问 CDN')
          assert(requests.some(name=>name.includes('/game-')),'脚本未回退源站')
        }
        const later = await page.evaluate(()=>['abyss.webp','snow.webp','cryptFront.png']
          .filter(n=>resources[n]).map(n=>new URL(resources[n],location.href).pathname))
        assert(!requests.some(p=>later.includes(p)),'下载了无关地图')
        holdArt = true
        await page.evaluate(()=>{travel(1,2);drawWorld()})
        const before = await page.evaluate(()=>time)
        await delay(100)
        assert(await page.evaluate(()=>webArt.paused))
        assert.equal(await page.evaluate(()=>time),before)
        await page.waitForFunction(()=>!webArt.paused && zone.id===1 && layer===2)
        if (route==='3d') assert(await page.evaluate(()=>Oblique.active() && !!Panoply.maps.cryptBack.image))
        holdArt = false
        await page.evaluate(()=>{travel(0);drawWorld()})
        await page.waitForFunction(()=>!webArt.paused && zone.id===0)
      } else {
        assert.deepEqual(requests.filter(path=>path!=='/sw.js'),[],'重复下载')
      }
      await page.close()
    }
    assert.deepEqual(errors,[])
    await ctx.close()
    console.log(route,'首次进城、提前进殿、暂停恢复、断网重进通过',usePages?'含 CDN 异常回退':'')
  }
} finally {
  await browser.close()
  server.close()
  if (usePages) edge.close()
}
