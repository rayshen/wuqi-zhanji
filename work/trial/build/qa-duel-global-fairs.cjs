const run=require('../simulation.cjs')
run(`
hero=null;saves={};start(2);hero.known[3]=true
join(bots[0]);request(3)
beginFair(11,0)
console.log('duel started',bots.filter(b=>b.present).length,!!pet,hero.pots)
hero.hp-=200;hero.mp-=70
const hp=hero.hp,mp=hero.mp
drink(0);drink(1);join(bots[1]);request(5)
console.log('duel loophole',hero.hp-hp,hero.mp-mp,hero.pots,bots.filter(b=>b.present).length,pet?.name)
fresh(1,220,8);beginFair(7,2)
const m=runArea.units[runArea.real]
console.log('mirror',m.name,coords(m),coords(hero),tiles(m,hero))
festivalButton('rival'+runArea.real,runArea.real);step(150)
console.log('chasing mirror',!!target,attacking,auto,coords(hero),tiles(m,hero),m.hp,m.max,runArea.result)
hero=null;saves={};start(0)
for(let i=0;i<10;i++){
 if(i)festivalButton('retryFair')
 else beginFair(6,2)
 festivalButton('post0',0)
 let n=0
 while(!runArea.result&&n++<320)step(1)
 console.log('bridge max diff',i,runArea.result?.win,runArea.casualties,hero.lv,hero.xp,time.toFixed(2),hero.gold,hero.journey.tokens,hero.journey.tickets)
}
`)
