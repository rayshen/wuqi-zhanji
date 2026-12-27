const run=require('./simulation.cjs')
run(`
for(let k=0;k<4;k++){
 fresh();startLodge(k)
 assert.equal(new Set(mobs.map(m=>m.name)).size,24)
 assert.equal(mobs.length,24)
 for(const m of mobs){
  assert(m.boss&&m.home&&leash(m)===9)
  assert(mobs.every(b=>m===b||tiles(b,m)>=26))
 }
 for(const site of field.points){
  const path=route(hero,{...site,site},9)
  assert(path?.length&&path.every(p=>mobs.every(b=>b.lair===site.lair||tiles(b,p)>leash(b))),k+' / '+site.name)
 }
 for(const l of [5,6])for(const mode of ['hit','dodge','retreat']){
  fresh();startLodge(k)
  const m=lodgeLive(l)
  relocate(hero,atDir(m,[1,0],3));hero.pref.potion=false
  for(let n=0;n<45&&!hazards.length;n++)step(1)
  assert.equal(hazards[0]?.source,m)
  if(mode==='dodge'){keys.s=true;step(10);keys.s=false}
  if(mode==='retreat')relocate(hero,atDir(m,[1,0],10))
  const before=hero.lastDamage;step(25)
  assert.equal(tiles(m,m.home),0)
  assert.equal(hero.lastDamage!==before,mode==='hit')
  assert.equal(hero.poison>time,mode==='hit'&&l===6)
  if(mode==='retreat')assert(!m.awake&&!hazards.length&&m.roseAt==null)
 }
 for(const mode of ['manual','prior','after']){
  fresh();startLodge(k)
  const site=field.points[3],m=lodgeLive(3)
  if(mode==='prior')toggleAuto()
  navigate(site,site)
  if(mode==='after')toggleAuto()
  for(let n=0;n<650&&goal;n++){
   step(1);assert(!mobs.some(b=>b!==m&&b.awake))
  }
  assert(!goal&&target===m&&tiles(hero,m)===9)
  assert.equal(attacking,mode!=='manual')
 }
}
console.log('96 scattered leaders, 100 routes including the altar, manual lock, auto in either order, grounded attacks and evasion')
for(let j=0;j<3;j++){
 reset();fresh(j);for(const i of manuals[j])hero.known[i]=true
 startLodge(0);toggleAuto()
 let count=0,king=false;const seen=new Set()
 for(let n=0;n<18500&&hero.hp&&auto;n++){
  step(1)
  count=Math.max(count,mobs.filter(m=>m.hp&&m.awake&&!m.returning).length)
  for(const i of runArea.hunted)seen.add(i)
  if(!king&&seen.has(4)){
   assert.equal(houseMarks(),0);assert(houseLeft(4)>0);king=true
  }
  if(seen.size===25)break
 }
 assert.equal(count,1)
 assert.equal(seen.size,25);assert(king)
 console.log(jobs[j],'25 encounters without double aggro in',Math.round(time),'s')
}
`)

// Extended pass: different clear speeds can expose short loops or a blocked
// route only after a complete lap, when the first chambers have respawned.
if(process.argv.includes('--long'))run(`
for(let k=0;k<4;k++)for(let j=0;j<3;j++){
 reset();fresh(j)
 hero.rules.scrapStyle=true;hero.rules.scrapRare=2
 for(const i of manuals[j])hero.known[i]=true
 startLodge(k);toggleAuto()
 const seen=new Set()
 let idle=0,clears=0
 for(let n=0;n<24000;n++){
  const previous=keyOf(hero),marks=houseMarks()
  step(1)
  if(marks===15&&!houseMarks())clears++
  assert(auto&&hero.hp&&!view)
  for(const i of runArea.hunted)seen.add(i)
  assert(mobs.filter(m=>m.hp&&m.awake&&!m.returning&&!m.lostAt).length<=1)
  assert(!mobs.some(m=>m.root&&tiles(m,m.home)))
  idle=target?.hp||keyOf(hero)!==previous?0:idle+1
  assert(idle<100,runArea.title+' stopped at '+coords(hero))
 }
 assert.equal(seen.size,25);assert(clears>0)
 console.log(runArea.title,jobs[j],hero.kills,'kills',clears,'altar victories')
}
`)
