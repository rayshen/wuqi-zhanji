const sim=require('./simulation.cjs')
const fs=require('node:fs')
sim(fs.readFileSync(__dirname+'/web/trail-ui.js','utf8'))
sim(`
(()=>{
 const rows={idle:[],early:[],late:[],last:[]}
 let original=0,converted=0,rolls=0
 for(const id of [42,48,52])for(let j=0;j<3;j++)for(const frame of [-1,5,11,19,25,33,39,43]){
  reset();fresh(j,id>=50?400:300)
  hero.roaming=false;stars().mask=4095
  bots=bots.filter(b=>!b.resident)
  for(const [k,e] of hero.gear.entries())e.house=1+k%2
  statLine(hero);hero.hp=hero.max
  for(const i of manuals[j])hero.known[i]=true
  hero.rules.detour=true
  travel(id);pathToTrail()
  for(let i=0;i<1300&&!view;i++)step(1)
  assert.equal(view,'trail');beginTrail(1)
  const t=field.trail
  if(frame>=0){step(frame);assert(tapTrail(t.shadow))}
  for(let i=0;i<500&&t.active;i++)step(1)
  assert(t.cleared,[id,j,frame,'stuck'])
  const key=frame<0?'idle':frame<20?'early':frame<35?'late':'last'
  rows[key].push(!!t.counter)
  if(frame!==5)continue
  assert(trailMark().selectable)
  pathToTrail()
  for(let i=0;i<2200&&goal&&!view;i++)step(1)
  if(field.wild){assert(attacking&&target===wildLord());show('local')}
  else assert.equal(view,'passage')
  for(let i=0;i<4&&trailMark().tide!==2;i++)toggleMark('trailAffix')
  assert.equal(trailMark().tide,2);if(field.wild)closePanel();else crossPassage()
  const m=mobs.find(m=>m.boss)
  const saved=JSON.stringify(trailRecord())
  for(let i=0;i<200;i++){
   hero.journey.trails[id]=JSON.parse(saved)
   const e=pickGear(zone,m,0,false),grade=e.t,native=e.tide!=null
   if(native)original++
   assert(focusFirst(m,e));assert(!trailMark())
   assert.equal(e.t,grade);assert.equal(native,e.tide!=null)
   if(native){assert.equal(e.tide,2);converted++}
   rolls++
  }
 }
 for(const [k,v] of Object.entries(rows))console.log(k,v.filter(Boolean).length,'/',v.length)
 assert(rows.early.every(Boolean)&&!rows.idle.some(Boolean))
 assert.equal(rolls,1800);assert.equal(original,converted)
 console.log('natural tide rolls',original,'after focusing',converted,'of',rolls)
})()
`)
