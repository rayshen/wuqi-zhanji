// Compare the same scripted duels with a previous simulation module if supplied.
const run=require(process.argv[2]||'./simulation.cjs')
run(require('./battle-controls.cjs'))
run(`
let blows=0,lowHP=0,marks=0
const normalSwing=swing
swing=(o,...args)=>{if(o===hero)blows++;return normalSwing(o,...args)}
function mockHero(profile){
 hero.hp=hero.max=10035;hero.atk=2068
 hero.stats[0]=[1203,2068];hero.stats[3]=[520,977];hero.stats[4]=[501,917]
 hero.crit=.28;hero.drain=.16
 for(const i of manuals[0])hero.known[i]=true
 if(profile==='burst'){
  hero.mastery.fill(3);hero.luck=9
  hero.families=[0,9,9,0,6,0];hero.tides=[0,0,3]
 }
}
function bridge(profile,flags,dodge){
 fresh(0,300,11);hero.roaming=false
 quest(48).brokenFlags=flags?3:0
 travel(48)
 const m=wildLord()
 for(const a of [...mobs,...bots])if(a!==m){unclaim(a);a.present=false}
 mobs=[m];bots=[];mockHero(profile);blows=marks=0;lowHP=hero.max
 assert.equal(field.points.filter(s=>s.type==='sentry'&&s.used).length,flags?2:0)
 relocate(hero,atDir(m,[1,0]));assert.equal(tiles(hero,m),1)
 lockOn(m);auto=true
 let used=0,scar=false,last=hero.pots[0]
 for(let i=0;i<1800&&hero.hp&&m.hp&&!view;i++){
  if(dodge)avoid(m)
  step(1);lowHP=Math.min(lowHP,hero.hp)
  if(hero.pots[0]<last)used++;last=hero.pots[0]
  if(hero.wound>time&&!scar)marks++
  scar=hero.wound>time
 }
 return [m.max,m.atk,+!m.hp,blows,+time.toFixed(1),lowHP,used,marks]
}
for(const profile of ['normal','burst'])for(const flags of [false,true])for(const dodge of [false,true]){
 const rounds=Array.from({length:10},()=>bridge(profile,flags,dodge))
 const med=k=>{const a=rounds.map(x=>x[k]).sort((a,b)=>a-b);return +(0.5*(a[4]+a[5])).toFixed(2)}
 const mean=+(rounds.reduce((sum,a)=>sum+a[4],0)/rounds.length).toFixed(2)
 console.log(profile,+flags,+dodge,'HP ATK wins/10 blows time minHP pots marks',med(0),med(1),rounds.filter(a=>a[2]).length,...[3,4,5,6,7].map(med),'meanSeconds',mean,'runs',rounds.map(a=>a[4]).join(','))
}
`)
