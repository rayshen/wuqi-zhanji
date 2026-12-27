const run=require('./simulation.cjs')
run(`
function slay(m){
 relocate(hero,atDir(m,[1,0]))
 if(m.future)breakMirror(m)
 assert.ok(hurt(m,m.hp*100,hero,true));assert.equal(m.hp,0)
}
fresh(0,400);stars().mask=4095
let tr=hero.journey
for(let id=1;id<zones.length;id++){
 travel(id,2)
 let b=mobs.find(a=>a.boss)
 assert.ok(b)
 let k=tr.miss[id]=mercy(zone)-1
 for(const extra of [{boss:false},{secret:true},{summon:true},{region:id-1},{name:'影·'+b.name}]){
  wildReward({...b,...extra})
  assert.equal(tr.miss[id],k)
  assert.ok(!drops.some(d=>d.e.relic))
 }
 slay(b)
 const d=drops.find(d=>d.e.relic)
 assert.ok(d&&d.e.relic===id&&d.e.lock&&d.beam&&!safeScrap(d.e)&&d.e.s===relics[id].s)
 assert.equal(tr.miss[id],0);assert.equal(tr.album[id],1)
 assert.ok(iconOf(d.e)===(relics[id].icon??107+id))
 hero.gear[d.e.s]=d.e;statLine(hero);assert.ok(hero.relicIds.has(id))
 drops=[];hero.gear=fullGear(11);statLine(hero)
}
console.log('All 54 relics guaranteed at region-specific cap. No drops from adds, summons, secret bosses, wrong locations, or copies.')
fresh()
let b
travel(9,2);b=mobs.find(a=>a.boss)
for(const m of mobs)if(m!==b){m.hp=0;unclaim(m)}
relocate(hero,atDir(b,[0,1],5));step(11)
assert.ok(b.awake&&tiles(b,b.home)>0)
b.hp--;b.pattern=['天雷'];bossCast(b,hero);assert.ok(hazards.length===4)
relocate(hero,atDir(b.home,[0,1],12));step(13)
assert.ok(b.returning&&!hazards.length,'returning '+b.returning+' '+coords(b)+' '+coords(hero)+' '+hazards.length)
assert.equal(hurt(b,5000,hero),0)
step(145);assert.equal(tiles(b,b.home),0);assert.ok(!b.awake&&!b.returning&&b.hp===b.max)
relocate(hero,atDir(b,[1,0]));hero.mp=hero.mpMax;b.cool=time+5;b.ready=0;step(10)
assert.ok(hero.mp<hero.mpMax)
gearSlot=15
hero.gear[gearSlot]={...item(15,5,22),relic:9}
statLine(hero);hero.mp=hero.mpMax;b.ready=0;step(10);assert.equal(hero.mp,hero.mpMax)
hero.journey.stones=3;advanceRelic();assert.equal(hero.gear[15].t,6);assert.equal(hero.journey.stones,0)
console.log('Boss follows, cancels telegraphs past radius, heals at home. Mana burn, fire relic and advancement passed.')
fresh()
for(let k=0;k<4;k++){
 startLodge(k)
 assert.equal(mobs.length,24)
 for(const p of field.points)assert.ok(route(hero,p,1,false,true))
 for(const m of [...mobs]){
  assert.ok(m.lair<4&&m.boss);slay(m);assert.ok(houseLeft(m.lair)>=50)
  if(m.lair===1){
   assert.equal(houseMarks(),3)
   travel(0);startLodge(k)
   assert.equal(houseMarks(),3);assert.equal(mobs.length,22)
   break
  }
 }
 for(const m of mobs.filter(m=>m.lair<4))slay(m)
 refreshLodge()
 const last=mobs.find(a=>a.lair===4)
 assert.ok(last&&last.hp&&houseMarks()===15)
 slay(last);refreshLodge()
 assert.equal(houseMarks(),0);assert.ok(!drops.some(d=>d.e.relic))
 assert.ok(!Object.keys(hero.journey.miss).length&&!Object.keys(hero.bossAt).length)
 advance(66000);refreshLodge();assert.equal(mobs.filter(a=>a.hp).length,24)
 travel(0)
}
assert.equal(hero.journey.stones,32)
console.log('Four lodges, 16 shadows, 4 altar beasts, marks, rewards and independent timers passed')
fresh()
function clearRound(){
 for(const a of [...mobs])if(a.hp)slay(a)
 step(1);assert.equal(view,'gatePrize');assert.ok(runArea.cleared)
}
for(let i=1;i<=5;i++){startGate(i>1);assert.equal(runArea.stage,i);clearRound()}
assert.equal(hero.journey.tickets,2);assert.equal(hero.journey.bestGate,5)
takePrize(0);takePrize(0);assert.equal(zone.id,0);assert.equal(hero.pages,14);assert.equal(hero.journey.stones,2)
assert.equal(hero.bag.length,2);assert.ok(hero.bag.every(e=>!e.relic))
startGate();clearRound();startGate(true);clearRound();startGate(true);runArea.until=time;step(1)
assert.equal(hero.journey.escrow.stage,1);assert.ok(runArea.failed)
persist();start(0);assert.equal(hero.journey.escrow.stage,1)
takePrize(1);assert.equal(hero.ore,2);assert.equal(hero.pages,15)
hero.reviveScrolls=0;startGate();hurt(hero,hero.max*100,mobs[0],true)
assert.equal(view,'dead');assert.ok(!hero.journey.escrow&&!hero.hp&&!useReviveScroll());travel(0);assert.ok(hero.hp)
console.log('Five rounds, cash out, no duplicate, timeout, relog, death and escrow passed')
fresh();uncoverMap()
let cache=nearCache()
assert.ok(cache&&route(hero,cache.pos,0,false,true))
cache.roll=3;relocate(hero,cache.pos);excavate();assert.ok(!nearCache()&&hero.journey.finds===1&&drops.length===3)
uncoverMap();cache=nearCache();cache.roll=4;travel(0);travel(cache.id)
relocate(hero,cache.pos);excavate();assert.ok(cache.dug);const location=coords(cache.pos)
persist();start(0);revisitMap();assert.equal(coords(nearCache().pos),location)
closePanel();slay(mobs.find(a=>a.tomb));assert.ok(!nearCache());assert.equal(hero.journey.finds,2)
assert.equal(hero.journey.maps,0)
console.log('Excavation direct and ambush, map persistence, re-entry, reward passed')
fresh()
function buildAt(i,type){defense.choice=type;buildBow(i)}
function wave(boost){
 startWave()
 for(let i=0;i<1200&&defense.running;i++){
  if(i===100&&boost)beatDrum()
  updateDefense(.05)
 }
 assert.ok(!defense.running)
}
openDefense();wave(false);assert.ok(defense.done&&!defense.won)
openDefense()
for(const [i,type] of [[6,0],[7,1],[4,2]])buildAt(i,type)
wave(false);console.log('Guard 1',defense.kills,defense.cash,defense.lost)
buildAt(5,1);buildAt(8,0)
wave(true);console.log('Guard 2',defense.kills,defense.cash,defense.lost)
for(const i of [7,6,5,4]){buildBow(i);changeBow()}
wave(true);console.log('Guard 3',defense.kills,defense.cash,defense.lost)
for(const i of [7,6,5,4]){buildBow(i);changeBow()}
wave(true);console.log('Guard 4',defense.kills,defense.cash,defense.lost)
assert.ok(defense.done&&defense.won)
let paid=hero.journey.tickets;endDefense(true);assert.ok(paid>3&&paid===hero.journey.tickets)
console.log('Defense loss and victory, one-time payout passed')
`)
run(`
function equipRelic(id){
 const s=relics[id].s
 hero.gear=fullGear(6);hero.gear[s].relic=id;statLine(hero)
}
fresh(0,200,6)
const {max,crit,drain,luck}=hero,oldStats=hero.stats
equipRelic(4);assert.deepEqual(hero.stats[3],oldStats[3].map(n=>Math.round(n*1.2)))
equipRelic(5);assert.equal(hero.drain,drain+.06)
equipRelic(7);assert.equal(hero.crit,crit+.08)
equipRelic(8);assert.equal(hero.max,Math.round(max*1.12))
equipRelic(12);assert.equal(hero.luck,luck+2)
equipRelic(13);assert.deepEqual(hero.stats[4],oldStats[4].map(n=>Math.round(n*1.25)))
const targetUnit={...atDir(hero,[1,0]),model:'guard',max:1000,hp:300,boss:true}
for(const [id,expected] of [[1,125],[2,145],[14,112],[15,135],[16,130],[17,114],[19,116],[20,118]]){
 equipRelic(id);hero.hp=hero.max
 const u=id===17?{...targetUnit,...atDir(hero,[1,0],4)}:targetUnit
 assert.equal(Math.round(relicDamage(u,id===15?{pet:true}:hero,100,id===16,id===2)),expected,id)
}
equipRelic(3);assert.equal(relicDamage(hero,targetUnit,100),88)
equipRelic(6);hero.mp=30;relicDamage(targetUnit,hero,10);assert.equal(hero.mp,34)
equipRelic(9);assert.equal(relicDamage(hero,{model:'red'},100),75)
equipRelic(18);hero.hp=40;assert.equal(relicDamage(hero,targetUnit,100),80)
function isolatedTarget(id){
 fresh(0,200,6);travel(1,2)
 for(const m of mobs)unclaim(m)
 mobs=[];if(id)equipRelic(id)
 const p=atDir(hero,[0,-1],2)
 const b=spawn(0,p.x,p.y,true)
 b.hp=b.max=100000;b.cool=time+15;b.ready=time+10;b.busy=time+10
 return b
}
function strikeDamage(relic){
 const q=isolatedTarget(relic);hero.crit=0;hero.luck=9
 execute(2,q);step(5);return q.max-q.hp
}
const one=strikeDamage(0),two=strikeDamage(11)
assert.ok(one>0&&Math.abs(two-one*1.30)<1.2)
for(const id of [0,10]){
 const q=isolatedTarget(id);q.pattern=['冰封'];bossCast(q,hero);step(25)
 assert.equal(hero.slow>time,id===0)
}
console.log('20 exclusive passive effects, including damage, cold immunity, mana and second-cell attacks passed')
for(const stage of [4,5]){
 fresh(0,200,6);travel(12,4,'',{stage,title:'测试',limit:75})
 runArea.nextMark=time;gatePattern(runArea)
 const r=runArea.mark
 assert.ok(r&&r.cells.some(q=>keyOf(q)===keyOf(hero)))
 assert.ok(!r.cells.some(q=>keyOf(q)===keyOf(atDir(hero,[3,3]))))
 const hp=hero.hp
 time=r.until;gatePattern(runArea);assert.ok(hero.hp<hp)
 const hp2=hero.hp
 time=runArea.nextMark;gatePattern(runArea);relocate(hero,atDir(hero,[3,3]))
 time=runArea.mark.until;gatePattern(runArea);assert.equal(hero.hp,hp2)
}
console.log('Telegraph cells and damage match for both gate patterns')
`)
