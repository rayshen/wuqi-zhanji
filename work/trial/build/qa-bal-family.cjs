const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 for(let realm of [4,5]){
 fresh(j,300,11);stars().mask=4095
 const before=[hero.crit,hero.atk,hero.max]
 const id=realm===4?45:50
 const r=imprint({...item(relics[id].s,11,20),relic:id},zones[id])
 const s=imprint({...item(16,9,20),ring:2},zones[id])
 for(let i=0;i<6;i++)Object.assign(hero.gear[i],{realm,house:1})
 statLine(hero)
 travel(1,2);const m=mobs.find(a=>a.boss)
 familyStrike(m,'melee');step(17)
 console.log('trait',j,realm,'counts',hero.families,'dcrit',hero.crit-before[0],'hit',fx.filter(a=>a.str).map(a=>a.str))
 console.log('relic',relics[id].name,titleOf(r),'ring',rings[2],titleOf(s))
 }
}
`)
