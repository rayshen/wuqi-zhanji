const run=require('./simulation.cjs')
run(`
for(let i=1;i<zones.length;i++){
 const times=[]
 for(const type of ['camp','hall','annex']){
  fresh(0,i>=50?400:zones[i].lv,Math.max(0,zones[i].t-1));stars().mask=4095;travel(i)
  const target=point(type)
  navigate(target,target)
  const t=time
  for(let k=0;k<1300&&goal&&hero.hp;k++)step(1)
  if(view==='passage')crossPassage()
  const reached=type==='hall'?layer===2||field.wild&&layer===0&&attacking&&auto&&tiles(hero,target)<=6&&wildLord():type==='camp'?nearShop():layer===1
  assert.ok(reached,i+': '+type);times.push(reached?(time-t).toFixed(1):hero.hp?'blocked':'dead')
 }
 console.log(i,zones[i].name,times.join(' '))
}
`)
