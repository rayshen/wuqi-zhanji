const run=require('./simulation.cjs')
run(`
function quietDen(){
 fresh(0,300,11)
 hero.pref.recycle=false
 hero.roaming=false;travel(1,2)
 for(const a of [...mobs,...bots])unclaim(a)
 bots.forEach(b=>b.present=false);mobs=[];hero.bossAt[1]=Date.now()+900000
 relocate(hero,field.boss)
}
function scatter(e,offset=2){
 const p=atDir(hero,[1,0],offset)
 dropAt(p,e,0,1)
 const d=drops.at(-1)
 return Object.assign(d,p)
}
for(const active of [false,true])for(let j=0;j<3;j++){
 fresh(j);hero.pref.recycle=false;hero.roaming=false;travel(1,2)
 const b=mobs.find(a=>a.boss)
 relocate(hero,atDir(b,[0,1],j?7:1))
 auto=active;hero.journey.miss[1]=mercy(zone)-1
 hurt(b,b.hp*100,hero,true)
 const loot=drops.map(d=>d.e)
 assert(loot.length>=6&&loot.some(e=>e.relic===1))
 update(1/60)
 assert.equal(drops.length,loot.length);assert(!hero.bag.length)
 step(10)
 // Another kill during auto-combat may already have its own fresh drops.
 assert(!drops.some(d=>loot.includes(d.e)))
 assert(loot.every(e=>e.reviveScroll?hero.reviveScrolls===1:hero.bag.includes(e)))
 assert(fx.some(f=>f.type==='looted'))
 assert(loot.some(e=>e.s===0&&e.role==null&&itemStats(e)[j][1]))
}
quietDen()
const near=scatter(item(1,10,21),0),far=scatter(item(5,3,5),13)
tickDrops();time+=.499;tickDrops()
assert(drops.includes(near)&&!hero.bag.includes(near.e))
time+=.001;tickDrops();assert(hero.bag.includes(near.e));assert(!hero.bag.includes(far.e))
relocate(hero,atDir(hero,[1,0]));tickDrops();assert(hero.bag.includes(far.e))
const before=hero.gold
hero.pref.recycle=true
const low=scatter(item(2,0,1))
time+=.349;tickDrops();assert(drops.includes(low));assert.equal(hero.gold,before)
time+=.001;tickDrops()
assert(!hero.bag.includes(low.e)&&!drops.includes(low));assert.equal(hero.gold,before+salvage(low.e))
assert(logs.some(([s])=>s.includes('回收 '+titleOf(low.e))))
hero.pref.recycle=false;hero.rules.floor=12;hero.rules.extreme=false;hero.rules.better=false
const skip=scatter(item(2,0,1)),rare=scatter({...item(16,5),ring:0})
step(10);assert(drops.includes(skip)&&hero.bag.includes(rare.e))
approachDrop(skip)
for(let i=0;i<45&&skip.since==null;i++)step(1)
assert.equal(tiles(hero,skip),0);assert.notEqual(skip.since,null)
step(9);assert(drops.includes(skip));step(1);assert(hero.bag.includes(skip.e))
assert(!('pickup' in defaults))
quietDen()
const d=scatter(item(3,11,24));d.exhibit=true
step(50);assert(!hero.bag.length)
const from=square(hero)
relocate(hero,d,.2);step(2);assert.equal(d.since,null)
step(7);assert(drops.includes(d));relocate(hero,from);step(1);assert.equal(d.since,null)
relocate(hero,d);tickDrops();time+=.499;tickDrops();assert(drops.includes(d))
time+=.001;tickDrops();assert(!drops.includes(d)&&hero.bag.includes(d.e))
hero.rules.floor=12;hero.rules.better=false
const filtered=scatter(item(7,2,1))
step(8);assert(drops.includes(filtered));hero.rules.floor=0;step(1);assert(hero.bag.includes(filtered.e))
quietDen()
hero.bag=Array.from({length:gearCapacity()},()=>item(5,0))
const vault=scatter(item(1,11,22))
step(10);assert(hero.store.includes(vault.e));assert(!drops.length)
hero.store=Array.from({length:cap},()=>item(7,0))
const extra=scatter(item(4,10,21))
auto=true;step(10);assert(!auto);assert(drops.includes(extra))
hero.bag.pop();tickDrops();assert(hero.bag.includes(extra.e))
const later=scatter(item(5,11,22))
step(2);persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.unclaimed.length,1);assert.equal(hero.unclaimed[0].s,5)
hero.bag.pop();travel(0);assert(!hero.unclaimed.length)
assert.equal(hero.bag.filter(e=>e.s===5&&e.t===11).length,1)
enterYard();step(20);assert.equal(drops.length,4);assert(!hero.bag.length)
leaveYard();assert.equal(hero.bag.length,gearCapacity())
quietDen()
const edge=scatter(item(5,5,5),12)
update(.05);assert(!hero.bag.length&&drops.includes(edge))
relocate(hero,atDir(hero,[-1,0],3));step(6)
assert(hero.bag.includes(edge.e)&&drops.length===0)
const during=scatter(item(4,11,21))
step(3);assert(drops.includes(during));travel(0);persist()
hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.bag.filter(e=>e.t===11&&e.s===4).length,1)
function rejoin(){
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
}
for(const recycle of [false,true]){
 quietDen();hero.pref.recycle=recycle
 const startGold=hero.gold,d=scatter(item(2,0,1))
 assert(!d.beam)
 step(3)
 assert(drops.includes(d))
 for(let i=0;i<2;i++){
  rejoin()
  assert.equal(hero.bag.length,recycle?0:1)
  assert.equal(hero.gold,startGold+(recycle?salvage(d.e):0))
 }
}
quietDen()
hero.bag=Array.from({length:gearCapacity()},()=>item(5,0))
hero.store=Array.from({length:cap},()=>item(6,0))
hero.gear[1]=item(1,0,0);statLine(hero)
const high=scatter(item(1,11,23))
step(2);rejoin()
assert.equal(hero.unclaimed.length,1)
hero.store.pop();travel(0)
assert(!hero.unclaimed.length&&upgrade===hero.store.at(-1))
rejoin()
assert.equal(hero.store.length,cap)
assert.equal(hero.store.filter(e=>e.t===11&&e.s===1).length,1)
assert.equal(upgrade,hero.store.at(-1))
skipUpgrade();rejoin();assert(!upgrade)
assert.equal(hero.bag.length,gearCapacity())
console.log('Ground reveal, filtering, bag, warehouse, recycle, manual 499/500ms, exhibits, rejoining mid-drop, warehouse-only space, hints and skip passed')
`)

