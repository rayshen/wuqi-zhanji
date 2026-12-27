const run=require('../simulation.cjs')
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
console.log(dt,moveY,i,h)
}
`)
