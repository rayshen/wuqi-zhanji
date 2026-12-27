const fs=require('fs'),sharp=require('sharp'),path=require('path')
const root=process.argv[2]||'../flare', base=root+'/mods/fantasycore/'
const objects=['avatar/male/plate_boots','avatar/male/plate_greaves','avatar/male/plate_cuirass','avatar/male/plate_gauntlets','avatar/male/plate_helm',...['mage_boots','mage_skirt','mage_vest','mage_sleeves','mage_hood'].flatMap(s=>[s,s+'_alt1']).map(x=>'avatar/male/'+x), ...['head_short','greatsword','longsword','greatstaff','staff','rod','shortsword','zweihander'].map(x=>'avatar/male/'+x),'enemies/skeleton','enemies/skeleton_mage','enemies/goblin', ...['blast','cleave','freeze','heal','thunderstrike','shield','spark_green','spark_orange'].map(x=>'powers/'+x)]
async function build(){
 const atlas={}
 for(const item of objects){
   const name=path.basename(item),data=atlas[name]={}
   let anim
   for(const l of fs.readFileSync(base+'animations/'+item+'.txt','utf8').split(/\r?\n/)){
     if(l.startsWith('['))anim=data[l.slice(1,-1)]={frames:[]}
     if(l.startsWith('duration='))anim.ms=parseInt(l.split('=')[1])
     if(l.startsWith('frame=')){
        const [i,d,...bounds]=l.slice(6).split(',').map(Number)
        ;(anim.frames[i]??=[])[d]=bounds
     }
   }
   const im=sharp(base+'images/'+item+'.png'),m=await im.metadata()
   data.ratio=[Math.ceil(m.width/2)/m.width,Math.ceil(m.height/2)/m.height]
   await im.resize(Math.ceil(m.width/2),Math.ceil(m.height/2),{fit:'fill'}).webp({quality:90}).toFile('web/'+name+'.webp')
 }
 const notice='Flare: Empyrean Campaign — Clint Bellanger, Justin Jacobs and Flare contributors.\nhttps://github.com/flareteam/flare-game/tree/962c99a5bb213235b8abf00068e8f199ca1d6592/mods/fantasycore\nhttps://github.com/flareteam/flare-game/wiki/Credits\nThe following graphics (rescaled and converted to WebP) and animation frame data (converted to JSON) retain CC BY-SA 3.0 unless otherwise noted. Thunderstrike art: Mikodrak, CC0.\nhttps://creativecommons.org/licenses/by-sa/3.0/\n'+objects.join('\n')+'\n\n'+['CREDITS.txt','LICENSE.txt'].map(f=>fs.readFileSync(root+'/'+f,'utf8')).join('\n')
 fs.writeFileSync('web/atlas.js','const atlas='+JSON.stringify(atlas)+',notice='+JSON.stringify(notice)+';')
}
build().catch(e=>{console.error(e);process.exitCode=1})
