const run=require('./simulation.cjs')
run(require('./battle-controls.cjs'))
run(`
function veteran(i,j,crew,breed,profile){
 fresh(j,i===7?450:i===8?500:profile==='max'||i>=5?400:300,11)
 if(i>=7){ascent().future=true;ascent().vault=true;ascent().wins[7]=i===8?1:0}
 if(i===6)quest(50).big=quest(51).big=1
 hero.roaming=false;ascent().merit=meritGoal;stars().mask=4095
 const k=i>=7?9:profile==='max'?9:i===6?7:i>=5?4:3
 hero.gear=slots.map((_,s)=>highModel(s,k,1+s%2,18))
 hero.gear[0].luck=8
 if(i>=7)for(const e of hero.gear)e.plus=i===8?7:4
 for(const l of manuals[j])hero.known[l]=true
 hero.mastery.fill(3);hero.pots=[350,350,0,650,650,650]
 travel(0)
 if(hero.lv>=400){chooseCompanion(breed);ascent().gear=i>=6?[6,7,8]:[3,4,5]}
 for(let n=0;n<crew;n++)join(bots[(n+1)%6])
}
function play(i,j,crew,breed,manual,profile){
 veteran(i,j,crew,breed,profile)
 if(!enterMarch(i))throw Error(marchLock(i))
 let lowest=hero.hp,contact=0,absent=0
 const r=runArea
 auto=true
 for(let n=0;n<5200&&hero.hp&&!r.done;n++){
  const b=r.boss
  if(b?.chorus){if(chorusReady(b))contact++;else absent++}
  const enemy=b?.covered?nearest(shadesAlive()):b||nearest(mobs)
  if(manual&&enemy){
   if(b&&b!==enemy&&hazards.some(p=>p.source===b))avoid(b)
   else if(i===2&&hazards.length)avoid(hazards[0].source)
   else avoid(enemy)
  }
  if((!target||!target.hp||target.covered)&&enemy&&!move.x&&!move.y){lockOn(enemy);auto=true}
  step(1);lowest=Math.min(lowest,hero.hp)
 }
 return [r.won?'✓':'×',Math.round(time),r.boss?Math.ceil(100*r.boss.hp/r.boss.max):'add',lowest,contact?Math.round(100*contact/(absent+contact)):0].join('/')
}
for(const i of [7,8,4,5,6,1,2,3,0]){
 for(const j of [0,1,2]){
  const k=i===6||i===8?1:0
  const stats=Array.from({length:3},(_,n)=>play(i,j,k,[2,3,0][n],true))
  console.log(i,j,hero.power,...stats)
 }
}
`)
