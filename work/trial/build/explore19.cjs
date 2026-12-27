const run=require('../simulation.cjs')
run(`
function play(z,j,k){
 reset();fresh(j,300,11);stars().mask=4095;hero.roaming=false
 for(const [i,e] of hero.gear.entries())e.house=1+i%2
 statLine(hero);hero.hp=hero.max
 for(const i of manuals[j])hero.known[i]=true
 travel(z.id);const t=field.trail
 pathToTrail()
 const start=time
 for(let i=0;i<900&&!view;i++)step(1)
 const a=time
 beginTrail(k)
 const run=field.trail
 for(let i=0;i<2400&&run.active&&!view;i++){
  if(run.cooling&&!goal)navigate(run.anvils[k],null,true)
  step(1)
 }
 console.log(z.id,j,k,run.kind,(a-start).toFixed(1),(time-a).toFixed(1),run.cleared?run.perfect?'A':'B':view||'fail',trailMark()?.s||'-',run.pack||0, Math.floor(hero.hp/hero.max*100),trailFoes().length,auto,goal?.x)
}
for(const z of zones.filter(z=>[${process.argv[2]||'50,51,52,53,54,45'}].includes(z.id)))for(const j of [${process.argv[3]||'0,1,2'}])for(const k of [0,1])play(z,j,k)
`)
