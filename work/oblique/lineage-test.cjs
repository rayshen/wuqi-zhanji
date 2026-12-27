const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 for(let realm of [0,4,5]){
  fresh(j,300,10)
  const amt=realm?4:3
  for(let i=0;i<amt;i++)Object.assign(hero.gear[i],realm?{realm,house:1}:{house:1})
  const old=hero.gear[1],next={...item(1,11,8),house:2,...(realm?{realm:realm===4?5:4}:{})}
  statLine(hero)
  const a=hero.max,p=hero.power
  hero.bag=[next];nextUpgrade()
  assert.notEqual(upgrade,next)
  wearBest();recycle()
  assert.equal(hero.max,a);assert.equal(hero.power,p);assert(hero.gear.includes(old))
  if(!realm)continue
  const before=[hero.crit,hero.max]
  for(let i=0;i<6;i++)Object.assign(hero.gear[i],{realm,house:1})
  statLine(hero)
  assert.equal(hero.families[realm],6)
  const id=realm===4?45:50
  const relic=imprint({...item(relics[id].s,11,20),relic:id},zones[id])
  const ring=imprint({...item(16,9,20),ring:2},zones[id])
  assert(titleOf(relic).includes(relics[id].name));assert(titleOf(ring).includes('复生'))
  travel(1,2)
  const m=mobs.find(a=>a.boss);m.max=m.hp=1e7;relocate(hero,atDir(m,[1,0]))
  familyStrike(m,'melee');step(17)
  assert(fx.some(a=>a.str===(realm===4?'墟空劫':'群星陨')))
  assert(m.hp<m.max)
 }
 fresh(j,300,10)
 for(let i=0;i<9;i++)hero.gear[i].tide=i%3
 statLine(hero);hero.hp=Math.ceil(hero.max*.4);hero.mp=0
 const hp=hero.hp;tideHeal()
 assert.equal(hero.hp-hp,Math.round(hero.max*.06))
 assert.equal(hero.mp,Math.round(hero.mpMax*.12))
 assert(!canMelt(hero.gear[2]));assert(fuseBase(hero.gear[2]))
 assert(!safeScrap(hero.gear[2]))
 travel(1,2)
 for(const a of mobs)unclaim(a)
 mobs=[]
 for(let x=0;x<7;x++){const p=cellAt((field.w>>1)+x-3,field.h>>1);const m=spawn(0,p.x,p.y);m.hp=m.max=1e6}
 relocate(hero,atDir(mobs[3],[0,1]))
 familyStrike(mobs[3],'melee');step(5)
 assert.equal(mobs.filter(m=>m.hp<m.max).length,6)
}
fresh()
for(const id of [1,2,37,45,50]){
 const z=zones[id]
 const sample=Array.from({length:10000},()=>pickGear(z,{boss:true},0,false))
 const ratio=sample.filter(e=>e.house===1).length/sample.length,expected=z.land===1?.8:z.land===2?.2:.5
 assert(Math.abs(ratio-expected)<.025)
 if(z.land>=4)assert(sample.every(e=>e.realm===z.land&&titleOf(e).startsWith(z.land===4?'墟·':'敕·')))
 console.log(z.name,ratio,'衡',sample.filter(e=>e.tide!=null).length,'潮纹')
}
travel(19,2);const m=mobs.find(m=>m.boss)
hero.lv=249;for(let i=0;i<300;i++)starReward(m)
assert.equal(stars().dry,0);assert.equal(signsKnown(),0)
hero.lv=250;for(let i=0;i<12;i++)starReward(m)
assert(signsKnown()>0);assert(stars().dry<12)
console.log('All families, gear switches, double attacks, tide pulses, locked materials, stars and distributions passed')
`)
