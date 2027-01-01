// Run from any directory using Node.js. Only the generated directory is published.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const dest = resolve(process.argv[2] || join(root, 'outputs/site'))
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

function game(version, route) {
  const dir = 'work/' + version + '/web/'
  // Both editions use the same art. One content URL keeps browser caches shared.
  const assets = {}
  for (const name of readdirSync(join(root, dir)).sort()) {
    if (!/^[a-zA-Z0-9_-]+\.(webp|png)$/.test(name)) continue
    const bytes = read(dir + name)
    const target = 'art/' + sha(bytes).slice(0,20) + '.' + name.split('.').pop()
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
    if (name !== 'audio.js') return source
    const online = source.replace(/const raw=atob\(data\)[^\n]+\n[^\n]+charCodeAt\(i\)/,
      "const response=await fetch(data)\n  if(!response.ok)throw new Error('音乐载入失败')\n  const bytes=new Uint8Array(await response.arrayBuffer())")
    if (online === source) throw new Error('检查游戏音乐加载器')
    return online
  })
  if (!scripts.length || !scripts.at(-1).includes('loadArt().then(openCity)')) throw new Error('检查游戏入口')
  const code = scripts.join('\n;\n')
  const script = 'game-'+sha(code).slice(0,16)+'.js'
  emit(route+'/'+script, code)
  const css = text(dir+'style.css').replaceAll('url(doors13.webp)', 'url('+assets['doors13.webp']+')')
  const html = page.replace(tags,'').replaceAll('href="flame.png"', 'href="'+assets['flame.png']+'"')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
    .replace('</head>', () => '<link rel="preload" as="script" href="'+script+'"></head>')
    .replace('</body>', () => '<script data-game="'+script+'">window.resources='+JSON.stringify(assets)+';\n'+text('site/load.js')+'</script></body>')
  emit(route+'/index.html',html)
}
game('release-222', 'play')
game('orbit', '3d')
for (const name of ['intro.webp','title.webp','flame.png']) emit(name,read('work/orbit/web/'+name))
for (const name of ['dragon.jpg','gate-level.jpg']) emit(name,read('docs/images/'+name))
emit('index.html',text('site/index.html').replace('/* page styles */',()=>text('site/site.css')))
console.log(files.size+' files -> '+dest)
