// Compare equipment on the same opponent and input policy. Load a prior
// release's simulation module as argv[2] to reproduce its control group.
const run=require(process.argv[2]||'./simulation.cjs')
run(require('./battle-controls.cjs'))
const repetitions=Number(process.argv[3]||5)
const jobsToRun=process.argv[4]||'012'
run(`
function gearDuel(j,id,grade){
 const gate=id===0, late=id===54, best=grade==='full', returning=grade==='return'||best
 const level=returning?500:late?400:300
 const tier=returning?9:late?7:3
 fresh(j,level,11)
 hero.roaming=false;stars().mask=4095
 hero.gear=slots.map((_,s)=>{
  const e=highModel(s,tier,1+s%2,18)
  if(!s)e.luck=best?8:7
  if(best){
   e.roll=25;e.tide=s%3;e.soul=s%3
   if(!s)e.edge=7
  }
  e.plus=returning?9:grade
  return e
 })
 for(const i of manuals[j])hero.known[i]=true
 hero.mastery.fill(3);hero.pots=[350,350,0,650,650,650]
 if(best){
  for(let i=49;i<55;i++){divine().seen[i]=1;divine().slots[i-49]=i}
  setDefaultMarks(job+1)
 }
 statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;travel(0)
 if(hero.lv>=400){chooseCompanion(2);ascent().gear=best?[6,7,8]:[3,4,5]}
 if(gate){ascent().merit=meritGoal;assert(enterMarch(4))}
 else{
  hero.seals[id]=Date.now()+300000
  travel(id,wildType(id)?0:2)
 }
 const m=mobs.find(a=>a.boss)
 assert(m&&m.hp&&!m.secret&&m.region===(gate?49:id))
 for(const a of mobs)if(a!==m)unclaim(a)
 mobs=[m]
 const power=hero.power
 relocate(hero,atDir(m,[1,0],j?3:1));auto=true;lockOn(m)
 for(let n=0;n<4000&&hero.hp&&m.hp&&!view;n++){
  avoid(m.covered?nearest(shadesAlive(m)):m)
  step(1)
 }
 if(!m.hp&&m.double)assert.equal(m.phase,2)
 return {name:m.name,power,hp:m.max,kill:!m.hp,seconds:Math.round(time*10)/10}
}
for(const id of [48,0,54])for(const j of [${jobsToRun.split('').map(Number)}]){
 for(const plus of (id?[0,4,9,'return','full']:[0,4,9])){
  reset()
  const rows=Array.from({length:${repetitions}},()=>gearDuel(j,id,plus))
  const times=rows.filter(a=>a.kill).map(a=>a.seconds).sort((x,y)=>x-y)
  const a=rows[0]
  console.log(a.name,jobs[j],plus,a.power,a.hp,times.length+'/'+rows.length,times.length?times[times.length>>1]:'-',times.join(','))
 }
}
`)
