// Web entry point. The game only runs after the gate art and script are usable.
;(() => {
  const config = document.currentScript.dataset
  const art = window.resources
  const gate = document.getElementById('arrival')
  const hint = gate.querySelector('.gateHint')
  const loaded = new Map(), tasks = new Map()
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
  const key = name => name.replace(/\.(webp|png)$/, '')
  const names = new Map(Object.keys(art).map(file => [key(file), file]))
  const blank = document.createElement('canvas')
  blank.width = blank.height = 1024
  const cover = document.createElement('div')
  cover.id = 'streamWait'
  cover.hidden = true
  cover.setAttribute('role','status')
  cover.innerHTML = '<div><span></span><progress></progress><button hidden>重试</button></div>'
  document.body.append(cover)
  const label = cover.querySelector('span'), bar = cover.querySelector('progress')
  const retry = cover.querySelector('button')
  const styles = document.documentElement.style
  const css = new Set('tides14 skyArms chronicle arsenal doors13 rim13 arts13 icons relics ancient heirlooms stories hardware title'.split(' '))
  const pending = new Set()
  let count = 0, running = false, preview = null
  const pack = config.orbit === 'true'
  const roles = ['highwarrior','highmage','hightaoist']
  const first = ['doors13','intro','title',...(pack ? ['armorFront','armorBack','land14'] : roles)]
  const hud = ['icons','hardware','arts13','relics','heirlooms']
  const town = ['plaza14','land14','frontier','wild','sites','warrior','mage','taoist','arsenal','extras',...roles]
  const city = [...new Set([...(pack ? ['plaza14'] : town),...hud])]
  const mine = ['cryptFront','cryptBack','tile14']
  const mineScene = [...mine,...hud], townScene = [...town,...hud]
  let currentScene

  // During first installation the service worker may not yet control the tab.
  // Seed the same cache directly, including when worker registration is disabled.
  async function get(url, low, reload) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), low ? 15000 : 35000)
    try {
      let store
      try {
        if (!navigator.serviceWorker?.controller) store = await caches.open('wuqi-assets-v1')
      } catch { /* Storage may be unavailable in private windows. */ }
      if (store && !reload) {
        const hit = await store.match(url).catch(() => null)
        if (hit) return hit
      }
      const request = navigator.serviceWorker?.controller ? fetch : fetchAsset
      const response = await request(url, {signal:controller.signal, priority:low?'low':'high',
        cache:reload?'reload':'force-cache'})
      if (response.status !== 200 || response.redirected) throw new Error('资源不可用')
      const data = await response.blob()
      if (!data.size) throw new Error('资源为空')
      const copy = new Response(data)
      if (store) store.put(url, copy.clone()).catch(() => {})
      return copy
    } finally { clearTimeout(timeout) }
  }
  async function attempts(run, low) {
    for (let i=0;;i++) {
      try { return await run(i > 0) }
      catch (error) {
        if (low || i >= 2) throw error
        await sleep(500*(i+1))
      }
    }
  }
  function image(name, low = false) {
    if (loaded.has(name)) return Promise.resolve(loaded.get(name))
    if (tasks.has(name)) return tasks.get(name)
    const path = art[names.get(name)]
    if (!path) return Promise.reject(new Error('缺少资源 '+name))
    const task = attempts(async reload => {
      const blob = await (await get(path,low,reload)).blob()
      const img = new Image()
      img.src = URL.createObjectURL(blob)
      try { await img.decode() }
      catch (e) { URL.revokeObjectURL(img.src); throw e }
      if (css.has(name)) styles.setProperty('--'+name,'url("'+img.src+'")')
      loaded.set(name,img)
      return img
    },low).finally(() => tasks.delete(name))
    tasks.set(name,task)
    return task
  }
  // Keep the original synchronous renderer and travel commands. A cache miss
  // covers the unfinished frame and suspends simulation until it can be redrawn.
  function requireArt(list) {
    for (const name of list) {
      if (loaded.has(name) || pending.has(name)) continue
      pending.add(name)
      count++
    }
    if (!pending.size) return true
    if (!running) {
      running = true
      queueMicrotask(resume)
    }
    return false
  }
  async function resume() {
    cover.hidden = false
    retry.hidden = true
    bar.hidden = false
    label.textContent = '正在载入 · '+(hero ? zone.name : '人物')
    const progress = () => { bar.max = count; bar.value = count-pending.size }
    progress()
    try {
      while (pending.size) {
        const batch = [...pending]
        const results = await Promise.allSettled(batch.map(async name => {
          await image(name)
          pending.delete(name)
          progress()
        }))
        const failure = results.find(r=>r.status==='rejected')
        if (failure) throw failure.reason
        // The 2D renderer bakes the ground and hall border into canvases.
        if (hero && field) {
          field.rim = null
          if (batch.includes('tile14') || batch.includes('land14')) field.pattern = field.sand = null
        }
        if (view === 'guard') drawDefense()
        else drawWorld()
      }
      count = 0
      running = false
      cover.hidden = true
    } catch (error) {
      console.warn(error)
      label.textContent = '载入中断，已暂停'
      retry.hidden = false
      bar.hidden = true
      retry.onclick = resume
    }
  }
  // One speculative request at a time. Never wait on the queue for a map the
  // player actually visits. Background failure must not interrupt the game.
  async function background() {
    const early = pack ? mine : ['walls','beasts','giants','tile14','mine']
    for (const n of new Set([...early,...names.keys()])) {
      if (n==='flame' || loaded.has(n)) continue
      await sleep(400)
      while (document.hidden || running) await sleep(800)
      if (navigator.connection?.saveData) return
      await image(n,true).catch(() => {})
    }
  }
  window.webArt = {
    music: url => get(url,true,false),
    preview(canvas, draw) {
      // A map thumbnail can finish independently. Ignore stale requests when
      // the player has already selected another destination.
      const missing = new Set()
      preview = missing
      try { draw() } finally { preview = null }
      if (missing.size) {
        canvas.style.visibility = 'hidden'
        Promise.all([...missing].map(n=>image(n))).then(() => {
          if (!canvas.isConnected) return
          draw()
          canvas.style.visibility = ''
        }).catch(() => { canvas.style.visibility = '' })
      }
    },
    get paused() { return running },
    init(images, keys) {
      for (const n of keys) Object.defineProperty(images,n,{get(){
        if (!loaded.has(n)) {
          if (preview) preview.add(n)
          else requireArt([n])
        }
        return loaded.get(n) || blank
      }})
      for (const n of css) {
        // The HUD may mount before the town prefetch finishes on slow links.
        // Only use its decoded blob URL, never issue a second CSS request.
        if (!loaded.has(n) && !hud.includes(n)) styles.setProperty('--'+n,'url("'+art[names.get(n)]+'")')
      }
      // Prefetch while the doors animate and the player chooses a character.
      Promise.allSettled(city.map(n=>image(n))).then(async () => {
        while (!hero) await sleep(700)
        await sleep(1500)
        background()
      })
    },
    scene(depth) {
      const assets = depth ? (zone.id ? mineScene : city) : (zone.id ? hud : townScene)
      if (currentScene === assets) return true
      if (!requireArt(assets)) return false
      currentScene = assets
      return true
    },
    texture(name) { return loaded.get(name) }
  }
  async function scriptData() {
    const gzip = 'DecompressionStream' in window
    const data = await attempts(async reload => {
      const r = await get(gzip ? config.gzip : config.game,false,reload)
      return gzip ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).blob() : r.blob()
    })
    advance()
    return data
  }
  async function startScript(data) {
    cover.style.setProperty('--sky','url("'+loaded.get('intro').src+'")')
    const tag = document.createElement('script')
    tag.src = URL.createObjectURL(new Blob([data],{type:'text/javascript'}))
    await new Promise((resolve,reject) => {
      tag.onload = resolve
      tag.onerror = reject
      document.body.append(tag)
    })
    URL.revokeObjectURL(tag.src)
  }
  function fail(error) {
    console.warn(error)
    label.textContent = '资源载入中断'
    cover.hidden = retry.hidden = false
    bar.hidden = true
    retry.onclick = () => location.reload()
  }
  let done = 0
  const advance = () => { hint.textContent = '正在载入　'+(++done)+' / '+(first.length+1) }
  Promise.all([scriptData(),...first.map(n=>image(n).then(advance))]).then(([data]) => startScript(data)).catch(fail)
})()
