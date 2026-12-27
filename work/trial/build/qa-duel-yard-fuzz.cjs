const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
for(let j=0;j<3;j++){
 fresh(j,290,7);hero.pref.simple=true;enterYard()
 const before=storage[saveKey]
 let miss=0,bad=0,spells=new Set()
 for(let i=0;i<800;i++){
  const pool=mobs.filter(m=>m.arena===runArea.round)
  const m=pick(pool)
  switch(rand(15)){
   case 0:case 1:practiceButton('duelDemo');break
   case 2:practiceButton('soloDemo');break
   case 3:visitArena(rand(34));break
   case 4:practiceButton('layLoot');break
   case 5:lockOn(m,false);toggleAuto();break
   case 6:toggleAuto();closePanel();break
   case 7:if(drops.length)approachDrop(pick(drops));break
   case 8:if(hero.bag.length)wearBest();break
   case 9:navigate(freeSpot(atDir(yardCenter(runArea.round),[rand(11)-5,rand(11)-5]),hero));break
   default:{
    const k=rand(skillSets[j].length)
    lockOn(m,false);request(k);spells.add(k);closePanel()
   }
  }
  step(15)
  if(storage[saveKey]!==before)throw Error('save changed')
  for(const o of [hero,...livingTeam(),...mobs])if(!Number.isFinite(o.hp)||o.hp<=0||o.hp>o.max||field.taken.get(keyOf(o))!==o)throw Error(o.name+' '+o.hp+' '+coords(o))
  for(const v of field.taken.values())if(v.bot&&!v.present||!v.hp||v.pet&&v!==pet)throw Error('stale actor')
  if(auto&&!target)bad++
  if(mobs.length!==124)throw Error('roster')
 }
 console.log('fuzz',j,spells.size,runArea.hits,bad,drops.length,hero.bag.length,view)
 leaveYard()
}
`)
