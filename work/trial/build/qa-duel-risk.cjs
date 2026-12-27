const run=require('../simulation.cjs')
const report=run(`(()=>{
 const result={totals:[],traps:[],entries:[],route:[],double:[],detour:[],gone:[],respawn:[]}
 function quiet(id,l){travel(id,l);for(const o of [...mobs,...bots]){unclaim(o);o.present=false} mobs=[];hero.roaming=false;hero.hp=hero.max;hero.pref.potion=false}
 fresh(1)
 for(const z of zones.filter(z=>z.id))for(const l of [0,1]){
  quiet(z.id,l);if(!field.snares?.length)continue
  result.totals.push([z.name,l,field.snares.length])
  const n=field.snares.length
  for(const dest of l?['elite','hall']:['hall','annex','camp']){
   quiet(z.id,l)
   const p=point(dest)
   const cfg={name:z.name,l,dest}
   const path=runDetour=>{hero.rules.detour=runDetour;return route(hero,p,1,false,true)}
   const direct=path(false),around=path(true)
   const nearTrap=(q)=>!!q?.some(p=>field.snares.some(a=>!a.spent&&tiles(p,a)<=2))
   result.route.push({...cfg,ok:!!around&&!nearTrap(around),distance:around?.length,danger:nearTrap(direct)})
   for(const a of field.snares){
    const f=hero.hp;relocate(hero,a);roadTick()
    if(!(hero.hp<f&&a.spent))result.entries.push({...cfg,f,g:hero.hp,spent:a.spent})
    hero.hp=hero.max
   }
   relocate(hero,field.entry)
   const d=path(true)
   if(direct?.length!==d?.length)result.gone.push({...cfg,normal:direct?.length,after:d?.length})
  }
  for(let i=0;i<n;i++){
   quiet(z.id,l);hero.rules.detour=true
   const a=field.snares[i],cfg={name:z.name,l,i,x:tx(a),y:ty(a)}
   const before=hero.gold
   navigate(a,a)
   for(let t=0;t<1500&&goal&&!view;t++)step(1)
   const after=hero.gold,h=hero.hp
   result.traps.push({...cfg,ok:a.spent&&after>before&&tiles(hero,a)>=3&&tiles(hero,a)<=4&&h===hero.max,d:tiles(hero,a),spent:a.spent,view,goal:!!goal})
   breakSnare(a)
   if(hero.gold!==after)result.double.push(cfg)
   const p=square(hero)
   quiet(z.id,l);relocate(hero,p)
   const b=field.snares[i]
   breakSnare(b)
   if(hero.gold>after)result.respawn.push(cfg)
   if(after>before){
    const t=field.snares.find(o=>o!==b&&o.index<b.index)
    if(!t)continue
    relocate(hero,b);hero.rules.detour=true
    const other=point(l?'out':'hall'),q=route(hero,other,1,false,true)
    if(q?.some(p=>field.snares.some(a=>!a.spent&&tiles(a,p)<=2)))result.detour.push(cfg)
   }
  }
 }
 return result
})()`)
for(const [k,v] of Object.entries(report)){const bad=v.filter(x=>!x.ok);console.log(k,v.length,'issues',bad.length,bad.slice(0,4))}
console.log('summary',report.totals.reduce((s,r)=>s+r[2],0),report.route.filter(r=>r.danger).length)
