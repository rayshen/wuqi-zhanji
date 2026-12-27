const run=require('../simulation.cjs')
run(`
function looper(limit=60,dt=.05){
 for(let i=0;i<limit/dt&&!view&&goal&&hero.hp;i++){advance(dt*1000);update(dt)}
}
const profile={layers:0,all:0,actual:0,direct:0,routeLost:[],riskRoute:[],missing:[],broken:0,fails:[],gold:0,risks:[],loopRisk:[],used:0}
for(const z of zones.slice(1)){
 for(const l of [0,1]){
  reset();fresh(0,z.lv,Math.max(0,z.t-1));travel(z.id,l)
  const risk=field.risk,all=field.snares||[]
  profile.all+=all.length
  if(all.length)profile.layers++
  for(const p of field.points){
   let reach=p.type==='trap'?4:1
   const label=z.id+'-'+l+'-'+p.type+'-'+coords(p)
   hero.rules.detour=false
   const direct=route(hero,p,reach,false,true)
   if(!direct)profile.missing.push(label)
   else if(!['trap','out','camp','ore'].includes(p.type)&&direct.some(q=>risk.has(keyOf(q))))profile.direct++
   hero.rules.detour=true
   const path=route(hero,p,reach,false,true)
   if(!path)profile.routeLost.push(label)
   else if(path.some(q=>risk.has(keyOf(q))))profile.riskRoute.push(label)
  }
  if(!all.length)continue
  for(const site of l?['elite','hall']:['hall','annex']){
   travel(z.id,l)
   const p=point(site),t=time
   hero.rules.detour=true;navigate(p,p);looper(90)
   const label=z.id+'-'+l+'-'+site
   if(!hero.hp||tiles(hero,p)>2)profile.fails.push(label+' '+coords(hero)+' '+view)
   if(field.snares.some(a=>a.spent))profile.risks.push(label)
   profile.actual++
  }
  travel(z.id,l)
  const sorted=field.snares.slice().sort((a,b)=>tiles(hero,a)-tiles(hero,b))
  const s=sorted[0],g=hero.gold,t=time
  hero.rules.detour=true
  navigate(s,s);looper()
  if(s.spent&&hero.gold>g)profile.broken++
  else profile.fails.push(z.id+'-'+l+'-nearbytrap-'+coords(hero))
  profile.gold+=hero.gold-g
  if(s.spent&&field.risk.has(keyOf(s)))profile.used++
  if(z.id>=15)profile.loopRisk.push([z.id,l,compact(time-t),hero.gold-g,hero.frags,hero.ore,hero.pages])
 }
}
function compact(n){return Math.round(n*100)/100}
profile.loopRisk.sort((a,b)=>a[2]-b[2]);profile.loopRisk=profile.loopRisk.slice(0,8)
console.log(JSON.stringify(profile))
`)
