const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 for(let id of [1,6,11,19]){
  hero=null;saves={};start(j)
  if(id>1){hero.lv=zones[id].lv;kit(zones[id].t-1);}
  travel(id)
  const b=bots[0];
  lockOn(b,false);toggleAuto()
  for(let t=0;t<600&&auto&&b.hp&&hero.hp;t++)step(1)
  console.log('map',id,j,hero.lv,hero.power,b.power,b.lv,hero.hp,hero.max,b.hp,b.max,b.enemy,b.present,Math.round(time*100)/100)
 }
}
`)
