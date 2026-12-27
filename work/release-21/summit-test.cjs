const run=require('./simulation.cjs')
run(`
function rejoinSummit(){persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)}
let recipes=0
for(let j=0;j<3;j++){
 fresh(j,400,11);ascent().vault=true
 hero.gold=hero.frags=hero.journey.stones=1e6
 stars().mask=4095
 for(let s=0;s<slots.length;s++){
  let e={...item(s,11,18),house:1,plus:5,tide:2}
  if(!s)Object.assign(e,{edge:2,luck:7,style:3,cap:42})
  const names=new Set([baseTitleOf(e)]),models=new Set([iconOf(e)])
  for(let i=0;i<10;i++){
   const previous=e
   hero.bag=[e,{...e,roll:20,plus:2,style:s?undefined:0},{...e,roll:25,plus:0,luck:0}]
   const q=fusionPlan(hero.bag)
   assert(q&&!q.error,[j,s,i,q?.error].join());assert.equal(gearLevel(q.result),310+i*10)
   const purse=hero.gold,expected=baseTitleOf(q.result)
   e=fuseGear(q);assert(e);assert(!fuseGear(q))
   assert.equal(purse-hero.gold,q.gold)
   assert.equal(gearLevel(e),310+i*10);assert.equal(e.roll,25)
   assert.equal(e.tide,2);assert.equal(e.plus,5);assert.equal(hero.bag.length,1)
   assert.equal(baseTitleOf(e),expected)
   assert(!names.has(expected));names.add(expected)
   assert(value(e)>value(previous))
   if(!s){
    assert(!models.has(iconOf(e)));models.add(iconOf(e))
    assert.equal(e.style,3);assert.equal(e.luck,7);assert.equal(e.edge,2)
    assert.equal(e.cap,42)
    if(i===2&&!j)assert.equal(expected,'墟·裂海双牙')
    if(i===3&&!j)assert.equal(expected,'墟·龙皇断潮')
   }
   assert(gearLevel(e)>gearLevel(previous));recipes++
  }
  assert(!fuseBase(e));assert(!forgeModel(e));assert(!safeScrap(e))
 }
}
console.log(recipes,'real conversions across 18 slots, both realm boundaries, 400 cap, three schools')
fresh(0,400,11);hero.gold=hero.frags=hero.journey.stones=1e5
hero.gear=slots.map((_,s)=>highModel(s,7,1,20));statLine(hero)
hero.bag=[0,1,2].map(()=>highModel(0,3,1,20))
assert(fusionPlan(hero.bag).error.includes('生肖'))
stars().mask=4095
const plan=fusionPlan(hero.bag);assert(!plan.error);stars().mask=2047
assert(!fuseGear(plan));stars().mask=4095
const newSword=fuseGear(plan);assert.equal(gearLevel(newSword),350)
assert(!safeScrap(newSword));assert(!recycle());assert(!surplusItems().length)
rejoinSummit();assert.equal(gearLevel(hero.bag[0]),350);assert(!safeScrap(hero.bag[0]))
hero.rules.extreme=hero.rules.better=false
for(const floor of [11,12,310,320,330,340,350,360,370,380]){
 hero.rules.floor=floor
 for(let i=0;i<10;i++){
  const e=highModel(2,i)
  assert.equal(meetsFloor({e}),floor!==12&&gearLevel(e)>=floor)
 }
}
hero.bag=[highModel(0,7),highModel(0,7),highModel(0,8)]
assert(!fusionPlan(hero.bag))
hero.bag=[highModel(0,7),highModel(0,7),highModel(0,7)]
hero.bag[0].lock=true;assert(!fusionPlan(hero.bag));hero.bag[0].lock=false
const prev=fusionPlan(hero.bag)
prev.result.summit=2;assert(!fuseGear(prev))
assert.equal(hero.bag.length,3)
hero.rules.pattern={...highModel(0,8)}
assert(!keepForFusion(highModel(0,7)));assert(keepForFusion(highModel(0,8)))
console.log('Late pickup filters, basic material protection, stale or altered plans and zodiac lock passed')
fresh(0,400,11);hero.roaming=false;stars().mask=4095
for(const land of [4,5]){
 const ids=bountyAreas(land).map(z=>z.id)
 const visit=i=>{
   travel(ids[i],2)
   const m=mobs.find(a=>a.boss&&!a.secret)
   assert(m);return m
 }
 const fake=visit(0)
 for(const mark of [{secret:true},{summon:true},{tomb:true},{region:1},{name:'替身'},{boss:false}])wildReward({...fake,...mark})
 assert.equal(bountyState(land).count,0)
 wildReward(fake);wildReward(fake);wildReward(visit(2));wildReward(visit(1))
 assert.equal(bountyState(land).count,2)
 assert(!claimBounty(land,0,1))
 wildReward(visit(4));assert(bountyState(land).ready)
 assert(!claimBounty(land,0,1,2))
 wildReward(visit(3));assert(bountyState(land).all)
 travel(0);rejoinSummit()
 assert(bountyState(land).all)
 hero.gear[0]=highModel(0,9,2,25)
 Object.assign(hero.gear[0],{lock:true,luck:5,edge:4,plus:7,soul:2,tide:0,style:0});statLine(hero)
 assert(!claimBounty(land,5,2,2))
 hero.gear[0].lock=false
 assert(!claimBounty(land,5,2,10));assert(!claimBounty(land,5,2,0))
 const bag=hero.bag
 hero.bag=Array.from({length:gearCapacity()},()=>item(0,0))
 assert(!claimBounty(land,5,2,2))
 assert(bountyState(land).all);hero.bag=bag
 const count=hero.journey.stones
 const got=claimBounty(land,5,2,2);assert(got)
 assert.equal(got.house,2);assert.equal(got.s,5)
 assert.equal(gearLevel(got),land===4?340:380)
 assert.equal(hero.journey.stones,count+2)
 assert(!claimBounty(land,5,2))
 rejoinSummit()
 assert.equal(hero.gear[0][engravingKey(land)],2)
 for(const [k,v] of Object.entries({luck:5,edge:4,plus:7,soul:2,summit:2}))assert.equal(hero.gear[0][k],v)
 assert.equal(bountyState(land).count,0)
}
delete hero.journey.bounties
for(const id of [45,48,49])quest(id).big=1
rejoinSummit();assert(bountyState(4).ready)
assert(claimBounty(4,2,1));rejoinSummit();assert.equal(bountyState(4).count,0)
console.log('Native bosses, both weapon customizations, 3/5 and 5/5 rounds, overflow, one-time old credit and reload passed')
`)

