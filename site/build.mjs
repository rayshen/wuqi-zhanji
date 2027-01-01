// Run from any directory using Node.js. Only the generated directory is published.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { encode } from './encode.mjs'
const root = fileURLToPath(new URL('../', import.meta.url))
const dest = resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--')) || join(root, 'outputs/site'))
if (existsSync(dest)) throw new Error('请选择一个新的输出目录，避免混入旧文件')
const read = path => readFileSync(join(root, path))
const text = path => read(path).toString('utf8')
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const files = new Map()
function emit(name, data) {
  const sum = sha(data)
  if (files.has(name)) {
    if (files.get(name) !== sum) throw new Error('同名文件内容不一致 ' + name)
    return
  }
  const to = join(dest, name)
  mkdirSync(resolve(to, '..'), { recursive: true })
  writeFileSync(to, data, {flag:'wx'})
  files.set(name, sum)
}
const packages = [
  ['2.2.2','Wuqi-2.2.2.apk','1de96a19c67f8bc9fd651bf80a0b3ce4fb25a36d0db94627a1ac52be8b2726b0'],
  ['3D','Wuqi-3D.apk','942fdf3cbd2ef450b58187705e7830e230848d14195b54e0c4bf7a63d680ee62']
]
for (const [version, file, digest] of packages) {
  const apk = read('outputs/' + version + '/' + file)
  if (sha(apk) !== digest) throw new Error('APK 与发布版不匹配 ' + file)
  emit('android/' + file, apk)
}
emit('android/SHA256SUMS.txt', packages.map(([,name,digest]) => digest+'  '+name+'\n').join(''))

const encoded = process.argv.includes('--webp') ? await encode(read) : new Map()
const edge = process.argv.includes('--pages') ? 'https://wuqi-zhanji-assets.pages.dev' : ''
const register = (edge ? `<link rel="preconnect" href="${edge}" crossorigin>` : '')+
  '<script>navigator.serviceWorker?.register("/sw.js",{updateViaCache:"none"}).catch(()=>{})</script>'
const payload = n => /^(art|music)\/|^(play|3d)\/game-/.test(n)
function transport(include) {
  if (!edge) return 'const fetchAsset = fetch\n'
  const hashes = {}
  for (const [path,digest] of files) {
    if (include(path)) hashes['/'+path] = 'sha256-'+Buffer.from(digest,'hex').toString('base64')
  }
  return text('site/transport.js').replace('PAGES_ORIGIN',JSON.stringify(edge))
    .replace('ASSET_INTEGRITY',JSON.stringify(hashes))
}

