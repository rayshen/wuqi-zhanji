const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j);hero.roaming=false;travel(30,2)
 const boss=mobs.find(m=>m.boss)
 assert.equal(boss.name,'明宸帝·裴衡')
 for(const m of mobs)if(m!==boss)unclaim(m)
 mobs=[boss];boss.stun=1000
 const k=keyOf(boss)
 for(const [i,d] of dirs.entries()){
  const from=atDir(boss,d,-1),to=atDir(boss,d)
  relocate(hero,from)
  assert(!stepTo(hero,d,252),'automatic movement must stop')
  assert(steer(i,false))
  assert.equal(tiles(hero,to),0)
  assert(Math.abs(hero.arrival-time-2*42/252)<1e-7)
  assert.equal(field.taken.get(k),boss)
  step(8)
  relocate(hero,atDir(boss,d,-2))
  const dest=atDir(boss,d,2)
  navigate(dest)
  for(let t=0;t<25;t++){
   step(1)
   assert(!tiles(hero,atDir(boss,d,tiles(hero,boss)))||!tiles(hero,atDir(boss,d,-tiles(hero,boss))))
   assert(tiles(hero,boss)>0)
   assert.equal(field.taken.get(k),boss)
  }
  assert.equal(tiles(hero,dest),0)
 }
 const d=[1,0],from=atDir(boss,d,-1),to=atDir(boss,d),end=atDir(boss,d,2)
 relocate(hero,from)
 const path=route(hero,end,0,false,false,true)
 assert.equal(tiles(path.at(-1),to),0)
 const occupant=relocate({hp:10,mob:true},to)
 assert(!validStep(hero,path.at(-1),true))
 assert(steer(2,false));assert.equal(tiles(hero,end),0)
 relocate(hero,from)
 occupant.bot=true
 assert(!steer(2,false));delete occupant.bot
 const third=relocate({hp:10,mob:true},end)
 assert(!steer(2,false))
 unclaim(third);unclaim(occupant)
 const saved=field.floor[keyOf(to)]
 field.floor[keyOf(to)]=0
 assert(!steer(2,false))
 field.floor[keyOf(to)]=saved
 field.risk=new Set([k]);assert(!steer(2,false));field.risk.clear()
 for(const type of ['contestant','mirror','bot']){
  boss[type]=true;assert(!steer(2,false));delete boss[type]
 }
 assert.equal(tiles(hero,from),0)
 assert.equal(field.taken.get(k),boss)
 assert.equal(field.taken.get(keyOf(hero)),hero)
 console.log(j,'Eight directions, manual vs automatic, time, landing change, crowd, walls, traps and opponents passed')
}
`)
