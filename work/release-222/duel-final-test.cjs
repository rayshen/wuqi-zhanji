const run=require('./simulation.cjs')
run(`
// A roaming monster can land the last hit, including via poison. Verify
// attribution separately so a third-party kill cannot hide a stalled chase.
const originalHurt=hurt
let lastBlow=null
hurt=function(o,amt,src,...args){
 const hp=o.hp,damage=originalHurt(o,amt,src,...args)
 if(o.bot&&hp&&!o.hp)lastBlow={o,src}
 return damage
}
for(let j=0;j<3;j++){
 const trace=[]
 let ok=0,loss=0,stall=0,none=0,other=0
 for(let n=1;n<zones.length;n++){
  if(n===20)continue
  fresh(j,n>=50?400:zones[n].lv,Math.min(11,zones[n].t+1));stars().mask=4095;travel(n)
  const b=nearest(bots.filter(b=>b.present&&!b.ally))
  if(!b){none++;trace.push([n,'none']);continue}
  lastBlow=null
  const old=b.gear.slice()
  lockOn(b,false);toggleAuto()
  if(b.rival){
   assert.equal(view,'pact');hero.gold=100000
   assert(acceptPact());assert.equal(hero.gold,100000-stakeFor(b))
  }
  assert.ok(autoPlayer===b&&auto&&attacking&&target===b&&pk)
  for(let t=0;t<600&&b.hp&&auto&&hero.hp;t++)step(1)
  if(hero.pkKills){
   assert.ok(!auto&&!attacking&&!autoPlayer&&!pk)
   const dropped=old.filter(e=>!b.gear.includes(e))
   if(b.rival)assert.equal(b.hunt.wins,1)
   if(!dropped.length){
    assert(b.rival||old.every(e=>!e||gearLevel(e)>=300));assert(!drops.some(d=>d.owner===b.name));ok++;continue
   }
   assert.equal(dropped.length,1);assert(gearLevel(dropped[0])<=(b.rival?330:299))
   assert.ok(drops.some(d=>d.e===dropped[0]))
   step(10)
   assert.equal(dropped[0].origin,b.model)
   assert.ok(hero.bag.includes(dropped[0]),[b.name,tiles(hero,b),hero.bag.length].join('/'))
   ok++
  }else if(!hero.hp)loss++
  else if(!b.hp&&lastBlow?.o===b&&lastBlow.src.mob){
   assert.ok(!auto&&!attacking&&!autoPlayer&&!pk)
   assert.ok(old.every((e,k)=>b.gear[k]===e))
   assert(!drops.some(d=>d.owner===b.name))
   other++
  }
  else{stall++;trace.push([n,b.name,Math.round(time*10)/10,b.hp,b.max,b.enemy,hero.hp,tiles(hero,b),auto,target?.name])}
 }
 console.log(j,{ok,loss,other,stall,none},trace)
 assert(!none&&!stall&&ok+loss+other===zones.length-2&&ok>0)
}
{
 hero=null;saves={};start(0);travel(1)
 const b=nearest(bots.filter(v=>v.present&&!v.ally)); pk=true;lockOn(b,false);request(3)
 if(hero.lv<=b.lv) console.log('invalid charge should not attack',attacking,cast)
}
`)
