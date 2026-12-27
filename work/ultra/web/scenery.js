'use strict'
const siteInk={vent:'#79fffc',sentry:'#ffcf5f',trail:'#67ffe0',river:'#7cfff5',letter:'#ffe391',clue:'#79f8de',trap:'#ff8958',quarry:'#ff7951',service:'#a4ff7b',landmark:'#ffeead',portal:'#48ddff',carnival:'#ffbd47',objective:'#ffe779',nest:'#ffac5e',altar:'#a8eafe',out:'#f8ecd1',ore:'#ffce67',annex:'#6edaff',hall:'#ff7054',camp:'#9eff82',hole:'#fc84ff',elite:'#ffa93d'}
function staticMap(){
 if(field.map)return field.map
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=field.w;c.height=field.h
 const tone=field.relief?[
  ['#211a14','#836349','#c89f64'],['#211a19','#736453','#c5ad86'],['#101d16','#537350','#9cb577'],['#27150d','#985725','#e0ad63'],
  ['#151329','#594f84','#a29ac9'],['#0e1c2b','#668cae','#bcdeeb'],['#2d100d','#cf5425','#bf9263'],['#0d1c25','#3e677a','#8cb3b2']
 ][groundType()]:['#21190f','#84633d','#b49362']
 ctx.fillStyle=tone[0];ctx.fillRect(0,0,c.width,c.height)
 for(let i=0;i<field.floor.length;i++)if(field.floor[i]){
  const x=i%field.w,y=(i/field.w)|0
  ctx.fillStyle=dirs.some(([dx,dy])=>!openAt(x+dx,y+dy))?tone[1]:tone[2];ctx.fillRect(x,y,1,1)
 }
 field.map=c;return c
}
function paintMap(c,full=false){
 if(full)c.sites=[]
 const ctx=c.getContext('2d'),w=c.width,h=c.height,s=full?1:.71,oy=(1-s)*h/2
 ctx.fillStyle='#1c1209';ctx.fillRect(0,0,w,h)
 ctx.save();ctx.translate(0,oy)
 const px=o=>o.x/W*w,py=o=>o.y/H*h*s
 if(zone.id&&layer!==2&&!isField())ctx.drawImage(...mapImage(zone),0,0,w,h*s)
 else{ctx.imageSmoothingEnabled=false;ctx.drawImage(staticMap(),0,0,w,h*s)}
 if(full&&isField()){
  ctx.strokeStyle='#351f0d55';ctx.lineWidth=1
  for(let x=0;x<field.w;x+=10)ctx.strokeRect(x*w/field.w,0,.5,h)
  for(let y=0;y<field.h;y+=10)ctx.strokeRect(0,y*h/field.h,w,.5)
 }
 const dot=(o,color,r)=>{
  if(!o||o.hp===0)return
  ctx.beginPath();ctx.arc(px(o),py(o),r,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#160e08';ctx.lineWidth=1.4;ctx.stroke()
 }
 if(full&&layer!==4&&layer!==5)for(const m of mobs)if(m.boss&&m.hp){
  const r=leash(m)+.5,dx=r*w/field.w,dy=r*h/field.h
  ctx.fillStyle='#ff682526';ctx.strokeStyle='#ff955bbb';ctx.lineWidth=1.4
  ctx.fillRect(px(m.home)-dx,py(m.home)-dy,2*dx,2*dy)
  ctx.save();ctx.setLineDash([5,3]);ctx.strokeRect(px(m.home)-dx,py(m.home)-dy,2*dx,2*dy);ctx.restore()
 }
 if(goal&&hero.path?.length){
  ctx.strokeStyle='#faff98';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px(hero),py(hero))
  for(let i=hero.path.length-1;i>=0;i--)ctx.lineTo(px(hero.path[i]),py(hero.path[i]))
  ctx.stroke()
 }
 if(!zone.id){
  const [l,t,r,b]=safeBounds
  ctx.fillStyle='#71519599';ctx.fillRect(l*CW/W*w,t*CH/H*h*s,(r+1-l)*CW/W*w,(b+1-t)*CH/H*h*s);ctx.strokeStyle='#ffcbff';ctx.lineWidth=2;ctx.strokeRect(l*CW/W*w,t*CH/H*h*s,(r+1-l)*CW/W*w,(b+1-t)*CH/H*h*s)
 }
 if(layer===5)paintLairs(ctx,full,px,py)
 else for(const o of zone.id?mobs:[...npcs,...mobs])if((!inYard()||o.arena===runArea.round)&&(full||o.boss||o.elite||!isField()||tiles(hero,o)<12))dot(o,o.npc?'#65ff73':o.boss?'#f33717':'#fc8066',o.boss?8:3.2)
 for(const o of bots)if(o.present&&(!o.resident||o.enemy||o.ally||o===target))dot(o,o.enemy?'red':o.ally?'#56fafa':'#eee2b7',4)
 for(const o of field.points){
  if(o.lair!=null||o.used||o.type==='quarry'||!full&&o.type==='landmark')continue
  dot(o,siteInk[o.type],full?7:5)
  if(full&&o.type!=='landmark'&&o.type!=='trap'){
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px sans-serif'
   const label=o.type==='ore'?'矿':o.openAir&&bossDelay(zone.id)?'下次刷新':o.name
   const x=clamp(px(o)+(o.type==='vent'?(px(o)>w*.75?-26:26):o.type==='letter'?30:o.type==='portal'?35:o.type==='carnival'?-35:o.type==='service'&&Math.abs(tx(o)-townX)<10?Math.sign(tx(o)-townX)*28:0),48,w-48),y=py(o)+(o.type==='vent'?18:o.type==='letter'?23:o.type==='portal'||o.type==='carnival'?25:o.name.endsWith('卫士')?23:-16)
   c.sites.push({o,x,y:y+oy,w:ctx.measureText(label).width/2+5})
   ctx.lineWidth=4;ctx.strokeStyle='#190c05';ctx.strokeText(label,x,y)
   ctx.fillStyle=siteInk[o.type];ctx.fillText(label,x,y)
  }
 }
 if(Oblique.active())Orbit.bearing(ctx,px(hero),py(hero),w/field.w,h*s/field.h,full)
 else if(!zone.id){
  ctx.strokeStyle='#fff4be';ctx.lineWidth=1
  ctx.strokeRect(camX/W*w,camY/H*h*s,vw/W*w,vh/H*h*s)
 }
 const csite=nearCache()
 if(csite){
  const x=px(csite.pos),y=py(csite.pos)
  ctx.strokeStyle='#73ffff';ctx.lineWidth=full?4:2
  ctx.beginPath();ctx.moveTo(x-7,y-7);ctx.lineTo(x+7,y+7);ctx.moveTo(x-7,y+7);ctx.lineTo(x+7,y-7);ctx.stroke()
 }
 dot(hero,'#ffff43',full?8:6)
 ctx.restore()
}
function paintLairs(ctx,full,px,py){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px sans-serif'
 for(const site of field.points){
  const i=site.lair,m=lodgeLive(i),x=px(site),y=py(site)
  if(!full&&!m)continue
  const c=!m?'#856f56':site.root?'#84fc96':i===4?'#fffc7c':i<4?'#ffb459':'#ff6740'
  ctx.fillStyle='#1a0d07';ctx.strokeStyle=c;ctx.lineWidth=full?1.5:1
  ctx.beginPath();ctx.arc(x,y,full?11:5,0,TAU);ctx.fill();ctx.stroke()
  ctx.fillStyle=c
  if(full)ctx.fillText(lodgeIndex(i),x,y+1)
  else{ctx.beginPath();ctx.arc(px(m),py(m),3,0,TAU);ctx.fill()}
 }
}
function prop(sheet,i,x,y,w,h=w){
 const im=images[sheet],d=im.width/4
 g.drawImage(im,i%4*d+3,Math.floor(i/4)*d+3,d-6,d-6,x-w/2,y-h,w,h)
}
// Unify the story and overworld art without changing encounter or trap types.
function groundType(){
 if(!layer||layer===2||onRiver()){
  const theme=({38:7,39:1,42:7,45:7,46:4,47:6,48:1,50:4,54:4})[zone.id]
  if(theme!=null)return theme
 }
 return field.theme??4
}
// A source tile spans about two physical samples per horizontal game pixel.
// The pattern is built once per zone and stays anchored to world coordinates.
function paving(theme,w=371,h=257){
 const index=[0,4,2,1,7,3,5,6][theme]??4
 const im=index>=4?images.tile14:images.land14
 const source=im.width/2,size=Math.floor(source)-20,seam=94,span=size-seam
 const tile=document.createElement('canvas'),piece=document.createElement('canvas')
 tile.width=tile.height=span*2;piece.width=piece.height=size
 const ctx=tile.getContext('2d'),crop=piece.getContext('2d')
 crop.drawImage(im,Math.floor(index%2*source)+10,Math.floor((index%4>>1)*source)+10,size,size,0,0,size,size)
 // Crossfade opposite edges. Offset alternate rows so paths don't repeat
 // across straight seams, and never mirror adjacent rocks or vegetation.
 const gradient=crop.createLinearGradient(0,0,seam,0)
 gradient.addColorStop(0,'#0000');gradient.addColorStop(1,'#000')
 crop.globalCompositeOperation='destination-in'
 crop.fillStyle=gradient;crop.fillRect(0,0,size,size)
 const band=document.createElement('canvas')
 band.width=tile.width;band.height=size
 const paint=band.getContext('2d'),vertical=paint.createLinearGradient(0,0,0,seam)
 vertical.addColorStop(0,'#0000');vertical.addColorStop(1,'#000')
 for(let row=-1;row<2;row++){
  paint.globalCompositeOperation='source-over'
  paint.clearRect(0,0,band.width,size)
  const shift=(row&1)?Math.round(span*.44):0
  for(let col=-1;col<=2;col++)paint.drawImage(piece,span*col-shift,0)
  paint.globalCompositeOperation='destination-in'
  paint.fillStyle=vertical;paint.fillRect(0,0,band.width,size)
  ctx.drawImage(band,0,span*row)
 }
 const pat=g.createPattern(tile,'repeat')
 pat.setTransform(new DOMMatrix().translate(-61,-117).scale(w/span,h/span))
 return pat
}
function courtPaving(){
 const theme=groundType()
 if(!field.pattern)field.pattern=paving(theme,408,291)
 g.fillStyle=field.pattern;g.fillRect(0,0,W,H)
 // Retain the painted rim of the original hall without magnifying its floor.
 if(!field.rim){
  const tile=document.createElement('canvas')
  tile.width=925;tile.height=614
  const a=tile.getContext('2d')
  a.drawImage(...mapImage(zone),0,0,925,614)
  a.scale(925,614)
  const shade=a.createRadialGradient(.5,.5,.02,.5,.5,.61)
  shade.addColorStop(0,'#0001');shade.addColorStop(.52,'#0002');shade.addColorStop(.82,'#0009');shade.addColorStop(1,'#000e')
  a.globalCompositeOperation='destination-in';a.fillStyle=shade;a.fillRect(0,0,1,1)
  field.rim=tile
 }
 g.drawImage(field.rim,0,0,W,H)
 g.fillStyle=theme===1||theme===5?'#180f0b55':'#11090c35'
 g.fillRect(0,0,W,H)
 courtSeal()
}
function courtSeal(){
 const {x,y}=field.boss||{x:W/2,y:H/2},r=onRiver()&&runArea.c.mode==='kings'?277:403
 if(x<camX-r-50||x>camX+vw+r+50||y<camY-r||y>camY+vh+r)return
 const metal=['#deb180','#ffde88','#ddd394','#d39d47','#87ddff','#356a81','#ff8835','#67efe4'][groundType()]||'#ead28d'
 g.save();g.translate(x,y);g.scale(r/400,r/600)
 g.globalAlpha=.57
 for(const n of [119,127,196,337,345,392,397]){
  ellipse(0,2,n,n,null,'#140e11',n===345?8:5)
  ellipse(0,-1,n,n,null,metal,n===345?3:1.6)
 }
 g.fillStyle=metal
 for(let i=0;i<72;i++){
  line(0,349,0,i%6?359:384,metal,i%6?1.6:6)
  if(!(i%6)){
   g.save();g.rotate(TAU/24)
   g.font='bold 27px STKaiti,KaiTi,serif';g.textAlign='center';g.fillText(earthSigns[i/6],0,-362)
   g.restore()
   for(const dir of [-1,1]){
    line(0,329,dir*26,243,metal,2)
    line(dir*26,243,0,199,metal,2)
   }
   line(0,169,0,315,metal,2)
   g.fillRect(-6,155,12,12)
  }
  g.rotate(TAU/72)
 }
 g.restore()
}
function planScenery(){
 const r=rng(field.seed+619),theme=groundType()
 const props=field.props=[]
 field.pattern=paving(theme,375+r(46),258+r(32))
 // Props on impassable tiles carry local history without hiding a walkway.
 const themes={
  '百足巢道':zCavern(),
  '重门夹城':[12,13,15,17,18,21,25,30],'灯市回廊':[11,14,17,19,20,29,31],
  '三峰剑道':[9,10,21,11,23,26],'古木深涧':[8,9,17,21,23,24,25,26,27],
  '熔脊裂谷':[30,30,30,7,21,0,16,30],'天星长桥':[29,29,22,23,7,0,17],
  '风蚀冰原':[28,28,28,28,21,6,23],'断潮列岛':zone.id===45?[31,31,31,6,7,20,22]:[31,0,1,17,20,21,25],
  '陨坑矿带':[3,5,6,19,20,21,29],'环祭石坛':[4,5,6,7,15,21,23,14],
  '大漠长关':[12,15,1,2,21,31,23]
 }
 function zCavern(){return zone.id===22?[1,3,16,17,18,19]:zone.id===15?[6,7,31,31,20,23]:[6,6,8,8,16,18,20]}
 const local=themes[field.relief]
 const extras=[[1,2,3,8],[4,5,6,13],[9,10,11,12],[5,6,12,14],[5,7,8,13],[5,6,12,13],[3,5,7,15],[4,5,6,7]]
 for(let y=1;y<field.h-1;y++)for(let x=1;x<field.w-1;x++){
  if(openAt(x,y))continue
  const border=dirs.some(([dx,dy])=>openAt(x+dx,y+dy))
  if(!border&&(x%2||y%2||r(3)))continue
  if(border&&x%2&&y%2)continue
  const p=cellAt(x,y)
  if(local){
   if(!border&&['断潮列岛','天星长桥','熔脊裂谷','三峰剑道'].includes(field.relief))continue
   const id=local[r(local.length)]
   props.push({x:p.x+r(14)-7,y:p.y+24+r(18),w:72+r(52)+(id===7||id===31?38:0),id:id%16,
    sheet:id>15?'walls':'wild',border,flip:r(2)})
   continue
  }
  const i=[0,4,8,4,13,12,14,15][theme]+(theme<4?r(4):0)
  const wild=r(theme===7||theme===4?3:7)===2
  props.push({x:p.x+r(18)-9,y:p.y+32+r(14),w:86+r(56)+(wild?20:0),id:wild?extras[theme][r(4)]:i,sheet:wild?'wild':'walls',border})
 }
}
function drawEarth(){
 if(!field.pattern)planScenery()
 const x=Math.floor(camX),y=Math.floor(camY)
 g.fillStyle=field.pattern;g.fillRect(x,y,vw+1,vh+1)
 g.fillStyle=['#22150d24','#25304335','#37411c20','#2915072b','#21082521','#10273718','#30020033','#23140729'][groundType()]
 g.fillRect(x,y,vw+1,vh+1)
 const depth=field.relief&&({断潮列岛:'#092d37ea',天星长桥:'#13132bf7',熔脊裂谷:'#701909bc',三峰剑道:'#1a2836dd'})[field.relief]
 g.fillStyle=depth||'#130e0bb8'
 for(let u=Math.floor(x/CW);u<=(x+vw)/CW;u++)for(let v=Math.floor(y/CH);v<=(y+vh)/CH;v++){
  if(openAt(u,v))continue
  g.fillRect(u*CW,v*CH,CW,CH)
  if(depth){
   const i=(u*157+v*509+u*v*191)>>>0
   const a=u*CW+i%35,b=v*CH+Math.sin(clock+(i%57))*4+i%25
   if(field.relief==='断潮列岛')line(a,b,a+10+i%22,b-2,'#6ad5dd35',1.6)
   else if(field.relief==='熔脊裂谷')ellipse(a,b,3+i%12,1+i%4,'#ff83164f')
   else if(i%4===0)ellipse(a,b,1.3,1.2,'#f2e7ff93')
   g.fillStyle=depth
  }
 }
 for(const o of field.props){
  if(o.x<x-110||o.x>x+vw+110||o.y<y||o.y>y+vh+190)continue
  if(!o.border)g.globalAlpha=.58
  ellipse(o.x,o.y-17,o.w*.45,21,'#110a0682')
  if(o.flip){g.save();g.translate(o.x,o.y);g.scale(-1,1);prop(o.sheet,o.id,0,0,o.w,o.w*.79);g.restore()}
  else prop(o.sheet,o.id,o.x,o.y,o.w,o.w*.79)
  g.globalAlpha=1
 }
 landscapeAir()
}
function landscapeAir(){
 if(!field.relief||hero.pref.simple)return
 const snow=field.relief==='风蚀冰原',ember=field.relief==='熔脊裂谷'
 const spore=['百足巢道','古木深涧','天星长桥'].includes(field.relief)
 if(!snow&&!ember&&!spore)return
 const width=vw+60,height=vh+60
 for(let i=0;i<(snow?95:37);i++){
  const drift=Math.sin(clock+i)*15
  const x=camX+((i*417.3+drift+(snow?clock*(37+i%43):0)-camX*.3)%width+width)%width-30
  const y=camY+((i*173.7+clock*(snow?52+i%48:ember?-33:-8)-camY*.4)%height+height)%height-30
  if(snow)line(x,y,x-2-i%4,y-4,'#ffffffb0',1+i%2)
  else if(ember)line(x,y,x-1,y+4,i%2?'#ffbe46b5':'#ff683cc2',1.5)
  else ellipse(x,y,1.6,1.5,field.theme===4?'#b9eaffab':'#ceff728c')
 }
}
function siteHeight(p){
 if(p.type==='vent')return 85
 if(p.type==='trap')return 27
 if(p.type==='portal'||p.type==='carnival')return 64
 return isPassage(p)?99:p.type==='elite'?70:p.type==='ore'?84:107
}
function drawSites(){
 if(field.platforms)for(const p of field.platforms){
  const live=field.shift?.to===p,c=live?'#ffe471':'#9881fc'
  ellipse(p.x,p.y,66,38,live?'#ee97004d':'#4119ae38')
  rune(p.x,p.y,63,c);rune(p.x,p.y,49,c,2)
  if(live){
   sparks(p.x,p.y,c,24,60,49)
   textAt('站进金台 · '+Math.ceil(field.shift.until-time),p.x,p.y-44,c,16,true)
  }
 }
 const c=nearCache()
 if(c&&tiles(hero,c.pos)<13){
  const {x,y}=c.pos
  rune(x,y,38,'#7bfaf8');sparks(x,y,'#bafffe',12,58,33)
  textAt(c.dug?'守宝人':'宝藏埋藏处',x,y-51,'#82fbff',16,true)
 }
 for(const p of field.points){
  if(p.x<camX-80||p.x>camX+vw+80||p.y<camY||p.y>camY+vh+150)continue
  if(p.lair!=null){
   if(!lodgeLive(p.lair)){
    rune(p.x,p.y,43,'#bf8d4e')
    const left=houseLeft(p.lair)
    textAt(left?p.name+' · '+left+'秒':p.lair===4&&houseMarks()!==15?'北坛 · 集齐四印':occupied(p)?'请让开巢穴':'即将重生',p.x,p.y-22,'#ffda78',15,true)
   }
   continue
  }
  if(p.openAir||p.type==='sentry'){
   if(p.openAir&&!wildLord()&&!mobs.some(m=>m.hp&&m.secret))textAt('野巢 · '+bossDelay(zone.id)+' 秒',p.x,p.y-24,'#ff9963',15,true)
   continue
  }
  if(p.type==='vent'){
   const used=wildLord()?.chilled,c=used?'#9f988b':'#72f5fa'
   ellipse(p.x,p.y,116,74,used?'#32252175':'#16617792')
   rune(p.x,p.y,98,c);rune(p.x,p.y,63,c,2)
   if(!used)sparks(p.x,p.y,c,25,108,74)
   textAt(used?'泉水已干':'冷泉 · 引首领入圈',p.x,p.y-85,c,16,true)
   continue
  }
  if(p.used||['landmark','service','quarry'].includes(p.type))continue
  if(p.type==='river'&&['storm','machine'].includes(runArea.c.mode))continue
  if(p.type==='trail'){drawTrail(p);continue}
  if(p.type==='trap'){
   g.save();g.setLineDash([7,5]);g.strokeStyle='#ff7147';g.lineWidth=2;g.strokeRect(p.x-2.5*CW,p.y-2.5*CH,5*CW,5*CH)
   g.fillStyle='#bb311824';g.fillRect(p.x-2.5*CW,p.y-2.5*CH,5*CW,5*CH);g.restore()
   rune(p.x,p.y,55,'#ff4019')
   textAt(p.name+' · 点此破阵',p.x,p.y-27,'#ffd490',15,true);continue
  }
  if(isPassage(p)||p.type==='carnival'){circleArt(p,tiles(hero,p)<2);continue}
  const hue=siteInk[p.type],size=siteHeight(p)
  ellipse(p.x,p.y,size*.51,size*.21,'#140a0383')
  rune(p.x,p.y,size*.43,hue)
  prop('sites',p.art,p.x,p.y+7,size,size*.93)
  textAt(p.name+(p.expires?' '+Math.ceil(p.expires-time)+'秒':''),p.x,p.y-size,hue,16,true)
 }
}
function drawGateMark(m){
 const left=Math.max(0,m.until-time)
 g.fillStyle=left<.65?'#ff270975':'#ff490c57';g.strokeStyle='#ffb34d9c';g.lineWidth=1
 for(const p of m.cells){
  const x=p.x-CW/2,y=p.y-CH/2
  g.fillRect(x+1,y+1,CW-2,CH-2)
  g.strokeRect(x+1,y+1,CW-2,CH-2)
 }
}
function drawTiles(){
 if(!zone.id)return
 if(target?.boss&&layer!==4&&tiles(hero,target.home)>=leash(target)-3){
  const r=leash(target)+.5
  g.save();g.setLineDash([12,6]);g.strokeStyle='#ffbd61cc';g.lineWidth=2.5
  g.strokeRect(target.home.x-r*CW,target.home.y-r*CH,r*2*CW,r*2*CH);g.restore()
 }
 if(aim>=0){
  const n=skillSets[job][aim][5]
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const v=atDir(hero,[i,j]);if(!visibleLine(hero,v)||!job&&!aligned(hero,v))continue
   g.fillStyle='#85efff19';g.fillRect(v.x-CW/2,v.y-CH/2,CW-1,CH-1)
  }
  return
 }
 if(!hero.grid)return
 const color=!job&&target&&second(hero,target)?'#8bffff':'#ffca67'
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
  const x=tx(hero)+i,y=ty(hero)+j
  if(!openAt(x,y))continue
  const q=cellAt(x,y),mark=target&&tiles(q,target)===0
  g.strokeStyle=mark?color:'#fbebc534';g.lineWidth=mark?2:1
  g.strokeRect(x*CW+.5,y*CH+.5,CW-1,CH-1)
  if(!job&&second(hero,q)){
   g.fillStyle=mark?'#4cefff4d':'#ffe28c62'
   g.fillRect(q.x-3,q.y-2,6,4)
  }
 }
}
function drawPath(){
 if(!goal||!hero.path?.length)return
 for(let i=hero.path.length-1;i>=Math.max(0,hero.path.length-15);i--){
  const v=hero.path[i]
  ellipse(v.x,v.y,5,3,'#ffe76caa','#200f03',1)
 }
}
function displayPos(o){
 if(!(o.arrival>time&&o.arrival>o.fromTime))return o
 const u=clamp((time-o.fromTime)/(o.arrival-o.fromTime),0,1)
 return {x:o.oldX+(o.x-o.oldX)*u,y:o.oldY+(o.y-o.oldY)*u}
}
function unitRole(o){
 if(o.pet)return '召唤'
 if(typeof o.model==='number'&&!o.npc)return (o.boss?'首领':o.elite?'精英':'')+jobs[o.model]
 return o.boss?'首领':o.elite?'精英':''
}
function statusText(o){
 if(o.root)return o.root==='spines'?'驻守 · 移步躲地刺':'驻守 · 横移躲毒息'
 if(o.boss&&target===o&&o.home&&leash(o)-tiles(hero,o.home)<=2&&!runArea)return '接近追击边缘 · 向巢中移动'
 if(o.chorus&&!chorusReady(o))return o.chorus===2?'阵锁 · 两人两宠同时出手':'灵甲 · 需要宝宝命中'
 if(o.double&&o.covered)return '镜身免伤 · 先斩蓝影'
 if(o.double&&o.frost)return '霜印 '+o.frost+'/3 · 避招清除'
 if(o.schoolWard!=null&&resistSchool(o)>=0&&!(o.exposed>time))return '抵御'+jobs[resistSchool(o)]+' −58% · 异职连击破防'
 if(o.knot)return '镜锁 · 避开红格'
 if(o.covered)return '分身保护 · 先斩蓝影'
 if(o.riverShield&&o.hp<=o.max*.5)return '锁血 · 点案情破阵'
 if(o.guardUntil>time)return '架势减伤 · 避开红区'
 if(o.exposed>time)return (o.boss?'破绽 · 集火 ':'破绽 +55% · ')+Math.ceil(o.exposed-time)+'秒'
 if(o.openStar>time)return '断星 +65% · '+Math.ceil(o.openStar-time)+'秒'
 if(o.boss&&field.shift)return '抢站金台 · 打断移形'
 if(sealed(o))return '镇印 · 减伤 65%'
 if(layer===4&&o.boss&&runArea.stage===3&&wardCount())return '护卫减伤 '+35*wardCount()+'%'
 if(o.returning)return '回巢中 · 免伤'
 if(o.lostAt)return '脱离追击'
 const a=[]
 if(o.wound>time)a.push('断脉 吸血−80% '+Math.ceil(o.wound-time)+'秒')
 if(o.wildLord&&field.wild==='guards')a.push('断旗 '+field.points.filter(s=>s.type==='sentry'&&s.used).length+'/2')
 if(o.wildLord&&o.brittle>time)a.push('寒裂 +60% · '+Math.ceil(o.brittle-time)+'秒')
 if(o===hero&&worn(hero,16)?.ring===2){
  const left=Math.ceil(hero.ringReady-time)
  a.push(left>0?'复生 '+left+'秒':'复生就绪')
 }
 if(o.boss&&layer!==4&&o===target){
  const n=leash(o)-tiles(hero,o.home)
  if(n<=3)a.push(n<0?'已离开领地':'距追击边缘 '+n+' 格')
 }
 for(const [key,name] of [['fire','烈火'],['red','红毒'],['poison','绿毒'],['shield','盾'],['hide','隐身'],['focus','真气'],['protect','战甲'],['resist','幽灵盾'],['stun','晕'],['trap','困'],['slow','缓']]){
  if(o[key]>time)a.push(name+Math.ceil(o[key]-time))
 }
 return a.join(' ')
}
