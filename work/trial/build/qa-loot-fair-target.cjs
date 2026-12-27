const run=require('../simulation.cjs')
run(`
fresh(0,210,7)
beginFair(7,2)
console.log('targets at tiles',runArea.units.map(m=>tiles(hero,m)),fairHint())
for (let k=0;k<5;k++){
 const pos=coords(hero)
 festivalButton('rival'+k,k)
 step(40)
 console.log(k,'start',pos,'end',coords(hero),'goal?',!!goal,'target',target?.name,'tracking?',auto)
}
travel(0);fresh(2,210,7)
hero.known[3]=true
join(bots[0]);beginFair(11,2)
console.log('immediate pet',!!pet,'teammate',bots[0].present)
festivalButton('post1',1)
for(let i=0;i<100&&!runArea.chosen;i++)step(1)
step(10)
console.log('half second later pet',!!pet,'damage',pet?.atk)
`)
