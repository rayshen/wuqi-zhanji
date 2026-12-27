const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++)for(const obj of ['base','beyond','fused']){
 const out=[]
 for(const id of [35,36,44,45,48,49,50,53,54]){
  fresh(j,300,11)
  stars().mask=4095
  for(const i of manuals[j])hero.known[i]=true
  tale().chapter=5;setSeals(2)
  if(obj!=='base'){
   hero.gear.forEach((e,i)=>Object.assign(e,{roll:21,realm:i<6?4:5,house:i%2?1:2,tide:i%3}))
   if(obj==='fused')hero.gear.forEach((e,i)=>Object.assign(e,i?{plus:9}:{plus:9,edge:7,luck:7}))
   statLine(hero)
  }
  hero.roaming=false;hero.seals[id]=Date.now()+500000;travel(id,2);hero.hp=hero.max
  const m=mobs.find(a=>a.boss)
  lockOn(m,false);toggleAuto();const start=hero.pots[0]
  for(let i=0;i<2500&&!view&&hero.hp&&m.hp;i++)step(1)
  out.push([id,!m.hp?'W':hero.hp?'S':'D',time.toFixed(0),start-hero.pots[0]+(!m.hp?4:0),Math.round(100*m.hp/m.max)].join('/'))
 }
 console.log(j,obj,hero.atk,hero.max,hero.power,'crit',hero.crit.toFixed(2),out.join(' '))
}
`)
