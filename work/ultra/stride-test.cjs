const run=require("./simulation.cjs")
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
 assert(total===10&&hit===total&&spent===total)
 console.log({j,moving,hit,total,spent})
}
`)
run(`
for (const dt of [.05,1/60])for(const moveY of [0,1])for (const i of [0,4,9,15]){let h=0
for(let k=0;k<5;k++){
 fresh(1,300,11);for(const i of manuals[1])hero.known[i]=true;hero.roaming=false;travel(0)
 relocate(hero,townCell(15,12))
 const b=bots[0];b.present=true;b.wander=9999;b.stun=9999;relocate(b,townCell(22,12));const hp=b.hp
 pk=true;lockOn(b,false);move={x:0,y:moveY};request(i)
 for(let j=0;j<.8/dt;j++)update(dt)
 if(b.hp<hp)h++
}
assert.equal(h,5);console.log(dt,moveY,i,h)
}
`)
