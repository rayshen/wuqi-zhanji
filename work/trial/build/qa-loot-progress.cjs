const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
function loopUntil(test,n=1200){
 for(let i=0;i<n&&hero.hp&&!view;i++){if(test())break;step(1)}
}
function useLoot(){
 for(const e of hero.bag.slice())if(e.book!=null){readVolume(e);closePanel()}
 wearBest();recycle()
}
for(let j=0;j<3;j++){
 hero=null;saves={};start(j)
 const out=[]
 for(const z of rankedAreas.slice(0,11)){
  const id=z.id
  askPortal(id);loopUntil(()=>false)
  if(!portalHere()){out.push('failed portal '+view);break}
  requestTransfer(id)
  toggleAuto();loopUntil(()=>quest().small>=5,480)
  if(!hero.hp){out.push('died '+id+' at entry '+hero.lv);break}
  useLoot()
  navigate(point('hall'),point('hall'));loopUntil(()=>false,1200)
  if(view!=='passage'){out.push('route '+id+' '+view+' '+hero.lv+' '+coords(hero));break}
  crossPassage()
  const m=mobs.find(a=>a.boss)
  if(!m){out.push('boss absent '+id);break}
  lockOn(m,false);toggleAuto();loopUntil(()=>!m.hp,1800)
  const clear=hero.hp>0&&!m.hp
  if(!clear){out.push('boss fail '+id+' LV'+hero.lv+' '+(hero.hp?'timeout':'died')+' '+Math.round(100*m.hp/m.max)+'%');break}
  step(10);travel(0)
  useLoot();claim(id)
  out.push('M'+id+' L'+hero.lv+' Q'+(quest(id).claim?1:0)+' K'+hero.kills+' G'+hero.gold+' T'+Math.round(time))
 }
 console.log(jobs[j],out.join(' / '))
}
`)
