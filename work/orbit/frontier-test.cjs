const run=require('./simulation.cjs')
run(`
function clearOthers(lord){
 for(const a of [...mobs,...bots])if(a!==lord){unclaim(a);a.present=false}
 mobs=[lord];bots=[];hero.roaming=false;hero.pref.potion=false
}
function moonDuel(){
 fresh();travel(48)
 const lord=wildLord()
 clearOthers(lord)
 relocate(hero,atDir(lord,[1,0]))
 assert.equal(tiles(hero,lord),1)
 assert(lord.frontier&&lord.moon)
 bossCast(lord,hero)
 assert(hazards[0].line&&lord.guardUntil>time)
 return lord
}
for(let j=0;j<3;j++){
 fresh(j,400,11);stars().mask=4095
 for(let id=45;id<=54;id++){
  travel(id)
  const heavy=mobs.find(m=>tiles(m,field.entry)<=7&&m.specialMove)
  assert(heavy,zone.name);assert.equal(heavy.specialMove,frontierMoves[id][1])
  assert(heavy.atk>950&&heavy.max>15000)
  assert(!spawn(0,hero.x,hero.y,false,false,true).specialMove)
  travel(id,1)
  assert(mobs.some(m=>m.elite&&m.specialMove&&m.max>35000))
  travel(id,2)
  assert(mobs.some(m=>m.frontier&&m.boss))
 }
 for(const n of [1,17,35,36,38,44]){
  travel(n,2)
  assert(!mobs.some(m=>m.frontier||m.specialMove))
 }
}
fresh(0,400);stars().mask=4095;travel(50)
const serpent=mobs.find(m=>m.frostPack)
clearOthers(serpent);relocate(hero,atDir(serpent,[1,0]))
serpent.stun=time+10;hero.hp=hero.max
beastHit(serpent,hero,1500);step(6)
const thaw=hero.slow,health=hero.hp
assert(thaw>time)
beastHit(serpent,hero,1500);step(6)
assert.equal(hero.slow,thaw);assert(hero.hp<health)
step(30);assert(hero.slow<time&&hero.chillReady>time)
// A healthy summon should not silently remove the player's counterattack.
for(const hidden of [false,true]){
 fresh(2,500);travel(48)
 const m=wildLord()
 clearOthers(m)
 relocate(hero,atDir(m,[1,0],3));summonPet();relocate(pet,atDir(m,[0,1],2))
 assert.equal(nearest(prey(m),m),pet)
 if(hidden)hero.hide=time+2
 m.cool=-1;m.awake=true;mobStep(m,.05)
 assert(hazards[0]?.line)
 assert.equal(insideWarning(hazards[0],hero),!hidden)
 assert.equal(insideWarning(hazards[0],pet),hidden)
}
let lord=moonDuel()
const normal=hero.drain
hero.hp-=500
let hp=hero.hp
assert.equal(hurt(lord,1000,hero,true),126)
assert.equal(hero.hp-hp,Math.round(126*normal))
step(25);assert(hero.wound>time&&!(lord.exposed>time))
hp=hero.hp;hurt(lord,1000,hero,true)
assert.equal(hero.hp-hp,Math.round(420*normal*.2))
travel(0);assert(!hero.wound)
lord=moonDuel()
relocate(hero,atDir(lord,[0,1],3))
step(25);assert(!hero.wound&&lord.exposed>time)
assert.equal(hurt(lord,1000,hero,true),1705)
turnHome(lord);assert(!lord.exposed&&!lord.guardUntil)
lord=moonDuel();turnHome(lord);step(25)
assert(!hero.wound&&!lord.exposed&&!hazards.length)
fresh(1);travel(46,2)
lord=mobs.find(m=>m.boss);clearOthers(lord)
relocate(hero,atDir(lord,[1,0],6));lord.cool=-1;lord.awake=true
assert(dist(lord,hero)>181&&visibleLine(lord,hero))
step(1);assert.equal(lord.turn,0);assert(!hazards.length)
for(let i=0;i<80&&!lord.turn;i++)step(1)
assert.equal(lord.turn,1);assert(dist(lord,hero)<=181)
console.log('10 regional rosters x 3 jobs, real attack range, guard, wounds, sidestep, leash, map resets passed')
`)
