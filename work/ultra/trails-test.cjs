const run=require('./simulation.cjs')
run(`
(()=>{
function prep(j,id){
 reset();fresh(j,300,11)
 hero.lv=400;stars().mask=4095;hero.roaming=false
 for(const [i,e] of hero.gear.entries())e.house=1+i%2
 for(const i of manuals[j])hero.known[i]=true
 statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax
 travel(id)
}
const waitFor=(fn,n=1500)=>{
 for(let i=0;i<n&&!fn()&&!view;i++)step(1)
 assert(fn(),zone.name+' '+view+' '+fn)
}
const high=rankedAreas.filter(z=>z.lv>=200&&z.id!==20)
assert.deepEqual(high.map(z=>z.id).sort(),Object.keys(trailSites).map(Number).sort())
prep(0,51)
let totals=[0,0,0]
for(const z of high){
 travel(z.id)
 const f=field,t=f.trail
 assert(t&&t.site===point('trail')&&tiles(t.site,f.entry)>13)
 const length=(p,q)=>route(p,q,1,false,true).length
 const direct=length(hero,point('hall')),branch=length(hero,point('annex'))
 const fork=length(hero,t.site)+length(t.site,point('hall'))
 const hunt=f.wild?route(hero,point('hall'),6,false,true).length:direct
 const flank=f.wild?route(f.flank,point('hall'),6,false,true).length:null
 const huntFork=f.wild?length(hero,t.site)+route(t.site,point('hall'),6,false,true).length:fork
 assert(fork-direct<42,z.name+' detour '+(fork-direct))
 travel(z.id,1)
 assert(!field.trail&&!field.shortcut)
 const m=mobs.find(m=>m.elite),near=length(hero,m)
 assert(near<=24)
 relocate(hero,atDir(m,[1,0]));hurt(m,1e9,hero,true)
 assert(field.shortcut&&field.shortcut.shortcut&&point('hall')!==field.shortcut)
 const last=length(m,field.shortcut)
 assert(last<=3)
 travel(z.id,1);assert(field.shortcut)
 advance(56000);step(12)
 assert(!field.shortcut&&mobs.some(m=>m.elite&&m.hp))
 let end=0
 if(f.wild){
  const gate=point('hall')
  relocate(hero,gate);enterSite(gate);assert.equal(view,'passage');crossPassage()
  assert(layer===0&&field.wild&&wildLord()&&tiles(hero,field.flank)<=1)
 }else{
  travel(z.id,2);assert(!field.trail)
  end=length(hero,mobs.find(m=>m.boss))
 }
 totals[0]+=hunt+end;totals[1]+=branch+near+last+(flank??end);totals[2]+=huntFork+end
}
console.log('32 overworld maps, mean tiles direct / blue / fork',totals.map(x=>x/high.length))
function enter(n){
 pathToTrail();waitFor(()=>view==='trail')
 beginTrail(n);const t=field.trail
 assert(t.active);return t
}
for(let j=0;j<3;j++)for(const id of [45,50,51,52,53,54]){
 const k=j%2
 prep(j,id)
 hero.rules.floor=11;hero.rules.scrapRare=2;hero.rules.extreme=hero.rules.better=false
 const t=enter(k),tide=trailTide(zone)
 if(id===54){step(20);lureTrail(t)}
 if(id===45){
  step(28);move={x:0,y:1,dir:4};step(8)
  move={x:0,y:0};assert(!auto)
  pathToTrail();assert(attacking&&auto)
 }
 if(id===53){
  waitFor(()=>t.cooling);assert(!trailMark())
  navigate(t.anvils[k],null,true)
 }
 waitFor(()=>t.cleared)
 assert(!hero.bossAt[id]&&!quest().big&&quest().small>0)
 if(id===54)assert(t.broken&&t.perfect&&unsealed())
 if(id===50)assert.equal(hero.frags,t.pack*2)
 if(id===53)assert(hero.smith.purities.length)
 const d=drops.find(d=>d.focus),mark=trailMark()
 assert(mark&&d&&d.e.s===mark.s&&!d.dim&&trailLeft()===150)
 if(t.perfect)assert.equal(mark.tide,tide)
 if(id===51||id===53||id===52)assert.equal(mark.s,trailChoice(zone,k).s)
 step(15);assert(hero.bag.includes(d.e))
 pathToTrail()
 if(field.wild){
  waitFor(()=>!goal)
  assert(target===wildLord()&&attacking&&auto&&!view&&layer===0)
 }else{
  waitFor(()=>view==='passage')
  assert.equal(field.ask,point('hall'))
  crossPassage()
  assert.equal(layer,2)
 }
 const boss=mobs.find(m=>m.boss)
 const pause=trailRecord()
 pause.paused=true
 const e=item(10,11,17)
 assert(!focusFirst(boss,e)&&e.s===10)
 pause.paused=false
 for(const bad of [{secret:true},{summon:true},{tomb:true},{name:'other'},{region:5},{boss:false}])
  assert(!focusFirst({...boss,...bad},e))
 assert(trailMark())
 reward(boss)
 const prizes=drops.filter(d=>d.focus)
 assert.equal(prizes.length,1);assert.equal(prizes[0].e.s,mark.s)
 assert(!trailMark()&&prizes[0].e.source.endsWith('定向首件'))
}
console.log('18 end-to-end role encounters, recovery, cooldown, quest, personal pickup and authentic boss focus')
for(const id of [42,48,52]){
 prep(0,id)
 const combos=new Set()
 for(let i=0;i<9;i++){
  const z=zone
  for(const n of [0,1])combos.add(trailChoice(z,n).style+'-'+trailTide(z))
  hero.journey.trails[id]={round:i+1}
 }
 assert.equal(combos.size,18)
}
prep(0,52)
const duel=enter(0),style=trailChoice(zone,0).style,tidal=trailTide(zone)
hurt(duel.lead,1e9,hero,true)
assert.equal(trailMark().style,style)
assert.equal(trailMark().tide,tidal)
persist();hero=null;start(0)
assert(trailMark(zones[52]))
travel(51,2)
assert(!focusFirst(mobs.find(m=>m.boss),item(1,11)))
advance(155000)
travel(52,2);assert(!trailLeft()&&trailMark())
for(const freeTide of [true,false])for(const input of [null,0,1,2]){
 const r=trailRecord();r.mark={s:0,style,tide:tidal};r.freeTide=freeTide
 const b=mobs.find(m=>m.boss),e={...item(2,11,17),tide:input}
 assert(focusFirst(b,e));assert.equal(e.t,11);assert.equal(e.roll,17)
 assert.equal(e.tide,freeTide||input==null?input:tidal)
 assert.equal(e.style,style);assert(!trailMark())
}
prep(0,52)
const blink=enter(1)
step(19) // Arrive on the interception cell at the instant the swordsman moves.
blink.intercept=true;navigate(blink.shadow,null,true)
waitFor(()=>blink.cleared)
assert(blink.counter&&trailMark().selectable)
const seen=new Set()
for(let i=0;i<4;i++){
 seen.add(trailRecord().freeTide?-1:trailMark().tide)
 toggleMark('trailAffix')
}
assert.equal(seen.size,4)
prep(1,50)
const swarm=enter(1);step(30)
relocate(hero,field.entry);step(1)
assert(!field.trail.active&&!trailMark()&&!trailFoes().length&&!trailLeft())
assert(!field.shortcut)
prep(0,45)
enter(0);hurt(hero,1e9,field.trail.lead,true)
assert(!field.trail.active&&!trailMark()&&!trailFoes().length)
prep(0,53)
for(const e of hero.gear){e.plus=9;e.realm=5;e.house=2}
statLine(hero)
const spare={...item(8,10,8),realm:5,house:2}
const keep=[{lock:true},{tide:0},{plus:2},{ring:3},{style:1},{relic:3},{t:11},{origin:0},{book:1},{luck:2},{house:1}].map(m=>({...spare,...m}))
hero.bag=[spare,...keep]
assert(!safeScrap(spare))
assert.deepEqual(surplusItems(),[spare])
assert.equal(reclaimSurplus(new Set(hero.bag)),1)
assert.deepEqual(hero.bag,keep)
console.log('18 trait/tide pairs, save, cross-zone, free tide, interruption and manual salvage safeguards passed')
})()
`)
