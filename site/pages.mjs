// Publish only the static payload. The VPS keeps both entry points and a full copy.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'

const source = resolve(process.argv[2] || 'outputs/site')
const dest = resolve(process.argv[3] || 'outputs/pages')
const paths = ['dragon.jpg','gate-level.jpg']
for (const dir of ['art','music','play','3d']) {
  const pattern = dir==='art' ? /^([a-f0-9]{20})\.(webp|png)$/ :
    dir==='music' ? /^([a-f0-9]{20})\.mp3$/ : /^game-([a-f0-9]{16})\.(js|bin)$/
  const files = readdirSync(join(source,dir)).filter(name=>pattern.test(name))
  if (!files.length) throw new Error('资源目录为空 '+dir)
  for (const file of files) {
    const hash = createHash('sha256').update(readFileSync(join(source,dir,file))).digest('hex')
    if (!hash.startsWith(file.match(pattern)[1])) throw new Error('资源校验失败 '+file)
    paths.push(dir+'/'+file)
  }
}
mkdirSync(dest)
for (const dir of ['art','music','play','3d']) mkdirSync(join(dest,dir))
for (const path of paths) writeFileSync(join(dest,path),readFileSync(join(source,path)))
writeFileSync(join(dest,'404.html'),'<!doctype html><title>404</title>Not found')
writeFileSync(join(dest,'_headers'),`/*
  Access-Control-Allow-Origin: *
  Timing-Allow-Origin: *
  X-Content-Type-Options: nosniff
/dragon.jpg
  Cache-Control: public, max-age=600
/gate-level.jpg
  Cache-Control: public, max-age=600
` + ['art','music','play','3d'].map(dir=>`/${dir}/*
  Cache-Control: public, max-age=31536000, immutable
`).join(''))
console.log(paths.length+' assets -> '+dest)
