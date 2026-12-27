const run=require('../simulation.cjs');
run(`
for(let j=0;j<3;j++){
 let good=0,dead=0,fail=[]
 for(let id=1;id<=34;id++){
  if(id===20)continue
  fresh(j,zones[id].lv,Math.min(11,zones[id].t+1));travel(id)
  const b=bots[0];const start=coords(b)
  lockOn(b,false);toggleAuto()
  for(let t=0;t<360&&auto&&b.hp&&hero.hp;t++)step(1)
  if(!b.hp&&hero.pkKills)good++
  else if(!hero.hp)dead++
  else fail.push([id,b.hp,b.max,b.enemy,hero.hp,auto,pk,attacking,time,tiles(hero,b),target?.name,hero.kills,b.hunt.kills,start,coords(b),coords(hero)])
  if(hero.pkKills&&(auto||autoPlayer||pk||attacking))throw Error('lock left behind '+id)
 }
 console.log(j,good,dead,fail)
}
`);
