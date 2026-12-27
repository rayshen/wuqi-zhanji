const run=require('./simulation.cjs')
run(`
fresh(1,300,11);hero.lv=400;stars().mask=4095
let rows=0, hist=[]
for(const z of rankedAreas){
 let hits=0,capFirst=0
 for(let i=0;i<10000;i++){
  const small=pickGear(z,{},0,false),extra=pickGear(z,{elite:true},0,false),lord=pickGear(z,{boss:true},0,false),hidden=pickGear(z,{boss:true,secret:true},0,false),ordinary=pickGear(z,{boss:true},2,false)
  assert(small.t<=commonTier(z))
  assert(extra.t<=Math.min(z.t,9))
  for(const e of [lord,hidden,ordinary])assert(e.t<=ceiling(z))
  for(const e of [small,extra,lord,hidden,ordinary])assert(!e.relic)
  if(z.kind==='jewel')assert.equal(lord.s,5)
  if(z.kind==='blade')assert.equal(lord.s,0)
  if(lord.t===ceiling(z))hits++
  rows+=5
 }
 hist.push([z.id,rareRate(z),hits/10000])
 hero.bossAt[z.id]=0;travel(z.id,2)
 let m=mobs.find(a=>a.boss),j=hero.journey;j.album={};j.miss={}
 wildReward({...m,secret:true});assert.equal(j.miss[z.id],undefined)
 for(let k=0;k<mercy(z);k++)wildReward(m)
 assert(j.album[z.id]>0)
 const d=drops.find(d=>d.e.relic)
 assert(d&&d.e.lock&&d.e.relic===z.id)
 assert.equal(d.e.t,calcTier(z))
 hero.bag=[];hero.store=[];hero.unclaimed=[]
}
console.log('samples',rows,'relic all',hist.length,'rates',hist.filter(h=>h[1]).map(h=>h.join('/')).join('; '))
`)
