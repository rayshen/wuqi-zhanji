const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++)for(let l of [1,2]){
 const tally=[]
 for(let n=0;n<10;n++){
  hero=null;saves={};start(j)
  travel(1,l)
  const enemy=mobs.find(m=>l===2?m.boss:m.elite)
  relocate(hero,atDir(enemy,[0,3]))
  lockOn(enemy,false);toggleAuto()
  for(let k=0;k<1400&&hero.hp&&enemy.hp;k++)step(1)
  travel(0)
  tally.push(hero.bag.some(e=>e.book!=null)?'OK':enemy.hp?'D':'FAIL')
 }
 console.log(j,l,tally.join('/'))
}
`)
