const run=require('./simulation.cjs')
run(`
function dodge(){
 const r=runArea,m=r.mark
 if(!m||m.until-time>1.9||m.until-time<.18)return
 const safe=p=>!m.cells.some(s=>keyOf(s)===keyOf(p))
 if(safe(hero)){
  auto=false;stopAttack();goal=null
  return
 }
 if(goal)return
 const spots=[]
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
  const p=atDir(hero,[x,y])
  if(!openAt(tx(p),ty(p))||!safe(p)||occupied(p,hero))continue
  const path=route(hero,p)
  if(path)spots.push([p,path.length])
 }
 spots.sort((a,b)=>a[1]-b[1])
 if(spots.length)navigate(spots[0][0])
}
for(const j of [0,1,2]){
 const stats=[]
 for(const use of [false,true]){
  reset();fresh(j,200,6)
  // Mount identical late-stage fixtures. Use normal movement and damage.
  travel(12,4,'',{stage:5,title:'天关',limit:95})
  let marked=0,dodged=0
  for(let i=0;i<2000&&!view;i++){
   const mark=runArea.mark
   if(!mark){auto=true;goal=null}
   else if(use)dodge()
   step(1)
   if(mark&&!runArea.mark&&time>=mark.until){
    marked++;if(!mark.cells.some(p=>keyOf(p)===keyOf(hero)))dodged++
   }
  }
  stats.push({use,marked,dodged,clear:!!runArea.cleared,elapsed:Math.round(time)})
 }
 console.log(jobs[j],JSON.stringify(stats))
}
`)
