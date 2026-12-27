const run=require('./simulation.cjs')
run(`
let checked=0,recommended=0
for(let j=0;j<3;j++){
 fresh(j,300,11)
 const main=hero.gear[0],weaker={...item(0,10,4),luck:1}
 const a=gearAssessment(weaker),b=previewGear(weaker)
 assert.equal(gearLevel(main),300)
 assert.equal(gearLevel(weaker),260)
 assert(a.gain&&!a.auto&&a.power<0&&a.mean>meanMain(hero))
 assert(!meritsOffer(weaker,a))
 if(j===0){
  assert.deepEqual(hero.stats[0],[849,1559])
  assert.deepEqual(b.stats[0],[823,1510])
  assert.equal(hero.power,13349);assert.equal(b.power,13246)
  assert(Math.abs(meanMain(b)-1204-2/3)<1e-7)
  const prevPower=Math.round(attackRating(b)+b.max*.5+b.stats.slice(3).flat().reduce((n,v)=>n+v,0)/3+b.drain*4000)
  assert.equal(prevPower,13353)
  console.log('300 -> 260, luck +1. Old score',hero.power,prevPower,'new',hero.power,b.power,'roll means',meanMain(hero),meanMain(b))
 }
 hero.bag=[weaker];offerLoot(weaker);wearBest()
 assert(!upgrade&&hero.gear[0]===main)
 equip(weaker);assert.equal(hero.power,b.power)
 equip(main);assert.equal(hero.gear[0],main)
 let last=0
 for(let k=0;k<=9;k++){
  const e={...main,luck:k},s=previewGear(e)
  assert(s.power>last);last=s.power
  const [lo,hi]=s.stats[j]
  assert(Math.abs(meanMain(s)-((lo+hi)/2*(9-k)+hi*k)/9)<1e-6)
  if(k===9)for(let x=0;x<200;x++)assert.equal(rollStat(s),hi)
  if(k)assert(gearAssessment(e).auto)
 }
 fresh(j,260,9);hero.gear[0].luck=1;statLine(hero)
 const next=item(0,10,8),test=gearAssessment(next)
 assert(test.power>0&&!test.auto&&test.risk==='预计输出下降')
 assert(gearAssessment(item(0,11,24)).auto)
 hero.gear[0].luck=9;statLine(hero)
 assert(!gearAssessment({...item(0,11,24),plus:9}).auto)
 fresh(j,300,11)
 hero.gear[2].house=hero.gear[3].house=hero.gear[4].house=1
 hero.gear[2].roll=0;statLine(hero)
 const ring=item(2,11,23)
 assert(gearAssessment(ring).auto&&eqSlot(hero,ring)===11)
 hero.gear[11].lock=true;statLine(hero)
 assert(!gearAssessment(ring).auto&&eqSlot(hero,ring)===2)
 hero.gear[2].house=0;hero.gear[2].roll=23;hero.gear[11].roll=0;statLine(hero)
 assert(gearAssessment(ring).gain&&!gearAssessment(ring).auto&&eqSlot(hero,ring)===2)
 const copper={...item(2,0,2),copper:true}
 assert(!gearAssessment(copper).gain&&gearAssessment(copper).power<0)
 for(const tier of [4,9,11]){
  kit(tier)
  for(const oil of [0,1,7,9]){
   hero.gear[0].luck=oil;statLine(hero)
   for(let i=0;i<100;i++){
    const e={...item(i%3===0?rand(18):0,rand(12),rand(24)),plus:rand(10)}
    if(!e.s){e.style=rand(6);e.luck=rand(8)}
    const a=gearAssessment(e),s=previewGear(e)
    checked++
    assert.equal(a.power,s.power-hero.power)
    if(!a.auto){assert(!meritsOffer(e,a));continue}
    recommended++
    assert(s.power>hero.power&&attackRating(s)>=attackRating(hero)-1e-6)
    assert(s.max>=hero.max)
    if(gearLevel(e)<gearLevel(hero.gear[a.slot])){
     const [lo,hi]=hero.stats[j],[x,y]=s.stats[j]
     assert(x>lo||y>hi||x===lo&&y===hi)
    }
   }
  }
 }
}
assert(checked===3600&&recommended>0)
console.log(checked,'loadouts compared,',recommended,'recommended. Three classes, sets, paired slots, luck 0-9 and manual equip passed')
`)
