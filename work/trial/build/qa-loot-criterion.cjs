const run=require('../simulation.cjs')
run(`
for(const j of [0,1,2]){
 for(const k of ['luck','lock','style']){
  fresh(j,210,5)
  const s=k==='lock'?1:0
  hero.gear[s][k]=k==='lock'?true:2;statLine(hero)
  const e=item(s,7,15)
  hero.bag=[e];nextUpgrade()
  const why={job:jobs[j],case:k,old:Math.round(grade(hero.gear[s],j)),new:Math.round(grade(e,j)),offered:upgrade===e,scrap:safeScrap(e)}
  wearBest()
  why.auto=hero.gear[s]===e
  recycle()
  why.lost=!hero.bag.includes(e)&&hero.gear[s]!==e
  console.log(JSON.stringify(why))
 }
}
fresh(0,240,9);hero.gear[0].luck=7;hero.gear[16].ring=5;statLine(hero)
const w=item(0,9,9);hero.bag=[w];nextUpgrade()
const before=[hero.luck,hero.stats[0]],offered=[better(w),upgrade===w]
wearBest()
console.log('Luck loss test before,offered,worn,after',before,offered,hero.gear[0]===w,hero.luck,hero.stats[0])
fresh(0,300,11)
for(const d of [1,3,6,10]){
 hero.depth=d;hero.bossAt[20]=0
 travel(20,2)
 const m=mobs.find(a=>a.boss)
 console.log('Depth',d,'HP',m.max,'ATK',m.atk,'baseRate',rareRate(zone))
}
`)
