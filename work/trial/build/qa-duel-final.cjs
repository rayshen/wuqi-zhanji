const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 const trace=[]
 let ok=0,loss=0,stall=0,none=0
 for(let n=1;n<=34;n++){
  if(n===20)continue
  fresh(j,zones[n].lv,Math.min(11,zones[n].t+1));travel(n)
  const b=nearest(bots.filter(b=>b.present&&!b.ally))
  if(!b){none++;trace.push([n,'none']);continue}
  const old=b.gear.slice()
  lockOn(b,false);toggleAuto()
  assert.ok(autoPlayer===b&&auto&&attacking&&target===b&&pk)
  for(let t=0;t<600&&b.hp&&auto&&hero.hp;t++)step(1)
  if(hero.pkKills){
   assert.ok(!auto&&!attacking&&!autoPlayer&&!pk)
   const dropped=old.filter(e=>!b.gear.includes(e))
   assert.ok(dropped.length===1&&drops.some(d=>d.owner===b.name&&d.e===dropped[0]))
   ok++
  }else if(!hero.hp)loss++
  else{stall++;trace.push([n,b.name,Math.round(time*10)/10,b.hp,b.max,b.enemy,hero.hp,tiles(hero,b),auto,target?.name])}
 }
 console.log(j,ok,loss,stall,none,trace)
}
{
 hero=null;saves={};start(0);travel(1)
 const b=nearest(bots.filter(v=>v.present&&!v.ally)); pk=true;lockOn(b,false);request(3)
 if(hero.lv<=b.lv) console.log('invalid charge should not attack',attacking,cast)
}
`)
