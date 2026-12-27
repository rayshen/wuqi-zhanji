const run=require('../simulation.cjs')
run(`
function panel(){}
function mock(j,k,t,br=0){
 const z=zones[k+37]
 fresh(j,z.lv,t||Math.max(3,z.t-1))
 hero.pots=[50,40,0,150,40,40];hero.known[manuals[j][0]]=true
 const s=tale();s.chapter=5;s.kings=[1,1];s.choices=[1,1,1];setDefaultMarks(3)
 const v=voyage();v.step=k;v.picks={4:br,10:br,16:br}
 if(k>=13)stars().mask=4095
 assert(startRiver(k))
}
function act(brief=false,verbose=false){
 const r=runArea,{mode,order}=r.c
 let last=0,react=0
 for(let count=0;count<2400&&!r.won&&!r.failed&&hero.hp;count++){
  if(view==='dial'){const i=r.angles.findIndex(a=>a!==0);turnDial(i)}
  else if(view==='local')closePanel()
  else if(view)break
  if(verbose&&count%40===0)console.log(time.toFixed(1),coords(hero),hero.hp,hero.max,'goal',goal&&coords(goal),target?.name,'hp',target?.hp,riverHint(),r.units.filter(o=>o.hp).map(m=>[m.name,coords(m),m.hp]),r.followers.map(coords))
  if(count%6===0){
   let warning=r.judgment||r.bolt||r.warning
   if(warning){
    const good=p=>r.judgment?!r.boss.king?tiles(p,warning)<=1:tiles(p,warning)>2:r.warning?!warning.cells.some(a=>tiles(a,p)===0):tiles(p,warning)>2
    if(good(hero)){stopAttack();goal=null;auto=false}
    else if(!goal){
     const opts=[]
     for(let d=1;d<=6;d++)for(const dir of dirs){const p=atDir(hero,dir,d);if(good(p)&&route(hero,p))opts.push(p)}
     if(opts.length)navigate(opts[0],null,true)
    }
   }else if(r.boss&&r.boss.riverShield&&r.open){
    if(!goal&&(mode==='tide'||r.hold===0))riverSeek(r.progress)
   }else if(r.boss||mode==='guard'){
    if(!auto||!target?.hp||r.units.some(m=>m.keeper&&m.hp)&&target?.king!=null||target?.covered)riverPursue()
   }else{
    if(!goal&&!auto&&!view){
     if(order)riverSeek(order[r.progress])
     if(mode==='mirror')riverSeek(1)
     if(mode==='choice'||mode==='clock')riverSeek(0)
     if(mode==='rescue'||mode==='storm')riverSeek(r.progress)
    }
   }
  }
  step(1)
 }
 return [r.k,jobs[job],r.c.mode,hero.gear[0].t,r.won?'won':!hero.hp?'dead':r.failed?'lost':'stall',r.progress,r.miss,time.toFixed(1),hero.hp,hero.max,50-hero.pots[0],r.evaded,r.boss?.hp,r.boss?.max,r.phase,hero.pots[3]].join(',')
}
`)
for(const k of (process.argv[2]?[+process.argv[2]]:Array.from({length:18},(_,i)=>i)))for(const j of(process.argv[3]?[+process.argv[3]]:[0,1,2])){
 run('mock('+j+','+k+','+(process.argv[4]||0)+','+(process.argv[5]||0)+')')
 console.log(run('act(false,'+(!!process.argv[6])+')'))
}
