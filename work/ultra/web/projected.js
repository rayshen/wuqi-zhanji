'use strict'
// Camera-dependent overlays are rendered after the same simulation step as
// their meshes. UI hit regions are measured in stage pixels, never world cells.
const Projected=(()=>{
 const hits=[],occupied=[]
 const project=Orbit.project,seen=Orbit.onScreen
 const height=o=>typeof o.model==='number'?(o===hero?2.92:o.npc?2.25:2.1):o.boss?4.49:o.model==='spider'?1.1:unitHeight(o)/31
 function tag(p,w,h,data){hits.push({x:p.x,y:p.y,w,h,...data})}
 function ground(path,fill,stroke,width=1,close=true){
  g.beginPath()
  let n=0
  for(const p of path){
   const v=project(p,.045)
   if(!v)return
   if(n++)g.lineTo(v.x,v.y);else g.moveTo(v.x,v.y)
  }
  if(close)g.closePath()
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 function ring(p,r,c,w=2,fill=null,round=false){
  const ps=[]
  for(let j=0;j<40;j++){
   const a=j*TAU/40
   ps.push({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r*(round?CH/CW:1)})
  }
  ground(ps,fill,c,w)
 }
 function rect(x,y,w,h){return [{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}]}
 function guides(){
  if(zone.id&&(hero.grid||aim>=0)){
   const range=aim<0?2:skillSets[job][aim][5]
   for(let j=-range;j<=range;j++)for(let i=-range;i<=range;i++){
    const x=tx(hero)+i,y=ty(hero)+j,v=cellAt(x,y)
    if(!openAt(x,y)||aim>=0&&(!visibleLine(hero,v)||!job&&!aligned(hero,v)))continue
    const mark=target?.hp&&tiles(target,v)===0
    ground(rect(x*CW,y*CH,CW,CH),aim>=0?'#72eaff29':null,mark?'#ffe691b0':aim>=0?'#c2faff81':'#fff6c619',mark?2:1)
    if(!job&&second(hero,v))ground(rect(v.x-2,v.y-1.4,4,2.8),'#ffe4a552')
   }
  }
  if(target?.boss&&tiles(hero,target.home)>=leash(target)-3){
   const r=leash(target)+.5,p=target.home
   ground(rect(p.x-CW*r,p.y-CH*r,2*CW*r,2*CH*r),null,'#ffca53db',3)
  }
  if(goal){
   for(const p of (hero.path||[]).slice(-15)){
    const q=project(p,.07);if(seen(q))ellipse(q.x,q.y,5,3,'#ffe76caa','#200f03',1)
   }
   ring(goal,16+5*Math.sin(clock*8),'#fff595',2,null,true)
  }
 }
 function sites(){
  for(const p of field.points){
   if(p.used||p.openAir||p.lair!=null||['landmark','service','quarry','sentry'].includes(p.type)||tiles(p,hero)>16)continue
   const pass=isPassage(p)||p.type==='carnival',body=project(p),head=project(p,pass?2.95:1.82)
   if(!body||body.d<2.8||!head||!seen(head,140)&&!seen(body,90))continue
   const c=({portal:'#59faff',carnival:'#ffc263',hall:'#ff8846',hole:'#d6b0ff',annex:'#80c6ff'})[p.type]||siteInk[p.type]||'#ffe0a1'
   const k=clamp(body.k/50,.55,1.62)
   if(!pass)prop('sites',p.art,body.x,body.y+2,72*k,70*k)
   if(!pass){
    ring(p,46,c,1.75,c+'12',true);ring(p,40+Math.sin(clock*3)*3,c+'a0',1,null,true)
    glow(body.x,body.y,48*k,c,.4,.46)
   }
   if(!pass||body.d<Orbit.distance+1.5)for(let i=0;i<10;i++){
    const a=i*TAU/10+clock,x=p.x+43*Math.cos(a),y=p.y+29*Math.sin(a)
    const v=project({x,y}),u=project({x,y},.31+.24*Math.sin(3*a))
    if(v&&u)line(v.x,v.y,u.x,u.y,c+'b5',1.4)
   }
   const y=clamp(head.y,42,vh-53),name=p.name+(p.expires?' '+Math.ceil(p.expires-time)+'秒':'')
   const w=name.length*16+12
   if(body.d<Orbit.distance-4&&body.y>vh*.91)continue
   g.fillStyle='#160c07c6';g.fillRect(head.x-w/2,y-12,w,24)
   textAt(name,head.x,y,c,16,true)
   tag({x:head.x,y},w,28,{site:p});tag(body,86*k,35*k,{site:p,foot:true})
   occupied.push({x:head.x,y,w})
  }
 }
 function label(o){
  const me=o===hero,selected=o===target,important=selected||me||o.boss||o.ally||o.npc
  if(!o.hp||!Oblique.seen(o)||selected&&o.boss)return
  const p=displayPos(o),head=project(p,height(o)+.14),body=project(p,height(o)*.52)
  if(!head||!body||!seen(body,80)||head.d<2.25||!important&&tiles(o,hero)>(o.resident&&!hero.rules.crowdLabels?4:10))return
  let x=head.x
  const human=!o.npc&&typeof o.model==='number'
  const tint=me?'#ffec91':o.ally?'#87efff':o.npc?'#b6ff79':o.boss?'#ffab52':o.enemy?'#ff6a55':'#fff3d3'
  const desc=o.npc?'':human?Math.ceil(o.hp)+'/'+o.max+'/'+['Z','F','D'][o.model]+o.lv:o.lv+'级'
  const name=o.name+(human||o.npc?'':' '+desc)
  const w=Math.max(46,name.length*15,desc.length*7.1)
  const y=Math.min(vh-31,Math.max(head.y-8,28))
  if(o.boss&&y<82){
   const margin=vw-401-w/2
   x=clamp(x,302+w/2,margin)
   if(Math.abs(x-head.x)>12)line(x,y+4,head.x,head.y+9,'#ffc16e81',1)
  }
  if(!important&&body.d>Orbit.distance&&Math.abs(x-vw*.5)<Math.max(67,1.1*Orbit.focus/Orbit.distance)&&Math.abs(y-vh*.5)<Orbit.focus*1.9/Orbit.distance)return
  if(!important&&(head.y<66||head.y>vh-50||occupied.some(a=>Math.abs(a.x-x)<(w+a.w)*.5&&Math.abs(a.y-y)<38)))return
  if(!o.npc){
   const span=o.boss?94:me||selected?55:41,left=x-span/2
   g.fillStyle='#1d0702';g.fillRect(left-1,y-1,span+2,6)
   g.fillStyle='#730e09';g.fillRect(left,y,span,4)
   g.fillStyle=o.ally?'#20cdab':'#e22513';g.fillRect(left,y,span*o.hp/o.max,4)
   g.fillStyle='#ffb855';g.fillRect(left,y,span*o.hp/o.max,1)
  }
  const numbered=human&&(important||!o.resident||hero.rules.crowdLabels)
  if(numbered)textAt(desc,x,y-9,'#fff3d2',13,true)
  const textY=human?body.y:y-(o.npc?0:10),textX=human?body.x:x
  textAt(name,textX,textY,tint,important?16:14,true)
  occupied.push({x,y,w})
  if(!me){
   tag({x,y:y-5},w,27,{actor:o})
   tag({x:textX,y:textY},name.length*16+6,21,{actor:o})
  }
  if(selected)textAt('▼',x,y-27,tint,15,true)
  if(o.stun>time||o.trap>time)textAt(o.stun>time?'晕':'困',x+35,y+8,'#ffed6e',15,true)
  if(o.until>time)textAt(o.say,x,y-35,'#fff1c4',14,true)
  if(me&&(endings[tale().ending]?.[0]||fairTitle()))textAt(endings[tale().ending]?.[0]||fairTitle(),x,y-26,'#ffdc85',14,true)
 }
 function loot(d,picked){
  const p=project(d,.05)
  if(!seen(p,85))return
  const k=clamp(p.k/51,.62,1.46)
  g.save();g.translate(p.x,p.y);g.scale(k,k);g.translate(-d.x,-d.y)
  drawDrop(d,picked);g.restore()
  if(picked)return
  tag(p,36*k,42*k,{drop:d})
  const name=(d.e.relic?'【专属】':'')+(highIndex(d.e)>=0?gearLevel(d.e)+' ':'')+titleOf(d.e)
  const w=name.length*14+9,x=p.x
  let y=p.y+13,dir=y>vh-130?-18:18
  while(occupied.some(a=>Math.abs(y-a.y)<18&&Math.abs(x-a.x)<(a.w+w)*.5))y+=dir
  if(Math.abs(y-p.y)>28)line(p.x,p.y,x,y,'#ffe99d70',1)
  occupied.push({x,y,w})
  g.fillStyle='#110c0ab9';g.fillRect(x-w/2,y-9,w,18)
  textAt(name,x,y,d.e.relic?'#ffe441':gearColor(d.e),14,true)
  tag({x,y},w,19,{drop:d})
 }
 function warning(p){
  const f=clamp((time-p.t)/p.life,0,1),c=p.color||'#ff6c39'
  if(p.line){
   const a=Math.cos(p.ang),b=Math.sin(p.ang)
   const corner=(j,k)=>({x:p.x+p.len*j*a-p.width*k*b,y:p.y+p.len*j*b+p.width*k*a})
   ground([corner(0,1),corner(1,1),corner(1,-1),corner(0,-1)],c+'39',c,3)
   ground([corner(f,1),corner(f,-1)],null,'#ffea93',2,false)
  }else if(p.root==='spines'||p.root==='venom'){
   const spots=p.root==='spines'?p.cells:[]
   if(p.root==='venom')for(let i=-p.range;i<=p.range;i++)for(let j=-p.range;j<=p.range;j++){
    const u=atDir(p.source,[i,j])
    if(insideWarning(p,u))spots.push(u)
   }
   for(const u of spots)ground(rect(u.x-CW/2,u.y-CH/2,CW,CH),c+'36',c,2)
  }else{
   ring(p,p.r,c,3,c+'38')
   ring(p,p.r*(1-f),'#ffe9a7',2)
  }
 }
 function effectAt(f){
  const text=f.type==='text',p=project(f,text?.65:0)
  if(!seen(p,320))return
  if(f.type==='looted'){
   loot(f.drop,true)
   const u=clamp((time-f.t)/.24,0,1),a=project(displayPos(hero),.9)
   if(a&&u<1)iconDraw(iconOf(f.drop.e),p.x+(a.x-p.x)*u,p.y+(a.y-p.y)*u-25*Math.sin(u*Math.PI),32-17*u)
   return
  }
  const k=text?1:clamp(p.k/49,.35,2.1)
  const q={...f,x:0,y:0}
  if(f.to){
   const end=project(f.to)
   if(!end)return
   q.to={x:(end.x-p.x)/k,y:(end.y-p.y)/k}
  }
  if(Number.isFinite(f.ang)){
   const r=f.r||50,v=project({x:f.x+r*Math.cos(f.ang),y:f.y+r*Math.sin(f.ang)})
   if(v){
    q.ang=Math.atan2(v.y-p.y,v.x-p.x)
    if(f.type==='line')q.r=Math.hypot(v.y-p.y,v.x-p.x)/k
   }
  }
  g.save();g.translate(p.x,p.y);g.scale(k,k);drawFx(q);g.restore()
 }
 function paint(group){
  hits.length=occupied.length=0
  g.save()
  Realm3.light();guides();sites()
  for(const a of group)if(Oblique.seen(a))Oblique.symbols(a)
  for(const a of companions){
   if(!a.owner?.hp||a.owner!==hero&&!a.owner.ally)continue
   const q=displayPos(a.owner),p=project({x:q.x+(a.owner===hero?-38:39),y:q.y+7})
   if(seen(p))textAt(a.name,p.x,p.y+7,breeds[a.breed][6],12,true)
  }
  for(const f of fx)if(f.type!=='text')effectAt(f)
  group.sort((a,b)=>tiles(a,hero)-tiles(b,hero))
  for(const a of group)label(a)
  for(const d of drops)loot(d,false)
  const clear=hero.pref.clearFight&&hazards.length
  for(const f of fx)if(f.type==='text'&&(!clear||f.strong||f.str.includes('吸血')||!/^[-−+0-9]/.test(f.str)))effectAt(f)
  let threat
  for(const z of hazards){
   warning(z)
   if(clear&&(!threat||z.t+z.life<threat.t+threat.life)&&insideWarning(z,hero)&&visibleLine(z.source,hero))threat=z
  }
  if(threat){
   const action=threat.line?'横移':threat.root==='spines'?'离开黄格':threat.root==='venom'?'避开毒幕':'出圈'
   textAt(action+'　'+Math.max(0,threat.t+threat.life-time).toFixed(1)+' 秒',vw/2,105,'#ffe79b',21,true)
  }
  g.restore()
 }
 function tap(e,thumb){
  const q=Orbit.screen(e),p=Orbit.unproject(q)
  const under=hits.filter(a=>Math.abs(a.x-q.x)<a.w*.5&&Math.abs(a.y-q.y)<a.h*.5)
  const mesh=Oblique.pickVisible(q)
  if(aim>=0){if(p||mesh)aimAt(mesh||p);refresh();return}
  const drop=under.find(h=>h.drop&&drops.includes(h.drop))?.drop
  if(drop)return approachDrop(drop)
  const sign=under.find(h=>h.site&&!h.foot)
  if(sign)return navigate(sign.site,sign.site)
  const actor=under.find(h=>h.actor?.hp)?.actor||mesh
  if(actor===hero)return show('gear')
  if(actor)return interactWithUnit(actor)
  const site=under.find(h=>h.site)?.site
  if(site)return navigate(site,site)
  if(!p||thumb)return
  if(tapTrail(p))return
  navigate(p,null,false,!!(zone.id&&target&&tiles(hero,p)<=6))
 }
 return {paint,tap}
})()
