const run=require('../simulation.cjs')
run(`
for(let k=0;k<4;k++){
 fresh(0,200,7)
 const b=bots[3];enterHunter(b,1,2,60);travel(1,2)
 const m=mobs.find(o=>o.boss)
 if(k<2){
   hero.hide=200;while(m.hp&&b.hp&&time<15)step(1)
   console.log('actual competition',k,time,m.hp,b.hp,b.hunt.bosses,hero.kills,hero.bossAt[1],quest().big,b.huntTarget?.name,b.present,hero.journey.miss[1])
 }else{
   hurt(m,Math.floor(m.hp*.8),b,true)
   if(k===2){beginDuel(b,true);hurt(b,b.max*5,hero,true)}
   else{nextHunt(b)}
   hurt(m,m.max*2,hero,true)
   console.log('absent winner',k,b.present,b.hp,b.hunt.bosses,b.hunt.id,b.hunt.wait,hero.kills,hero.bossAt[1],quest().big,m.contributors,hero.journey.miss[1])
 }
}
for (let k=0;k<2;k++){
 fresh(0,130,5);travel(1)
 const b=nearest(bots.filter(x=>x.present&&!x.ally));lockOn(b,false);toggleAuto()
 while(!b.enemy&&b.hp&&time<15)step(1)
 if(k===0){toggleAuto()}else{join(b)}
 const start=hero.hp
 step(120)
 console.log('post-aggro',k,start,hero.hp,hero.max,b.hp,b.enemy,b.ally,auto,pk,attacking,time)
}
`)
