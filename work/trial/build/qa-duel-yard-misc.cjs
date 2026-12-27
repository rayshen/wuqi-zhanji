const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
for(let j=0;j<3;j++){
 fresh(j,120,3);enterYard()
 let blocked=[],unreachable=[],wrong=[]
 for(let i=0;i<arenas.length;i++){
  visitArena(i)
  if(i+1<arenas.length&&route(hero,yardCenter(i+1),0,false,true))throw Error('leak')
  for (let k=0;k<4;k++){
   hero.bag=[];layExhibits()
   const d=drops[k]
   if(occupied(d,hero))blocked.push([i,k])
   if(!route(hero,d))unreachable.push([i,k])
   approachDrop(d);step(75)
   if(!hero.bag.includes(d.e))wrong.push([i,k,coords(hero),coords(d),occupied(d,hero)?.name,!!goal,tiles(hero,d)])
  }
 }
 console.log(j,blocked.length,unreachable.length,wrong.length,wrong.slice(0,4))
}
fresh(1,130,5);enterYard()
const take=mobs.find(m=>m.arena===0&&!m.boss&&m.model==='moth')
hero.lv=300;lockOn(take,false);request(6);step(80);console.log('lure',!!pet,cd[6],hero.lv,take.lv,take.model)
const p=coords(hero);request(8);step(15);console.log('blink',p,coords(hero),cd[8])
`)
