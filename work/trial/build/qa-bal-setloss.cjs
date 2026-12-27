const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 for(let r of [0,4]){
  fresh(j,300,10)
  for(let i=0;i<(r?4:3);i++)Object.assign(hero.gear[i],r?{realm:r,house:1}:{house:1})
  const old=hero.gear[1],next={...item(1,11,8),house:2,...(r?{realm:5}:{})}
  statLine(hero)
  const a=hero.max,p=hero.power
  hero.bag=[next];nextUpgrade()
  const promoted=upgrade===next
  wearBest();recycle()
  console.log('job',j,'realm',r,'hp',a,'→',hero.max,'power',p,'→',hero.power,'up',promoted,'old lost',!hero.bag.includes(old)&&!hero.gear.includes(old))
 }
}
`)
