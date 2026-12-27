const run=require('../simulation.cjs')
run(`
for(const level of [200,300])for(const difficulty of [1,2])for(const n of [0,2,4,6]){
 reset();fresh(0,level,level===200?7:11)
 for(const i of manuals[job])hero.known[i]=true
 for(let i=0;i<n;i++)join(bots[5-i])
 beginFair(13,difficulty)
 const r=runArea
 toggleAuto()
 let roars=0,hit=0,last=0
 for(let i=0;i<2100&&!view;i++){
  if(i%5===0){
   const close=r.units.filter(m=>m.hp&&tiles(m,hero)<=3&&!(m.stun>time))
   if(canCast(6)&&close.length&&close.some(m=>tiles(m,fairAt(0))<=5)){request(6);roars++}
   if(!target){
    const list=r.units.filter(a=>a.hp).sort((a,b)=>tiles(a,fairAt(0))-tiles(b,fairAt(0)))
    if(list.length){const j=r.units.indexOf(list[0]);festivalButton('rival'+j,j)}
   }
   if(target&&tiles(hero,target)===4&&aligned(hero,target)&&canCast(8)&&time-last>1){request(8);last=time;hit++}
  }
  step(1)
 }
 console.log(level,difficulty,n,r.result?.win,r.casualties,'roar',roars,'skill',hit)
}
`)
