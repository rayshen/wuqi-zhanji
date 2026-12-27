const run=require('./simulation.cjs')
run(`
for(const j of [0,1,2]){
 fresh(j,400);hero.roaming=false;stars().mask=4095;chooseCompanion(2)
 hero.gear=slots.map((_,s)=>highModel(s,7))
 travel(0)
 assert(!enterMarch(7));hero.lv=450;assert(!enterMarch(7));ascent().future=true
 assert(!enterMarch(8));assert(enterMarch(7));assert(!bots.some(b=>b.present&&b.ally))
 const m=runArea.boss
 for(let i=0;i<2;i++){
  hurt(m,1e9,hero,true);assert.equal(m.hp,splitFloor(m));marchTick()
  assert.equal(shadesAlive().length,i+2);assert.equal(hurt(m,1e9,hero,true),0)
  for(const a of shadesAlive())hurt(a,1e8,hero,true)
 }
 hurt(m,1e9,hero,true);assert(runArea.won)
 assert.equal(ascent().wins[7],1);assert.equal(stockCount('beast6'),1)
 assert.equal(hero.bag.filter(a=>gearLevel(a)===390).length,1)
 travel(0);grantXp(1e8);assert(!enterMarch(8));ascent().vault=true;assert(!enterMarch(8))
 join(bots[2]);assert(enterMarch(8));const b=runArea.boss
 for(let i=0;i<3;i++){
  assert(!b.broken);assert(!hurt(b,1e9,hero,true))
  const [own,other]=bondedTeam()
  assert(own.owner===hero&&other.owner!==hero)
  assert(!hurt(b,100,own));assert(!hurt(b,100,other))
  assert(hurt(b,100,other.owner));assert(b.broken)
  hurt(b,1e9,hero,true)
  if(i===2)break
  marchTick();assert(b.covered)
  for(const a of shadesAlive())hurt(a,1e9,hero,true)
  assert(!b.covered&&b.voices.size===0&&!b.broken)
 }
 assert(runArea.won&&ascent().wins[8]===1)
 assert(hero.bag.some(e=>gearLevel(e)===400&&e.lock))
 assert.equal(hero.lv,500);assert.equal(hero.xp,0)
 const n=hero.journey.stones;finishMarch(true);assert.equal(hero.journey.stones,n)
}
console.log('450 solo, 500 two owners and two pets, two distinct split floors and three seals, one-time rewards and cap passed.')
for(const level of [300,400]){
 fresh(0,level)
 const a=ascent();stars().mask=level===300?0:4095
 const r=expeditionRank();assert.equal(r,level===300?1:2)
 const floor=r===1?310:350
 for(const rare of [false,true]){
  const e=sideGear('练习',r,2,rare);assert.equal(gearLevel(e),floor+10*rare);assert.equal(e.tide!=null,rare)
 }
 const gain=()=>level===300?a.merit:hero.xp
 const init=gain()
 hero.journey.escrow={id:20,stage:5,rank:r};takePrize(0)
 assert(hero.bag.some(e=>gearLevel(e)===floor+10&&e.tide!=null))
 assert.equal(gain()-init,level===300?10:2150)
 const awarded=gain();takePrize(0);assert.equal(gain(),awarded)
 openDefense();endDefense(true);assert.equal(gain()-awarded,level===300?12:2580)
 const guarded=gain();endDefense(true);assert.equal(gain(),guarded)
 closePanel();travel(0);uncoverMap()
 winCache({...hero,tomb:true});assert.equal(gain()-guarded,level===300?10:2150)
 const dug=gain();winCache(hero);assert.equal(dug,gain());travel(0)
 startLodge(3);assert.equal(runArea.rank,r);assert(mobs.every(m=>m.lv>=level))
 for(let i=0;i<4;i++){const v=mobs.find(o=>o.lair===i);relocate(hero,freeSpot(atDir(v,[1,0]),hero));hurt(v,1e9,hero,true)}
 refreshLodge();const guardian=mobs.find(o=>o.lair===4)
 assert(guardian&&guardian.hp)
 relocate(hero,freeSpot(atDir(guardian,[1,0]),hero));hurt(guardian,1e9,hero,true)
 assert(drops.some(d=>gearLevel(d.e)===floor+10&&d.e.tide!=null))
 assert(gain()>dug)
}
console.log('Gate payout, defense, map chest, four seals and North Altar share stage bands without awarding top-tier gear.')
const ring={x:10,y:10,r:10},line={x:10,y:10,line:true,len:80,ang:0,width:4}
assert(insideWarning(line,{x:90,y:14}));assert(!insideWarning(line,{x:90,y:14.1}));assert(!insideWarning(line,{x:9,y:10}))
assert(insideWarning(ring,{x:16,y:18}));assert(!insideWarning(ring,{x:16,y:18.1}))
console.log('Line and circle edges use the actual attack geometry.')
`)
