const run=require('./simulation.cjs')
run(`
function make(j,lv,t){
 reset();fresh(j,lv,t)
 hero.roaming=false;hero.pref.recycle=true;hero.rules.hp=55
 hero.known[manuals[j][0]]=true
 if(lv>=150)hero.known[manuals[j][1]]=true
 for(const e of hero.gear)e.house=e.s%2?1:2
 statLine(hero);hero.hp=hero.max
 advance(700000-Date.now())
}
function earn(j,lv,t,id,l=0){
 make(j,lv,t);travel(id,l);let s=hero.max,c=mobs.length
 let before=hero.pots[0],min=hero.hp
 let total=0;auto=true
 for(let n=0;n<1200&&hero.hp&&!view;n++){
   step(1);min=Math.min(min,hero.hp)
 }
 for(let i=lv;i<hero.lv;i++)total+=needXp(i)
 console.log([jobs[j],lv,t,s,areaName(),c,hero.kills,total+hero.xp,hero.lv,before-hero.pots[0],min,Math.round(time),view||'-'].join(' '))
}
function check(j,lv,t,id,boss){
 make(j,lv,t);stars().mask=4095;hero.seals[id]=Date.now()+300000
 travel(id,2);const m=mobs.find(m=>!!m.boss===boss)
 for(const a of mobs)if(a!==m)unclaim(a)
 mobs=[m];relocate(hero,atDir(m,[1,0]));const s=hero.max
 auto=true;lockOn(m)
 for(let n=0;n<1200&&hero.hp&&m.hp&&!view;n++)step(1)
 console.log([jobs[j],lv,t,s,m.name,m.lv,m.max,m.atk,hero.atk,hero.hp>0?m.hp?'T':'win':'dead',time.toFixed(2),m.turn,m.hp,hero.hp].join(' '))
}
`)
run(`
console.log('Class lv kit HP area population kills XP endLevel netPotionsUsed minHP seconds view')
for(const j of [0,1,2]){
 for(const [lv,t] of [[146,6],[250,9]]){
  make(j,lv,t)
  const targetMap=bestGround().id
  for(const id of lv===146?[8,25]:[16,43])earn(j,lv,t,id)
  earn(j,lv,t,targetMap,groundLayer)
 }
}
console.log('Class lv kit HP foe lv HP attack playerAttack result sec casts remainingEnemyHP remainingPlayerHP')
for(const j of [0,1,2])for(const [lv,t] of [[146,6],[300,10],[300,11]])for(const boss of [false,true])check(j,lv,t,36,boss)
`)
