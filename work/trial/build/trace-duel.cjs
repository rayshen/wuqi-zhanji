const run=require('../simulation.cjs')
run(`

const origHit=hurt
hurt=function(o,a,b,...r){
 const hp=o.hp,d=origHit(o,a,b,...r)
 if(job===1&&zone.id===12&&o.bot&&hp>d*0&&hp!==o.hp)console.log('event',time, o.name,b.name,b===hero, !!b.mob,b.pet,hp,o.hp,d,r,o.enemy)
 return d
}
for(let j=0;j<2;j++){
 const trace=[]
 let ok=0,loss=0,stall=0,none=0
 for(let n=1;n<zones.length;n++){
  if(n===20)continue;if(j===1&&n>12)break
  fresh(j,zones[n].lv,Math.min(11,zones[n].t+1));stars().mask=4095;travel(n)
  const b=nearest(bots.filter(b=>b.present&&!b.ally))
  if(!b){none++;trace.push([n,'none']);continue}
  const old=b.gear.slice()
  lockOn(b,false);toggleAuto()
  assert.ok(autoPlayer===b&&auto&&attacking&&target===b&&pk)
  for(let t=0;t<600&&b.hp&&auto&&hero.hp;t++)step(1)
  if(hero.pkKills){
   assert.ok(!auto&&!attacking&&!autoPlayer&&!pk)
   const dropped=old.filter(e=>!b.gear.includes(e))
   step(1)
   assert.equal(dropped.length,1)
   assert.equal(dropped[0].origin,b.model)
   assert.ok(hero.bag.includes(dropped[0]),[b.name,tiles(hero,b),hero.bag.length].join('/'))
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
