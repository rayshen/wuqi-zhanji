// Use the same path for the first page's artwork as for the game. A failed
// image never blocks the play links.
;(() => {
  async function src(path) {
    if (navigator.serviceWorker?.controller) return path
    try {
      const cache = await self.caches?.open('wuqi-assets-v1').catch(()=>null)
      const hit = await cache?.match(path)
      const response = hit || await fetchAsset(path)
      if (!response.ok) return path
      if (!hit && path.startsWith('art/')) cache?.put(path,response.clone()).catch(()=>{})
      return URL.createObjectURL(await response.blob())
    } catch { return path }
  }
  for (const img of document.querySelectorAll('[data-art]')) {
    src(img.dataset.art).then(url=>{img.src=url})
  }
  src('HOME_ART').then(url=>document.body.style.setProperty('--backdrop','url("'+url+'")'))
})()
