const run=require('./simulation.cjs')
run(`
function restore20(){persist();hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
function defeat20(m){
 relocate(hero,freeSpot(atDir(m,[1,0]),hero))
 if(m.future)breakMirror(m)
 assert(hurt(m,1e10,hero,true));assert.equal(m.hp,0)
}
function clearBoss20(id){
 hero.bossAt[id]=0;travel(id,2);assert.equal(zone.id,id)
 const m=mobs.find(a=>a.boss&&!a.secret)
 assert(m)
 if(id>=45){
  assert.equal(m.lv,frontLevel(zone,true))
  assert(mobs.every(a=>a.lv>=(id>=50?400:300)),id)
 }
 defeat20(m)
}
function gear20(t){
 hero.gear=slots.map((_,s)=>highModel(s,t,1+s%2,16))
 statLine(hero);hero.hp=hero.max
}
for(const j of [0,1,2]){
 fresh(j,80,1);hero.roaming=false
 clearBoss20(1);assert.equal(fieldLead().id,5)
 grantXp(1e7);assert.equal(hero.lv,300);assert.equal(hero.xp,0)
 for(const id of [8,5,31,30])clearBoss20(id)
 assert.equal(roadPath().chapter,5);assert.equal(tale().chapter,0);assert.equal(fieldLead().id,37)
 clearBoss20(38);clearBoss20(37);assert.equal(fieldLead().id,39)
 clearBoss20(44);assert.equal(fieldLead().id,45)
 assert(!enterMarch(4));gear20(1);assert(!enterMarch(4))
 for(const id of [45,46,47,48,49])clearBoss20(id)
 assert.equal(ascent().merit,375);assert(fieldLead().gate)
 stars().mask=4095;assert(!travel(54));gainMerit(1e5);assert.equal(ascent().merit,meritGoal)
 travel(0);join(bots[0]);hero.bag=Array.from({length:gearCapacity()},()=>item(3,0,0))
 assert(enterMarch(4));assert(!bots.some(b=>b.present))
 const b=runArea.boss
 assert.equal(b.lv,400);assert(b.name.includes('沈砚舟'));assert(!b.future)
 for(const [p,frac] of [[1,.68],[2,.32]]){
  hurt(b,1e10,hero,true);assert.equal(b.hp,Math.floor(b.max*frac))
  marchTick();assert.equal(b.phase,p);assert.equal(shadesAlive(b).length,p+1)
  assert(!hurt(b,1e10,hero,true))
  for(const a of shadesAlive(b))defeat20(a)
  assert(!b.covered&&!drops.length)
 }
 defeat20(b);assert(runArea.won);assert.equal(hero.lv,400);assert(ascent().proof)
 restore20();assert.equal(hero.lv,400);assert(!enterMarch(4));assert(!enterMarch(5))
 hero.bag=[];stars().mask=0;assert(chooseCompanion(j));assert(!enterMarch(6))
 assert(enterMarch(5));assert(!bots.some(b=>b.present))
 const spirit=runArea.boss
 assert(!hurt(spirit,9999,hero));assert(hurt(spirit,9999,bondedTeam()[0]))
 time+=4.1;assert(!hurt(spirit,9999,hero));travel(0)
 stars().mask=4095;gear20(7);assert(!enterMarch(6))
 clearBoss20(50);clearBoss20(52)
 assert.equal(fieldLead().id,51)
 travel(0);join(bots[1]);join(bots[2]);assert(enterMarch(6));assert.equal(partyScale(),1)
 const team=bondedTeam(),lord=runArea.boss
 assert.equal(team.length,2);assert.equal(mobs.length,1)
 for(const a of [hero,team[0],team[1].owner])assert(!hurt(lord,100,a))
 time+=8.1;assert(!hurt(lord,100,team[1]));assert(!lord.broken)
 for(const a of [hero,team[0],team[1].owner])hurt(lord,100,a)
 assert(lord.broken);time+=9;assert(chorusReady(lord))
 defeat20(lord);assert(runArea.won&&ascent().vault)
 assert(hero.bag.some(e=>gearLevel(e)===400&&e.lock))
 const count=ascent().wins[6];finishMarch(true);assert.equal(ascent().wins[6],count)
 restore20();assert(ascent().vault&&hasBond())
 for(const id of [53,51])clearBoss20(id)
 assert.equal(fieldLead().id,54)
 const p=hero.power
 hero.bossAt[54]=0;travel(54,2)
 const future=mobs.find(m=>m.future)
 assert(future.model===j&&future.lv===500&&future.look!==hero.gear)
 assert.deepEqual(future.look,hero.gear)
 const exit=point('out')
 future.awake=true
 field.inside=null;relocate(hero,exit);manageBoundary()
 assert(!view&&field.inside===exit,'evading at the exit must not interrupt combat')
 enterSite(exit);assert.equal(view,'passage');closePanel()
 divine().miss[54]=17;hero.journey.miss[54]=mercy(zone)-1
 const before=hero.kills
 defeat20(future)
 assert.equal(hero.kills,before+1)
 assert(ascent().future&&bountyState(5).ready&&hero.journey.album[54]&&divine().seen[54])
 restore20();assert(ascent().future&&roadPath().step===18);assert.equal(voyage().step,0);assert(!trueEnding())
 chooseVerdict(0);assert.equal(tale().ending,0);assert.equal(tale().chapter,0)
 grantXp(1e9);assert.equal(hero.lv,500);assert.equal(hero.xp,0)
 assert(hero.power<p*1.04);restore20();assert.equal(hero.lv,500)
}
console.log('3 jobs: field story, order, full bag breakthrough, replay, pet and party hit gates, independent vault, true ending, 500 cap.')
for(const k of [5,6]){
 fresh();Object.assign(tale(),{chapter:k,kings:[1,1]});voyage().step=18
 quest(54).big=4;delete hero.journey.ascent;delete hero.journey.divine;restore20()
 assert.equal(ascent().merit,96);assert(fieldLead().gate);assert(!ascent().future)
 chooseVerdict(1);assert.equal(tale().chapter,k)
 hero.lv=400;stars().mask=4095;assert.equal(fieldLead().id,54)
 restore20();assert.equal(ascent().merit,96)
}
fresh();gear20(9)
for(const [lv,t,c] of [[299,250,false],[300,250,false],[301,250,true],[400,340,true],[400,350,false],[430,380,false],[431,380,true],[450,400,false],[451,400,false],[500,390,false],[500,380,true]]){
 hero.lv=lv;statLine(hero)
 const e=t===250?{...item(0,9,1),house:2}:highModel(0,(t-310)/10,1,1)
 assert.equal(gearLevel(e),t);assert.equal(autoScrap(e),c,[lv,t,c])
 for(const x of [{lock:true},{plus:1},{luck:1},{soul:1},{style:1},{tide:2},{origin:0}])assert(!autoScrap({...e,...x}))
}
const low=item(3,1,3),old=item(4,1,4)
hero.bag=[low,old];const set20=new Set(hero.bag),stamp20=JSON.stringify([...set20])
low.lock=true;assert(!clearByLevel(400,set20,stamp20));low.lock=false
hero.bag[0]={...low};assert(!clearByLevel(400,set20,stamp20))
hero.bag[0]=low;assert(clearByLevel(400,set20,stamp20));assert(!hero.bag.length)
console.log('Old chapters, threshold matrix, lock/investment protections, batch revalidation.')
fresh(0,400,11);stars().mask=4095;hero.roaming=false
assert.equal(new Set(treasures.slice(1).map(e=>e.name)).size,54)
assert(!wearArtifact(1))
for(const z of zones.slice(1)){
 travel(z.id,2);const m=mobs.find(a=>a.boss)
 divine().miss[z.id]=17
 for(const flags of [{secret:true},{tomb:true},{summon:true},{region:0},{name:'影'}])wildReward({...m,...flags})
 assert.equal(divine().miss[z.id],17)
 assert(divineChance(z.id)>=.1&&divineChance(z.id)<=.2)
 wildReward(m);assert.equal(divine().seen[z.id],1);assert.equal(divine().miss[z.id],0)
}
travel(0);gear20(7)
const initial=[hero.power,hero.drain,hero.max]
for(let i=49;i<=54;i++)assert(wearArtifact(i))
assert(hero.power<initial[0]*1.1&&hero.power>initial[0])
assert(hero.drain-initial[1]<.02&&hero.bane<.15&&hero.guardLord<.12)
const net=hero.power;restore20();assert.equal(hero.power,net)
for(let i=49;i<=54;i++)assert(wearArtifact(i))
assert.equal(hero.power,initial[0])
assert(wearArtifact(1));assert.equal(altarDamage({mob:true,boss:true,exposed:time+1},hero,100),106)
console.log('54 independent drops, eligibility, pity, switch, full slots, checks across reload, case-specific effect.')
fresh();advance(899990-Date.now())
assert(enterMarch(0,true));const firstStamp=runArea.stamp
advance(70000);runArea.wells.forEach(p=>p.lit=true);defeat20(runArea.boss);assert(runArea.won&&ascent().stamp===firstStamp)
restore20();assert(!marchLock(1,true));advance(-70000);assert(marchLock(0,true))
advance(70000);assert(enterMarch(1,true));time+=146;marchTick();assert(runArea.done&&!runArea.won);assert.equal(ascent().stamp,firstStamp)
console.log('Tide rollover credits start slot, rollback blocked, 145s timeout grants no payout.')
`)

