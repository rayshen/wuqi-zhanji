const run=require("./simulation.cjs")
run(`
const reloadSlot=()=>{hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
for(const [lv,mask] of [[199,0],[200,0],[249,4095],[250,0],[250,4095],[299,0],[300,2047],[300,4095],[400,2047],[400,4095],[500,4095]]){
 fresh(0,lv,11);stars().mask=mask
 const ok=[]
 for(const id of [37,45,50]){
  const allow=id===37?lv>=200:id===45?lv>=300:lv>=400&&mask===4095
  assert.equal(!lockedLand(zones[id]),allow)
  if(!allow){
   askPortal(id);assert(!goal);requestTransfer(id);assert(!goal)
   assert.equal(travel(id),false);assert.equal(zone.id,0)
   assert.equal(travel(id,2),false);assert.equal(zone.id,0)
  }else{travel(id);assert.equal(zone.id,id);travel(0)}
  ok.push(allow)
 }
 for(let n=0;n<15;n++){
   hero.journey.cache=null;hero.journey.maps++;uncoverMap();assert(!lockedLand(zone));assert.equal(zone.id,hero.journey.cache.id);travel(0)
 }
 startOracle(0);assert.equal(inOracle(),lv>=200);travel(0)
 console.log('locks',lv,mask,ok)
}
for(let j=0;j<3;j++){
 fresh(j,300,11)
 let s=stars()
 const pairs=new Set()
 for(const z of rankedAreas){
  if(z.lv<246||z.land===5)continue
  hero.bossAt[z.id]=0;travel(z.id,2)
  const m=mobs.find(a=>a.boss)
  assert(m)
  s.mask=0;s.dust=0;s.dry=0
  starReward({...m,secret:true});assert.equal(s.dry,0)
  for(let i=0;i<12&&!s.mask;i++)starReward(m)
  assert.equal(signsKnown(),1)
  pairs.add(Math.log2(s.mask))
  assert(inSkyGroup(z,Math.log2(s.mask)))
 }
 console.log('star map',j,[...pairs].sort((a,b)=>a-b))
 s.mask=4094;s.dust=3;travel(0)
 assert(buySign(0));assert(!buySign(0));assert.equal(s.dust,0);reloadSlot()
 assert.equal(signsKnown(),12);assert.equal(travel(50),false);hero.lv=400;travel(50);assert.equal(zone.id,50);travel(0)
 const saved=JSON.stringify([hero.gear,hero.bag,hero.store,hero.journey])
 enterYard();assert(inYard())
 for(let k=0;k<arenas.length;k++){
  visitArena(k)
  assert.equal(mobs.filter(a=>a.arena===k&&a.boss).length,1)
  for(const d of drops)assert(collect(d));drops=[]
  wearBest();practiceButton('duelDemo');step(20);assert(hero.hp>0)
  assert(openAt(tx(hero),ty(hero)));persist()
 }
 leaveYard();assert.equal(JSON.stringify([hero.gear,hero.bag,hero.store,hero.journey]),saved)
 console.log('yard and saved',j,arenas.length)
}
`)
