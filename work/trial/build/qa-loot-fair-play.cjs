const run=require('../simulation.cjs')
run(`
function until(test,sec=150){
 for(let i=0;i<sec*20&&!view&&hero.hp;i++)if(!test())step(1);else return
}
function walkPost(k){
 if(view)return
 festivalButton('post'+k,k)
 until(()=>!goal,35)
}
function autoFight(){
 if(view)return
 auto=true
 until(()=>!auto||!!runArea.result)
}
function fairRun(id,job,lv,t,d,g){
 fresh(job,lv,t)
 if(g)for(let i=0;i<2;i++)join(bots[i])
 for(const i of manuals[job])hero.known[i]=true
 beginFair(id,d)
 const r=runArea
 const mode=fairMode()
 if(mode==='escort'){
  festivalButton('followEscort',0)
  autoFight()
 }else if(mode==='mine')for(const i of [0,2,3,1,4])walkPost(i)
 else if(mode==='rescue')for(const i of [0,1,2,3])walkPost(i)
 else if(mode==='cache')walkPost(r.real)
 else if(mode==='lantern')for(const i of r.order)walkPost(i)
 else if(mode==='fire')for(const i of [0,1,2])walkPost(i)
 else if(mode==='bridge')walkPost(0)
 else if(mode==='mirror'){
  const m=r.units[r.real]
  navigate(m.home);until(()=>tiles(hero,m)<6,30)
  festivalButton('rival'+r.real,r.real)
 }else if(['twins','siege','guard'].includes(mode))autoFight()
 else if(mode==='snare'){
  navigate(fairAt(0));until(()=>!goal,20)
  const p=cellAt(26,18)
  navigate(p);until(()=>!goal,20);navigate(cellAt(26,25));until(()=>r.broken,15);autoFight()
 }else if(mode==='duel')walkPost(1)
 else if(mode==='flag'){walkPost(0);walkPost(1)}
 else if(mode==='hill'){
  for(let i=0;i<3&&!view;i++){
   const p=fairAt(i)
   walkPost(i)
   if(r.units[i].hp){lockOn(r.units[i]);auto=true;until(()=>!r.units[i].hp,15);stopAttack();auto=false}
   walkPost(i);until(()=>p.used,6)
  }
 }else if(mode==='plague'){for(let i=0;i<3;i++)walkPost(i)}
 until(()=>!!r.result)
 return [id,job,g,r.result?.win?'OK':r.result?.msg||view,Math.round(time),r.progress,r.casualties].join('/')
}
for(let j=0;j<3;j++){
 const out=[]
 for(let i=0;i<16;i++)out.push(fairRun(i,j,200,6,0,false))
 console.log(jobs[j],out.join(' '))
}
for(let j=0;j<3;j++){
 const out=[]
 for(let i=0;i<16;i++)out.push(fairRun(i,j,300,11,2,true))
 console.log(jobs[j],out.join(' '))
}
`)
