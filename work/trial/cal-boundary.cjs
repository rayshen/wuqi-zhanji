// Offline, non-destructive calibration. No production save or APK is opened.
// Uses observable grid steps, positions, hit points and screen taps. Thresholds
// and provenance are in REVIEW.md. No safeBounds or leash() as oracle.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=fs.existsSync(path.join(__dirname,'simulation.cjs'))?__dirname:path.resolve(__dirname,'..')
const run=require(path.join(root,'simulation.cjs'))
const flags=new Set(process.argv.slice(2))
function evaluate(){
  const report={checks:[],town:{},maps:[]}
  function rule(pass,label,measured){report.checks.push({pass:!!pass,label,measured})}
  const rays=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]
  const labels=['N','NE','E','SE','S','SW','W','NW']
  const xy=p=>[tx(p),ty(p)]
  const same=(a,b)=>tx(a)===tx(b)&&ty(a)===ty(b)
  const dis=(a,b)=>Math.max(Math.abs(tx(a)-tx(b)),Math.abs(ty(a)-ty(b)))
  const offset=(a,d,k=1)=>cellAt(tx(a)+d[0]*k,ty(a)+d[1]*k)
  const walkable=p=>openAt(tx(p),ty(p))
  const clone=p=>cellAt(...xy(p))
  function crowdObjects(){
    const extras=field.crowd||field.visitors||(typeof crowd!=='undefined'?crowd:[])
    return [...new Set([...bots.filter(x=>x.present),...(Array.isArray(extras)?extras:[])])].filter(a=>a&&a.hp!==0)
  }
  function home(j=0,clear=true){
    reset();fresh(j,240,8)
    for(const i of manuals[j]) hero.known[i]=true
    travel(1);drink(3)
    if(clear){
      hero.roaming=false
      for(const o of [...mobs,...crowdObjects()]){unclaim(o);o.present=false}
      mobs=[]
    }
    return clone(hero)
  }
  const center=home(0,false),squares=[]
  report.town.center=coords(center)
  report.town.size=[field.w,field.h]
  for(let y=0;y<field.h;y++)for(let x=0;x<field.w;x++)if(sanctuary(cellAt(x,y)))squares.push([x,y])
  const X=squares.map(p=>p[0]),Y=squares.map(p=>p[1])
  const w=Math.max(...X)-Math.min(...X)+1,h=Math.max(...Y)-Math.min(...Y)+1
  report.town.safe=[w,h]
  const occ=crowdObjects(),inTown=occ.filter(a=>sanctuary(a))
  const occupiedCells=new Set(inTown.map(o=>xy(o).join(',')))
  report.town.population={town:occ.length,safe:inTown.length,unique:occupiedCells.size,names:new Set(occ.map(a=>a.name)).size,density:+(occupiedCells.size/squares.length).toFixed(3)}
  rule(sanctuary(),'回城落在保护区',coords(hero))
  rule(w===h&&w>=19&&w<=21&&w*h===squares.length,'保护区为接近十格半径的实心方形',[w,h,squares.length])
  rule(occ.length>=100&&inTown.length>=75&&occupiedCells.size>=70,'默认能聚集百人，至少七成各占不同安全格',report.town.population)
  rule(occ.length>0&&report.town.population.names===occ.length,'城内散人显示名可以独立识别',report.town.population.names)
  const startAt=new Map(inTown.map(a=>[a,clone(a)]))
  let minimum=inTown.length,clashes=0
  for(let i=0;i<12;i++){
    step(200)
    const live=crowdObjects().filter(sanctuary)
    minimum=Math.min(minimum,live.length)
    clashes+=live.length-new Set(live.map(o=>xy(o).join(','))).size
    clashes+=live.filter(a=>field.taken.get(keyOf(a))!==a).length
  }
  const moved=inTown.filter(a=>a.present&&!same(a,startAt.get(a))).length
  rule(!clashes&&minimum>=75&&moved>=10,'两分钟人群有流动，独占格有效且未整体消失',{minimum,moved,clashes})
  const routes=report.town.services=[]
  for(const s of field.points.filter(s=>s.type==='service')){
    home(0,false)
    const p=field.points.find(u=>u.name===s.name)
    navigate(p,p)
    for(let t=0;t<700&&goal&&!view;t++)step(1)
    routes.push({name:p.name,act:p.act,view,ok:view===p.act&&(p.act!=='guard'||!!defense)})
  }
  rule(routes.length>0&&routes.every(r=>r.ok),'正常人群下各服务点可走到且功能已初始化',routes.filter(r=>!r.ok))
  const bump=[]
  for(const d of rays.filter(([x,y])=>!x||!y)){
    home(0,false)
    const b=crowdObjects().find(a=>sanctuary(a)&&!sanctuary(offset(a,d))&&walkable(offset(a,d))&&!occupied(offset(a,d),hero))
    if(!b)continue
    const p=clone(b)
    relocate(hero,offset(b,d));manageBoundary()
    move.x=-d[0];move.y=-d[1];step(1)
    move.x=move.y=0;step(5)
    bump.push({from:coords(p),to:coords(b),safe:sanctuary(b)})
  }
  rule(bump.length>=3&&bump.every(m=>m.safe),'从界外反向走入，不将安全居民挤出线',bump)
  function measure(d){
    let k=0
    while(k<128&&sanctuary(offset(center,d,k)))k++
    let clear=0
    while(clear<120&&walkable(offset(center,d,k+clear))&&!sanctuary(offset(center,d,k+clear)))clear++
    return {edge:k,runway:clear}
  }
  function press(d,clean){
    const a=home(0,clean)
    move.x=d[0];move.y=d[1]
    let blocked='',seconds=0
    for(let i=0;i<125&&sanctuary();i++){
      step(1)
      if(view){blocked=view;break}
    }
    const end=clone(hero),k=dis(a,end),out=!sanctuary(end)
    seconds=+time.toFixed(2)
    move.x=move.y=0
    return {k,seconds,out,blocked,straight:same(end,offset(a,d,k))}
  }
  const paths=report.town.paths=rays.map((d,i)=>({dir:labels[i],...measure(d),clean:press(d,true),normal:press(d,false)}))
  rule(paths.every(p=>p.edge>=10&&p.edge<=11),'八向首个可战格离回城点 10～11 步',paths.map(p=>p.edge))
  rule(paths.every(p=>p.clean.out&&p.clean.straight&&p.clean.k===p.edge),'净场八向持续推杆均可直接出界',paths.map(p=>p.clean.out?p.clean.k:p.clean.blocked||'阻'+p.clean.k))
  rule(paths.filter(p=>p.normal.out).length>=6,'正常人群下八向至少六向可直接穿出',paths.map(p=>p.normal.out?p.normal.k:p.normal.blocked||'阻'+p.normal.k))
  rule(paths.every(p=>p.runway>=6)&&paths.filter((p,i)=>!(i%2)).every(p=>p.runway>=8),'四正向外留八格，斜向外留六格',paths.map(p=>p.runway))
  // Derive probes from the *observed* transition. Independent HP and action
  // assertions catch discrepancies between the safe marker and combat state.
  const fights=report.town.fights=[]
  for(let i=0;i<8;i++){
    const d=rays[i],n=paths[i].edge
    const inner=offset(center,d,n-1),outer=offset(center,d,n),beyond=offset(center,d,n+1)
    if(![inner,outer,beyond].every(walkable)){fights.push({dir:labels[i],blocked:true});continue}
    for(let j=0;j<3;j++){
      home(j,true)
      const m=bots[0]
      m.present=true;m.hp=m.max;m.ally=false;m.enemy=false;m.hold=true;m.home=clone(beyond)
      // Inside cannot initiate, regardless of which player is inside.
      relocate(hero,inner);relocate(m,beyond);manageBoundary()
      const hp=m.hp,ph=hero.hp
      lockOn(m,false);toggleAuto();step(2)
      const inside=!pk&&!attacking&&!m.enemy&&m.hp===hp&&hero.hp===ph
      stopAttack()
      relocate(hero,outer);relocate(m,inner);manageBoundary()
      lockOn(m,false);toggleAuto();step(2)
      const targetSafe=!pk&&!attacking&&!m.enemy&&m.hp===hp
      stopAttack()
      // One step on the hot side, an explicit target and Auto must deal damage.
      relocate(m,beyond);m.hp=m.max;lockOn(m,false);toggleAuto()
      for(let t=0;t<100&&m.hp===hp&&!view;t++)step(1)
      const hit=m.hp<hp
      // Force a pending projectile and a poison tick to cross the same edge.
      applyPoison(hero,m,false,120)
      fireBad(m,hero,300,'#de80ff')
      move.x=-d[0];move.y=-d[1]
      for(let t=0;t<10&&!sanctuary();t++)step(1)
      move.x=move.y=0
      // Do not allow a potion, regeneration tick or a late life drain to hide
      // damage after the crossing. Ignore damage before physically crossing.
      const crossed=sanctuary()&&same(hero,inner)
      hero.pref.potion=false
      const atEdge=hero.hp
      let minHp=atEdge
      for(let t=0;t<60;t++){step(1);minHp=Math.min(minHp,hero.hp)}
      const protectedAgain=crossed&&!auto&&!attacking&&!pk&&!m.enemy&&minHp>=atEdge&&hero.poison<=time
      relocate(hero,outer);manageBoundary();drink(3)
      const scroll=sanctuary()&&!auto&&!attacking
      home(j,true)
      relocate(hero,beyond);manageBoundary()
      const mob=borderRaider(outer)
      lockOn(mob,false);toggleAuto()
      request([3,5,13][j]);step(14)
      const noCrossPush=!sanctuary(mob)
      fights.push({dir:labels[i],job:jobs[j],inside,targetSafe,hit,protectedAgain,scroll,noCrossPush})
    }
  }
  const tested=fights.filter(p=>!p.blocked)
  rule(tested.length===24,'八向均可摆出界内、界外和外侧第二格交手',tested.length)
  for(const [name,text] of [['inside','本人在线内不出手'],['targetSafe','目标在线内不可打'],['hit','界外第一格点人追击生效'],['protectedAgain','退一步停手，跨线毒与弹道不扣血'],['scroll','城外同图用回城卷能脱离'],['noCrossPush','冲撞和气功不把敌人推入保护区']]){
    const misses=tested.filter(p=>!p[name]).map(p=>p.dir+p.job)
    rule(tested.length>0&&!misses.length,text,misses.length?misses:tested.length+' 项')
  }
  // Keep both players in a single fire wall, change inspection target mid-cast.
  home(1,true)
  const line=rays[4],a=bots[0],b=bots[1],p=offset(center,line,paths[4].edge+1)
  relocate(hero,p);manageBoundary()
  for(const [u,k] of [[a,3],[b,4]]){
    u.present=true;u.hold=true;u.hp=u.max;u.ally=u.enemy=false
    relocate(u,offset(p,line,k))
  }
  pk=true;lockOn(a,false);aim=3;aimAt(a);step(6)
  const first=a.hp<a.max&&a.enemy
  lockOn(b,false);step(20)
  rule(first&&b.hp===b.max&&!b.enemy,'界外手动火墙命中指定人，切换查看不误伤第三人',{first,hitB:b.max-b.hp})
  // A debuff can be applied before the first damage event flags a hostile.
  // Re-entering the fight should not revive a tick from a cancelled duel.
  home(2,true)
  const rival=bots[3],gate=offset(center,line,paths[4].edge)
  Object.assign(rival,{present:true,hold:true,hp:rival.max,ally:false,enemy:false})
  relocate(hero,gate);relocate(rival,offset(gate,line,2));manageBoundary()
  hero.poisonMode=2;duel(rival);request(1);step(9)
  const applied=rival.poison>time
  move.y=-1;step(1);move.y=0;step(20)
  const inside=sanctuary()&&!pk&&!attacking
  move.y=1;step(2);move.y=0
  const initial=rival.hp
  duel(rival);hero.ready=time+30;step(33)
  rule(applied&&inside&&!sanctuary()&&!rival.enemy&&rival.hp>=initial,'道士退回后再出界，未重新出招时旧毒不生效',{applied,inside,loss:initial-rival.hp})
  function terrainInfo(origin){
    // Separate flood fill; no reuse of route(), area templates or site paths.
    const w=field.w,h=field.h,dist=new Int32Array(w*h).fill(-1)
    const ok=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&!!field.floor[y*w+x]
    const start=ty(origin)*w+tx(origin)
    const queue=[start];dist[start]=0
    let left=w,right=0,top=h,bottom=0
    for(let a=0;a<queue.length;a++){
      const i=queue[a],x=i%w,y=(i/w)|0
      left=Math.min(x,left);right=Math.max(x,right)
      top=Math.min(y,top);bottom=Math.max(y,bottom)
      for(const [dx,dy] of rays){
        const X=x+dx,Y=y+dy,other=Y*w+X
        if(dist[other]===-1&&ok(X,Y)&&(!dx||!dy||ok(x,Y)&&ok(X,y))){
          dist[other]=dist[i]+1
          queue.push(other)
        }
      }
    }
    const shape=[]
    for(let y=top;y<=bottom;y++){
      let line=''
      for(let x=left;x<=right;x++)line+=dist[y*w+x]>=0?'#':'.'
      shape.push(line)
    }
    const len=o=>o?dist[ty(o)*w+tx(o)]:-1
    return {len,ok,shape:shape.join('/'),area:queue.length,box:[right-left+1,bottom-top+1]}
  }
  function lure(u,space){
    // Isolate one actual monster at home. Reposition the only prey to remove
    // chase-speed noise and compare sleep, first detection and disengagement.
    const a=clone(u.home),r=new Map()
    for(let k=1;k<=30;k++)for(let dx=-k;dx<=k;dx++)for(let dy=-k;dy<=k;dy++){
      if(Math.max(Math.abs(dx),Math.abs(dy))!==k)continue
      const p=offset(a,[dx,dy])
      if(space.len(p)<0||!walkable(p))continue
      if(!r.has(k))r.set(k,p)
      if(visibleLine(a,p)){r.set(k,p);dx=k+1;break}
    }
    let wake=0,chase=0,lost=null,clear=0
    for(const [k,p] of r){
      relocate(hero,p)
      if(!same(hero,p))continue
      Object.assign(u,{hp:u.max,awake:false,lostAt:0,returning:false,stun:0,trap:0,ready:1000,cool:1000,busy:0,tryAt:1000})
      time=5
      if(visibleLine(a,p)){clear=k;mobStep(u,.05);if(u.awake)wake=k}
      u.awake=true
      for(let n=0;n<24&&!u.returning;n++){time+=.05;refreshPursuit(u,.05)}
      if(u.returning){lost=k;break}
      chase=k
    }
    // An abandoned monster should actually return, lose its target and heal.
    let resetOK=false
    if(lost&&u.returning){
      u.hp=Math.max(1,u.max-7)
      for(let t=0;t<220&&u.returning;t++){time+=.05;refreshPursuit(u,.05)}
      resetOK=!u.returning&&!u.awake&&same(a,u)&&u.hp===u.max
    }
    return {wake,chase,lost,clear,resetOK}
  }
  function isolate(u){
    for(const a of [...bots,...mobs])if(a!==u){unclaim(a);a.present=false}
    mobs=[u];hero.roaming=false
  }
  function opening(z,j){
    reset();fresh(j,z.lv,Math.max(1,z.t-1));hero.roaming=false;stars().mask=4095
    for(const k of manuals[j])hero.known[k]=true
    travel(z.id,2)
    const lord=mobs.find(m=>m.boss),site=point('quarry')
    if(!lord)return {hit:false}
    if(site)navigate(site,site)
    else{lockOn(lord,false);toggleAuto()}
    for(let i=0;i<280&&!view&&hero.hp&&lord.hp===lord.max;i++)step(1)
    return {hit:lord.hp<lord.max,s:+time.toFixed(2),distance:dis(lord,hero),dead:hero.hp===0}
  }
  const shapes=new Map()
  for(const z of zones.filter(v=>v.id)){
    reset();fresh(1,Math.max(z.lv,180),8);hero.roaming=false;stars().mask=4095;travel(z.id)
    const terrain=terrainInfo(hero)
    const adds=mobs.filter(o=>!o.digger&&!o.elite&&!o.boss)
    const surface={box:terrain.box,area:terrain.area,gate:terrain.len(point('hall')),annex:terrain.len(point('annex')),
      adds:adds.length,density:+(100*adds.length/terrain.area).toFixed(2),entry:[],first:null}
    for(const u of adds)if(dis(hero,u)<=6)surface.entry.push([tx(u)-tx(hero),ty(u)-ty(hero)].join(','))
    surface.entry.sort()
    const first=adds.sort((a,b)=>dis(hero,a)-dis(hero,b))[0]
    if(first){isolate(first);surface.first=lure(first,terrain)}
    time=0;travel(z.id,2)
    const arena=terrainInfo(hero)
    if(!shapes.has(arena.shape))shapes.set(arena.shape,shapes.size+1)
    const boss=mobs.find(m=>m.boss)
    if(!boss){report.maps.push({id:z.id,map:z.name,surface,hall:null});continue}
    const hall={shape:shapes.get(arena.shape),box:arena.box,area:arena.area,entry:arena.len(boss),adds:mobs.length-1,
      bearing:[Math.sign(tx(hero)-tx(boss)),Math.sign(ty(hero)-ty(boss))]}
    const origin=clone(boss),reach=[]
    let adjacency=0,stab=0,ranged=0
    for(const d of rays){
      let k=0
      while(k<70){
        const p=offset(origin,d,k+1)
        if(!walkable(p)||arena.len(p)<0||!visibleLine(origin,p))break
        k++
      }
      reach.push(k)
      if(k>=1)adjacency++
      if(k>=2)stab++
      if(k>=7){
        const p=offset(origin,d,7),side=[-d[1],d[0]]
        if([-1,1].some(k=>[1,2].every(n=>{
          const q=offset(p,side,k*n)
          return walkable(q)&&arena.len(q)>=0&&visibleLine(p,q)&&visibleLine(origin,q)
        })))ranged++
      }
    }
    Object.assign(hall,{reach,adjacency,stab,ranged})
    isolate(boss)
    hall.aggro=lure(boss,arena)
    hall.escapes=reach.filter(n=>n>=hall.aggro.chase+2).length
    hall.openings=[0,1,2].map(j=>opening(z,j))
    report.maps.push({id:z.id,map:z.name,surface,hall})
  }
  const failures=(f)=>report.maps.filter(f).map(m=>m.map)
  const maps=report.maps
  const summary=report.world={maps:maps.length}
  summary.hallShapes=shapes.size
  summary.hallAreas=[...new Set(maps.map(m=>m.hall?.area))]
  summary.gates=maps.map(m=>m.surface.gate)
  summary.exitChoices=maps.map(m=>m.hall?.escapes)
  summary.hallRadii=[...new Set(maps.map(m=>m.hall?.aggro.chase))]
  summary.exteriorRadii=[...new Set(maps.map(m=>m.surface.first?.chase))]
  const hist=s=>maps.reduce((t,m)=>(t[s(m)]=(t[s(m)]||0)+1,t),{})
  summary.entryPattern=hist(m=>m.surface.entry.join('|'))
  summary.arenaAreaByShape=hist(m=>m.hall?.shape)
  const requireAll=(label,problem)=>{
    const bad=failures(problem)
    rule(!bad.length,label,bad.length?bad:maps.length+' 图')
  }
  requireAll('外围两条主要路线均可达',m=>m.surface.gate<1||m.surface.annex<1)
  requireAll('首领可达，至少两向可贴身且能隔位刺杀',m=>!m.hall||m.hall.entry<1||m.hall.adjacency<2||m.hall.stab<2)
  requireAll('首领至少两向可在七格施法并横移两步',m=>!m.hall||m.hall.ranged<2)
  requireAll('首领至少两向可沿直路脱离追击再走一格',m=>!m.hall||!m.hall.aggro.lost||m.hall.escapes<2)
  requireAll('一般首领和外围怪均能被引动并在脱战后复原',m=>!m.hall?.aggro.wake||!m.hall?.aggro.resetOK||!m.surface.first?.wake||!m.surface.first?.resetOK)
  requireAll('三职业从入口点首领后十四秒内至少一次伤害',m=>!m.hall||m.hall.openings.some(o=>!o.hit))
  // These are variety checks, not historical server values. Reclassifying a
  // single map cannot turn dozens of identical starting fights into variety.
  const countTable=t=>[Object.keys(t).length,Math.max(...Object.values(t))]
  const variety=hist(m=>m.hall?[m.hall.bearing.join(','),m.hall.entry<=8,m.hall.ranged,m.hall.escapes].join('/'):null)
  rule(shapes.size>=4&&countTable(summary.arenaAreaByShape)[1]<=maps.length/2,'首领实际地形至少四类，且没有过半地图复用一张碰撞图',countTable(summary.arenaAreaByShape))
  rule(countTable(variety)[0]>=4&&countTable(variety)[1]<=maps.length/2,'入场方向、开局射程、横移和退路组合至少四类',countTable(variety))
  rule(countTable(summary.entryPattern)[1]<maps.length*.75,'外围首屏不能四分之三以上复用同一近身刷点',countTable(summary.entryPattern))
  rule(summary.hallRadii.length>1&&summary.exteriorRadii.length>1,'首领与外围分别有多种追击尺度',[summary.hallRadii,summary.exteriorRadii])
  // Isolate every snare in a freshly loaded field. Read its observed trigger
  // area from resulting HP changes, not from the AI routing exclusion table.
  const risk=report.risk={floors:0,traps:0,paths:0,unsafeShortcuts:0,detour:[],defuse:[],trigger:[],duplicate:[],reentry:[],phantom:[]}
  for(const z of zones.filter(v=>v.id))for(const depth of [0,1]){
    reset();fresh(1,300,9);stars().mask=4095;hero.roaming=false;hero.pref.potion=false
    function bare(resetLedger=true){
      if(resetLedger)hero.mined={}
      travel(z.id,depth)
      hero.hp=hero.max
      for(const a of [...mobs,...bots]){unclaim(a);a.present=false}
      mobs=[]
      hero.rules.detour=true
    }
    bare()
    const count=field.snares?.length||0
    if(!count)continue
    const sample=z.name+(depth?' 支路':' 外围')
    risk.floors++;risk.traps+=count
    const routes=[]
    for(const k of depth?['hall','elite']:['hall','annex','camp']){
      const p=point(k)
      hero.rules.detour=false
      const direct=route(hero,p,1,false,true)
      hero.rules.detour=true
      const detour=route(hero,p,1,false,true)
      const touches=q=>q?.some(p=>field.snares.some(a=>!a.spent&&dis(a,p)<=2))
      risk.paths++
      if(touches(direct))risk.unsafeShortcuts++
      if(!detour||!direct||touches(detour))risk.detour.push([sample,k])
      routes.push([k,direct?.length])
    }
    for(const a of field.snares){
      hero.hp=hero.max
      relocate(hero,a);roadTick()
      const hit=hero.hp
      roadTick()
      if(!(hit>0&&hit<hero.max&&hero.hp===hit&&a.spent))risk.trigger.push([sample,coords(a)])
    }
    relocate(hero,field.entry)
    for(const [k,n] of routes){
      const after=route(hero,point(k),1,false,true)?.length
      if(n!==after)risk.phantom.push([sample,k,n,after])
    }
    for(let i=0;i<count;i++){
      bare()
      const a=field.snares[i],before=hero.gold
      const tag=[sample,coords(a)]
      navigate(a,a)
      for(let t=0;t<1600&&goal&&!view;t++){
        time+=.05;playerStep(.05);manageBoundary();roadTick()
      }
      const gain=hero.gold-before,near=dis(hero,a)
      if(!a.spent||near<3||near>4||hero.hp!==hero.max||gain<=0||field.snares.some(b=>b!==a&&b.spent))risk.defuse.push([...tag,near,hero.max-hero.hp,gain])
      const aimedAt=clone(hero)
      enterSite(a)
      if(hero.gold!==before+gain)risk.duplicate.push(tag)
      bare(false)
      relocate(hero,aimedAt)
      const other=field.snares.find(o=>same(a,o))
      if(other)enterSite(other)
      if(hero.gold!==before+gain)risk.reentry.push(tag)
    }
  }
  rule(risk.traps&&risk.unsafeShortcuts&&!risk.detour.length,'外围与支路的直穿和绕阵有实际区别，绕阵时主要目的地均可达',risk.detour.length?risk.detour:[risk.floors,risk.paths,risk.unsafeShortcuts])
  for(const [key,label] of [['trigger','进阵伤血且只触发一次'],['defuse','单点每座阵眼绕开其他活阵并在三四格外无伤拆除'],['duplicate','同一座阵不能重复拆取'],['reentry','重进地图不能立刻再拆同一座阵取奖励'],['phantom','清掉全图阵眼后不再绕远路']]){
    rule(risk.traps>0&&risk[key].length===0,label,risk[key].length?risk[key]:key==='phantom'?risk.paths:risk.traps)
  }
  return report
}
const report=run('('+evaluate.toString()+')()')
async function screenCheck(){
  const {chromium}=require('playwright')
  const browser=await chromium.launch({headless:true,channel:'chrome'})
  const {pathToFileURL}=require('node:url')
  const errors=[]
  report.screen=[]
  try{
    const page=await browser.newPage({hasTouch:true})
    page.on('pageerror',e=>errors.push(e.message))
    await page.route(/^https?:/,route=>route.abort())
    await page.addInitScript(()=>{
      // Freeze a real frame: targeting precision is measured separately from
      // moving-unit AI, so a missed tap is not caused by a late viewport update.
      let seed=65
      Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
      window.requestAnimationFrame=()=>0
      document.addEventListener('pointerdown',event=>{
        window.lastPointer={id:event.target.closest('button')?.id||event.target.id,x:event.clientX,y:event.clientY}
      },true)
    })
    await page.goto(pathToFileURL(path.join(root,'web/index.html')).href)
    await page.waitForSelector('#job0',{state:'attached',timeout:15000})
    for(const [width,height] of [[1080,608],[1264,560],[1252,1156]]){
      await page.setViewportSize({width,height})
      const a=await page.evaluate(()=>{
        hero=null;saves={};start(0);resize();camZone=-1;drawWorld();refresh()
        const population=field.crowd||field.visitors||(typeof crowd!=='undefined'?crowd:[])
        const players=[...new Set([...bots.filter(a=>a.present),...(Array.isArray(population)?population:[])])].filter(a=>a.hp!==0)
        const info={tiles:[+(vw/CW).toFixed(2),+(vh/CH).toFixed(2)],tilePx:[+(CW*scale).toFixed(2),+(CH*scale).toFixed(2)]}
        const size=(dx,dy)=>{
          let n=0
          while(n<90&&sanctuary(atDir(hero,[dx,dy],n)))n++
          return n-.5
        }
        info.safeCoverage=[+((size(-1,0)+size(1,0))*CW/vw).toFixed(3),+((size(0,1)+size(0,-1))*CH/vh).toFixed(3)]
        const Z=canvas.getBoundingClientRect()
        function screen(x,y){return [Z.left+(x-camX)*scale,Z.top+(y-camY)*scale]}
        function accessible(x,y){return document.elementFromPoint(...screen(x,y))===canvas}
        function projected(o){
          const pos=displayPos(o),x=pos.x,y=pos.y-unitHeight(o)*.5
          if(accessible(x,y))return {name:o.name,point:screen(x,y),act:o.act}
          if(o.npc){
            for(const offset of [22,-22]){
              if(accessible(x,y+offset))return {name:o.name,point:screen(x,y+offset),offset,act:o.act}
            }
          }
          return null
        }
        info.body=accessible(hero.x,hero.y-40)
        info.population=players.length
        const touchable=players.map(projected).filter(Boolean)
        info.touchable=touchable.length
        info.people=touchable.sort((a,b)=>a.point[0]-b.point[0])
        info.shops=npcs.map(projected).filter(Boolean)
        info.ground=[]
        for(let radius=2;radius<=6&&info.ground.length<8;radius++)for(const d of dirs){
          const p=atDir(hero,d,radius)
          if(!openAt(tx(p),ty(p))||!accessible(p.x,p.y)||info.ground.length>=8)continue
          if([...npcs,...players,...mobs].some(a=>Math.abs(p.x-a.x)<30&&p.y>a.y-85&&p.y<a.y+8))continue
          if(field.points.some(s=>Math.abs(p.x-s.x)<44&&p.y>=s.y-92&&p.y<=s.y+8))continue
          info.ground.push({where:coords(p),point:screen(p.x,p.y)})
        }
        return info
      })
      for(const [key,entries] of [['people',a.people],['shops',a.shops],['ground',a.ground]]){
        for(const candidate of entries){
          await page.evaluate(()=>{closePanel();goal=null;stopAttack();auto=false;refresh();window.lastPointer=null})
          await page.touchscreen.tap(...candidate.point)
          const after=await page.evaluate(()=>({target:target?.name,where:goal&&coords(goal),site:goal?.site?.type,npc:goal?.site?.name,view,attack:!!(attacking||pk||auto),pointer:window.lastPointer}))
          candidate.after=after
          candidate.ok=!after.attack&&(key==='people'?candidate.name===after.target:key==='shops'?candidate.name===after.npc||after.view===candidate.act||candidate.act==='map'&&after.site==='portal':candidate.where===after.where)
        }
        a[key+'Score']=[entries.filter(q=>q.ok).length,entries.length]
      }
      a.lines=await page.evaluate(()=>{
        closePanel();goal=null;stopAttack();auto=false
        const c=square(hero)
        const measure=[]
        for(const d of [[0,-1],[1,0],[0,1],[-1,0]]){
          let k=1
          while(k<90&&sanctuary(atDir(c,d,k)))k++
          const p=atDir(c,d,k-1),first=atDir(c,d,k)
          if(!openAt(tx(first),ty(first))){measure.push({blocked:true});continue}
          relocate(hero,p);manageBoundary();camZone=-1;drawWorld();refresh()
          const box=canvas.getBoundingClientRect()
          const hit=(p,height)=>document.elementFromPoint(box.left+(p.x-camX)*scale,box.top+(p.y-camY-height)*scale)
          const visible=(p,height)=>hit(p,height)===canvas
          const ready=[]
          for(let i=1;i<=8;i++){
            let side=0
            for(let delta=-1;delta<=1;delta++){
              const q=atDir(atDir(p,d,i),[-d[1],d[0]],delta)
              if(openAt(tx(q),ty(q))&&visible(q,39))side++
            }
            ready.push(side)
          }
          measure.push({blocked:false,exact:coords(hero)===coords(p),ready,me:visible(hero,40)})
        }
        return measure
      })
      report.screen.push({width,height,...a})
      const score=(m,min)=>m[1]>=min&&m[0]===m[1]
      const test=(label,pass,measured)=>report.checks.push({label:width+'×'+height+' '+label,pass,measured})
      test('本人可见，画幅可容纳近战和两侧远程',a.body&&a.tiles[0]>=18&&a.tiles[1]>=15,a.tiles)
      test('安全区至少沿一轴跨过七成画幅',Math.max(...a.safeCoverage)>=.7,a.safeCoverage)
      test('人群可单点选中',score(a.peopleScore,65),[a.peopleScore,a.touchable,a.population])
      const mistakes=[...a.people,...a.shops,...a.ground].filter(c=>c.after.attack)
      test('点选、问路和点地没有一次误攻击',mistakes.length===0,mistakes)
      test('能点开同屏服务 NPC 或前往传送阵',score(a.shopsScore,2),a.shopsScore)
      test('可见空地点按能落到指定格',score(a.groundScore,4),a.groundScore)
      test('四向临界近战格可点，各有一条四格横移视野',a.lines.every(m=>m.me&&m.ready.slice(0,4).every(v=>v>0)),a.lines.map(m=>m.ready?.join('')||'X'))
    }
    const smoke=await page.evaluate(()=>{
      const errors=[]
      let halls=0,traps=0;hero.lv=300;stars().mask=4095
      for(const z of zones.slice(1)){
        try{
          travel(z.id,2)
          camZone=-1;drawWorld();show('local');closePanel()
          relocate(hero,atDir(field.boss,[0,1],3));camZone=-1;drawWorld();halls++
          travel(z.id)
          const q=field.points.find(p=>p.type==='trap')
          if(q){
            relocate(hero,atDir(q,[0,1],3))
            camZone=-1;drawWorld();show('local');closePanel();traps++
          }
        }catch(e){errors.push(z.name+' / '+e.message)}
      }
      return {halls,traps,errors}
    })
    report.checks.push({label:'各殿、外围第一阵眼及地图面板可绘制',pass:!smoke.errors.length&&smoke.halls===report.maps.length,measured:smoke})
    report.checks.push({label:'页面未抛异常',pass:!errors.length,measured:errors})
  }finally{await browser.close()}
}
function finish(){
  if(flags.has('--json'))console.log(JSON.stringify(report,null,2))
  else{
    console.log('回城点',report.town.center,'主城',report.town.size,'保护区',report.town.safe,'人群',report.town.population)
    console.log('方向顺序 N NE E SE S SW W NW')
    if(flags.has('--maps'))for(const m of report.maps)console.log(m.map,JSON.stringify(m))
    for(const {label,pass,measured} of report.checks)console.log(pass?'OK  ':'FAIL',label,JSON.stringify(measured))
    console.log('未通过',report.checks.filter(s=>!s.pass).length,'/',report.checks.length)
  }
  if(report.checks.some(s=>!s.pass))process.exitCode=1
}
if(flags.has('--visual'))screenCheck().then(finish).catch(e=>{console.error(e.message);process.exitCode=2})
else finish()
