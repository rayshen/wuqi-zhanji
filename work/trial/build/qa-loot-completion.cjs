const run=require('../simulation.cjs')
run(`
function advanceTo(test,t=100){
 for(let n=0;n<t*20&&hero.hp&&!view&&!test();n++)step(1)
}
function walkPoint(p){
 if(view||!hero.hp)return
 navigate(p,p)
 advanceTo(()=>!goal,65)
}
function prime(j,t=11,n=5){
 fresh(j,300,t)
 for(const i of manuals[j])hero.known[i]=true
 for(const b of bots.slice(0,n))join(b)
 hero.rules.detour=true
}
function bossDen(z,j){
 prime(j)
 if(z.kind==='vault'){
  travel(z.id,1)
  const e=mobs.find(m=>m.elite)
  walkPoint(point('elite'))
  if(!target)lockOn(e,false)
  toggleAuto()
  advanceTo(()=>!e.hp)
  if(!hero.hp||!unsealed(z))return ['seal',z.id,j,view]
  walkPoint(point('hall'))
  if(view!=='passage')return ['hall',z.id,j,coords(hero),view]
  crossPassage()
 }else travel(z.id,2)
 const a=mobs.find(m=>m.hp&&m.boss)
 if(!a)return ['spawn',z.id,j]
 const before=time
 walkPoint(point('quarry'))
 advanceTo(()=>!a.hp)
 if(!hero.hp||a.hp||!quest().big)return ['boss',z.id,j,hero.hp,Math.floor(a.hp/a.max*100),view]
 return ['ok',z.id,j,Math.round(time-before),500-hero.pots[0],500-hero.pots[1]]
}
for(let j=0;j<3;j++){
 const out=[]
 for(const z of zones.slice(1))out.push(bossDen(z,j))
 const sum=i=>out.filter(r=>r[0]==='ok').reduce((n,r)=>r[i]+n,0)
 console.log('den',jobs[j],out.filter(r=>r[0]==='ok').length,'red/blue/time',sum(4),sum(5),sum(3),JSON.stringify(out.filter(r=>r[0]!=='ok')))
}
for(let tier=0;tier<4;tier++){
 prime(1)
 startLodge(tier)
 const hunt=[]
 for(const ix of [2,3,1,0,4]){
  advanceTo(()=>!!mobs.find(m=>m.lair===ix&&m.hp),2)
  const a=mobs.find(m=>m.lair===ix&&m.hp)
  const p=field.points.find(s=>s.lair===ix)
  if(!a){hunt.push('empty '+ix);break}
  walkPoint(p)
  if(!target)lockOn(a,false)
  toggleAuto()
  advanceTo(()=>!a.hp,75)
  hunt.push([ix,coords(hero),a.hp===0,houseMarks()])
  if(a.hp||!hero.hp)break
 }
 console.log('lodge',tier,JSON.stringify(hunt),'stones',hero.journey.stones,'left',houseLeft(4))
}
for(let j=0;j<3;j++){
 prime(j)
 startGate()
 const out=[]
 for(let k=1;k<=5;k++){
  if(k===3){const ward=mobs.find(m=>m.ward);lockOn(ward,false)}
  toggleAuto()
  while(!view&&hero.hp){
   step(1)
   const b=runArea.mark
   if(b&&!goal&&b.cells.some(p=>keyOf(p)===keyOf(hero))){
    const pos=dirs.map(d=>atDir(hero,d,3)).find(p=>!b.cells.some(c=>keyOf(p)===keyOf(c))&&openAt(tx(p),ty(p))&&route(hero,p)?.length<=4)
    if(pos)navigate(pos)
   }else if(!auto&&!goal&&!view)toggleAuto()
  }
  out.push([k,runArea.cleared,hero.hp])
  if(!runArea.cleared)break
  if(k===5)takePrize(1)
  else startGate(true)
 }
 console.log('gate',jobs[j],JSON.stringify(out),hero.frags,hero.ore,hero.journey.escrow)
}
`)
