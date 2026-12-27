const run=require('./simulation.cjs')
// Independent runs from the same save and random seed. Print one row per
// route. 0 and 1 are the two ways of approaching a landmark (see REVIEW.md).
const ids='45,46,47,48,49,50,51,52,53,54'
const models='0,1,2',scenarios='0,1,branch,straight'
const tier=11,lv=300
console.log('地区编号,地图,职业,路线,结果,寻王秒,交战秒,总秒,接战气血百分比,最低气血百分比,击杀数,金币净增,玄晶,背包件数,岔路战斗秒,上品,部位符合,伏兵数,首敌倒下秒')
run(`
function initArea(j,z){
 reset();fresh(j,${lv},${tier})
 hero.roaming=false;stars().mask=4095
 bots=bots.filter(x=>!x.resident)
 for(const [i,e] of hero.gear.entries())e.house=1+i%2
 statLine(hero);hero.hp=hero.max
 for(const i of manuals[j]){hero.known[i]=true}
 hero.rules.detour=true
 travel(z)
}
function secondUntil(s,predicate){
 for(let n=0;n<20*s;n++){
  if(view||!hero.hp||predicate())break
  step(1)
  if(hero.hp<lowest)lowest=hero.hp
 }
 return predicate()
}
let lowest
function runTo(site){
 const p=site==='shortcut'?field.shortcut:point(site)
 navigate(p,p)
 if(!goal)return 'failroute-'+site
 secondUntil(100,()=>!goal)
 if(!hero.hp)return 'died-'+site
 if(p.openAir)return target===wildLord()&&attacking?'':'lost-wild'
 if(site==='elite'){
  const t=mobs.find(m=>m.elite&&m.hp)
  if(t&&tiles(t,hero)<12){lockOn(t,false);toggleAuto();secondUntil(50,()=>!t.hp)}
  if(!t||t.hp)return 'failed-elite'
 }else{
  if(view!=='passage'||field.ask!==p)return 'blocked-'+site
  crossPassage()
  if(site==='shortcut'&&field.wild)return runTo('hall')
 }
 return ''
}
function fight(){
 const boss=mobs.find(m=>m.boss&&m.hp)
 const p=point('quarry')
 if(!boss||(!p&&(!field.wild||target!==boss||!attacking)))return 'missing-BOSS'
 if(p)navigate(p,p)
 if(!secondUntil(130,()=>!boss.hp))return hero.hp?'timeout-BOSS':'died-BOSS'
 step(14)
 return ''
}
let trailCost=0,perfect='',direction='',expected='',wave=0,lead=0
function treasure(n){
 const site=field.trail.site
 pathToTrail();secondUntil(65,()=>!goal)
 if(view!=='trail')return (hero.hp?'blocked':'died')+'-to-trail'
 const t0=time
 expected=JSON.stringify(trailChoice(zone,n))
 beginTrail(n);if(field.trail.kind==='seal'&&n){step(12);lureTrail(field.trail)}
 const t=field.trail

 while(hero.hp&&t.active&&!t.cooling&&time-t0<55&&!view){
  if(t.lead&&!t.lead.hp&&!lead)lead=time-t0
  step(1)
  lowest=Math.min(lowest,hero.hp)
 }
 if(t.cooling){
  const p=t.anvils[n];navigate(p,null,true);secondUntil(20,()=>!t.active)
 }
 wave=t.pack||0
 if(!hero.hp)return 'died-trail'
 if(!t.cleared)return 'unclear-trail-'+(t.broken?'broken':'closed')+'-'+tiles(hero,t.site)+'-'+trailFoes().length
 trailCost=time-t0;perfect=Number(t.perfect)
 direction=trailMark().s===JSON.parse(expected).s&&trailMark().style===JSON.parse(expected).style?'yes':'no'
 pathToTrail()
 secondUntil(110,()=>!goal)
 if(field.wild)return target===wildLord()&&attacking?'':'lost-wild'
 if(view!=='passage'||field.ask!==point('hall'))return 'no-trail-exit-'+view+'-'+tiles(hero,site)
 crossPassage()
 if(layer!==2)return 'wrong-exit'
 return ''
}
for(const z of [${ids}])for(const j of [${models}])for(const approach of '${scenarios}'.split(',')){
 initArea(j,z)
 lowest=hero.max;trailCost=0;perfect='';direction='';expected='';wave=0;lead=0
 const initHp=hero.max
 const result=approach==='straight'?runTo('hall'):approach==='branch'?runTo('annex')||runTo('elite')||runTo('shortcut'):treasure(Number(approach))
 const arrival=time,entry=hero.hp/hero.max
 const fail=result||fight()
 console.log([z,zone.name,jobs[j],approach,fail||'ok',arrival.toFixed(1),(time-arrival).toFixed(1),time.toFixed(1),Math.floor(entry*100),Math.floor(lowest/initHp*100),hero.kills,hero.gold-1200,hero.frags,hero.bag.length,trailCost.toFixed(1),perfect,direction,wave,lead.toFixed(1)].join(','))
}
`)
