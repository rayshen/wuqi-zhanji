const run=require('./simulation.cjs')
run(`
fresh();hero.roaming=false;hero.rules.detour=true;hero.lv=400;stars().mask=4095
const wild=rankedAreas.filter(z=>wildType(z.id))
assert.equal(wild.length,28)
assert.equal(rankedAreas.filter(z=>reliefOf(z.id)).length,52)
let switches=0,outposts=0,springs=0
function killUnit(m){
 relocate(hero,atDir(m,[1,0]));assert(hurt(m,1e9,hero,true)>0&&!m.hp)
}
for(const z of wild){
 const id=z.id
 travel(id)
 const site=point('hall'),m=wildLord(),pos=square(m.home)
 assert(m&&site.openAir&&!isPassage(site)&&tiles(pos,site)<=1)
 assert(route(hero,site,6,false,true))
 assert(field.points.every(p=>!!route(hero,p,1,false,true)),id+' unreachable')
 if(field.wild==='guards'){
  outposts++
  const posts=mobs.filter(a=>a.bannerPost)
  assert.equal(posts.length,2)
  killUnit(posts[0]);assert.equal(quest().brokenFlags,1)
  travel(id,1);killUnit(mobs.find(m=>m.elite))
  const gate=field.shortcut||point('hall')
  relocate(hero,gate);enterSite(gate);assert.equal(view,'passage');crossPassage()
  assert(field.wild&&tiles(hero,field.boss)>=9&&!view)
  assert.equal(mobs.filter(a=>a.hp&&a.bannerPost).length,1)
  assert.equal(field.points.filter(s=>s.used&&s.type==='sentry').length,1)
  killUnit(mobs.find(a=>a.bannerPost))
  assert.equal(quest().brokenFlags,3)
 }
 if(field.wild==='vent'){
  springs++
  m.awake=true;relocate(m,field.vent);fieldBattle()
  assert(m.stun>time&&m.chilled&&m.brittle===time+12)
  time+=13;fieldBattle();assert(m.brittle<time)
  turnHome(m);time+=8;goHome(m,.05)
  assert(!m.chilled&&!m.brittle&&m.hp===m.max)
 }
 const q=quest();hero.journey.miss[id]=mercy(z)-1
 const lord=wildLord()
 killUnit(lord)
 assert.equal(q.big,1)
 assert(!q.brokenFlags)
 assert(drops.some(d=>d.e.relic===id))
 if(field.wild==='roam'){
  switches++
  assert(tiles(pos,site)>20)
  assert(tiles(field.flank,site)>=10)
 }
 const future=square(point('hall'))
 travel(0);travel(id)
 assert(!wildLord()&&bossDelay(id)&&!tiles(future,point('hall')))
 advance(bossDelay(id)*1000+1);step(22)
 assert.equal(mobs.filter(b=>b.hp&&b.wildLord).length,1)
 assert(tiles(future,wildLord().home)<=1)
 if(field.wild==='guards')assert.equal(mobs.filter(m=>m.hp&&m.bannerPost).length,2)
}
console.log('28 outdoor lords, dedicated loot, respawn, nests, flags, springs',switches,outposts,springs)
for(const id of [16,46,49]){
 travel(id,2)
 const m=mobs.find(m=>m.boss)
 m.awake=true;m.hp=m.max*.68
 fieldBattle();assert(field.shift)
 relocate(hero,field.shift.to);fieldBattle()
 assert(!field.shift&&m.stun>time&&m.openStar===time+7)
 m.hp=m.max*.34;fieldBattle();const p=field.shift.to
 relocate(hero,field.boss);time+=3.1;fieldBattle()
 assert(!field.shift&&tiles(m,p)<=1)
}
fresh();hero.roaming=false;travel(37)
quest().big=2;setNest()
const nest=square(field.boss)
killUnit(wildLord())
assert(tiles(nest,point('hall'))>15)
step(28)
assert(mobs.some(m=>m.secret&&tiles(m.home,nest)<2))
fresh();hero.roaming=true;travel(37)
const m=wildLord(),rival=bots[0],waypoint=point('hall')
rival.present=true;rival.ally=false;rival.hp=rival.max;rival.hunt.id=37
navigate(waypoint,waypoint)
relocate(rival,atDir(m,[1,0]))
hurt(m,1e9,rival,true)
assert(!m.hp&&bossDelay(37)>0&&quest().big===0&&quest().rivals===1)
assert(goal?.site===waypoint&&!tiles(goal,waypoint)&&tiles(m,waypoint)>20)
assert(!drops.some(d=>d.e.reviveScroll||d.e.relic))
for(const [id,roll] of [[15,77],[37,18]]){
 fresh();hero.roaming=false;hero.journey.cache={id,roll,dug:false}
 travel(id)
 const cached=coords(nearCache().pos),trail=coords(field.trail.site)
 assert(field.nests.every(p=>tiles(p,nearCache().pos)>=12))
 killUnit(wildLord());travel(id,1);travel(id)
 assert.equal(coords(nearCache().pos),cached);assert.equal(coords(field.trail.site),trail)
}
console.log('star intercept, blink, third kill and hunter reroute passed')
`)
