const run=require('../simulation.cjs')
run(`
for(const k of [1,2,3,4]){
 fresh(0,80,5)
 const b=bots[3];enterHunter(b,k,2,60);travel(k,2)
 hero.hide=200;step(300)
 console.log('map',k,'hero',hero.kills,hero.gold,hero.xp,hero.lv,'hunter',b.hp,b.hunt.kills,b.hunt.bosses)
}
`)
