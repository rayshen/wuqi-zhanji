const run=require("./simulation.cjs")
run(`
for(let j=0;j<3;j++)for(let n=0;n<3;n++){
 fresh(j,220,7);tale().chapter=3;setSeals(n);const saved=JSON.stringify(tale())
 enterYard();setSeals(n);assert.equal(sealCounts()[n],8)
 const m=mobs.find(a=>a.arena===0&&a.boss)
 for(let i=0;i<4;i++) {step(11);hurt(m,1,hero,true,false,'melee');hurt(m,1,hero,true,false,'melee');hurt(m,1,hero,true,false,'poison');assert.equal(hero.momentum,(i+1)%4)}
 step(12);assert(fx.some(a=>a.str===schoolsOfWar[n].power))
 setSeals((n+1)%3);leaveYard();assert.equal(JSON.stringify(tale()),saved)
 hero.gear[1].dur=0;assert.equal(sealCounts()[n],7)
 hero.gear[1]=null;assert.equal(sealCounts()[n],7)
 console.log('seal',j,n,'passed')
}
fresh(1,220,7);enterYard();setSeals(2)
const q=mobs.find(a=>a.arena===0&&a.boss)
runArea.party=false;visitArena(0)
execute(3,q)
let triggers=0,prev=0
for(let i=0;i<120;i++){
 step(1)
 if(hero.momentum<prev)triggers++
 prev=hero.momentum
}
assert.equal(triggers,0);console.log('one firewall',triggers,runArea.hits)
`)
