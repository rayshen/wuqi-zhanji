// 2.1 rules called through the same code as the live offline game.
const run=require('./simulation.cjs')
run(`
function restore21(){
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(job)
}
function leadBoss(id){
 hero.bossAt[id]=0;travel(id,wildType(id)?0:2)
 const m=mobs.find(o=>o.boss&&!o.secret)
 relocate(hero,freeSpot(atDir(m,[1,0]),hero))
 return m
}
for(let j=0;j<3;j++){
 fresh(j);hero.roaming=false
 const m=leadBoss(49)
 const original=m.max
 m.schoolWard=null
 for(let n=0;n<30;n++)assert.equal(lordDamage(m,hero,700000),700000)
 m.exposed=time+3
 assert.equal(lordDamage(m,hero,10000),11000)
 m.exposed=0;m.schoolWard=j
 assert.equal(lordDamage(m,hero,10000),4200)
 m.schoolWard=null
 const v=voyage(),s=tale()
 assert(hurt(m,1e8,hero,true));assert(!m.hp)
 assert(fieldLead().gate&&sealOpen(0)&&sealOpen(1))
 assert.equal(s.chapter,0);assert.deepEqual(s.choices,[]);assert.deepEqual(s.kings,[0,0])
 assert.equal(v.step,0);assert.deepEqual(v.picks,{})
 for(let k=0;k<12;k++){travel(37+k);assert(!point('letter'));assert(!takeLetter())}
 travel(0);restore21();assert.equal(voyage().step,0);assert(!trueEnding())
 assert(!startRiver(0))
 tale().chapter=1
 const start=hero.journey.stones
 for(const n of [0,0,1]){
  assert(beginTale(0));const r=runArea,p=field.points[n]
  for(const a of r.units.slice())if(Math.abs(tx(a.home)-tx(p))<=4)hurt(a,1e6,hero,true)
  relocate(hero,p);enterSite(p);hurt(r.boss,1e8,hero,true)
  assert(r.won);travel(0);restore21()
 }
 assert.equal(hero.journey.stones,start+2)
 assert.equal(tale().choices[0],3);assert.equal(tale().chapter,2)
 assert.equal(voyage().step,0)
 hero.lv=500;hero.gear=slots.map((_,s)=>({...highModel(s,9),plus:9}))
 statLine(hero);assert.equal(leadBoss(49).max,original)
}
console.log('3 jobs: full burst, opening and resistance. No HP scaling. Map 49 cannot write evidence, choices or letter eligibility.')
fresh()
hero.bag=Array.from({length:gearCapacity()},()=>item(1,1))
hero.reviveScrolls=0
assert(!grantStock('revive',2));assert.equal(bagFree(),0)
hero.hp=0;view='dead';assert(useReviveScroll())
assert.equal(availableScrolls(),1);assert.equal(hero.pendingGoods.revive,1)
assert(!useReviveScroll());assert(transferStock('pot3'))
assert.equal(hero.reviveScrolls,1);assert.equal(hero.pots[3],0);restore21()
assert.equal(storedStock('pot3'),150);assert(!transferStock('pot3'))
hero.bag.pop();assert(transferStock('pot3'));assert.equal(hero.pots[3],150)
assert(!transferStock('pages'));assert(!transferStock('revive'))
hero.lv=500;hero.gold=200000;hero.journey.stones=10;hero.bag=[]
grantStock('beast8',2);assert(breakBeast(8));assert.equal(stockCount('beast8'),1)
assert(transferStock('beast8'));assert(!breakBeast(8));assert(transferStock('beast8'))
assert(breakBeast(8));assert(!breakBeast(8))
const part=highModel(3,7);part.plus=5;part.soul=1;hero.bag.push(part)
assert(recastOrder(part,2));assert.equal(hero.gold,140000);assert.equal(hero.journey.stones,10)
assert(part.lock&&part.tide===2&&part.plus===5&&part.soul===1)
assert(!recastOrder(part,-1));part.lock=false;assert(recastOrder(part,-1));assert(!recastOrder(part,-1))
const duet={...item(5,7),relic:31};hero.bag.push(duet);assert(!ashYield(duet))
hero.store.push({...duet});assert.equal(ashYield(duet),5);assert(recastOrder(duet,-1))
console.log('Full bag revival consumes one. Deposit, withdrawal, beast salvage and smith costs, locked and last-copy safety passed.')
for(const outcome of ['win','loss','leave','timeout']){
 fresh();hero.gold=100000;travel(1)
 const b=bots.find(b=>b.rival===1);enterHunter(b,1,0,50);placeHunter(b)
 relocate(b,freeSpot(atDir(hero,[1,0]),b));lockOn(b,false);toggleAuto()
 assert.equal(view,'pact');assert.equal(hero.gold,100000);assert(!auto&&!pk)
 assert(acceptPact());assert(!acceptPact());assert.equal(hero.gold,88000)
 hurt(b,1,hero,true);assert(b.enemy);join(b);assert(!b.ally&&b.enemy)
 if(outcome==='win'){
  hurt(b,1e9,hero,true);assert.equal(hero.gold,106000);assert.equal(b.hunt.wins,1);assert(!b.pactUntil)
 }else if(outcome==='loss'){
  hurt(hero,1e9,b,true);assert(!hero.hp&&!b.pactUntil)
 }else if(outcome==='leave'){travel(0);assert(!b.pactUntil)}
 else{time+=91;hunterTick(.05);assert(!b.pactUntil&&!b.enemy);assert(!canHit(b))}
 restore21();assert.equal(hero.gold,outcome==='win'?106000:88000);assert(bots[b.id].hunt.rest>Date.now())
}
fresh();hero.roaming=false
const lord=leadBoss(1),scout=bots[0]
enterHunter(scout,1,2,20);placeHunter(scout)
recordDamage(lord,scout,500);join(scout)
assert.equal(winningHunter(lord),scout);assert(!scout.ally)
recordDamage(lord,hero,1);join(bots[2]);assert(!bots[2].ally)
turnHome(lord);join(scout);assert(scout.ally)
console.log('Rivals: confirm, win, death, retreat, timeout, saved rest. No recruitment during duels or boss contributions.')
for(const j of [1,2]){
 fresh(j);hero.roaming=false
 for(const i of manuals[j])hero.known[i]=true
 const m=leadBoss(48);m.atk=1;m.max=m.hp=1e8;m.stun=100
 for(const a of mobs)if(a!==m)unclaim(a)
 mobs=[m];lockOn(m);auto=true
 step(240)
 for(const i of j===1?[15,16]:[3,8,9,14,15])assert(cd[i]>0,j+'/'+i+' not cast')
 const id=j===1?16:15
 changeArt(id);assert(!enabledArt(id));changeArt(id,true);restore21()
 assert(!enabledArt(id));assert.equal(manaFloor(),30)
 changeArt(id);hero.mp=Math.floor(hero.mpMax*.30);assert(!readyArt(id))
}
fresh(2);hero.roaming=false;travel(1);auto=true;step(3);assert(pet&&pet.model==='guard')
console.log('Mage and Taoist autoplay, skeleton fallback, blue reserve and saved preferences passed.')
for(let j=0;j<3;j++){
 fresh(j);hero.gear[0].style=0;hero.gear[0].luck=0;statLine(hero)
 const a=hero.power
 hero.gear[0].style=1;statLine(hero);assert(hero.power>a)
 const b=hero.power;hero.gear[0].luck=9;statLine(hero);assert(hero.power>b)
 const id=[42,37,41][j],s=relics[id].s,k=signatureArt(),before=reuse(k)
 hero.gear[s].relic=id;statLine(hero);assert.equal(reuse(k),before-[2,1.5,3][j])
 for(let id=49;id<=54;id++){divine().seen[id]=1;divine().slots[id-49]=id;assert(treasures[id].skill)}
 statLine(hero);assert(hero.altars.every(i=>i===2))
 const t=leadBoss(1);t.max=t.hp=1e7;t.exposed=2;hero.mp=0;hero.known[k]=true;cd[k]=10
 hurt(t,100,hero,true,true);assert.equal(cd[k],8);assert(t.red>time)
 hurt(t,100,hero,true,false,'poison');assert.equal(cd[k],8);assert.equal(hero.mp,9)
 hero.poison=hero.red=hero.wound=99;hero.hp=100
 altarKill({shade:true,elite:true});assert(!hero.poison&&!hero.red&&!hero.wound&&hero.hp>100)
}
console.log('Expected-roll order, cooldown relics and terminal altar interactions passed.')
`)
