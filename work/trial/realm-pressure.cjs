// Deterministic PvE probe. Compare a standard kit and a strong warrior,
// one fresh fight at a time. No access to live device data or saved games.
const run=require('./simulation.cjs')
run(`
const originalSwing=swing,regularHurt=hurt
let countHits=0,totalIn=0
swing=function(o,...args){if(o===hero)countHits++;return originalSwing(o,...args)}
hurt=function(o,...args){const n=regularHurt(o,...args);if(o===hero)totalIn+=n||0;return n}
function samplePressure(id,l,profile,i){
 fresh(0,300,11);hero.roaming=false;travel(id,l)
 const m=l===2?mobs.find(x=>x.boss):l===1?mobs.find(x=>x.elite):mobs.filter(x=>!x.boss&&!x.elite)[i%mobs.filter(x=>!x.boss&&!x.elite).length]
 for(const a of [...mobs,...bots])if(a!==m){unclaim(a);a.present=false}
 mobs=[m];bots=[];hero.pref.potion=false;hero.rules.hp=0
 const dir=dirs.find(v=>stepOK(tx(m),ty(m),...v))
 assert(dir);relocate(hero,atDir(m,dir));assert.equal(tiles(hero,m),1)
 // Match the observed attack, health and defences. Keep generated crit/drain,
 // no artifacts, stat potions, or set strikes. Full cooldowns on pull.
 if(profile!=='base'){
  hero.stats[0]=[1203,2068];hero.stats[3]=[520,977];hero.stats[4]=[501,917]
  hero.atk=2068;hero.max=hero.hp=10035
 }
 for(const s of manuals[0])hero.known[s]=true
 if(profile==='trained'){hero.mastery.fill(3);hero.luck=9}
 hero.autoSword.fill(profile!=='basic')
 countHits=totalIn=0
 const startTime=time
 lockOn(m);auto=true
 for(let k=0;k<1500&&hero.hp&&m.hp&&!view;k++)step(1)
 return {hp:m.max,atk:m.atk,hits:countHits,dead:!m.hp,incoming:totalIn,sec:+(time-startTime).toFixed(2)}
}
for(const l of [0,1,2])for(const id of [45,46,47,48,49]){
 for(const profile of l?['geared']:['base','basic','geared','trained']){
  const arr=Array.from({length:l?6:20},(_,i)=>samplePressure(id,l,profile,i))
  const kills=arr.filter(a=>a.dead)
  const col=k=>kills.map(x=>x[k]).sort((a,b)=>a-b)
  const median=k=>col(k)[Math.floor(kills.length/2)]??'—'
  console.log(zones[id].name,l,profile,...['hp','hits','sec','incoming'].map(median),'won',kills.length,'<=2',kills.filter(x=>x.hits<=2).length)
 }
}
`)
