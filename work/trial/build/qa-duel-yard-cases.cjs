const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
fresh(2,300,7);enterYard();practiceButton('soloDemo');visitArena(4)
const v=mobs.find(m=>m.arena===4&&!m.boss)
lockOn(v,false);request(11);step(14)
console.log('trap applied',v.trap>time)
request(0);step(21)
console.log('trap broken by combat',!(v.trap>time)&&v.hp<v.max)
for(let i=0;i<34;i++){
 visitArena(i)
 for(let k=0;k<4;k++){
  const d=drops.find(x=>x.e.s===[0,1,4,16][k])
  if(d){approachDrop(d);step(80)}
 }
}
console.log('34 rounds gear',hero.bag.length,hero.store.length,drops.length)
leaveYard()
fresh(1,300,5);enterYard()
const take=mobs.find(m=>m.arena===0&&!m.boss&&m.model==='moth')
lockOn(take,false);request(6);step(60);console.log('charm',!!pet,cd[6],take?.hp)
const p=coords(hero);request(8);step(6);console.log('blink',p,coords(hero),cd[8],tiles(hero,yardCenter(runArea.round)))
`)
