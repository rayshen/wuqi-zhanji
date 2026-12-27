// Short real gameplay samples. Time estimates model a mixed route, not a speedrun.
const run=require('./simulation.cjs')
run(`
const routes20=[
 [[90,2],[120,5],[146,8],[172,26],[190,11]],
 [[205,37],[226,39],[249,41],[271,18],[293,44]],
 [[300,45],[300,46],[300,47],[300,48],[300,49]],
 [[400,50],[420,51],[440,52],[460,53],[485,54]]
]
const sum20=a=>a.reduce((n,v)=>n+v,0)
const avg20=a=>sum20(a)/a.length
const budget20=(start,count)=>sum20(Array.from({length:count},(_,i)=>needXp(start+i)))
function routeSample(jobIndex,lv,id,gym){
 const z=zones[id]
 reset();fresh(jobIndex,lv,z.t)
 // Fix the ten-minute banner at a non-XP window; add the time-weighted bonus below.
 advance(700000-Date.now())
 hero.roaming=false
 for(const i of manuals[jobIndex].slice(0,lv<150?1:lv<250?2:4))hero.known[i]=true
 if(lv>=300){
  hero.gear=slots.map((_,s)=>highModel(s,lv<400?1:lv<435?4:lv<465?6:7,1+s%2,15))
  hero.mastery.fill(3);hero.gear[0].luck=6
  if(lv>=400){stars().mask=4095;chooseCompanion(2);ascent().gear=lv<440?[0,1,2]:[3,4,5]}
 }else for(const e of hero.gear)e.house=e.s%2?1:2
 statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax
 if(gym)travel(bestGround().id,groundLayer)
 else travel(id)
 assert(zone.id)
 auto=true
 for(let i=0;i<1200&&!view&&hero.hp;i++)step(1)
 const yield20=lv===300?ascent().merit:hero.xp+budget20(lv,hero.lv-lv)
 return Math.round(yield20)
}
const cost20=[budget20(80,120),budget20(200,100),meritGoal,budget20(400,100)]
console.log('Stage XP / merit budgets',cost20)
for(let j=0;j<3;j++){
 for(const [k,roads] of routes20.entries()){
  const fieldRates=roads.map(([l,z])=>routeSample(j,l,z,false))
  const huntRates=k<2?roads.map(([l,z])=>routeSample(j,l,z,true)):[]
  // Field/ground samples do not count quest claims. Assume ten such
  // claims per early bracket. Include navigation, restocking and wipes.
  const credit=k<2?10*avg20(roads.map(([,z])=>bountyXp(zones[z]))):0
  const rate=k<2?(.6*avg20(fieldRates)+.4*avg20(huntRates))*7/6:.55*avg20(fieldRates)+.45*(k===2?15:3750)
  const hours=active=>((cost20[k]-credit)/(active*rate*60)).toFixed(1)
  console.log(jobs[j],k+1,'field',fieldRates.join('/'),'ground',huntRates.join('/'),'mixed/min',Math.round(rate*10)/10,'hours at 85% / 70% active',hours(.85),hours(.70))
 }
}
`)

