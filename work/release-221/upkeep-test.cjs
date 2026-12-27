const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 reset();fresh(j)
 hero.gold=100000
 const w=hero.gear[0],max=itemMax(w),coin=hero.gold
 for(let strike=1;strike<=100;strike++){
  const attack=swing(hero)
  for(let i=0;i<6;i++)weaponContact(hero,{mob:true},attack)
  assert.equal(durability(w),max*100-strike)
  if(strike===1)assert.equal(repairQuote(w,true),1)
 }
 const rate=6+2*w.t
 assert.equal(repairQuote(w,false),rate)
 assert.equal(repairQuote(w,true),rate)
 repairGear(false,false)
 assert.equal(hero.gold,coin-rate)
 assert.equal(itemMax(w),max)
 w.dur=max*50+1
 assert.equal(repairPlan(false,false).loss,0)
 assert.equal(repairQuote(w,false),repairQuote(w,true))
 w.dur--
 assert.equal(repairPlan(false,false).loss,1)
 assert.equal(repairQuote(w,true),max*rate)
 const g=hero.gold
 repairGear(false,true)
 assert.equal(hero.gold,g-max*rate)
 assert.equal(itemMax(w),max)
 w.dur=0
 const a=hero.gear[1],ac=itemMax(a)
 a.dur=ac*100-1
 assert.equal(repairPlan(true,false).loss,1)
 repairGear(true,false)
 assert.equal(itemMax(w),max-1);assert.equal(durability(w),(max-1)*100)
 assert.equal(itemMax(a),ac);assert(!damaged(a))
 hero.strike=-10
 hero.bag=[];buySmith(2)
 const copper=hero.bag[0],book=volumeOf(manuals[j][0],zones[1])
 assert(copper.copper&&canMelt(copper))
 hero.bag.push(book)
 gainBook(6);hero.reviveScrolls=8;addIron(4)
 hero.journey.tokens=5;hero.journey.tickets=8;hero.journey.stones=4;stars().dust=2
 hero.frags=30
 const snapshot=()=>Object.fromEntries(bagGoods().map(([key,name,q])=>[key,q]))
 const goods=snapshot()
 assert.equal(Object.keys(goods).length,16)
 assert.equal(goods.pages,6);assert.equal(goods.revive,8)
 assert.equal(goods.ore,4);assert.equal(goods.token,5)
 assert.deepEqual(Object.values(goods).slice(-6),hero.pots)
 assert(!safeScrap(copper)&&!safeScrap(book))
 hero.bag.push(item(0,0,0))
 assert.equal(recycle(),1)
 const old={...item(0,0,0),luck:1}
 hero.bag.push(old)
 assert.deepEqual(clearList(300).map(r=>r.e),[old])
 const forged=[copper,book,old]
 assert.equal(clearByLevel(300,new Set(forged),JSON.stringify(forged)),0)
 assert.equal(clearByLevel(300,new Set([old]),JSON.stringify([old])),1)
 assert.deepEqual(hero.bag,[copper,book]);assert.deepEqual(snapshot(),goods)
 study(0);goods.pages-=2;assert.deepEqual(snapshot(),goods)
 persist();hero=null;saves=JSON.parse(localStorage.getItem(saveKey));start(j)
 assert.deepEqual(snapshot(),goods)
 assert.equal(hero.bag.length,2)
 hero.bag=Array.from({length:gearCapacity()},()=>item(1,0,0))
 assert(collect({e:{reviveScroll:true,t:5}},true))
 assert.equal(hero.bag.length,gearCapacity());assert.equal(snapshot().revive,goods.revive+1)
}
console.log('three classes: 100 six-target swings, repairs, recovery, 16 stacks, full pack and recycle protection OK')
reset();fresh(0);hero.gear[2]=hero.gear[11]=null;statLine(hero)
buySmith(2);buySmith(2);nextUpgrade()
assert(!upgrade&&hero.bag.length===2&&hero.bag.every(e=>e.copper&&!gearAssessment(e).gain))
wearBest()
assert(!hero.gear[2]&&!hero.gear[11]&&hero.bag.filter(canMelt).length===2)
for(const swap of [false,true]){
 reset();fresh(1,300,7);hero.roaming=false;travel(3,2)
 const first=hero.gear[0],before=durability(first),lord=mobs.find(m=>m.boss)
 relocate(hero,atDir(lord,[1,0],2))
 lord.stun=time+10
 execute(3,lord);step(14)
 assert.equal(durability(first),before-1)
 const hp=lord.hp
 const trial={...item(0,7,18),trialEdge:{safe:false,win:false,delta:0}}
 if(swap){hero.bag.push(trial);equip(trial)}
 request(2);step(6)
 assert(hero.shield>time&&lord.hp<hp)
 assert.equal(durability(first),before-1)
 if(swap){
  assert(trial.trialEdge&&hero.gear[0]===trial)
  execute(0,lord);step(6);assert(!hero.gear[0]&&!trial.trialEdge)
 }
}
// The first hit of a projectile may arrive after a swap, too.
reset();fresh(1,300,7);travel(3,2)
const nearBoss=mobs.find(m=>m.boss)
relocate(hero,atDir(nearBoss,[1,0],2))
const late={...item(0,7,18),trialEdge:{safe:false,win:false,delta:0}}
execute(4,nearBoss);hero.bag.push(late);equip(late);step(14)
assert(nearBoss.hp<nearBoss.max&&hero.gear[0]===late&&late.trialEdge)
console.log('empty ring slots, lingering fire, shield, delayed projectile, weapon swap and real trial passed')
let passes=0
for(const id of [1,3,9,12,16,25,31,40,47,51,54])for(const name of ['hall','annex']){
 reset();fresh(name==='hall'?1:2);hero.roaming=false;hero.lv=400;stars().mask=4095
 travel(id)
 const p=point(name)
 navigate(p,p);step(12)
 const asked=goal,had=hero.pots[2]
 assert(asked&&asked.site===p)
 drink(2);assert.equal(hero.pots[2],had-1)
 assert(asked===goal&&!hero.path&&!hero.blocked)
 drink(2);assert.equal(hero.pots[2],had-1)
 step(2)
 if(job===1){
  const m=hero.mp
  request(8)
  assert(cd[8]>time&&hero.mp===m-skillSets[1][8][3])
  assert(asked===goal&&!hero.path)
  request(8);assert.equal(hero.mp,m-skillSets[1][8][3])
 }
 for(let i=0;goal&&!view&&hero.hp&&i<3000;i++)step(1)
 assert(!goal&&hero.hp&&(p.openAir?target===wildLord()&&attacking&&auto:tiles(hero,p)<=2),'arrival '+id+' '+name+' '+tiles(hero,p))
 passes++
}
reset();fresh(1);travel(3)
const dest=field.rooms.at(-1)
navigate(dest);const pin=goal
assert(pin)
drink(2);assert(pin===goal)
for(let i=0;goal&&!view&&hero.hp&&i<3000;i++)step(1)
assert.equal(tiles(hero,pin),0)
auto=true;assert(randomStep()&&auto&&!autoPlayer)
travel(3,2);navigate(point('out'),point('out'))
const q=goal,count=hero.pots[2],oldMp=hero.mp
assert(q);drink(2);request(8);assert(q===goal&&hero.pots[2]===count&&hero.mp===oldMp)
console.log(passes,'random-scroll destinations plus blink, cooldown, exact coordinate, patrol and restricted area OK')
`)

