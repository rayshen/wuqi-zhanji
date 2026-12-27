const run=require('../simulation.cjs')
run(`
function panel(){}
function until(test,sec=160){
 for(let i=0;i<sec*20&&!view&&hero.hp;i++)if(!test())step(1);else break
}
function postClick(k){
 if(view||!fairAt(k)||fairAt(k).used)return
 festivalButton('post'+k,k)
 until(()=>!goal,35)
}
function gotoCell(x,y){
 if(view)return
 navigate(cellAt(x,y));until(()=>!goal,19)
}
function autoFight(test=()=>!!runArea.result,sec=140){
 if(view)return
 if(!auto)toggleAuto()
 until(test,sec)
}
function getBoxes(){
 const r=runArea
 for(let i=0;i<15&&!view;i++){
  const hint=fairHint().split(' · ').at(-1)
  const want=r.posts.find(p=>{
   if(p.used)return false
   const h=tiles(p,hero)<3?'就在附近':(tx(p)===tx(hero)?'':p.x>hero.x?'东':'西')+(ty(p)===ty(hero)?'':p.y>hero.y?'南':'北')+(r.diff===2?'':' '+tiles(hero,p)+' 格')
   return h===hint
  })
  if(!want)throw Error('UI clue '+hint)
  postClick(want.order)
 }
}
function crossBridge(){
 const r=runArea
 for(let i=0;i<3&&!view;i++){
  const b=r.bolts[i]
  gotoCell(b.x-3,21)
  until(()=>b.at-time>2.15,5)
  postClick(i+1)
  gotoCell(b.x+3,21)
 }
 postClick(0)
}
function exercise(id,job,lv,t,d,g){
 fresh(job,lv,t)
 if(g)for(let i=0;i<g;i++)join(bots[i])
 for(const i of manuals[job])hero.known[i]=true
 festivalButton('fair'+id,id);festivalButton('diff'+d,d)
 festivalButton('startFair',0);until(()=>view==='festivals',8)
 if(!nearCarnival()||view!=='festivals')throw Error('entrance failed')
 festivalButton('startFair',0)
 const r=runArea
 const mode=fairMode()
 if(mode==='escort'){
  festivalButton('followEscort',0)
  autoFight()
 }else if(mode==='mine')for(const i of [0,2,3,1,4])postClick(i)
 else if(mode==='rescue')for(const i of [0,1,2,3])postClick(i)
 else if(mode==='cache')getBoxes()
 else if(mode==='lantern')for(let k=0;k<4;k++)postClick(r.posts.findIndex(p=>fairHint().includes(p.name)))
 else if(mode==='fire')for(const i of [0,1,2])postClick(i)
 else if(mode==='bridge')crossBridge()
 else if(mode==='mirror'){
  const index=r.units.findIndex(m=>fairHint().includes(coords(m.home)))
  festivalButton('rival'+index,index)
 }else if(['twins','siege','guard'].includes(mode))autoFight()
 else if(mode==='snare'){
  postClick(0)
  gotoCell(26,18);gotoCell(26,25);until(()=>r.broken,9);autoFight()
 }else if(mode==='duel')postClick(1)
 else if(mode==='flag'){
  postClick(0)
  if(d>0)autoFight(()=>r.units.filter(m=>!m.hp).length>=[0,1,3][d],48)
  postClick(1)
 }
 else if(mode==='hill'){
  for(let i=0;i<3&&!view;i++){
   const p=fairAt(i)
   postClick(i)
   if(r.units[i].hp){festivalButton('rival'+i,i);until(()=>!r.units[i].hp,15);if(auto)toggleAuto()}
   postClick(i);until(()=>p.used,6)
  }
 }else if(mode==='plague'){for(let i=0;i<3;i++)postClick(i)}
 until(()=>!!r.result)
 return [id,job,d,g,r.result?.win?'OK':r.result?.msg||view,Math.round(time),r.progress,r.casualties,r.broken?'Y':'-',r.followers?.map(a=>coords(a)).join(':')||''].join('/')
}
for(let d=0;d<3;d++)for(let j=0;j<3;j++){
 const out=[]
 for(let i=0;i<16;i++)out.push(exercise(i,j,d<2?200:300,d<2?7:11,d,d===2?2:0))
 console.log(jobs[j],out.join(' '))
}
`)
