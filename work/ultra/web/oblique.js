'use strict'
// Keep a separate orthographic camera for the character turntable.
// World drawing and input share one perspective camera.
const Oblique=(()=>{
 const T=T3,pi=Math.PI
 const assets=new Map(),instances=new Map(),wingState=new WeakMap()
 let engine,world,stage,flat,failed=false,sceneKey=-1,place,stats={}
 const mat=(c,options={})=>new T.MeshPhongMaterial({color:c,vertexColors:true,side:T.DoubleSide,shininess:23,specular:0x423123,...options})
 const metal=mat(0xffffff),dim=mat(0xffffff,{transparent:true,opacity:.48,depthWrite:false}),sore=mat(0xffbb91,{emissive:0x8f2506})
 const bright=mat(0xffffff,{specular:0x674424,shininess:17,emissive:0x160902})
 const cloth=mat(0xffffff,{specular:0x131112,shininess:8})
 const haze=mat(0xffffff,{transparent:true,opacity:.12,depthWrite:false})
 for(const material of [metal,dim,haze,bright,cloth,sore])Finish3.finish(material,true)
 const physical=new Map()
 for(const m of [metal,dim,haze,bright,cloth,sore]){
  physical.set(m,Alloy.surface({transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,color:m.color,
   emissive:m===sore?0x9d1805:0x000000},true))
 }
 const camera=new T.OrthographicCamera(-12,12,8,-8,.1,160)
 const ray=new T.Raycaster(),displayed=new Map()
 // A giant can visually hide several cells of smaller creatures. Resolve
 // ambiguous taps against the animated mesh in the last displayed frame.
 function pickVisible(p){
  if(!active()||sceneKey!==terrainSeed)return
  ray.setFromCamera({x:p.x*2/vw-1,y:1-p.y*2/vh},Orbit.cam)
  let best=Infinity,selected
  for(const [actor,mesh] of displayed){
   if(!mesh.visible||!actor.hp||!actor.name||actor.owner)continue
   const mid=Orbit.project(displayPos(actor),actor.boss?2:1)
   if(!mid||Math.abs(mid.x-p.x)>mid.k*(actor.boss?3:2.4)+16||Math.abs(mid.y-p.y)>mid.k*(actor.boss?3.5:2.4)+10)continue
   const face=ray.intersectObject(mesh,false)[0]
   if(face&&face.distance<best){best=face.distance;selected=actor}
  }
  return selected
 }
 function scene(){
  const s=new T.Scene(),fill=new T.HemisphereLight(0xfff2df,0x9b8591,1.61)
  const sun=new T.DirectionalLight(0xffedd2,2.48),rim=new T.DirectionalLight(0xa0c3ff,1.2)
  sun.castShadow=true;rim.position.set(4,3,-6)
  sun.shadow.mapSize.set(4096,4096)
  const h=sun.shadow.camera
  Object.assign(h,{left:-19,right:19,top:19,bottom:-19,near:1,far:84});h.updateProjectionMatrix()
  sun.shadow.bias=-.000087;sun.shadow.normalBias=.014;sun.shadow.radius=2
  s.add(sun,sun.target,fill,rim)
  return {s,sun,rim,fill}
 }
 function init(){
  try{
   if(failed)return false
   if(!engine){
    engine=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
    engine.setClearColor(0,0);engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFShadowMap
    engine.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true})
    engine.domElement.addEventListener('webglcontextrestored',()=>{failed=false})
    world=scene();stage=scene()
    stage.sun.castShadow=false;stage.sun.position.set(-6,9,8);stage.fill.intensity=1.9
    const paper=document.createElement('canvas');paper.width=paper.height=96
    const g=paper.getContext('2d'),rad=g.createRadialGradient(48,48,1,48,48,48)
    rad.addColorStop(0,'#0c0605d8');rad.addColorStop(.4,'#0c060594');rad.addColorStop(1,'#0c060500')
    g.fillStyle=rad;g.fillRect(0,0,96,96)
    flat=new T.MeshBasicMaterial({map:new T.CanvasTexture(paper),transparent:true,depthWrite:false})
   }
   const limit=engine.capabilities.maxTextureSize
   const res=Math.min(limit/vw,limit/vh,Math.max(1.42,pixel))
   const w=Math.round(vw*res),h=Math.round(vh*res)
   if(engine.domElement.width!==w||engine.domElement.height!==h)engine.setSize(w,h,false)
   return true
  }catch(err){failed=true;console.error(err);return false}
 }
 function focus(x,z,scale=CW,angle=Math.asin(CH/CW),lift=0){
  const width=vw/scale,height=vh/scale
  Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
  camera.position.set(x,lift+68*Math.sin(angle),z+68*Math.cos(angle))
  camera.lookAt(x,lift,z);camera.updateProjectionMatrix()
 }
 const groundDisc=new T.PlaneGeometry(1,1)
 function acquire(list,parent,key,make,material){
  const cacheKey=(parent===world.s?'w':'p')+key
  let group=instances.get(cacheKey)
  if(!group)instances.set(cacheKey,group={all:[],used:0})
  let rig=group.all[group.used++]
  if(!rig){
   if(!assets.has(key))assets.set(key,make())
   rig=Forge3.skin(assets.get(key),material)
   group.all.push(rig)
   parent.add(rig.mesh)
  }
  const ultra=parent===world.s&&Alloy.enabled()
  rig.mesh.material=ultra?physical.get(material):material
  rig.mesh.receiveShadow=ultra
  rig.mesh.visible=true;rig.stamp=list
  return rig
 }
 function recycle(parent){
  const prefix=parent===world.s?'w':'p'
  for(const [k,pool] of instances){
   if(k[0]!==prefix)continue
   for(let i=pool.used;i<pool.all.length;i++){
    const r=pool.all[i];r.mesh.visible=false
    if(r.shadow)r.shadow.visible=false
   }
   if(pool.used)pool.idle=0
   else if((pool.idle=(pool.idle||0)+1)>90){
    for(const r of pool.all){r.mesh.removeFromParent();r.mesh.skeleton.dispose();r.shadow?.removeFromParent()}
    instances.delete(k)
    if(!instances.has((prefix==='w'?'p':'w')+k.slice(1))){
     assets.get(k.slice(1)).g.dispose();assets.delete(k.slice(1))
    }
   }
   pool.used=0
  }
 }
 const supported=()=>!runArea&&(!zone.id||zone.id===1&&(layer===0||layer===2))
 const active=()=>!!engine&&!failed&&supported()
 const canRender=()=>supported()&&init()
 function spread(o,t,angle,still){
  const d=o.arrival-o.fromTime
  const speed=still||!o.moving||o.strideAt!==o.fromTime||d<=0||o.arrival<=time?0:clamp((o.strideCells||1)/(6.15*d),0,1.15)
  let q=wingState.get(o)
  if(still||!q||q.scene!==terrainSeed||t-q.at>.4||t<q.at||Math.abs(o.x-q.x)>CW*3||Math.abs(o.y-q.y)>CH*3){
   q={at:t,scene:terrainSeed,fold:0,df:0,lag:0,dl:0,bank:0,angle}
   if(!still)wingState.set(o,q)
  }
  const da=Math.atan2(Math.sin(angle-q.angle),Math.cos(angle-q.angle))
  q.bank=clamp(q.bank+da*.58*speed,-1,1)*Math.exp((q.at-t)*5.7)
  for(let left=t-q.at;left>0;left-=.011){
   const h=Math.min(left,.011)
   q.df+=((speed-q.fold)*211-24*q.df)*h;q.fold+=q.df*h
   q.dl+=((q.fold-q.lag)*144-14*q.dl)*h;q.lag+=q.dl*h
  }
  Object.assign(q,{at:t,angle,x:o.x,y:o.y})
  return q
 }
 function add(o,x,z,yaw,size,parent,still=false,behind=false){
  const spec=Figures3.specification(o,still)
  const hit=!still&&o.hurt>time,death=still||o.hp?0:clamp((time-o.dead)/.56,0,1)
  const material=behind&&!o.boss&&o!==target?haze:behind||!still&&o.hide>time?dim:hit?sore:spec.special==='spider'||spec.citizen?cloth:o===hero||still||o.boss?bright:metal
  const r=acquire(clock,parent,JSON.stringify(spec),()=>Figures3.shape(spec),material)
  const mesh=r.mesh
  r.spec=spec
  mesh.position.set(x,.016+death*size*.22,z);mesh.rotation.order='YXZ';mesh.rotation.set(-death*1.46,yaw,death*.34)
  mesh.scale.set(size*(spec.dead?spec.boss?1.04:1.02:1),size,size*(spec.dead?1.14:1))
  mesh.castShadow=!still&&!behind&&!spec.neighbour
  Figures3.animate(r,o,clock,still)
  if(!still){
   if(!r.shadow){
    r.shadow=new T.Mesh(groundDisc,flat);r.shadow.rotation.x=-pi/2;parent.add(r.shadow)
   }
   r.shadow.visible=!behind;r.shadow.position.set(x,.022,z)
   r.shadow.scale.set(size*(spec.special?1.8:1.3),size*(spec.special?1.86:.89),1)
  }
  const garment=worn(o,1),tier=Math.max(garment?.t??(o.gear?0:o.gen||0),o.six||0)
  const permitted=still?!hideWings:!(hero.pref.clearFight&&hazards.length)&&!o.shade&&(!o.resident||o===target||o.ally||o.gen>=6)&&(!hero.pref.simple||o===hero)&&(!o.bot||hero.rules.wing&&tiles(o,hero)>2)
  if(!still&&o.hp&&material!==haze)displayed.set(o,mesh)
  if(!still&&o===hero&&o.hp)bladeRig=r
  if(!still&&spec.dead&&spec.boss&&o.hp)kingRig=r
  if(spec.dead||spec.special||spec.citizen||tier<4||!permitted||death||behind)return
  const rank=highIndex(garment)
  const palette=rank===9?[0xffb238,0xfff6ae,0x27e7ff]:rank===8?[0x841fe0,0xe7acff,0x6942db]:
    rank===7||garment?.house===1?[0x06799e,0x7dfcea,0x1464ad]:rank===6||tier===5?[0x5895fb,0xc6fcff,0x1336a3]:[0xb61b16,0xffb433,0x8f132a]
  const wings=acquire(clock,parent,'feather'+palette[0],()=>Figures3.wingMesh(palette),behind||!still&&zone.id&&(auto||attacking)?dim:bright)
  const q=spread(o,clock,yaw,still)
  const w=wings.mesh,p=wings.pose
  w.position.copy(mesh.position);w.rotation.copy(mesh.rotation);w.scale.setScalar(size);w.castShadow=false
  p.back.position.y=p.back.rest.y+r.pose.pelvis.position.y-r.pose.pelvis.rest.y
  p.back.rotation.y=r.pose.chest.rotation.y*.63
  p.back.scale.setScalar(rank>=0?.941+.031*rank:.58+.057*(tier-4))
  for(const s of [-1,1]){
   const t=clock*2.42+.069*s
   p['shoulder'+s].rotation.set(.071*q.fold,s*(.08+.124*Math.sin(t)+.254*q.fold)+q.bank*.08,s*(.12*Math.sin(t-.3)-.041*q.fold))
   p['fan'+s].rotation.set(.02,s*(.137*Math.sin(t-.52)+.157*q.lag),s*(.156*Math.sin(t-.8)-.149*q.lag)+q.bank*.101)
  }
 }
 function stageModels(choices){
  if(!init())return false
  const scale=choices[0].scale
  const tilt=.153
  const lift=(choices[0].y-vh/2)/scale/Math.cos(tilt)
  focus(0,0,scale,tilt,lift)
  for(const {o,x,yaw,size} of choices)add(o,(x-vw/2)/scale,0,yaw,size,stage.s,true)
  recycle(stage.s);engine.render(stage.s,camera)
  return true
 }
 function lineup(center,gap,y,lift){
  const scale=clamp(vh/608,1,1.32)*108
  const choices=jobs.map((_,j)=>{
   const o=roleModels[j]||{model:j,gen:[3,2,2][j]}
   const wings=Math.max(o.six||0,worn(o,1)?.t||0)>=4
   return {o,x:center+(j-1)*gap,y,scale,size:(wings?.66:1)*(chosenJob===j?1.07:1),yaw:(1-j)*.308}
  })
  if(!stageModels(choices))return false
  g.drawImage(engine.domElement,0,0,vw,vh)
  return true
 }
 function portrait(o,w,h,tier){
  const ratio=Math.min(vw/w,vh/h),s=ratio*(tier>=4?109:188)
  if(!stageModels([{o,x:vw/2,y:vh/2+ratio*(tier>=4?129:184),yaw:rotation*pi/4,size:1,scale:s}]))return false
  const factor=1/ratio
  g.drawImage(engine.domElement,(w-vw*factor)/2,(h-vh*factor)/2,vw*factor,vh*factor)
  return true
 }
 function paint(visible){
  if(!active())return false
  if(sceneKey!==terrainSeed){
   place?.dispose()
   place=Realm3.create(world,zone.id===0?'town':layer===2?'den':'mine')
   sceneKey=terrainSeed
  }
  Orbit.step(world.s)
  place.update(Orbit.pivot.x,Orbit.pivot.z)
  displayed.clear();bladeRig=kingRig=null
  for(const o of visible){
   if(!o.hp&&time-o.dead>.58)continue
   const pos=displayPos(o),feet=Orbit.project(pos),mid=Orbit.project(pos,o.boss?2:1)
   if(!mid||mid.d<1.5||mid.d>Orbit.distance+32||!Orbit.onScreen(mid,Math.min(mid.k*3.2,390)))continue
   const facing=Math.atan2(Math.cos(o.face||0)/CW,Math.sin(o.face||0)/CH)
   const caught=o!==hero&&Orbit.front(feet,o.boss?1.7:.7,o.boss?4.5:2.3)
   // Keep close scenery in the periphery but don't let a passer-by fill
   // the camera while fighting or circling through the market.
   if(o!==hero&&o!==target&&!o.boss&&mid.d<Orbit.distance*(caught?.7:.46))continue
   const size=o.model==='spider'?unitHeight(o)/37:typeof o.model==='number'?o===hero?1.44:o.npc?1.13:1.056:
    o.model==='guard'||o.model==='asura'?o.boss?2.22:unitHeight(o)/62:unitHeight(o)/54
   add(o,pos.x/CW,pos.y/CH,facing,size,world.s,false,caught)
  }
  for(const a of companions){
   const b=a.owner
   if(!b.hp||b!==hero&&!b.present||tiles(b,hero)>15)continue
   const p=displayPos(b)
   add(a,(p.x+(b===hero?-38:39))/CW,(p.y+7)/CH,pi/2-(a.face||0),.76,world.s)
  }
  recycle(world.s)
  if(Alloy.enabled())stats=Cinema.render(engine,world.s,Orbit.cam)
  else{
   engine.render(world.s,Orbit.cam)
   Horizon.backdrop()
   stats={draws:engine.info.render.calls,triangles:engine.info.render.triangles}
  }
  Object.assign(stats,{geometries:engine.info.memory.geometries,actors:visible.length})
  g.drawImage(engine.domElement,0,0,vw,vh)
  atmosphere()
  return true
 }
 let bladeRig,kingRig
 // Sample bone endpoints after skinning. The burning edge stays on the sword
 // through anticipation and follow-through, even on a diagonal movement.
 function project(bone,x,y,z){
  const v=new T.Vector3(x,y,z).applyMatrix4(bone.matrixWorld).project(Orbit.cam)
  return [(v.x+1)*vw*.5,(1-v.y)*vh*.5,v.z]
 }
 function atmosphere(){
  const shade=g.createRadialGradient(vw*.5,vh*.46,90,vw*.5,vh*.5,vw*.62)
  shade.addColorStop(0,'#22170400');shade.addColorStop(.63,'#160e030e')
  shade.addColorStop(1,layer===2?'#0a0604a8':'#140a056b')
  g.save();g.fillStyle=shade;g.fillRect(0,0,vw,vh)
  if(kingRig&&Orbit.onScreen(Orbit.project({x:kingRig.mesh.position.x*CW,y:kingRig.mesh.position.z*CH},4),210)){
   for(const s of [-1,1]){
    const jaw=kingRig.pose['jaw'+s]
    if(!jaw)continue
    for(const e of [-1,1]){
     const [x,y,d]=project(jaw,.033*e,.112,.181)
     if(d>project(jaw,0,.112,0)[2])continue
     glow(x,y,10,'#ff3208',.65);glow(x,y,3,'#ffbc3e',.94)
    }
   }
  }
  const bone=bladeRig?.pose.weapon
  if(bone&&hero.hp&&!(hero.pref.clearFight&&hazards.length)){
   const opt=bladeRig.spec,magic=opt.role===1
   const tip=magic?1.09:.14+(opt.role?1:1.17)*(1+.023*Math.min(12,opt.w))
   const [x,y]=project(bone,0,.194,0),[u,v]=project(bone,opt.role?0:.105,tip,0)
   const length=Math.hypot(u-x,v-y)
   const a=time-hero.strike,k=a<0?0:clamp(a/.085,0,1)*clamp((.465-a)/.205,0,1)
   const light=magic?'#5aceff':opt.role?'#99ffd3':'#ff5e14'
   if(magic)glow(u,v,23+6*Math.sin(clock*4),light,.77)
   else if(length>13){
    const heat=(opt.w>=4?.55:.16)+.68*k
    g.globalCompositeOperation='lighter';g.lineCap='round'
    for(let i=1;i<14;i++){
     const t=i/14,w=Math.sin(t*pi),xx=x+t*(u-x),yy=y+t*(v-y)
     glow(xx,yy,6+w*(9+16*k),light,heat*.24)
     if(i%2===0&&(k||opt.w>=4))glow(xx,yy-w*(4+5*Math.sin(clock*18+i)),7,light,heat*.38)
    }
    g.globalAlpha=Math.min(.88,heat)
    line(x,y,u,v,opt.role?'#b6fffb':'#ffee8d',1.26)
    if(k)glow(u,v,32*heat,light,.53*k)
   }
  }
  g.restore()
 }
 function symbols(o){
  if(!o.hp)return
  const p=Orbit.project(displayPos(o))
  if(!p||!Orbit.onScreen(p,200))return
  g.save();g.translate(p.x,p.y);g.scale(p.k/49,p.k/49)
  if(o.casting&&time<o.casting.t+o.casting.life&&!hero.pref.simple){
   const u=(time-o.casting.t)/o.casting.life
   glow(0,-unitHeight(o)*.56,unitHeight(o)*.47,o.casting.color,.18+.4*u)
   rune(0,0,unitHeight(o)*.52,o.casting.color)
  }
  if(o===hero&&hero.momentum)drawCharges()
  if(o.rage>time||o.poison>time||o.slow>time)sparks(0,0,o.rage>time?'#ff4722':o.poison>time?'#68ed24':'#9cf7ff',10,unitHeight(o),27)
  if(o.fire>time)sparks(0,0,'#ff681d',13,75,28)
  if(o.shield>time){ellipse(0,-43,34,52,'#68d9ff1f','#c2faff',1.3);glow(0,-43,46,'#62ddff',.19)}
  if(o.gear&&(o===hero||o===target||o.ally)&&!hero.pref.simple&&!(hero.pref.clearFight&&hazards.length)){
   aura(o,Math.max(worn(o,1)?.t||0,o.six||0))
   if(ornaments.active(o)){
    const style=zone.id?'battle':'field'
    g.save();g.beginPath();g.rect(-128,-210,256,110);g.rect(-120,-100,94,140);g.rect(26,-100,94,140);g.clip()
    ornaments.draw(o,style,false,false);g.restore()
    ornaments.draw(o,style,false,true)
   }
  }
  g.restore()
 }
 return {active,pickVisible,seen:o=>displayed.has(o),canRender,canRenderIntro:init,paint,portrait,lineup,symbols,get stats(){return stats}}
})()
