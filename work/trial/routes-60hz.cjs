const run=require('./simulation.cjs')
run(`
function med(a){return a.sort((x,y)=>x-y)[Math.floor(a.length/2)]}
function compact(v){return Math.round(v*10)/10}
for(let j=0;j<3;j++){
 const tests=[]
 for(const z of zones.slice(1)){
  for(const [l,key] of [[0,'hall'],[0,'annex'],[1,'elite']]){
   reset();fresh(j,z.lv,Math.max(0,z.t-1))
   stars().mask=4095;travel(z.id,l)
   const p=point(key),h=hero
   const t=time
   let min=1
   navigate(p,p)
   while(!view&&goal&&h.hp&&time-t<120){
    advance(1000/60);update(1/60);min=Math.min(min,h.hp/h.max)
   }
   tests.push({zone:z.id,key,arrive:!!h.hp&&(p.openAir?target===wildLord()&&attacking&&tiles(h,p)<=6:tiles(h,p)<=2),sec:compact(time-t),minhp:compact(min*100),red:500-h.pots[0]})
  }
 }
 console.log('job',jobs[j])
 for(const k of ['hall','annex','elite']){
  const a=tests.filter(r=>r.key===k)
  const stats=k=>[Math.min(...a.map(r=>r[k])),med(a.map(r=>r[k])),Math.max(...a.map(r=>r[k]))]
  console.log(k,'time',stats('sec'),'hp min',stats('minhp'),'red',a.reduce((s,r)=>r.red+s,0),'not arrived',a.filter(r=>!r.arrive).map(r=>r.zone))
 }
}
`)