// Patch only the hosted entry points. Fail the build if the offline engine
// has changed and a hook would otherwise silently stop working.
function hook(source, match, replacement) {
  const next = source.replace(match,replacement)
  if (next === source) throw new Error('检查网页加载钩子 '+match)
  return next
}
function stream(name, source, orbit) {
  if (name === 'panoply.js') {
    // Keep stable sampler references. The mine skins arrive after the lobby.
    return hook(source,/ async function load\(\)\{[\s\S]*?\n \}/,` function load(){
  for(const key of ['armorFront','armorBack','cryptFront','cryptBack']){
   const t=maps[key]??=new T3.Texture()
   const img=webArt.texture(key)
   if(!img||t.image===img)continue
   images[key]=t.image=img
   t.flipY=false;t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true
  }
 }`)
  }
  if (name === 'render.js') {
    source = hook(source,/async function loadArt\(\)\{[\s\S]*?\n\}\nfunction resize/, `async function loadArt(){
 webArt.init(images,allArt)
 ${orbit?'Panoply.load()':''}
}
function resize`)
    if (orbit) return hook(source,' if(Oblique.canRender()){',` const depthView=Oblique.canRender()
 if(!webArt.scene(depthView))return
 if(depthView){
  if(zone.id===1&&!Panoply.maps.cryptFront.image)Panoply.load()`)
    return hook(source,'function drawWorld(){','function drawWorld(){\n if(hero&&!webArt.scene(false))return')
  }
  if (name === 'ui.js') {
    source = hook(source,'if(!document.hidden){\n  if(view===', 'if(!document.hidden&&!webArt.paused){\n  if(view===')
    return hook(source,/( const c=\$\('mapshot'\).getContext\('2d'\)\n)([\s\S]+?c.restore\(\);g=old)/,
      '$1 webArt.preview(c.canvas,()=>{\n$2\n })')
  }
  return source
}
function game(version, route) {
  const dir = 'work/' + version + '/web/'
  // Both editions use the same art. One content URL keeps browser caches shared.
  const assets = {}
  for (const name of readdirSync(join(root, dir)).sort()) {
    if (!/^[a-zA-Z0-9_-]+\.(webp|png)$/.test(name)) continue
    const bytes = encoded.get(name) || read(dir + name)
    const target = 'art/' + sha(bytes).slice(0,20) + '.' + (encoded.has(name)?'webp':name.split('.').pop())
    emit(target, bytes)
    assets[name] = '../' + target
  }
  const page = text(dir+'index.html')
  const tags = /<script src="([a-z0-9-]+\.js)"><\/script>/gi
  // The offline build embeds all six music tracks in a single JS file.
  // Publish the identical bytes once and fetch only the current scene's track.
  const score = JSON.parse(text(dir+'score.js').trim().replace(/^window\.gameScore=/,'').replace(/;$/,''))
  const music = {}
  for (const [scene, data] of Object.entries(score)) {
    const bytes = Buffer.from(data, 'base64')
    const target = 'music/' + sha(bytes).slice(0,20) + '.mp3'
    emit(target, bytes)
    music[scene] = '../' + target
  }
  const scripts = Array.from(page.matchAll(tags), ([,name]) => {
    if (name === 'score.js') return 'window.gameScore=' + JSON.stringify(music)
    const source = text(dir+name)
    if (name !== 'audio.js') return stream(name,source,route==='3d')
    const online = source.replace(/const raw=atob\(data\)[^\n]+\n[^\n]+charCodeAt\(i\)/,
      "const response=await webArt.music(data)\n  const bytes=new Uint8Array(await response.arrayBuffer())")
    if (online === source) throw new Error('检查游戏音乐加载器')
    return online
  })
  if (!scripts.length || !scripts.at(-1).includes('loadArt().then(openCity)')) throw new Error('检查游戏入口')
  const code = scripts.join('\n;\n')
  const script = 'game-'+sha(code).slice(0,16)+'.js'
  emit(route+'/'+script, code)
  const packed = gzipSync(code,{level:9})
  const gzip = 'game-'+sha(packed).slice(0,16)+'.bin'
  emit(route+'/'+gzip, packed)
  const css = text(dir+'style.css').replaceAll('url(doors13.webp)', 'none')+text('site/stream.css')
  const html = page.replace(tags,'').replaceAll('href="flame.png"', 'href="'+assets['flame.png']+'"')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
    .replace('</head>', () => register+'</head>')
    .replace('</body>', () => `<script data-game="${script}" data-gzip="${gzip}" data-orbit="${route==='3d'}">window.resources=`+JSON.stringify(assets)+';\n'+
      transport(n=>payload(n) && (!n.includes('/game-') || n.startsWith(route+'/')))+text('site/load.js')+'</script></body>')
  emit(route+'/index.html',html)
}
game('release-222', 'play')
game('orbit', '3d')
for (const name of ['intro.webp','title.webp','flame.png']) emit(name,read('work/orbit/web/'+name))
for (const name of ['dragon.jpg','gate-level.jpg']) emit(name,read('docs/images/'+name))
let home = text('site/index.html').replace('/* page styles */',()=>text('site/site.css')).replace('</head>',register+'</head>')
for (const name of ['intro.webp','title.webp','flame.png']) {
  home = home.replaceAll(name,'art/'+files.get(name).slice(0,20)+'.'+name.split('.').pop())
}
if (edge) {
  const backdrop = 'art/'+files.get('intro.webp').slice(0,20)+'.webp'
  const header = transport(n=>n.endsWith('.jpg') || n.startsWith('art/') && home.includes(n))
  home = home.replaceAll('url('+backdrop+')','var(--backdrop,none)').replaceAll(' src="',' data-art="')
    .replace('</body>',()=>'<script>'+header+text('site/home.js').replace('HOME_ART',backdrop)+'</script></body>')
}
emit('index.html',home)
const urls = [...files.keys()].filter(payload).map(n=>'/'+n)
const revision = sha(JSON.stringify([...files])).slice(0,16)
emit('sw.js',transport(n=>payload(n)||n.endsWith('.jpg'))+
  text('site/sw.js').replace('ASSET_PATHS',JSON.stringify(urls)).replace('SHELL_REVISION',revision))
console.log(files.size+' files -> '+dest)
