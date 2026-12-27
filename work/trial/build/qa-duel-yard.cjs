const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
for(let j=0;j<3;j++){
 hero=null;saves={};start(j);hero.gold=8877;hero.pages=7;hero.ore=1;hero.smith.purities=[10];hero.gear[0].luck=2;hero.gear[0].dur=789;hero.rep=4;hero.rules.floor=6
 hero.bag=[item(8,9,19),item(1,5,12),volumeOf(manuals[j][0],zones[1])];hero.store=[item(3,2,3)];hero.smith.order={weapon:item(0,7),until:Date.now()+30000,edge:{win:true,safe:true,delta:1}}
 join(bots[5]);persist()
 const before=storage[saveKey]
 enterYard()
 const entered=storage[saveKey],differ=(a,b)=>Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))
 console.log(j,'entry diff',differ(JSON.parse(before)[j],JSON.parse(entered)[j]),'skills',manuals[j].map(hasSpell),'settings',hero.pref,'field',field.w,field.h,mobs.length,arenas.length)
 let bad=[], noHits=[], overlaps=[],inactive=[]
 for(let i=0;i<arenas.length;i++){
  visitArena(i)
  const snapshot=runArea.hits
  practiceButton('duelDemo')
  const t=target
  step(160)
  if(!(auto&&attacking&&t===target&&t?.hp<9999&&t?.boss&&!mobs.some(m=>!m.hp)))bad.push([i,time,auto,attacking,target?.name,t?.name,hero.hp,t?.hp])
  if(snapshot===runArea.hits)noHits.push(i)
  for(const m of [hero,...mobs,...livingTeam()])if(field.taken.get(keyOf(m))!==m)overlaps.push([i,m.name,coords(m)])
  for(const m of mobs)if(m.arena!==i&&m.hp!==9999)inactive.push([i,m.name,coords(m)])
 }
 console.log('combined',j,bad,noHits,overlaps.length,inactive.length)
 practiceButton('soloDemo')
 for(let i=0;i<arenas.length;i++){
  visitArena(i);const snapshot=runArea.hits
  toggleAuto()
  step(120)
  if(!(auto&&attacking&&target?.hp<9999&&!mobs.some(m=>!m.hp)))bad.push([i,time,auto,attacking,target?.name,hero.hp])
  if(snapshot===runArea.hits)noHits.push(i)
  if(bots.some(b=>b.present))throw Error('unexpected helpers')
 }
 console.log('solo',j,bad,noHits,hero.hp,hero.mp,hero.pots)
 for(const o of [hero,...mobs,...bots.filter(b=>b.present),pet].filter(Boolean)){
  o.hp=1
  const d=hurt(o,999999,o===hero?mobs[0]:hero,true,true,'poison')
  assert.ok(d===1&&o.hp===o.max-1)
 }
 visitArena(0);approachDrop(drops[0]);step(80);wearBest()
 hero.hot.reverse();hero.pref.simple=true;hero.autoSword[0]=false;hero.rules.floor=12
 persist()
 console.log('force quit disk diff',differ(JSON.parse(entered)[j],JSON.parse(storage[saveKey])[j]))
 leaveYard()
 console.log('exit diff',differ(JSON.parse(entered)[j],JSON.parse(storage[saveKey])[j]),hero.lv,hero.gear[0],hero.bag.length,hero.store.length,hero.ore,hero.smith.order?.weapon,bots.filter(b=>b.ally).map(b=>b.id))
}
`)
