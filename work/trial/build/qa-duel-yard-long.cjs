const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
for(let j=0;j<3;j++){
 fresh(j,120,2);enterYard()
 for(const i of manuals[j])hero.known[i]=true
 const before=storage[saveKey]
 practiceButton('duelDemo')
 const m=target
 let previous=0,n=0,low=m.hp,rolls=0
 for(let i=0;i<60;i++){
  step(1200);if(low<m.hp)rolls++
  low=m.hp
  if(!(runArea.hits>previous&&auto&&attacking&&target===m&&m.hp>0&&hero.hp>0&&storage[saveKey]===before)){
   console.log('FAIL',j,i,runArea.hits,previous,auto,attacking,m.hp,hero.hp,storage[saveKey]===before);break
  }
  previous=runArea.hits;n++
  for(const o of [hero,...livingTeam(),...mobs])if(!Number.isFinite(o.hp)||o.hp<=0||o.hp>o.max||field.taken.get(keyOf(o))!==o)throw Error(o.name+' '+o.hp)
 }
 console.log(j,n,runArea.hits,m.hp,hero.hp,rolls,'memory',fx.length,events.length,hazards.length,drops.length,logs.length,'dur',hero.gear[0].dur)
 leaveYard()
}
`)
