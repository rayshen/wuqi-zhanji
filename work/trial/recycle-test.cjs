const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j);travel(1,2);hero.roaming=false
 assert(hero.pref.recycle&&hero.rules.scrapRare===1)
 const low=item(1,2,25),plain=item(2,1,8),same=item(1,11,18)
 hero.gear[1].roll=25;statLine(hero)
 assert(safeScrap(low)&&safeScrap(plain)&&!safeScrap(same))
 hero.rules.scrapRare=0;assert(!safeScrap(low)&&safeScrap(plain))
 hero.rules.scrapRare=2;assert(safeScrap(same))
 hero.rules.reserve=true;assert(!safeScrap(plain)&&!safeScrap(low));hero.rules.reserve=false
 for(const mod of [{lock:true},{plus:1},{edge:1},{soul:0},{tide:0},{relic:1},{ring:0},{luck:1},{crown:0},{trialEdge:1},{copper:true},{style:3}]){
  assert(!safeScrap({...low,...mod}),JSON.stringify(mod))
 }
 assert(safeScrap({...low,origin:0})&&!safeScrap({...same,origin:0}))
 hero.rules.scrapRare=1
 const copy={...low,lock:true},book=volumeOf(manuals[j][0],zones[1])
 hero.bag=[low,copy,same,plain,book];hero.store=[{...low}]
 const plan=recyclePlan(),money=hero.gold,stones=hero.frags
 assert.equal(plan.count,2);assert.equal(plan.rare,1)
 recycle()
 assert.deepEqual(hero.bag,[copy,same,book])
 assert.equal(hero.store.length,1)
 assert.equal(hero.gold,money+plan.gold);assert.equal(hero.frags,stones+plan.frags)
 recycle();assert.equal(hero.gold,money+plan.gold)
 dropAt(hero,low,0,1);assert(drops[0].dim&&drops[0].beam)
 time+=.32;tickDrops();assert.equal(drops.length,1)
 time+=.20;tickDrops();assert.equal(drops.length,0);assert(!hero.bag.includes(low))
 assert.equal(hero.gold,money+plan.gold+salvage(low))
 assert(collect({e:low},true,true)&&hero.bag.includes(low))
 hero.gear[1]=null;statLine(hero);assert(!safeScrap(low))
 hero.gear[1]=item(1,0,0);statLine(hero)
 assert(!safeScrap(low)&&gearAssessment(low).gain)
 hero.gear[11]={...item(11,0,1),lock:true};statLine(hero)
 assert(!safeScrap(item(2,6,19)))
}
console.log('Three jobs: rare salvage preferences, protection, preview totals, pickup, manual keep and weak hand')
`)
