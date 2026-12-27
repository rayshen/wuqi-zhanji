const fs = require('node:fs')
process.chdir(__dirname)
const read = name => fs.readFileSync('web/'+name,'utf8')
const assets = {}
for (const name of fs.readdirSync('web').filter(s => s.endsWith('.webp'))) {
  assets[name] = 'data:image/webp;base64,' + fs.readFileSync('web/'+name).toString('base64')
}
for (const name of fs.readdirSync('web').filter(s=>/^(armor|crypt|firmament|stoneworks|courtSeal|altarSeal).*\.png$/.test(s)))assets[name]='data:image/png;base64,'+readBuffer(name)
function readBuffer(name){return fs.readFileSync('web/'+name).toString('base64')}
const icon='data:image/png;base64,'+fs.readFileSync('web/flame.png').toString('base64')
let html = read('index.html').replaceAll('href="flame.png"','href="'+icon+'"').replace('<link rel="stylesheet" href="style.css">',() =>
  '<style>'+read('style.css')+'</style><script>window.resources='+JSON.stringify(assets)+'</script>')
html=html.replace(/<script src="([^"]+)"><\/script>/g, (_, name) =>
  '<script>'+read(name).replace(/<\/script/ig,'<\\/script')+'</script>')
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/Longsha.html',html)
