const run=require('../simulation.cjs')
run(`
fresh(0,300,11)
for(let i=0;i<2;i++)join(bots[i])
for(const i of manuals[job])hero.known[i]=true
beginFair(10,2)
const r=runArea
function pointReport(){
 console.log(time.toFixed(1),coords(hero),coords(r.dragon),'awake',r.dragon.awake,'broken',r.broken,'bossHealth',r.dragon.hp,'target',target?.name,bots.filter(a=>a.ally).map(b=>[coords(b),b.hp]),hero.hp)
}
pointReport()
for(const p of [fairAt(0),cellAt(26,18),cellAt(26,25)]){
 navigate(p)
 for(let k=0;k<150&&goal;k++)step(1)
 pointReport()
}
for(let k=0;k<10;k++){step(25);pointReport()}
`)
