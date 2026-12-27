const run=require("../simulation.cjs")
run(`
for (let j=0;j<3;j++) for(const moving of [false,true]){
 let total=0,hit=0,spent=0
 for(let i=0;i<10;i++){
  fresh(j,300,11);hero.roaming=false;travel(1)
  const b=nearest(bots.filter(v=>v.present&&!v.ally))
  b.wander=999;b.stun=999;b.ready=999
  relocate(b,atDir(hero,[2,0]))
  if(!visibleLine(hero,b)||tiles(hero,b)!==2||!aligned(hero,b)) continue
  const hp=b.hp,mp=hero.mp
  pk=true;lockOn(b,false);move={x:0,y:moving?1:0};request(j===0?2:0)
  step(10)
  total++
  if(b.hp<hp)hit++
  if(hero.mp<mp||cd[j===0?2:0]>0)spent++
 }
 console.log({j,moving,hit,total,spent})
}
`)
