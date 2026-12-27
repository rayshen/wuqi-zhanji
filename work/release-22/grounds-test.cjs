const run=require('./simulation.cjs')
run(`
assert.equal(grounds().length,12)
fresh(0,146,6);hero.roaming=false
assert.equal(bestGround().id,7)
for(let level=80;level<=300;level++){
 hero.lv=level
 const best=bestGround()
 assert(!lockedLand(best)&&best.lv<=level+8)
 for(const z of grounds())if(z.lv<=level+8&&!lockedLand(z))assert(groundExp(z)<=groundExp(best))
}
fresh(0,146,6)
assert.equal(travel(38,groundLayer),false)
assert.equal(travel(9,groundLayer),false)
let paths=0
for(const z of grounds()){
 fresh(0,Math.max(z.lv,200),z.t);hero.roaming=false
 travel(z.id,groundLayer)
 assert(inGround()&&areaName()===groundNames[z.id])
 assert.equal(mobs.length,120)
 assert(!mobs.some(m=>m.boss||m.elite||m.digger))
 assert.equal(new Set([hero,...mobs].map(keyOf)).size,121)
 for(const o of [...mobs,point('out'),point('camp')]){
  assert(route(hero,o,0,false,true),[zone.name,coords(o)].join())
  paths++
 }
 const before=JSON.stringify([hero.bossAt,hero.eliteAt,hero.known,hero.manualMiss,hero.quests,stars(),hero.journey.album])
 const m=nearest(mobs),start=hero.xp,expected=groundExp(z)
 hurt(m,m.hp*100,hero,true)
 assert.equal(field.training.kills,1)
 assert.equal(hero.xp,start+expected)
 assert.equal(field.training.xp,expected)
 assert.equal(m.respawn-time,12)
 assert.equal(JSON.stringify([hero.bossAt,hero.eliteAt,hero.known,hero.manualMiss,hero.quests,stars(),hero.journey.album]),before)
 step(230);assert(mobs.includes(m)&&!m.hp)
 step(24);assert(!mobs.includes(m)&&mobs.length===120&&hero.hp)
 const out=point('out');relocate(hero,out);openPassage(out);crossPassage()
 assert(!layer&&zone.id===z.id&&point('hall'))
}
console.log('Ground access, paths, respawns, no boss rewards, exits',paths)
for(let j=0;j<3;j++){
 fresh(j,299,11);hero.xp=needXp(299)-2;travel(44,groundLayer)
 assert.equal(groundExp(zone),2)
 const m=nearest(mobs);hurt(m,1e9,hero,true)
 assert.equal(hero.lv,300);assert.equal(hero.xp,0)
 assert.equal(field.training.xp,2);assert.equal(groundExp(zone),0)
 step(1);persist()
 const kills=hero.kills;hero=null;start(j);assert.equal(hero.lv,300);assert.equal(hero.kills,kills)
}
for(const z of rankedAreas){
 const rows=tiers.map((_,i)=>gearOdds(z,i)),sum=k=>rows.reduce((n,r)=>n+r[k],0)
 assert(Math.abs(sum('boss')-1)<1e-8)
 assert(Math.abs(sum('mob')-fieldGearChance(z))<1e-8)
 for(const [i,row] of rows.entries())for(const col of ['boss','mob']){
  assert(Math.abs(gearOdds(z,i,1)[col]+gearOdds(z,i,2)[col]-row[col])<1e-8)
  if(z.land>=4)assert.equal(gearOdds(z,i,z.land)[col],row[col])
 }
}
assert.equal(gearOdds(zones[9],8).boss,.035)
assert.equal(gearOdds(zones[31],8).boss,.08)
assert.equal(gearOdds(zones[36],11).boss,.08)
assert.equal(gearOdds(zones[35],11).boss,.12)
assert.equal(gearOdds(zones[50],11).boss,.21)
console.log('Three class caps and 54 maps of tier odds passed')
`)
