'use strict'
const Realm3=(()=>{
 const T=T3
 function create(lights,kind){
  const {s,sun,rim,fill}=lights
  const root=new T.Group(),cleanup=new Set()
  s.add(root)
  const town=kind==='town',den=kind==='den'
  const keep=v=>{cleanup.add(v);return v}
  const ground=new T.PlaneGeometry(1,1)
  keep(ground)
  function floor(source,w,h,x,z,y,tint,tile=0){
   const map=keep(new T.CanvasTexture(source))
   map.colorSpace=T.SRGBColorSpace
   if(tile){
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/tile,h/tile)
   }
   map.anisotropy=4
   const material=keep(new T.MeshLambertMaterial({map,color:tint,transparent:!tile,depthWrite:!!tile}))
   const a=new T.Mesh(ground,material)
   a.position.set(x,y,z);a.rotation.x=-Math.PI/2;a.scale.set(w,h,1)
   a.receiveShadow=true;root.add(a)
   return a
  }
  function canvas(w){
   const im=document.createElement('canvas');im.width=im.height=w;return im
  }
  const tex=canvas(1024),ctx=tex.getContext('2d')
  ctx.fillStyle=paving(town?3:den?1:3,512,512)
  ctx.fillRect(0,0,1024,1024)
  floor(tex,field.w+32,field.h+32,field.w/2,field.h/2,0,town?0xd9c6b5:den?0x918f85:0xc4c9be,den?8:13)
  if(town){
   const disc=canvas(1254),c=disc.getContext('2d')
   c.beginPath();c.arc(627,627,612,0,Math.PI*2);c.clip();c.drawImage(images.plaza14,0,0)
   floor(disc,22.4,22.4,townX+.5,townY+.5,.009,0xe7d7c6)
  }
  fill.color.set(den?0xa9bace:0xfff2df);fill.intensity=den?1.24:1.61
  sun.color.set(den?0xffe19d:town?0xffe5b9:0xfff4df);sun.intensity=den?1.74:2.26
  rim.color.set(den?0x83aeff:0xadcbff);rim.intensity=den?1.67:1.07
  if(den){
   const im=canvas(1024),p=im.getContext('2d')
   p.translate(512,512)
   p.beginPath();p.arc(0,0,502,0,Math.PI*2);p.clip()
   p.drawImage(images.tile14,633,9,612,612,-511,-511,1022,1022)
   p.fillStyle='#1f17162c';p.fillRect(-512,-512,1024,1024)
   for(const r of [502,495,449,443,411,319,311,195,183]){
    p.lineWidth=r===495?14:4;p.strokeStyle='#906644';p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.stroke()
   }
   for(let i=0;i<32;i++){
    p.rotate(Math.PI/16)
    p.strokeStyle='#b6834e';p.lineWidth=6;p.beginPath()
    p.moveTo(0,465);p.lineTo(0,489);p.lineTo(69,488);p.lineTo(69,458);p.lineTo(17,458);p.lineTo(17,477);p.lineTo(49,477);p.lineTo(49,470);p.stroke()
    if(i%4===0){
     p.fillStyle='#a37344';p.font='bold 64px serif';p.textAlign='center';p.fillText('乾坤震巽坎離艮兌'[i/4],0,389)
    }
    p.fillStyle='#825732';p.fillRect(-3,206,6,i%4===0?91:47)
    p.fillStyle='#cc8144';p.fillRect(-2,422,4,17)
   }
   floor(im,10.3,10.3,field.boss.x/CW,field.boss.y/CH,.006,0xdac4ad).material.opacity=.26
  }
  // A floor-level selection decal is depth-tested by the character meshes.
  const paint=canvas(256),m=paint.getContext('2d')
  m.translate(128,128)
  for(let j=0;j<8;j++){
   m.rotate(Math.PI*.25)
   m.shadowColor='#ff3900';m.shadowBlur=10
   for(const [r,w,c] of [[106,10,'#b21d09cc'],[112,3,'#fffab6'],[101,2,'#ffc34c']]){
    m.beginPath();m.arc(0,0,r,.035,.75);m.lineWidth=w;m.strokeStyle=c;m.stroke()
   }
   m.fillStyle='#ffe598';m.beginPath();m.moveTo(92,0);m.lineTo(110,-6);m.lineTo(123,0);m.lineTo(110,6);m.fill()
  }
  const mark=keep(new T.MeshBasicMaterial({map:keep(new T.CanvasTexture(paint)),transparent:true,depthWrite:false}))
  const ring=new T.Mesh(ground,mark)
  ring.rotation.x=-Math.PI/2;root.add(ring)
  const props=build(root,kind,keep,canvas)
  function update(x,z){
   sun.position.set(x-12,21,z+8);sun.target.position.set(x,0,z)
   ring.visible=!!target?.hp
   if(ring.visible){
    const p=displayPos(target),span=target.boss?2.97:1.76
    ring.position.set(p.x/CW,.032,p.y/CH);ring.rotation.z=clock*.56
    ring.scale.set(span,span,1)
    mark.opacity=.88+.12*Math.cos(clock*5)
   }
   props(x,z)
  }
  function dispose(){
   root.removeFromParent()
   for(const item of cleanup)item.dispose()
  }
  return {update,dispose}
 }
 // Bake the scenery in neighbourhoods: only chunks touching the camera or
 // its light frustum are submitted. Collision always comes from field.floor.
 function build(root,kind,keep){
  const town=kind==='town',den=kind==='den'
  const seed=rng((field.seed||1723)+8217),rand=()=>seed(100000)/100000
  const chunks=new Map(),lamps=[],solid=[]
  const {sin,cos,PI}=Math
  const stone=0x645548,mortar=0x343037,rock=0x85583c,wood=0x5a311c,bark=0x31201a,rust=0x70382a
  const bronze=0x9a6732,gilt=0xeeb556,bone=0xdbc69a,red=0x971719,slate=0x303543
  const material=keep(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x171516,shininess:9}))
  const ghost=keep(material.clone());ghost.transparent=true;ghost.opacity=.23;ghost.depthWrite=false
  Finish3.finish(material,false);Finish3.finish(ghost,false)
  const parts=(x,z)=>{
   const k=Math.floor(x/8)+32*Math.floor(z/8)
   if(!chunks.has(k))chunks.set(k,Forge3.sculpt())
   return chunks.get(k)
  }
  function model(b,x,z,h){
   const g=keep(b.finish().g)
   const m=new T.Mesh(g,material)
   m.castShadow=m.receiveShadow=true
   root.add(m)
   if(h)solid.push({m,x,z,h})
  }
  function mound(b,x,z,width,h,c){
   const n=6+seed(3),dx=rand()*.16
   b.shell(c,x,0,z,[[-.084,width,width*.791,0,0,.45],[h*.4,width*.929,width*.821,0,0,.72],
    [h*.864,width*.78,width*.635,dx,.04,.96],[h,width*.437,width*.375,dx*2,.067,1.196]],n,
    ([u,v,d,k])=>[u*(.756+rand()*.48),v*(.89+rand()*.156),d*(.75+rand()*.5),k*(.67+rand()*.59)])
  }
  function dust(b,x,z,size,grass){
   if(!grass){
    const r=.035+rand()*.081
    b.oval(seed(3)?stone:rock,x,.029,z,r,.022+r*.447,r*.689,5,2);return
   }
   for(let i=0;i<28;i++){
    const c=[0x634627,0x836132,0xb7843a,0xcca256,0x886135][seed(5)]
    const a=rand()*PI*2,rx=cos(a)*size*.76,rz=sin(a)*size*.76
    const k=.25+rand()*.52
    const l=b.vertex(x+.17*rx,.003,z+.17*rz,c,.26),r=b.vertex(x+.17*rx-rz*.117,.004,z+.17*rz+rx*.117,c,.41)
    const m=b.vertex(x+.34*rx,k*size,z+.34*rz,c,.933)
    const e=b.vertex(x+rx*.67,k*size*(.94+rand()),z+rz*.67,c,1.42)
    b.tri(l,r,m);b.tri(m,r,e)
   }
  }
  function ribs(b,x,z,u,yaw){
   const move=(a,h,c,r)=>[x+u*(a*cos(yaw)+c*sin(yaw)),.022+u*h,z+u*(c*cos(yaw)-a*sin(yaw)),r*u]
   const spine=[]
   for(let i=0;i<9;i++){
    const v=i*.227,up=i*.014+.077
    spine.push(move(v,up,0,.064))
    const w=.17+.34*Math.sin((i+1)*.307)
    for(const s of [-1,1])b.horn(bone,[move(v,up,0,.052),move(v+.054,up+.079,s*w*.63,.044),
     move(v+.073,up+.244,s*w,.031),move(v+.036,up+.44,s*(w-.061),.005)],5)
   }
   b.horn(bone,spine,7)
   const [X,Y,Z]=move(2.08,.191,0,0)
   b.oval(bone,X,Y,Z,.244*u,.167*u,.218*u)
   for(const s of [-1,1]){
    b.horn(bone,[move(2.04,.179,s*.166,.085),move(1.948,.371,s*.323,.052),move(1.704,.49,s*.44,.001)])
    const [m,n,o]=move(2.237,.224,s*.127,0)
    b.oval(bark,m,n,o,.067*u,.069*u,.059*u,6,3)
   }
   for(let i=0;i<6;i++){
    const a=rand()*2.6,c=rand()*2-1
    b.horn(bone,[move(a,.018,c,.029),move(a+.21,.043,c+.141,.023),move(a+.43,.011,c+.19,.039)],5)
   }
  }
  function lamp(b,x,y,z,candle=false){
   b.rod(bronze,[x,y-.18,z],[x,y+.053,z],.089,.212)
   b.oval(candle?0xff6917:0xea3012,x,y+.213,z,.159,.263,.159)
   for(let i=0;i<4;i++){
    const a=i*1.571
    b.rod(gilt,[x+.15*cos(a),y+.031,z+.15*sin(a)],[x+.15*cos(a),y+.423,z+.15*sin(a)],.014)
   }
   b.rod(bronze,[x,y+.398,z],[x,y+.504,z],.213,.054)
   lamps.push({x:x*CW,y:z*CH-(y+.23)*35.777,flame:candle})
  }
  function pylon(x,z,h,tall){
   const b=Forge3.sculpt()
   b.box(mortar,x,.116,z,1.156,.232,1.17)
   b.box(stone,x,.246,z,1.054,.172,1.071)
   b.shell(slate,x,0,z,[[.185,.638],[.35,.528],[.582,.502],[.62,.34],[h-.49,.34],[h-.29,.514],[h-.197,.546],[h,.422]],10)
   for(const y of [.37,.7,h-.435,h-.14])b.shell(bronze,x,y,z,[[0,.485],[.063,.482],[.096,.42]],10)
   for(let j=0;j<6;j++){
    const a=j*PI/3
    b.rod(wood,[x+.336*cos(a),.544,z+.336*sin(a)],[x+.336*cos(a),h-.41,z+.336*sin(a)],.042)
    b.horn(bone,[[x+.359*cos(a),h-.442,z+.359*sin(a),.104],[x+.624*cos(a),h-.305,z+.624*sin(a),.078],[x+.736*cos(a),h-.036,z+.736*sin(a),.003]])
   }
   if(tall){
    b.box(wood,x,h+.016,z,1.179,.175,1.179)
    b.box(stone,x,h+.173,z,1.341,.194,1.331)
    lamp(b,x,h-.953,z+.463,true)
   }else lamp(b,x,h+.048,z,true)
   model(b,x,z,h)
  }
  function shrine(x,z,w,d){
   const b=Forge3.sculpt()
   b.box(mortar,x,.257,z,w+.26,.561,d+.279)
   b.box(wood,x,1.64,z,w,2.292,d)
   const a=z+d/2
   for(let j=-2;j<=2;j++){
    const X=x+j*w*.218
    b.box(j?0x471f1b:0x271912,X,1.554,a+.033,w*.184,2.132,.127)
    if(j){
     b.box(0xd28338,X,1.824,a+.12,w*.165,.866,.099)
     for(let k=-2;k<=2;k++){
      b.box(bark,X+k*w*.035,1.824,a+.206,.04,.943,.079)
      b.box(bark,X,1.824+k*.203,a+.221,w*.174,.046,.069)
     }
    }else for(let i=0;i<3;i++)b.box(stone,x,.091+i*.127,a+.587-i*.197,w*.24,.168,.681)
   }
   for(const s of [-1,1])for(const k of [.114,.35,.5]){
    const X=x+s*w*k
    b.rod(red,[X,.29,a+.241],[X,2.961,a+.241],.122,.121,9)
    for(const h of [.332,.664,2.376,2.682])b.rod(bronze,[X,h,a+.241],[X,h+.1,a+.241],.163,.147)
    if(k===.35)lamp(b,X,1.891,a+.49)
   }
   b.box(red,x,2.682,a+.247,w+.641,.299,.413)
   b.box(gilt,x,2.864,a+.247,w+.818,.063,.467)
   for(const s of [-1,1]){
    for(let i=-20;i<=20;i++){
     const dx=(w*.5+.616)*i/20,rise=(i/20)**6*.66
     b.horn(i%3?slate:0x42475a,[[x+dx*.72,4.214,z,.138],[x+dx*.855,3.407+rise*.38,z+s*d*.348,.146],[x+dx,2.964+rise,z+s*(d/2+.728),.149]],7)
    }
    b.horn(bronze,[[x,4.198,z,.108],[x+w*.33*s,4.198,z,.121],[x+w*.41*s,4.51,z,.074],[x+w*.447*s,4.743,z,.001]])
   }
   model(b,x,z,4.5)
  }
  // Carved ceremonial gates mark the two existing travel circles.
  function portal(x,z,c){
   const b=Forge3.sculpt()
   const h=2.237
   for(const s of [-1,1]){
    const a=x+s*1.103
    b.box(stone,a,.147,z,.371,.295,.38)
    b.rod(red,[a,.224,z],[a,h,z],.104,.084,8)
    for(const v of [.346,.506,1.896,2.061])b.rod(gilt,[a,v,z],[a,v+.062,z],.138,.127)
    b.box(c,a+s*.243,1.367,z,.279,1.096,.042)
    b.box(gilt,a+s*.243,1.012,z,.297,.056,.053)
    b.horn(bronze,[[x,h+.321,z,.148],[a,h+.323,z,.134],[a+s*.42,h+.434,z,.078],[a+s*.682,h+.76,z,.002]])
    lamp(b,a+s*.38,h-.671,z+.105)
   }
   b.box(wood,x,h-.124,z,2.739,.161,.247)
   b.box(slate,x,h+.169,z,3.106,.278,.519)
   b.box(gilt,x,h+.207,z+.25,2.931,.059,.044)
   b.box(bronze,x,h+.066,z+.271,.762,.364,.099)
   b.box(c,x,h+.066,z+.337,.669,.282,.04)
   model(b,x,z,2.66)
  }
  // A worn vault over each passage. Its open span stays above the existing tile.
  function vault(x,z){
   const b=Forge3.sculpt()
   for(const s of [-1,1]){
    const a=x+s*.811
    for(let i=0;i<5;i++)b.box(i%2?stone:mortar,a,.15+.288*i,z,.39,.278,.598)
    for(const h of [.12,1.37])b.box(bronze,a,h,z,.512,.136,.684)
    lamp(b,a,.91,z+.388)
   }
   for(let j=0;j<13;j++){
    const t=(j+.5)*Math.PI/13
    b.box(j===6?bronze:stone,x+.815*cos(t),1.452+.82*sin(t),z,j===6?.568:.416,.196,j===6?.734:.631,0,t)
   }
   for(let j=0;j<3;j++)b.box(stone,x,.028+j*.035,z+.47-j*.28,1.341,.085,.32)
   model(b,x,z,2.5)
  }
  if(!town)for(const p of field.points)if(isPassage(p)&&!['portal','carnival'].includes(p.type))vault(p.x/CW,p.y/CH-.38)
  const origin=field.entry,bx=origin.x/CW,bz=origin.y/CH
  if(town){
   for(const point of field.points)if(['carnival','portal'].includes(point.type))portal(point.x/CW,point.y/CH-1.117,point.type==='portal'?0x095974:0x952017)
   for(const q of field.decor){
    const x=q.x/CW,z=q.y/CH
    if(typeof q.kind==='string')shrine(x-.5,z-(q.h-1)/2,q.w,q.h)
    else{
     const b=parts(x,z)
     b.box(wood,x,.584,z,1.825,1.126,1.094)
     b.box(stone,x,1.144,z,1.964,.145,1.284)
     for(const a of [-.741,.741])b.box(bronze,x+a,.566,z,.077,1.118,1.122)
     for(let j=-1;j<=1;j++)b.oval(j?rust:bronze,x+.481*j,1.384,z,.217,.351,.219)
    }
   }
   for(const s of [-1,1])for(const d of [-1,1]){
    const x=bx+s*49,z=bz+d*40,b=parts(x,z)
    b.box(stone,x,1.39,bz+d*21.75,.96,2.83,36.9)
    b.box(slate,x,2.82,bz+d*21.75,1.07,.286,36.9)
    b.box(stone,bx+s*26.5,1.39,z,45.83,2.83,1)
    b.box(slate,bx+s*26.5,2.82,z,45.83,.283,1.15)
   }
  }else if(den){
   const x=field.boss.x/CW,z=field.boss.y/CH
   for(const s of [-1,1]){
    for(let j=-18;j<=18;j+=6){
     pylon(x+18.934*s,z+j,5.24,true)
     pylon(x+j,z+(s>0?20:-18.463),5.24,true)
    }
    for(const t of [-1,1]){
     const a=x+7.66*s,d=z+4.52*t
     pylon(a,d,t===-1?3.8:1.51,t===-1)
     ribs(parts(a,d),a+.128,d+.82,.711,1.2*s)
     for(let i=0;i<41;i++){
      const r=.68+rand()*1.88,h=.064+rand()*.145
      const u=a+cos(i*5.24)*r,v=d+sin(i*5.24)*r
      mound(parts(u,v),u,v,h,h*.76,i%2?stone:mortar)
     }
    }
    const b=parts(x,z)
    for(let i=0;i<6;i++){
     b.box(stone,x+19.68*s,.35+.655*i,z+1,1,.651,40.53)
     b.box(stone,x,.35+.655*i,z+(s>0?20.13:-18.87),40,.651,1)
    }
    for(let j=0;j<6;j++)ribs(parts(x,z),x+s*(5+rand()*8),z+rand()*24-13,.4+rand()*.66,rand()*6)
   }
  }else{
   for(let j=1;j<field.h-1;j++)for(let i=1;i<field.w-1;i++){
    const x=i+.5,z=j+.5
    if(!openAt(i,j)){
     const dist=Math.min(...[1,2,3].map(d=>dirs.some(([a,b])=>openAt(i+a*d,j+b*d))?d:4))
     if(dist>2&&seed(5))continue
     const h=dist<2?.51+rand()*.63:1.59+rand()*1.93
     mound(parts(x,z),x,z,dist===1?.783:dist===2?1.149:1.923,h,seed(3)?stone:rock)
     if(dist===1&&seed(4)===0)dust(parts(x,z),x,z,.38,true)
    }else if(seed(4)===0){
     const b=parts(x,z),a=rand(),d=rand()
     dust(b,i+a,j+d,.46+rand()*.77,seed(3))
     for(let m=0;m<5;m++)dust(b,i+a+rand()*.65,j+d+rand()*.55,.352,false)
    }
   }
   for(const p of field.rooms){
    const x=p.x/CW,z=p.y/CH
    ribs(parts(x,z),x+1.84,z-4.31,1.138,-.285)
    for(let i=-4;i<=4;i++){
     const b=parts(x,z)
     b.box(wood,x+i*.174,.034,z+i*.89,1.527,.065,.132,.169)
    }
    for(const a of [-.476,.476])parts(x,z).rod(bronze,[x+a-.81,.083,z-4.06],[x+a+.81,.083,z+4.06],.039)
    const u=x-4.472,v=z-3.46
    const b=Forge3.sculpt()
    for(const k of [-1,1]){
     b.box(wood,u+k*.823,1.044,v,.164,2.23,.174,0,-k*.119)
     b.box(bark,u+k*.692,1.498,v+.09,.131,1.159,.13,0,k*.855)
    }
    b.box(wood,u,2.115,v,2.91,.266,.362)
    lamp(b,u+.74,1.51,v+.259,true)
    model(b,u,v,2.36)
   }
  }
  for(const b of chunks.values())model(b)
  currentLights=lamps
  return (x,z)=>{
   for(const {m,x:a,z:d,h} of solid){
    const close=Math.abs(a-hero.x/CW)<(h>4?5:1.66)&&d>hero.y/CH-.3&&d-hero.y/CH<h*1.3+1
    m.material=close?ghost:material
   }
  }
 }
 let currentLights=[]
 function light(){
  for(const l of currentLights){
   const {x,y}=l
   if(x<camX-56||x>camX+vw+56||y<camY-56||y>camY+vh+62)continue
   const value=Math.sin(x+clock*6)+Math.sin(y+clock*11)
   glow(x,y,31+value*2,'#ff6314',.54)
   glow(x,y-2,13+value,'#ffc139',.689)
   if(l.flame)sparks(x,y,'#ff8726',7,23,8)
  }
 }
 return {create,light}
})()
