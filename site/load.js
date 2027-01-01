// HTTP-only bootstrap. Leave the game's offline bundle and save format untouched.
;(() => {
  const src = document.currentScript.dataset.game
  const gate = document.getElementById('arrival')
  const hint = gate.querySelector('.gateHint')
  const art = window.resources
  const names = Object.keys(art).filter(k => k !== 'flame.png')
  let loaded = 0, failed = false
  function showRetry() {
    if (failed || gate.classList.contains('opening')) return
    failed = true
    const message = document.createElement('div')
    message.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-content:center;text-align:center;background:#130d09e8;color:#ffd999;font:18px serif'
    message.innerHTML = '<p>资源载入中断</p><p><a href="" style="color:inherit">重新载入</a>　<a href="../" style="color:inherit">返回选版</a></p>'
    document.body.append(message)
  }
  async function image(name) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 45000)
      try {
        const r = await fetch(art[name], { signal:controller.signal, cache:attempt ? 'reload' : 'default' })
        if (!r.ok) throw new Error(name)
        const data = await r.blob()
        if (!data.size) throw new Error(name)
        return URL.createObjectURL(data)
      } catch (e) {
        if (attempt === 2) throw e
        await new Promise(resolve => setTimeout(resolve, 600*(attempt+1)))
      } finally { clearTimeout(timeout) }
    }
  }
  const queue = names.slice()
  async function worker() {
    while (!failed && queue.length) {
      const name = queue.shift()
      art[name] = await image(name)
      hint.textContent = '正在载入　'+(++loaded)+' / '+names.length
    }
  }
  Promise.all(Array.from({length:5}, worker)).then(() => {
    hint.textContent = '准备开门'
    const changes = new MutationObserver(() => {
      if (gate.classList.contains('opening')) changes.disconnect()
      else if (!gate.isConnected) {
        changes.disconnect()
        showRetry()
      }
    })
    changes.observe(gate,{attributes:true,attributeFilter:['class']})
    changes.observe(gate.parentElement,{childList:true})
    const script = document.createElement('script')
    script.src = src
    script.onerror = showRetry
    document.body.append(script)
  }).catch(showRetry)
})()
