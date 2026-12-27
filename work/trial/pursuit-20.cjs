// Monte Carlo estimates conditional on wins. No ability, time or survival assumptions here.
const run=require('./simulation.cjs')
run(`
function showSpread(msg,samples){
 const sorted=samples.slice().sort((a,b)=>a-b)
 const q=f=>sorted[Math.ceil(f*sorted.length)-1]
 console.log(msg,'n',samples.length,'P10',q(.10),'P50',q(.50),'P90',q(.90),'max',q(1))
}
fresh(0,300,11)
reset()
for(const id of [1,2,37,45,54]){
 let samples=[],count=0,first=0
 for(let n=0;n<3000;n++){
  let hits=1
  while(!artifactRoll(id))hits++
  fx.length=0
  assert(hits<=divineTarget)
  if(hits===1)first++
  samples.push(hits);count+=hits
 }
 console.log(lands[zones[id].land],'base%',Math.round(divineChance(id)*100),'first%',(first/30).toFixed(2),'incl pity%',(300000/count).toFixed(2))
 showSpread('Kills per artifact',samples)
}
fresh(0,300,11)
let wins=[],outfits=[],armors=[]
for(let n=0;n<2000;n++){
 stars().dry=stars().mask=stars().dust=0
 const parts=new Set()
 for(let i=0;i<201;i++){
  zone=zones[45+i%5];layer=2
  const m={boss:true,region:zone.id,name:zone.boss}
  assert(bossGround())
  for(let k=0;k<5;k++){
   const e=pickGear(zone,m,k,i<5)
   if(gearLevel(e)>=300)parts.add(e.s)
  }
  if(parts.size>=8&&outfits.length===n)outfits.push(i+1)
  starReward(m)
  fx.length=0
  if(signsKnown()+Math.floor(stars().dust/3)>=12){
   wins.push(i+1);break
  }
 }
 const late=new Set()
 for(let i=0;i<100;i++){
  const z=zones[50+i%4]
  for(let k=0;k<5;k++){
   const e=pickGear(z,{boss:true},k,i<4)
   if(gearLevel(e)>=350)late.add(e.s)
  }
  if(late.size>=8){armors.push(i+1);break}
 }
}
for(const group of [wins,outfits,armors])assert.equal(group.length,2000)
showSpread('Fourth-land rotation to 8 distinct 300+ slots',outfits)
showSpread('Fourth-land rotation to 12 signs including dust, no events',wins)
showSpread('First four star lords to 8 distinct 350+ slots',armors)
`)

