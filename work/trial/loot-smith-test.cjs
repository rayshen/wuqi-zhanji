const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++)for(let safe of [true,false])for(let quick of [true,false])for(let win of [true,false]){
 fresh(j,260,9)
 hero.gold=100000;hero.frags=20
 const s=hero.smith
 for(let i=0;i<6;i++)buySmith(1)
 for(let i=0;i<2;i++)buySmith(2)
 const weapon=hero.gear[0]
 const plan={n:6,gems:[...hero.bag],quick,safe}
 const q=quoteEdge(plan)
 assert(q.valid)
 weapon.luck=6;weapon.plus=5
 const before=itemStats(weapon,j)[j][1]
 assert(submitEdge(plan,weapon));assert(!hero.gear[0])
 assert(!submitEdge(plan,weapon))
 assert(!hero.ore&&!hero.bag.length)
 s.order.edge.win=win
 persist(); const parsed=JSON.parse(storage[saveKey]);hero=null;saves=parsed;start(j)
 assert(hero.smith.order&&!hero.gear[0])
 advance((quick?30000:3600000)-1)
 claimEdge();assert(hero.smith.order&&!hero.gear[0])
 advance(1)
 hero.gear[0]=item(0,3)
 hero.bag=Array.from({length:gearCapacity()},()=>item(7,0))
 claimEdge();assert(hero.smith.order)
 hero.bag.pop();claimEdge();assert(!hero.smith.order)
 const trial=hero.bag.find(w=>w.trialEdge)
 assert(trial&&!safeScrap(trial))
 recycle();assert(hero.bag.includes(trial))
 equip(trial)
 const oil=hero.smith.oil
 useOil();assert.equal(hero.smith.oil,oil)
 testBlade(); assert(!trial.trialEdge)
 if(win||safe){
  assert(hero.gear[0]===trial)
  assert.equal(trial.luck,6);assert.equal(trial.plus,5)
  assert.equal(itemStats(trial,j)[j][1],before+Number(win))
  assert.equal(itemMax(trial),36-Number(win))
 }else assert(!hero.gear[0])
}
console.log('24 order combinations passed')
fresh(0,205,8)
hero.gold=10000
const sword=hero.gear[0]
wearSlot(hero,0,1)
console.log('one attack at',condition(sword),'mend',repairQuote(sword,false),'special',repairQuote(sword,true))
const initCap=itemMax(sword)
repairGear(false,true);assert.equal(itemMax(sword),initCap);assert(!damaged(sword))
wearSlot(hero,0,5000);assert(!worn(hero,0))
repairGear(false,false);assert.equal(itemMax(sword),initCap-1);assert(!damaged(sword))
console.log('repairs passed')
`)
