const run=require('../simulation.cjs')
run(`
hero=null;saves={};start(0)
console.log('open city',field.floor.reduce((s,v)=>s+v),'people',bots.filter(b=>b.present&&b.hp).length,'in safe',bots.filter(b=>b.present&&b.hp&&sanctuary(b)).length,'spawn',coords(hero),'protected',sanctuary())
for(const site of field.points){
 travel(0)
 const p=field.points.find(s=>s.name===site.name),t=time
 navigate(p,p)
 while(!view&&goal&&hero.hp&&time-t<30){advance(1000/60);update(1/60)}
 console.log(p.name,coords(p),'reached',tiles(hero,p)<=2,'distance',tiles(hero,p),'elapsed',Math.round((time-t)*100)/100,'view',view,'safe',sanctuary(),'hp',Math.floor(hero.hp/hero.max*100))
}
`)
