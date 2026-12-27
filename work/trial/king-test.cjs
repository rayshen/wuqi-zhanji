const run=require("./simulation.cjs")
run(`
for(const [lvl,t] of [[200,6],[220,6],[300,11]]){
 for(let j=0;j<3;j++){
  for(let n=3;n<5;n++){
   if(t<0){hero=null;saves={};start(j)}else {fresh(j,lvl,t);for(const i of manuals[j])hero.known[i]=true}
   const s=tale();s.chapter=4;s.choices=[1,1,1];s.kings=[1,1];setDefaultMarks(3)
   beginTale(n,true);taleTarget(0)
   const r=runArea
   let prev=null,tries=0,safe=0,until=0
   for(let i=0;i<2400&&!r.won&&hero.hp;i++){
    if(r.judgment){
      const q=r.judgment
      if(prev!==q){
       prev=q;tries++
       until=time+.2
      }
      if(time>=until){
       const good=n===3?tiles(hero,q)<=1:tiles(hero,q)>2
       if(!good&&!goal){
        const options=n===3?[q,...dirs.map(d=>atDir(q,d))]:dirs.map(d=>atDir(q,d,4))
        for(const a of options)if(openAt(tx(a),ty(a))&&route(hero,a)){
         navigate(a,null,true)
         if(goal)break
        }
       }
       if(good||!goal){
        stopAttack();goal=null;auto=false
       }
      }
    }else{
      if(prev){
        if(n===3?tiles(hero,prev)<=1:tiles(hero,prev)>2)safe++
        prev=null
      }
      if(!target?.hp||!auto||r.units.some(m=>m.keeper&&m.hp)&&target?.king!=null)taleTarget(0)
    }
    step(1)
   }
   assert(r.won);console.log("manual hard",lvl,j,n,r.won?'win':hero.hp?'stall':'dead',time.toFixed(1),'dodged '+safe+'/'+tries)
  }
 }
}
`)
