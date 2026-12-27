const fs=require('node:fs')
const run=require('./simulation.cjs')
const ui=fs.readFileSync(__dirname+'/web/ui.js','utf8')
run(ui.slice(ui.indexOf('let moreSources=')))
run(`
let testCases=0,problems=[],learn,txt,seen=0,groups=[],err=(...a)=>problems.push(a)
const btn=(id,t)=>'<button id="'+id+'">'+t+'</button>'
function shell(title,head,s){txt=s}
for(let j=0;j<3;j++){
 fresh(j,300,11);hero.lv=400;stars().mask=4095;hero.roaming=false
 hero.pref.recycle=true;hero.rules.floor=12;hero.rules.extreme=hero.rules.better=false
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert(hero.pref.recycle&&hero.rules.floor===12)
 for(const [rank,i] of manuals[j].entries()){
  learn=i
  let group=[0,0,0,0,0,0]
  let ids=[]
  for(let extra of [false,true]){
    moreSources=extra;sourcePanel()
    for(let [,id] of txt.matchAll(/id="folioMap([0-9]+)"/g)){
      const z=zones[+id]
      group[z.land]++
      assert(txt.includes(z.name)&&txt.includes(z.boss)&&txt.includes(elites[z.id]))
      if(!extra)assert([1,2].includes(z.land))
      else assert(![1,2].includes(z.land))
      if(learn!==manualFor(z.id))err('route',j,i,id)
      ids.push(z.id);seen++
    }
  }
  if(!group[1]||!group[2])err('not both lands',j,i)
  assert.deepEqual(ids.sort((a,b)=>a-b),routeFor(i).slice().sort((a,b)=>a-b))
  groups.push([j,i,group])
  for(let id of ids)for(let branch of [1,2]){
    hero.bossAt[id]=0;hero.eliteAt[id+'-1']=0
    travel(id,branch)
    hero.bag=[];hero.store=[];hero.unclaimed=[];hero.manualMiss[i]=manualPity[rank]-1
    let monster=mobs.find(m=>branch===1?m.elite:m.boss)
    if(!monster){err('absent',id,branch);continue}
    if(monster.name!==(branch===1?elites[id]:zone.boss))err('wrong name',monster.name,id)
    relocate(hero,atDir(monster,[0,1]))
    auto=!!(testCases%2)
    if(monster.future)breakMirror(monster)
    hurt(monster,1e10,hero,true)
    if(!drops.some(d=>d.e.book===i))err('no volume',j,id,branch)
    update(1/60);assert(drops.some(d=>d.e.book===i));step(10)
    let found=hero.bag.find(e=>e.book===i)
    if(!found||found.origin!==j||!found.source.includes(monster.name))err('no pickup by 0.52s',j,id,branch,monster.name,found,drops.length)
    if(found)assert(!safeScrap(found)&&!gearAssessment(found).gain)
    testCases++
  }
 }
}
assert.equal(seen,(zones.length-1)*3)
assert.equal(testCases,seen*2)
assert.deepEqual(problems,[])
console.log(seen,'region/class sources and',testCases,'warden/boss drops passed')
`)
