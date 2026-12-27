const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,300,11)
 for(const t of [2,5,7,9,10]){
  const low={...item(0,t,4),luck:1}
  const sheet=gearAssessment(low)
  assert(sheet.gain&&!sheet.auto&&sheet.changes.some(d=>d.name==='幸运'&&d.amount===1))
  hero.bag=[low];offerLoot(low)
  assert(!upgrade&&!safeScrap(low))
  wearBest();assert.notEqual(low,hero.gear[0])
  nextUpgrade();assert(!upgrade)
 }
 const betterLuck={...item(0,11,8),luck:1}
 hero.bag.push(betterLuck);offerLoot(betterLuck);assert.equal(upgrade,betterLuck)
 skipUpgrade()
 hero.gear[0]=null;statLine(hero);nextUpgrade()
 assert(upgrade&&upgrade.luck===1)
}
fresh(0);hero.gear[0].house=1;statLine(hero)
const leech={...item(0,10,22),house:1,style:3}
assert(collect({e:leech},true)&&upgrade===leech&&gearAssessment(leech).auto)
assert(gearAssessment(leech).changes.some(d=>d.name==='吸血'&&d.amount===3))
console.log('3 careers, 15 lower weapons, manual luck kept, same-level gain and empty slots passed')
`)
