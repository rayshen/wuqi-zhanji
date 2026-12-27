const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 for(const [lv,t,party] of [[80,-1,0],[80,1,0],[162,5,0],[200,6,0],[300,11,0],[300,11,1]]){
  fresh(j,lv,Math.max(0,t))
  if(t<0){hero.gear=slots.map((_,s)=>s<2?item(s,0,0):null);statLine(hero);hero.hp=hero.max}
  if(party){join(bots[1]);join(bots[2])}
  const a=[]
  for(let n=1;n<=5;n++){
   startGate(n>1)
   auto=true
   const startTime=time
   for(let i=0;i<2200&&!view&&hero.hp;i++)step(1)
   // Gate bosses can drop a usable scroll before a later wave defeats us.
   assert.ok(view==='gatePrize'||view==='dead'&&!hero.hp)
   if(view==='dead'&&availableScrolls())assert(useReviveScroll()&&hero.hp===hero.max)
   a.push((runArea.cleared?'':'D')+Math.round(time-startTime))
   if(!runArea.cleared)break
  }
  console.log(jobs[j],lv,t,party,a.join('/'))
 }
}
function waveAt(sec){
 const d=defense;startWave()
 for(let i=0;i<1200&&d.running;i++){
  if(i===sec*20)beatDrum()
  updateDefense(.05)
 }
}
fresh()
const setups=[[[6,0],[7,1],[4,2],[5,1],[8,0]],[[6,1],[7,1],[4,2],[8,0],[5,0]],[[6,1],[7,1],[4,2],[8,2],[5,1]],[[0,0],[1,0],[2,0],[3,0],[4,0]]]
for(const setup of setups){
 let tally=[]
 for(let t=3;t<=24;t+=3){
  openDefense()
  for(let k=0;k<4;k++){
   if(k<2)for(const [i,type] of setup.slice(k?3:0,k?5:3)){defense.choice=type;buildBow(i)}
   if(k>=2)for(const [i] of setup.slice(0,4)){buildBow(i);changeBow()}
   waveAt(k===3?t:5)
   if(defense.done)break
  }
  tally.push(defense.kills+'-'+defense.lost)
 }
 console.log('defense',JSON.stringify(setup),tally.join(' '))
}
`)
