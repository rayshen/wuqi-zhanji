// Shared by the service worker and the first visit, before the worker takes
// control. Only the network hop changes. The cache key stays on the game host.
const fetchAsset = (() => {
  const edge = PAGES_ORIGIN
  const hashes = ASSET_INTEGRITY
  let retryAfter = 0, lastFailure = 0
  return async (input, init = {}) => {
    const req = new Request(input,init)
    const path = new URL(req.url).pathname
    const integrity = hashes[path]
    if (!edge || !integrity || req.cache === 'reload' || Date.now() < retryAfter) return fetch(req)
    const cancel = new AbortController()
    const abort = () => cancel.abort()
    const timer = setTimeout(abort,6500)
    req.signal.addEventListener('abort',abort,{once:true})
    try {
      const response = await fetch(edge+path,{
        integrity, mode:'cors', credentials:'omit', redirect:'error',
        referrerPolicy:'no-referrer', signal:cancel.signal, priority:init.priority || 'auto'
      })
      if (response.status !== 200) throw new Error('HTTP '+response.status)
      // Finish reading before accepting the CDN response so a broken stream
      // can still fall back. Don't forward cross-origin headers to the game.
      const body = await response.blob()
      if (!body.size) throw new Error('Empty asset')
      return new Response(body)
    } catch (error) {
      if (req.signal.aborted) throw error
      // One slow texture shouldn't send the entire background queue to the VPS.
      const now = Date.now()
      if (now-lastFailure < 15000) retryAfter = now+60000
      lastFailure = now
      // A worker may have taken control during the first CDN request.
      // Mark this request as an origin retry so it won't try the CDN again.
      return fetch(req,{cache:'reload'})
    } finally {
      clearTimeout(timer)
      req.signal.removeEventListener('abort',abort)
    }
  }
})()
