// Fixed input policies and game code. No drop, accuracy or damage stubs.
const run=require('./simulation.cjs')
run(require('./battle-controls.cjs'))
run(`
function prepareRoute(j,l,k,art=false,team=false){
 fresh(j,l,11)
 hero.roaming=false;stars().mask=4095
 if(k>=0)hero.gear=slots.map((_,s)=>highModel(s,k,1+s%2,18))
 else hero.gear=fullGear(-k)
 hero.gear[0].luck=7
 for(const i of manuals[j])hero.known[i]=true
 hero.mastery.fill(3);hero.pots=[350,350,0,650,650,650]
 if(art)for(let s=0;s<6;s++){divine().seen[49+s]=1;divine().slots[s]=49+s}
 statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;travel(0)
 if(hero.lv>=400){chooseCompanion(2);ascent().gear=[3,4,5]}
 if(team)join(bots[(j+1)%3])
}
function huntTrial(j,lv,k,id){
 prepareRoute(j,lv,k,false,false)
 travel(id);auto=true
 for(let i=0;i<2400&&hero.hp&&!view;i++)step(1)
 return [hero.power,hero.kills,Math.floor(Math.max(ascent().merit,hero.xp)/2),Math.round(time),Math.round(hero.hp*100/hero.max)]
}
function challenge(j,id,dodge,art,team){
 const gate=id===0
 prepareRoute(j,id===54?400:300,id===54?7:3,art,team)
 if(gate){ascent().merit=meritGoal;assert(enterMarch(4))}
 else {
  hero.seals[id]=Date.now()+300000
  travel(id,2)
 }
 const m=mobs.find(a=>a.boss)
 for(const a of mobs)if(a!==m)unclaim(a)
 mobs=[m]
 relocate(hero,atDir(m,[1,0],j?3:1));auto=true;lockOn(m)
 let low=hero.max
 for(let n=0;n<3800&&hero.hp&&m.hp&&!view;n++){
  if(dodge)avoid(m.covered?nearest(shadesAlive(m)):m)
  step(1)
  low=Math.min(low,hero.hp)
 }
 return [!m.hp,+time.toFixed(1),Math.round(low*100/hero.max),Math.ceil(m.hp*100/m.max)]
}
function report(j,id,dodge,art,team,reps){
 reset()
 const xs=Array.from({length:reps},()=>challenge(j,id,dodge,art,team))
 const med=(k,rows=xs)=>rows.map(x=>x[k]).sort((x,y)=>x-y)[Math.floor(rows.length/2)]
 const wins=xs.filter(x=>x[0])
 console.log(jobs[j],id?zones[id].boss:'照心台',dodge?'躲':'站',art?'满':'空',team?'队':'独',wins.length+'/'+reps,med(1,wins)||'-',med(2),med(3))
}
`)
if(!process.argv.includes('--boss'))run(`
console.log('地图 职业 [战力,120秒击杀,每分历练或经验,存活秒数,余血%]')
for(const id of [45,46,48,50,52,54])for(let j=0;j<3;j++){
 reset()
 console.log(zones[id].name,jobs[j],huntTrial(j,id>=50?400:300,id>=50?6:1,id))
}
`)
if(!process.argv.includes('--fields'))run(`
console.log('职业 首领 走位 神器 队伍 胜场 胜局秒数 最低血量% 首领余血%')
for(const id of [0,54,48])for(let j=0;j<3;j++){
 const n=${Number(process.argv[2])||3}
 for(const art of [false,true])report(j,id,true,art,false,n)
 report(j,id,false,false,false,n)
 if(id)report(j,id,true,false,true,n)
}
`)

