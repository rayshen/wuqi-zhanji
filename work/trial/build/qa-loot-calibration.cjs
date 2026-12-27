const run=require('../simulation.cjs')
run(`
function ratio(stat){
 let [a,b]=hero.stats[stat]
 return Math.round(100*(b*hero.luck/9+(a+b)*.5*(1-hero.luck/9)))/100
}
function compact(v){return Math.round(v*10)/10}
function compareLuck(){
 fresh(0,240,9)
 hero.gear[0].luck=7;hero.gear[16].ring=5;statLine(hero)
 const w=item(0,9,9);hero.bag=[w];nextUpgrade()
 const before=[hero.luck,hero.stats[0],ratio(0)],offered=[better(w),upgrade===w]
 wearBest()
 console.log('Luck loss test before,offered,worn,after',before,offered,hero.gear[0]===w,hero.luck,hero.stats[0],ratio(0))
 for(const t of [7,11]){
  fresh(0,t===7?200:300,t);const base=hero.atk
  hero.gear[0].edge=7;statLine(hero);const edge=hero.atk-base
  hero.gear[0].edge=0;hero.gear[0].plus=9;statLine(hero)
  console.log('upper base +7 edge +9 forge',base,edge,hero.atk-base)
 }
}
const pathSize=(o,p,reach=1)=>route(o,p,reach,false,true)?.length??-1
const count=(a,f)=>a.filter(f).length
const short=h=>[Math.min(...h),h.slice().sort((a,b)=>a-b)[Math.floor(h.length/2)],Math.max(...h)]
function routeCheck(z,l,site,start){
 reset();fresh(0,z.lv,Math.max(0,z.t-1))
 travel(z.id,l)
 const p=point(site),f=field,m=mobs.find(m=>m.elite),units=mobs.filter(a=>!a.boss&&!a.elite)
 const here=f.entry,size=pathSize(here,p),camp=point('camp'),ore=field.points.filter(s=>s.type==='ore')
 const hops=route(here,p,1,false,true).reverse()
 const aggro=units.filter(a=>hops.some(h=>tiles(h,a)<=4&&visibleLine(h,a))).length
 let blank=0,max=0
 for(const h of hops){
  if(units.some(a=>tiles(h,a)<=6&&visibleLine(h,a))||field.points.some(a=>tiles(h,a)<=6))blank=0
  else max=Math.max(max,++blank)
 }
 const row={id:z.id,n:areaName(),w:f.w,h:f.h,d:f.floor.reduce((s,v)=>s+v),site,rooms:f.rooms.length,units:units.length,aggro,blank:max,
  dCamp:camp?pathSize(here,camp):0,campExtra:camp?pathSize(here,camp,0)+pathSize(camp,p)-size:0,
  ore:ore.length,dOre:ore.length?Math.min(...ore.map(s=>pathSize(here,s))):0,
  size,exit:l===1?pathSize(p,point('hall')):0,opens:mobs.filter(a=>tiles(here,a)<=4).length}
 const t=time
 let minHP=hero.hp,hit=0
 navigate(p,p)
 while(!view&&goal&&hero.hp&&time-t<110){
  step(1)
  minHP=Math.min(minHP,hero.hp)
  if(hero.lastDamage)hit=1
 }
 row.t=compact(time-t);row.left=tiles(hero,p);row.status=!hero.hp?'dead':row.left<=2?'ok':view||'block'
 row.mhp=compact(minHP/hero.max*100);row.pot=500-hero.pots[0];row.hit=hit
 return row
}
function allMapCheck(){
 const rows=[],hall=[],unique=new Map()
 for(const z of zones.slice(1)){
  rows.push(routeCheck(z,0,'hall'));rows.push(routeCheck(z,0,'annex'));rows.push(routeCheck(z,1,'elite'))
  if(z.id===1)rows.push(routeCheck(z,3,'elite'))
  reset();fresh(0,z.lv,Math.max(0,z.t-1));travel(z.id,2)
  const q=field,chief=mobs.find(m=>m.boss),a=pathSize(q.entry,chief,0)
  const topology=q.w+'-'+q.h+'-'+q.floor.toString()+'-'+keyOf(q.entry)+'-'+keyOf(q.boss)+'-'+keyOf(point('out'))
  if(!unique.has(topology))unique.set(topology,[])
  unique.get(topology).push(z.id)
  const r={id:z.id,w:q.w,h:q.h,d:q.floor.reduce((s,v)=>s+v),a,n:mobs.length-1,first:mobs.filter(m=>tiles(hero,m)<=(m.boss?6:4)&&visibleLine(hero,m)).length,exit:pathSize(q.entry,point('out')),leash:leash(chief)}
  step(60)
  r.after3s=mobs.filter(m=>m.awake).length;r.damage=Math.round(100-hero.hp/hero.max*100)
  hall.push(r)
 }
 console.log('Counts of hall layouts',Array.from(unique.values()).map(v=>v.length), 'hall stats(min,median,max)',...['d','a','n','first','exit','leash','after3s','damage'].map(k=>[k,...short(hall.map(r=>r[k]))]))
 for(const site of ['hall','annex','elite']){
  const all=rows.filter(x=>x.site===site&&x.n!=='尸王旧窟')
  console.log(site,'n',all.length,'success',all.filter(r=>r.status==='ok').length,'min/median/max',...['d','rooms','units','size','aggro','blank','dCamp','campExtra','exit','t','pot','mhp'].map(k=>[k,...short(all.map(r=>r[k]))]),'zero aggro',all.filter(r=>r.aggro===0).map(r=>r.id),'fail',all.filter(r=>r.status!=='ok').map(r=>r.id))
 }
 console.log(Object.keys(rows[0]).join(','))
 for(const r of rows)console.log(Object.values(r).join(','))
}
function trialCheck(){
 fresh(0,220,8);startGate()
 for(let i=0;i<gates.length;i++){
  const q=field
  console.log('gate',i+1,q.w,q.h,q.floor.reduce((s,v)=>s+v),mobs.map(a=>pathSize(hero,a,0)).join('/'))
  if(i<4){finishGate(true);startGate(true)}
 }
 travel(0)
 for(let i=0;i<lodges.length;i++){
  startLodge(i)
  console.log('house',i,field.w,field.h,field.floor.reduce((s,v)=>s+v),field.points.map(p=>pathSize(hero,p)).join('/'),mobs.map(a=>pathSize(hero,a,0)).join('/'))
 }
 travel(0);enterYard()
 const c0=yardCenter(0),rooms=arenas.map((a,i)=>yardCenter(i))
 console.log('yard',field.w,field.h,field.floor.reduce((s,v)=>s+v),'per-room center to edge',pathSize(c0,atDir(c0,[11,9]),0),'room accessible from room zero',rooms.filter(p=>pathSize(c0,p,0)>=0).length)
 leaveYard()
 for(let i=0;i<contracts.length;i++){
  beginFair(i,2)
  const r=runArea
  console.log('event',i,r.title,field.w,field.h,field.floor.reduce((s,v)=>s+v),r.posts.map(p=>pathSize(hero,p)).join('/'),r.units.map(a=>pathSize(hero,a,0)).join('/'),r.until-time)
  travel(0)
 }
 console.log('defense lengths',trails.map(t=>compact(t.length)),'wave travel time',waves.map(w=>compact(trails[0].length/w[4])))
}
compareLuck()
trialCheck()
allMapCheck()
`)
