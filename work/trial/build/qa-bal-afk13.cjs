const run=require('../simulation.cjs')
run(`
let won=0,died=0,stall=0,bypassed=0,all=0
for(const [lvl,t] of [[200,6],[220,6],[300,11]]){
 for(let j=0;j<3;j++){
  const out=[]
  for(let d=0;d<2;d++)for(let n=3;n<5;n++){
   if(!d&&t<0){hero=null;saves={};start(j)}else {fresh(j,lvl,Math.max(t,0));if(t<0){hero.gear=hero.gear.map((e,k)=>k<2?e:null);statLine(hero)}}
   if(t>=0)for(const i of manuals[j])hero.known[i]=true
   const s=tale();s.chapter=4;s.choices=[1,1,1];if(d)s.kings=[1,1];setDefaultMarks(3)
   beginTale(n,!!d);taleTarget(0);const r=runArea
   const hp=hero.pots[0]
   let err=0
   for(let i=0;i<2600&&!r.won&&hero.hp;i++){
    try{step(1)}catch(e){if(!r.won)throw e;err++}
   }
   const liveKeepers=r.units.filter(m=>m.keeper&&m.dead===time-1)
   if(r.won)won++;else if(hero.hp)stall++;else died++
   if(liveKeepers.length)bypassed++
   all++
   out.push([r.won?'W':hero.hp?'S':'D',time.toFixed(1),hp-hero.pots[0],liveKeepers.length,err].join('/'))
  }
  console.log(lvl,j,out.join(' '))
 }
}
console.log({won,died,stall,bypassed,all})
`)
