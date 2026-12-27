const run=require('./simulation.cjs')
run(`
function rejoin(){persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)}
function used(){return hero.bag.length+bagGoods().filter(r=>r[2]).length}
function fillBag(n=gearCapacity()){hero.bag=Array.from({length:n},(_,k)=>({...item(1,0,2),tag:k}))}
fresh(0,300,10)
hero.gear=fullGear(10).map((e,s)=>({...e,realm:4,house:s===13?2:1}))
statLine(hero);hero.gold=218749;hero.frags=1041
const pkDrop=s=>({...item(s,6,8),origin:0,source:'散人'})
const ring=pkDrop(2),mask=pkDrop(13)
ring.dur=1194
assert.equal(titleOf(ring),'王者戒指');assert.equal(titleOf(mask),'王者面巾')
assert.equal(gearLevel(ring),180);assert.equal(gearLevel(hero.gear[2]),330);assert.equal(gearLevel(hero.gear[13]),330)
assert.deepEqual(itemStats(ring)[0],[21,39]);assert.deepEqual(itemStats(mask).slice(3),[[23,39],[23,44]])
assert(collect({e:ring,owner:'散人'}));assert(collect({e:mask}))
const protectedItems=[{...pkDrop(2),lock:true},{...pkDrop(2),t:11,realm:4,house:1},{...pkDrop(13),plus:9},
 {...item(0,2),trialEdge:true},volumeOf(1,zones[1]),{...item(2,0),copper:true}]
hero.bag.push(...protectedItems)
assert.deepEqual(clearList(300).filter(r=>r.checked).map(r=>r.e),[ring,mask])
assert.equal(recyclePlan().count,2);assert.equal(recyclePlan().gold,1440)
const right=hero.gear[11];hero.gear[11]=item(11,1);statLine(hero)
assert(!safeScrap(ring));hero.gear[11]=right;statLine(hero)
assert.equal(recycle(),2);assert.deepEqual(hero.bag,protectedItems)
assert.equal(hero.gold,220189);assert.equal(hero.frags,1045);assert.equal(recycle(),0)
console.log('Two discarded PvP items, dual slots, single-click totals, protections passed')
fresh(0,400)
for(const key of stockKeys){
 const u=used(),count=stockCount(key)
 assert(grantStock(key,key==='ore'?[17]:1));assert.equal(used(),u+Number(!count))
 assert(grantStock(key,key==='ore'?[6]:2));assert.equal(used(),u+Number(!count))
}
assert.equal(used(),25);fillBag();assert.equal(used(),60)
assert.equal(bagFree(),0);assert(grantStock('revive'))
const inv=bagGoods()
rejoin();assert.deepEqual(bagGoods(),inv);assert.equal(used(),60)
recycle();assert.deepEqual(bagGoods(),inv);assert.equal(used(),25)
fresh();hero.gold=100000;view='shop';fillBag()
assert(!buyReviveScroll());assert.equal(hero.gold,100000)
const d={e:{reviveScroll:true,t:5}}
assert(collect(d));assert(collect(d));assert.equal(hero.reviveScrolls,0)
gainBook(3);assert(!grantStock('ore',[11,15]))
rejoin();rejoin();assert.equal(hero.pendingGoods.revive,1);assert.equal(hero.pendingGoods.pages,3)
assert.equal(hero.reviveScrolls,0);assert.equal(hero.pages,0)
hero.bag.pop();persist();assert.equal(hero.reviveScrolls,1);assert.equal(used(),60)
view='shop';assert(buyReviveScroll());assert.equal(hero.reviveScrolls,2);assert.equal(hero.gold,50000)
for(let n=0;n<2;n++){hero.hp=0;view='dead';assert(useReviveScroll())}
assert.equal(hero.pages,3);assert.equal(used(),60)
hero.bag.pop();persist();assert.deepEqual(hero.smith.purities,[11,15]);assert.equal(hero.ore,2)
hero.pages=2;study(0);assert.equal(hero.pages,0);assert.equal(bagFree(),1)
console.log('25 stacks, empty/occupied, reload, full purchase, pending ore/scroll/pages, final consumption passed')
for(const size of [0,58,60]){
 fresh();hero.reviveScrolls=1;hero.pages=2;fillBag(60)
 hero.store=Array.from({length:size},()=>item(2,0))
 hero.bar=[1,0,2,3,4,-1,6]
 rejoin();rejoin()
 assert.equal(used(),60);assert.equal(hero.store.length,Math.min(size+11,60))
 assert.equal(hero.unclaimed.length,Math.max(0,size+11-60))
 assert.deepEqual(hero.bar,[1,0,2,3,4,-1,6])
 const tags=[...hero.bag,...hero.store,...hero.unclaimed].filter(e=>e.tag!=null).map(e=>e.tag).sort((a,b)=>a-b)
 assert.deepEqual(tags,Array.from({length:60},(_,i)=>i))
}
fresh();hero.gear[0]={...item(0,11,25),realm:4,house:1,plus:9};statLine(hero)
hero.rules.pattern={s:0,t:10,realm:4,house:1}
hero.bag=[7,8,9].map(k=>({...item(0,10,k),realm:4,house:1}))
assert(hero.bag.every(keepForFusion));assert(!surplusItems().length)
assert.equal(reclaimSurplus(new Set(hero.bag)),0)
for(const full of [true,false]){
 fresh();travel(1);fillBag();hero.rules.pattern={s:5,t:1};hero.rules.floor=12
 if(full)hero.store=Array.from({length:cap},()=>item(7,0))
 const part=item(5,1,11);assert(keepForFusion(part))
 drops.push({e:part,t:time,beam:false,...square(hero)});travel(0)
 assert((full?hero.unclaimed:hero.store).includes(part))
}
console.log('Old shared inventory migration, full storage and low-tier reserved materials passed')
fresh(0,400);stars().mask=2047;assert.equal(travel(50),false)
grantStock('dust',3);assert(buySign(11));assert.equal(signsKnown(),12)
rejoin();travel(50);assert.equal(zone.id,50);assert.equal(stars().dust,0)
console.log('Fifth land locked at 11, choose last sign, rejoin then enter passed')
`)
