'use strict'
const $=id=>document.getElementById(id),canvas=$('world'),images={}
let g=canvas.getContext('2d',{alpha:false}),vw=1080,vh=608,scale=1,pixel=1,camX=0,camY=0,clock=0
const resource=n=>window.resources?.[n+'.webp']||n+'.webp'
const allArt=['plaza14','tile14','land14','tides14','skyArms','courts','chronicle','bazaar','frontier','arsenal','halls13','doors13','rim13','arts13','heirlooms','stories','skyhall','sites','wild','walls','ancient','tilesA','tilesB','icons','relics','hardware','title','city','tomb','intro','manor',...Object.keys(frames),'mine','lava','snow','abyss','lands1','lands2','lands3','lands4']
async function loadArt(){
 await Panoply.load()
 await Promise.all(allArt.map(n=>new Promise((resolve,reject)=>{
  let im=images[n]=new Image()
  im.onload=resolve;im.onerror=()=>reject(new Error('无法载入 '+n));im.src=resource(n)
 })))
 for(const k of ['tides14','skyArms','chronicle','arsenal','doors13','rim13','arts13','icons','relics','ancient','heirlooms','stories','hardware','title'])document.documentElement.style.setProperty('--'+k,'url("'+resource(k)+'")')
}
function resize(){
 releaseJoystick();camZone=-1
 const w=window.innerWidth,h=window.innerHeight
 const ratio=clamp(w/h,1,2.35)
 vw=Math.round(Math.max(1080,608*ratio));vh=Math.round(Math.max(608,1080/ratio))
 scale=Math.min(w/vw,h/vh);pixel=clamp(scale*(window.devicePixelRatio||1),1,Math.min(2.5,Math.sqrt(4850000/(vw*vh))))
 const el=$('stage')
 el.style.cssText='width:'+vw+'px;height:'+vh+'px;transform:translate(-50%,-50%) scale('+scale+')'
 canvas.width=Math.round(vw*pixel);canvas.height=Math.round(vh*pixel)
 g.setTransform(pixel,0,0,pixel,0,0)
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='high'
 $('turn').hidden=w>=h*.97
}
function ellipse(x,y,rx,ry,fill,stroke,w=1){
 g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU)
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function glow(x,y,r,color,opacity=1,ratio=1){
 g.save();g.translate(x,y);g.scale(1,ratio);g.globalAlpha*=opacity;g.globalCompositeOperation='lighter'
 const fill=g.createRadialGradient(0,0,0,0,0,r)
 fill.addColorStop(0,color);fill.addColorStop(1,color+'00');g.fillStyle=fill;g.fillRect(-r,-r,r*2,r*2);g.restore()
}
function line(x,y,u,v,c,w){
 g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function textAt(str,x,y,c,size=15,thick=false,bg='#100b08'){
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.font=(thick?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
 g.lineWidth=thick?3.5:2.5;g.strokeStyle=bg;g.strokeText(str,x,y);g.fillStyle=c;g.fillText(str,x,y)
}
function iconDraw(idx,x,y,size){
 if(idx>=150){g.save();g.translate(x,y);g.rotate(.65);idx>=200?forgedFrame(idx-200,size*.61,size*1.12,-size*.56):idx>=160?skyFrame(idx-160,size*.68,size*1.18,-size*.59):steelFrame(idx-150,size*.76,size*1.18,-size*.59);g.restore();return}
 const im=images[idx<36?'icons':idx<72?'relics':idx<108?'ancient':'heirlooms'],i=idx%36,k=im.width/6
 g.drawImage(im,i%6*k+3,Math.floor(i/6)*k+3,k-6,k-6,x-size/2,y-size/2,size,size)
}
function frame(n,r,c,h,base=0){
 const [a,b,w,k,anchor]=frames[n][r][c]
 const s=h/(base||k)
 g.drawImage(images[n],a,b,w,k,-anchor*s,-k*s,w*s,k*s)
 return [w*s,k*s,anchor*s]
}
function rune(x,y,size,c,mode=0){
 g.save();g.translate(x,y);g.scale(1,.5)
 glow(0,0,size*1.36,c,.42)
 g.globalCompositeOperation='lighter';g.rotate(clock*(mode?-1:.6))
 ellipse(0,0,size,size,null,c+'c0',1.7)
 ellipse(0,0,size*.83,size*.83,null,c+'9c',1)
 for(let i=0;i<12;i++){
  g.rotate(TAU/12);line(0,size*.82,0,size,c,1.4)
  if(i%2===0){
   line(0,size,-size*.84,-size*.5,c+'88',1)
   ellipse(0,size,2.2,2.2,'#fff6b4')
  }
 }
 g.restore()
}
function sparks(x,y,c,n,h,w){
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
  const t=(clock*(.5+(i%5)*.09)+i*.1637)%1,a=i*9.87+t*2
  const px=x+Math.cos(a)*w*(1-.33*t),py=y-t*h
  g.globalAlpha=Math.sin(t*3.14)*.87
  line(px,py,px+1,py+4,c,1.7);if(i%3===0)line(px-2,py+1,px+3,py+1,'#fffce7',1)
 }
 g.restore()
}
function aura(o,t){
 const col=shine[t]
 if(o.relicIds?.size&&!hero.pref.simple){
  let i=0
  for(const id of o.relicIds){
   const phase=clock*1.9+TAU*i++/o.relicIds.size,x=Math.cos(phase)*45,y=-28+Math.sin(phase)*15
   glow(x,y,13,shine[id%12],.92);ellipse(x,y,2.5,2.5,'#fff9c9')
  }
 }
 if(t>=4){
  const s=50+t*3
  glow(0,-45,48,col,.14)
  if(t>=7)sparks(0,-18,col,5,69,s*.48)
 }
}
function enchant(j,r,c,t,metrics){
 if(t<1)return
 const [w,h,p]=metrics
 let x,y,u,v
 const flip=r>=3?1:-1
 if(c===5){x=w-p;y=-h*.79;u=6;v=-h*.61}
 else if(c===4){x=j===1?3:-8;y=-h+3;u=0;v=-h*.76}
 else if(j===1){
  x=r<3?-p+6:w-p-5;y=-h+5;u=x;v=y+12
 }else{
  x=r<3?-p+2:w-p-2;y=-h*.06
  if(j===2&&r===2){x=1;y=-2}
  u=flip*10;v=-h*.42
 }
 const color=shine[t]
 g.save();g.globalCompositeOperation='lighter'
 if(t>=2&&(c===0||c>=4)){
  line(x,y,u,v,color+'60',t<6?3.5:7)
  line(x,y,u,v,'#fff3b7',t<6?1:2)
 }
 glow(x,y,6+t*.95,color,.75+.16*Math.sin(clock*6))
 if(t>=4){
  line(x-5,y,x+5,y,'#fffdd9',1);line(x,y-7,x,y+7,'#ffffe4',1.3)
  sparks(x,y,color,t,22,7)
 }
 g.restore()
}
function walkFrame(o){
 if(!o.moving)return 0
 if(o.strideAt!==o.fromTime||o.arrival<=o.fromTime)return 2
 const stride=(time-o.fromTime)/(o.arrival-o.fromTime)*(o.strideCells||1)
 const phase=stride%1
 return phase<.18||phase>.78?2:(o.foot+Math.floor(stride))%2?3:1
}
function drawPerson(o,portrait=false,headingOverride){
 const j=o.model,base=worn(o,1)?.t??(o.gear?0:o.gen||0),wt=worn(o,0)?.t??(o.gear?0:o.gen||0)
 const t=Math.max(base,Math.max(0,o.six??0)),heading=portrait?(headingOverride??rotation):(Math.round((Math.PI/2-o.face)*4/Math.PI)+8)%8
 const r=Math.min(heading,8-heading)
 const d=time-o.strike
 const c=portrait?0:o.moving&&o.fromTime>=o.strike?walkFrame(o):d<.39?(d<(o.attackKind==='fire'?.27:.15)?4:5):walkFrame(o)
 const subdued=!portrait&&hero?.pref?.clearFight&&hazards.length
 const showEffects=!subdued&&!o.shade&&(!o.resident||o===target||o.ally||o.gen>=6)&&(!hero?.pref?.simple||o===hero||portrait)&&(!o.bot||portrait||tiles(o,hero)>2)
 const garment=worn(o,1)
 const visibleWings=t>=4&&showEffects&&(!o.bot||portrait||hero.rules.wing)&&(!portrait||headingOverride!=null||!hideWings)
 const pair=visibleWings?plumage.pose(o,t,garment,heading,portrait,headingOverride!=null):[]
 if(showEffects&&(pair.length||o.relicIds?.size))aura(o,pair.length?t:0)
 const regalia=!subdued&&(portrait||o===hero||o===target)&&!hero?.pref.simple
 const melee=!portrait&&!!zone.id&&(o===hero||o===target||o.ally)&&(attacking||o.moving||auto||o.hurt>time)
 function feathers(front){
  if(!pair.length)return
  g.save()
  if(melee)g.globalAlpha*=attacking||auto||o.hurt>time?(front?.42:.61):.9
  plumage.draw(pair,front);g.restore()
 }
 const jewels=o.gear&&(portrait||showEffects&&(o===hero||o===target||o.ally)&&!hero.pref.simple)&&ornaments.active(o)
 const scene=portrait?'portrait':melee?'battle':o===hero?'field':'ally'
 if(jewels)ornaments.draw(o,scene,headingOverride!=null,false)
 feathers(false)
 const name=(base>=6&&frames['high'+body[j]]?'high':'')+body[j]
 const size=o.boss?109:o.elite?93:o===hero||portrait?84:78
 const art=wt>=5&&o.gear&&(!o.resident||o.ally||o===target||portrait)
 g.save()
 if(heading>4)g.scale(-1,1)
 g.save()
 if(art||o.gear&&!worn(o,0))clipHand(j,r,c,size/84,base>=6)
 const metrics=frame(name,r,c,size,frames[name][r][0][3])
 g.restore()
 if(j===1&&!c&&o.gear&&(art||!worn(o,0)))sleeve(name,r,size/84,base>=6)
 if(regalia)armGuard(o,r,c)
 g.restore()
 feathers(true)
 g.save()
 if(heading>4)g.scale(-1,1)
 if(art)drawArtifact(o,j,r,c,wt,portrait,headingOverride!=null)
 else if(wt)enchant(j,r,c,wt,metrics)
 g.restore()
 if(jewels)ornaments.draw(o,scene,headingOverride!=null,true)
 if(regalia&&base>=5)armorGleam(base)
 if(regalia)hatGleam(o,j,heading,worn(o,3)?.t||0)
}
function unitHeight(o){
 if(o.mob&&o.lv>=400){
  if(o.boss)return o.future?242:o.double?190:o.lv===500?295:256
  return o.elite?204:Math.round(146+(bodySizes[o.model]||88)*.25+(o.lv-400)*.25)
 }
 if(o.king!=null)return o.king?162:155
 if(o.npc)return 78
 if(typeof o.model==='number')return o.boss?111:o.elite?94:o===hero?86:78
 return monsterSize(o)
}
function drawUnit(o){
 if(!o.hp&&time-o.dead>.58)return
 const h=unitHeight(o)
 const pos=displayPos(o)
 g.save();g.translate(Math.round(pos.x),Math.round(pos.y))
 if(o.hide>time)g.globalAlpha=.52
 if(!o.hp)g.globalAlpha=Math.max(0,1-(time-o.dead)/.58)
 ellipse(0,-1,h*.35,h*.107,'#10080061')
 ellipse(0,-1,h*.24,h*.081,'#1b10054d')
 if(o===target||o.boss){
  const c=o.boss?'#ff4514':'#ff3922'
  ellipse(0,-1,h*.49,h*.218,c+'23',c+'cb',1.7)
  rune(0,0,h*.51,c)
  if(o===target){
   const r=Math.max(36,h*.55)+Math.sin(time*6)*2
   ellipse(0,0,r,r*.43,null,'#fff19b',2.5)
   for(const sign of [-1,1]){
    line(r*sign,0,(r+11)*sign,-7,'#ffcb3c',3)
    line(r*sign,0,(r+11)*sign,7,'#ffcb3c',3)
   }
  }
 }
 if((o===hero||o===target||o.boss)&&o.fire>time)sparks(0,0,'#ff681d',15,86,29)
 if(!o.hp){g.rotate(1.45*(time-o.dead)*2);g.translate(0,10)}
 if(o.hurt>time){
  g.globalAlpha*=.84
  if(o.mob&&!hero.pref.simple)g.translate(-Math.cos(o.face)*Math.sin((o.hurt-time)/.12*Math.PI)*4,0)
 }
 if(o.casting&&o.hp&&time<o.casting.t+o.casting.life&&!hero.pref.simple){
  const p=o.casting,u=(time-p.t)/p.life
  glow(0,-h*.54,h*(.21+.38*u),p.color,.18+.48*u)
  rune(0,0,h*.52,p.color)
  g.translate(0,-5*Math.sin(Math.PI*u));g.rotate(.048*Math.sin(u*Math.PI*2)*Math.cos(o.face))
 }
 if(o.npc)frame('extras',0,o.model,h)
 else if(o.king!=null)drawKing(o,h)
 else if(o.image)drawReflection(o,h)
 else if(typeof o.model==='number'){
  if(o.mob&&o.lv>=400)g.scale(h/84,h/84)
  drawPerson(o)
 }
 else drawCreature(o,h)
 if(o===hero&&hero.momentum)drawCharges()
 if(o.shield>time){ellipse(0,-42,39,55,'#289ffe38','#97ebffef',2);glow(-26,-58,21,'#6cbcff',.65)}
 if(o.rage>time||o.poison>time||o.slow>time)sparks(0,0,o.rage>time?'#ff4722':o.poison>time?'#68ed24':'#9cf7ff',10,h,27)
 g.restore()
}
const labels=[],bodyCenters=[],healthBounds=[]
function drawHeroLabel(o,p,h){
 const x=Math.round(p.x),y=Math.round(p.y),me=o===hero,full=me||o===target||o.enemy||o.ally||!o.resident||hero.rules.crowdLabels
 const near=tiles(o,hero)<=3
 if(!full&&!near&&o.id%5)return
 const name=o.name,col=o.shade?'#7eeaff':o.image?'#ffb855':me?hero.rep>=3?'#ff4141':hero.outlaw>time?'#bababa':'#fff6a2':o.enemy?'#ff6555':o.ally?'#90fffe':o.mob?'#ffb670':'#fff'
 const size=o.boss?17:me||o===target?16:14,tw=name.length*size
 let textY=y-Math.round(h*(o.boss?.38:.43))
 let header=y-Math.round(h*.95)
 const digits=n=>n>=10000?(Math.floor(n/1000)/10)+'万':Math.ceil(n)
 const title=digits(o.hp)+'/'+digits(o.max)+'/'+['Z','F','D'][o.model]+o.lv
 const w=Math.ceil(title.length*7.45)
 const overlaps=(a,b,u)=>labels.some(l=>Math.abs(l.x-x)<(l.w+u)/2+2&&l.top<=b&&l.y>=a)
 const onBody=(v,width)=>bodyCenters.some(a=>a.o!==o&&Math.abs(a.x-x)<width/2+2&&Math.abs(a.y-v)<9)
 const nearHP=(v,width)=>healthBounds.some(a=>Math.abs(a.x-x)<(a.w+width)/2+2&&Math.abs(v-a.y+8)<15)
 const safeName=v=>!overlaps(v-8,v+8,tw)&&!nearHP(v,tw)&&!onBody(v,tw)
 const nameY=[0,14,-14,22,-22].map(q=>q+textY).find(safeName)
 if(!nameY&&!full)return
 textY=nameY||textY
 const headY=(!zone.id&&!me&&!Oblique.active()?[y-71,y-103,y-68,y-75]:[header,header-12,header+12,header-23]).find(v=>!onBody(v-9,22)&&!nearHP(v-9,w)&&!overlaps(v-18,v+4,w)&&v<textY-13)
 const showHeader=headY!=null||full&&zone.id||me
 header=headY??header
 labels.push({o,x,y:textY+8,w:tw,top:textY-8,textY,textW:tw})
 if(showHeader){
  const width=o.boss?92:o===target?54:me?48:34,left=x-width/2
  g.fillStyle='#130400';g.fillRect(left-1,header-1,width+2,6)
  g.fillStyle='#531305';g.fillRect(left,header,width,4)
  g.fillStyle='#ce0709';g.fillRect(left,header,width*o.hp/o.max,4)
  g.fillStyle='#ff6753';g.fillRect(left,header,width*o.hp/o.max,1)
  textAt(title,x,header-9,o===target?'#ffecae':'#fffaf2',me||o.boss?14:13,false)
  if(o===target)textAt('▼',x,header-30+Math.sin(clock*4)*2,'#ffdb47',15,true)
  healthBounds.push({x,y:header,w,o})
 }
 textAt(name,x,textY,col,size,me||o.boss||o===target)
 const honor=me&&(endings[tale().ending]?.[0]||fairTitle())
 if(honor)textAt('‹ '+honor+' ›',x,header-28,'#ffe16b',14,true)
 if(o.stun>time||o.trap>time)textAt(o.trap>time?'困':'晕',x+27,header+10,'#fff167',14,true)
 if(o.until>time){
  const width=o.say.length*14+21
  g.fillStyle='#100d0bdb';g.fillRect(x-width/2,header-61,width,27)
  textAt(o.say,x,header-48,'#fff6cb',14)
 }
}
function drawName(o){
 if(!o.hp)return
 const pos=displayPos(o),h=unitHeight(o)+(Oblique.active()?(o.boss?63:o===hero?39:o.mob&&o.model==='guard'?22:14):0)
 if(o===hero||o.bot||o.contestant||typeof o.model==='number'&&o.mob)return drawHeroLabel(o,pos,h)
 let x=Math.round(pos.x)
 let y=Math.round(pos.y-h-7)
 if(Oblique.active()){
  const top=camY+vh/2-vh*.5/Oblique.zoom()
  if(o.boss&&o!==target&&pos.y>top+150)y=Math.max(y,top+45)
  if(o===target&&o.boss)return
  if(!o.boss&&o!==target&&(y<top+35||layer===2&&mobs.some(m=>m.boss&&m.hp&&Math.abs(x-m.x)<85&&y<m.y+8&&y>m.y-223)))return
 }
 const col=o===hero?o.rep>=3?'#ff514b':o.outlaw>time?'#bababa':'#fffa65':o.npc?'#acff62':o.enemy?'#ff3931':o.bot?o.ally?'#6cfcff':'#fff9db':o.boss?'#ff8b38':o.pet?'#a8ebff':o.elite?'#ffd853':'#f7e5cd'
 const badge=o===hero&&(endings[tale().ending]?.[0]||fairTitle())
 const tag=badge?'['+badge+'] ':o.ally?'[队] ':o.boss?'◆ ':o===hero&&auto?'[自动] ':''
 const role=unitRole(o),meta=o.npc?'':o.lv+'级'+(role?' · '+role:'')
 const name=tag+o.name+(role||o.npc?'':' '+meta)
 const full=!!meta&&!!role
 const w=Math.max(name.length*(o.boss?16:14),full?79:52)
 const y0=y,x0=x
 const height=full?41:24
 // A nearby monster's name also has to clear the player's HP and class line.
 const collides=()=>bodyCenters.some(a=>a.o!==o&&Math.abs(x-a.x)<w*.5+4&&y+6>a.y-9&&y-height<a.y+9)||
  labels.some(a=>Math.abs(x-a.x)<(w+a.w)*.5+4&&y>a.top&&y-height<a.y)||
  healthBounds.some(a=>Math.abs(x-a.x)<(w+a.w)*.5+4&&y+5>a.y-18&&y-height<a.y+5)
 if(collides()){
  search:for(const dy of [-31,-62,-93,-124,-155,-186]){
   for(const dx of [0,-43,43,-90,90,-136,136]){
    x=x0+dx;y=y0+dy
    if(!collides())break search
   }
  }
 }
 labels.push({o,x,y:y+5,w,top:y-height,textY:y-(o.npc?0:11),textW:name.length*(o.npc||o.boss?16:14)})
 if(y<y0-16||x!==x0)line(x,y+4,x0,y0,'#ffdfa568',1)
 if(!o.npc){
  const size=o.boss?100:o===target?76:52
  healthBounds.push({o,x,y:y+9,w:size})
  g.fillStyle='#150901';g.fillRect(x-size/2-1,y-2,size+2,7)
  g.fillStyle='#710d02';g.fillRect(x-size/2,y-1,size,5)
  g.fillStyle=o.ally?'#1acc9a':'#e82819';g.fillRect(x-size/2,y-1,size*o.hp/o.max,5)
  g.fillStyle='#ffb27a';g.fillRect(x-size/2,y-1,size*o.hp/o.max,1)
 }
 textAt(name,x,y-(o.npc?0:11),col,o.npc||o.boss?16:14,o===hero||o.npc||o.boss||o===target)
 if(full)textAt(meta,x,y-28,o===hero?'#fff6ca':col,13,true)
 const above=y-(full?46:30)
 if(o.npc&&o.act==='map'||o===target)textAt('▼',x,above+Math.sin(clock*4)*3,'#ffdb47',16,true)
 if(o.stun>time||o.trap>time)textAt(o.trap>time?'困':'晕',x+w/2+7,y-11,'#fff167',14,true)
 if(o.until>time){
  const w=o.say.length*14+21
  g.fillStyle='#100d0bdb';g.fillRect(x-w/2,y-75,w,27)
  textAt(o.say,x,y-62,'#fff6cb',14)
 }
}
const npcs=townsfolk.map(([n,j,x,y,act])=>({...unit(n,j,x,y),npc:true,act}))
function mapImage(z){
 const n=layer===4&&z===zone&&view!=='map'&&view!=='quest'?'skyhall':z.floor
 if(n==='courts'||z===zone&&(inTale()&&runArea.n>2||inOracle())&&!['map','quest'].includes(view)){
  const u=z===zone&&inTale()&&!onRiver()?runArea.n-3:inOracle()&&z===zone?4:z.court
  return [images.courts,u%3*512+3,Math.floor(u/3)*512+3,506,506]
 }
 if(n.startsWith('lands')||n.startsWith('halls')){
  const img=images[n.slice(0,-1)],s=img.width/2,t=+n.slice(-1)
  return [img,(t%2)*s+2,Math.floor(t/2)*s+2,s-4,s-4]
 }
 const im=images[n];return [im,0,0,im.width,im.height]
}
function terrain(){
 if(!zone.id)return cityGround()
 if(isField()&&!(inTale()&&runArea.n>2||inOracle())){
  drawEarth()
  if(onRiver()&&['self','twin','machine','tide','storm','kings'].includes(runArea.c.mode))courtSeal()
  return
 }
 courtPaving()
 if(layer===2){
  for(const o of field.cover){
   if(o.x<camX-80||o.x>camX+vw+80||o.y<camY-10||o.y>camY+vh+124)continue
   ellipse(o.x,o.y,36,18,'#140d09aa')
   if(field.profile===1||field.profile===5)prop('wild',5,o.x,o.y+13,82,112)
   else prop('walls',zone.kind==='ice'?12:field.profile===4?5:2,o.x,o.y+22,79,69)
  }
 }
 if([9,10,14,16,19,20].includes(zone.id)){
  let snow=zone.id===10||zone.id===16
  for(let i=1;i<=62;i++){
   const px=(i*919.83+15*Math.sin(i+clock))%W,py=(i*501.93+H*30+clock*(snow?45:-36))%H
   if(snow)ellipse(px,py,1.4,1.4,'#ffffffac')
   else line(px,py,px-1,py+4,i%2?'#ffbb3966':'#ff581793',1.5)
  }
 }
}
function drawDrop(d,picked=false){
 const {x,y,e}=d,c=e.relic?'#ffcf38':gearColor(e)
 if(d.dim&&d.beam&&hero.pref.beams)glow(x,y,31,c,.6,.58)
 if(!d.dim&&d.beam&&hero.pref.beams){
  const tall=e.t>=9||e.relic||d.exhibit&&e.t>=8
  const h=tall?Math.max(vh+60,y-camY+80):((e.book!=null?185:107)+Math.sin(clock*4+d.x)*12)
  g.save();g.globalCompositeOperation='lighter'
  const fill=g.createLinearGradient(x,y-h,x,y)
  fill.addColorStop(0,c+(tall?'8e':'00'));fill.addColorStop(1,c+'bc')
  if(tall){
   const fog=g.createLinearGradient(x-24,y,x+24,y)
   for(const [f,a] of [[0,'00'],[.4,'4a'],[.5,'a8'],[.6,'4a'],[1,'00']])fog.addColorStop(f,c+a)
   g.fillStyle=fog;g.fillRect(x-24,y-h,48,h);glow(x,y,46,c,.95,.55);rune(x,y,33,c)
   for(let i=0;i<18;i++){
    const v=(i*91+clock*161)%h,xx=x+Math.sin(v*.023+i)*13
    line(xx,y-v,xx,y-v+7,'#fffbd8aa',1.4)
   }
  }
  g.fillStyle=fill;g.fillRect(x-5,y-h,10,h);g.fillRect(x-1,y-h,2,h)
  if(e.relic){
   for(let i=-1;i<=1;i+=2)for(let k=0;k<18;k++){
    const px=j=>x+i*16*Math.sin(clock*4+j*.47)
    line(px(k),y-h*k/18,px(k+1),y-h*(k+1)/18,'#ffbf45a6',2)
   }
   rune(x,y,33,c)
  }
  glow(x,y,28,c,.79,.43);sparks(x,y,c,10,Math.min(h,240)*.67,13);g.restore()
 }
 if(picked)return
 if(d.since!=null){g.save();g.strokeStyle='#ffe56a';g.lineWidth=3;g.beginPath();g.arc(x,y-13,23,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,(time-d.since)/pickupDwell));g.stroke();g.restore()}
 const cy=y-11+Math.sin(clock*4)*2
 // Keep the item visible even where the centre of a pillar saturates.
 const shade=g.createRadialGradient(x,cy,6,x,cy,22)
 shade.addColorStop(0,'#0c0603e6');shade.addColorStop(1,'#0c060300')
 ellipse(x,cy,22,22,shade)
 g.save();g.globalCompositeOperation='screen';iconDraw(iconOf(e),x,cy,34);g.restore()
}
function dropNames(){
 const rects=labels.map(l=>({x:l.x,y:l.textY,w:l.textW}))
 for(const d of drops){
  let name=(d.exhibit?'[试]':'')+(d.e.relic?'【专属】':'')+(highIndex(d.e)>=0?gearLevel(d.e)+' ':'')+titleOf(d.e),x=d.x,y=d.y+12,w=name.length*15+10
  if(x<camX-60||x>camX+vw+60||y<camY||y>camY+vh+12){d.label=null;continue}
  const middle=x+w/2>camX+vw/2-140&&x-w/2<camX+vw/2+140
  const limit=camY+vh-(middle?187:x>camX+vw-287?174:64)
  const dir=y+60>=limit?-18:18
  y=Math.min(limit,y)
  while(rects.some(r=>Math.abs(y-r.y)<18&&Math.abs(x-r.x)<(w+r.w)/2))y+=dir
  if(Math.abs(y-d.y)>28)line(x,d.y,x,y,'#ffe99d70',1)
  rects.push({x,y,w});d.label={x,y,w}
  g.fillStyle='#110d0ac2';g.fillRect(x-w/2,y-9,w,18)
  textAt(name,x,y,d.e.relic?'#ffe441':gearColor(d.e),14,true)
 }
}
function drawCone(p,f,impact){
 g.save();g.scale(CW,CH)
 const side=p.range+.5
 g.beginPath();g.rect(-side,-side,side*2,side*2);g.clip()
 g.rotate(p.angle)
 const sector=(r,c,edge)=>{
  g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-p.spread,p.spread);g.closePath()
  g.fillStyle=c;g.fill()
  if(edge){g.lineWidth=.052;g.strokeStyle=edge;g.stroke()}
 }
 sector(side*1.45,impact?'#bafa5466':'#78e00c38','#e2ff91')
 sector(side*1.45*f,'#b4ff554e')
 if(impact)for(let i=0;i<24;i++){
  const a=(i%8-3.5)*p.spread*.27,r=(i*.73+f)*side%side
  glow(r*Math.cos(a),r*Math.sin(a),.84,'#acfc57',.56)
 }
 g.restore()
}
function drawWarning(p){
 const f=clamp((time-p.t)/p.life,0,1)
 g.save();g.translate(p.x,p.y)
 if(p.root==='spines'){
  for(const a of p.cells){
   const x=a.x-p.x,y=a.y-p.y
   glow(x,y,CW*.65,p.color,.25+.33*f,CH/CW)
   g.strokeStyle='#ffb664';g.lineWidth=1.5;g.strokeRect(x-CW/2+1,y-CH/2+1,CW-2,CH-2)
   ellipse(x,y,CW*.44*f,CH*.44*f,'#fe45289e','#ffe3a3',1.5)
  }
 }else if(p.root==='venom')drawCone(p,f,false)
 else castLines(p,f)
 g.restore()
}
function drawFx(f){
 const t=clamp((time-f.t)/f.life,0,1),s=f.r,c=f.color,alpha=Math.min(1,2.4*(1-t))
 const intensity=hero.pref.clearFight&&hazards.length&&f.type!=='text'?.32:1
 g.save();g.translate(f.x,f.y);g.globalAlpha=alpha*intensity
 if(f.type==='shatter')impactDebris(f,t)
 else if(f.type==='blink'){
  for(let k=0;k<9;k++){
   const u=clamp(1.34*t-k*.04,0,1)
   glow((f.to.x-f.x)*u,(f.to.y-f.y)*u-54,24,c,.55,1.7)
  }
 }else if(f.type==='spines'){
  for(const a of f.cells){
   const x=a.x-f.x,y=a.y-f.y,v=Math.min(1,6*t,1.55*(1-t))
   glow(x,y,43,c,.9,.56)
   for(let i=-1;i<=1;i++)thornShard(x+i*9,y+6,s*v*(i?.76:1.25),i*.28)
  }
 }else if(f.type==='breath')drawCone(f.cone,t,true)
 else if(f.type==='sigil')sigilStorm(f,t)
 else if(f.type==='meteor')drawRain(t)
 else if(f.type==='text'){
  textAt(f.str,0,-50*t-15*Math.sin(t*Math.PI),c,f.strong?23:17,true)
 }else if(f.type==='orb'||f.type==='paper'){
  const x=(f.to.x-f.x)*t,y=(f.to.y-f.y)*t-42
  glow(x,y,s*2.1,c)
  line(x,y,x+(f.x-f.to.x)*.14,y+(f.y-f.to.y)*.14,c+'bb',3)
  if(f.type==='paper'){
   g.translate(x,y);g.rotate(-clock*13)
   g.fillStyle='#ffed85';g.fillRect(-6,-13,12,26);textAt('令',0,0,'#f62a06',11,true,'#fd9')
  }else ellipse(x,y,s*.63,s*.63,'#fff4ce')
 }else if(f.type==='rise'||f.type==='charge'){
  glow(0,-35,s,c,.63,1.38);ellipse(0,0,s*t,s*t*.5,null,c,3)
  sparks(0,0,c,22,100,s*.75)
 }else if(f.type==='flash'){
  glow(0,-27,s*(1+t),c,1)
  for(let i=0;i<7;i++){const a=i*TAU/7;line(Math.cos(a)*s*t,-28+Math.sin(a)*s*t,Math.cos(a)*s*.42*t,-28+Math.sin(a)*s*.42*t,'#fff3b4',1.5)}
 }else if(f.type==='arc'&&Oblique.active()){
  // Tapered bands follow the strike direction. Radii only affect the light.
  g.translate(0,-47);g.scale(1,.64)
  const sweep=f.ang-.96+t*2.02
  for(let j=0;j<4;j++){
   const start=sweep-2.08+t*.33+j*.061
   const width=[.51,.31,.12,.036][j],r=s*(.71+.32*t+.032*j)
   g.globalCompositeOperation=j?'lighter':'source-over'
   const color=['#93231485',c+'91','#ffac49c7','#fffad9'][j]
   g.beginPath()
   for(let k=0;k<=36;k++){
    const a=start+k*.066,d=r*(.89+.15*k/36)
    g.lineTo(d*Math.cos(a),d*Math.sin(a))
   }
   for(let k=36;k>=0;k--){
    const a=start+k*.066,d=r*(.89+.15*k/36-width*Math.sin(k*Math.PI/36))
    g.lineTo(d*Math.cos(a),d*Math.sin(a))
   }
   g.fillStyle=color;g.fill()
  }
  const a=sweep-.12
  glow(Math.cos(a)*s*.84,Math.sin(a)*s*.84,29,'#ff6c23',.87)
 }else if(f.type==='arc'){
  g.translate(0,-30);g.scale(1,.78);g.rotate(f.ang-.8+t*1.5)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<8;i++){
   g.beginPath();g.arc(0,0,s*(.59+t*.38+i*.024),-1.72+i*.09,.61)
   g.strokeStyle=i===7?'#ffffe3':c+'68';g.lineWidth=i===7?3:5;g.stroke()
  }
 }else if(f.type==='line'){
  g.rotate(f.ang);g.globalCompositeOperation='lighter'
  const w=f.heavy?43:13
  for(let i=-3;i<=3;i++)line(0,i,s*Math.min(1,t*3),i*w/3,i===0?'#fffdda':c+'aa',w/3)
  for(let i=0;i<9;i++)glow(i*s/9,Math.sin(i)*w/3,w*1.23,c,.53)
 }else if(f.type==='bolt'){
  glow(0,-32,88,c,.85,1.45)
  for(let j=-1;j<=1;j++){
   let x=0,y=-9
   for(let i=0;i<14;i++){
    const u=j*(i+1)*6+Math.sin(i*9+Math.floor(clock*42)+j)*15
    line(x,y,u,y-25,c+'87',j?4:12);line(x,y,u,y-25,'#fff',j?1:3)
    x=u;y-=25
   }
  }
 }else if(f.type==='ice'||f.type==='venom'){
  for(let i=0;i<32;i++){
   const a=i*8.17+t*6,r=s*(i%10+1)/10,x=r*Math.cos(a),y=r*.62*Math.sin(a)-22
   if(f.type==='ice'){
    g.beginPath();g.moveTo(x-9,y);g.lineTo(x+8,y);g.lineTo(x+5,y-(34+i%4*10)*Math.sin(t*3));g.closePath()
    g.fillStyle='#69deffbd';g.fill();g.strokeStyle='#e1faff';g.lineWidth=1.8;g.stroke()
   }else glow(x,y,28,c,.63)
  }
  ellipse(0,-8,s,s*.54,c+'42',c,2)
 }else if(Oblique.active()&&(f.type==='fire'||f.type==='flare')){
  // The front row of a wall can overlap several neighbouring cells. Use
  // translucent tongues with a soft base instead of adding opaque faces.
  const wall=f.type==='fire',k=wall?.66:.88
  g.globalAlpha*=k
  glow(0,-4,s*1.17,c,.41,.52)
  const count=wall?14:22
  for(let i=0;i<count;i++){
   const a=i*2.399,r=s*Math.sqrt((i+.5)/count),x=r*Math.cos(a),y=r*.48*Math.sin(a)
   const phase=clock*7.9+a+f.x*.027+f.y*.019
   const h=(wall?28:39)*(1+.37*Math.sin(phase)+.21*Math.cos(phase*1.7))
   const drift=7*Math.sin(phase*.79),w=4.1+3.8*(.5+.5*Math.cos(a*3))
   const flame=g.createLinearGradient(x,y+4,x,y-h)
   flame.addColorStop(0,'#ff4b0600')
   flame.addColorStop(.22,'#ffb73dda')
   flame.addColorStop(.46,'#ff70159d')
   flame.addColorStop(.8,'#ff38055d')
   flame.addColorStop(1,'#ff270600')
   g.fillStyle=flame;g.beginPath()
   g.moveTo(x,y+4);g.bezierCurveTo(x-w*2,y-h*.23,x+drift-w,y-h*.44,x+2*drift,y-h)
   g.bezierCurveTo(x+drift*.52,y-h*.38,x+w*2,y-h*.29,x,y+4);g.fill()
   glow(x,y-h*.23,w*1.62,'#ffa529',.55,1.31)
   if(i%2===0){
    const u=(i*.307+clock*1.67)%1,v=y-u*49
    line(x+drift,v,x+drift+1,v-4,'#ffd675',1.24)
   }
  }
 }else{
  const wall=f.type==='fire'
  g.globalAlpha=(wall?Math.min(1,(1-t)*7):alpha)*intensity
  glow(0,-10,s*1.12,c,.62,.68)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<28;i++){
   const a=i*7.3,r=s*(i%7+1)/7,x=r*Math.cos(a),y=r*.51*Math.sin(a)
   const h=(20+32*(1+Math.sin(i+clock*13)))*(wall?.8:1)
   g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x+5,y-h*.48,x+Math.sin(i+clock*9)*15,y-h)
   g.quadraticCurveTo(x+13,y-h*.45,x+8,y);g.fillStyle=i%3?c+'a6':'#ffb324ce';g.fill()
  }
 }
 g.restore()
}
function drawIntro(){
 const im=images.intro,k=Math.max(vw/im.width,vh/im.height)
 g.drawImage(im,(vw-im.width*k)/2,(vh-im.height*k)/2,im.width*k,im.height*k)
 if($('arrival')){
  const sky=g.createLinearGradient(0,0,0,vh)
  sky.addColorStop(0,'#09030877');sky.addColorStop(.55,'#52260814');sky.addColorStop(1,'#0a040148')
  g.fillStyle=sky;g.fillRect(0,0,vw,vh)
  sparks(vw/2,vh,'#ffc473',55,vh,vw*.86)
  return
 }
 const y=vh*.68,gap=clamp(vw*.24,242,315)
 const depth=Oblique.canRenderIntro()
 const titleH=roleModels.some(Boolean)?108:138
 g.drawImage(images.title,vw/2-titleH*1.5,vh*.025,titleH*3,titleH)
 textAt('长 明 三 百 零 七 年　·　天 河 逆 流',vw/2,vh*.025+titleH-5,'#ffe292',17,true)
 for(let j=0;j<3;j++){
  const x=vw/2+(j-1)*gap
  g.save();g.translate(x,y)
  const lift=chosenJob===j?clamp((clock-roleChosenAt)/.28,0,1):0
  const k=clamp(vh/608,1,1.32)*(1+lift*.055)
  g.translate(0,-lift*6)
  g.scale(k,k)
  if(chosenJob===j)glow(0,-84,163,'#f59822',.5)
  ellipse(0,0,80,21,'#080403a8')
  glow(0,-95,105,shine[[7,9,8][j]],.25,1.2)
  sparks(0,-9,shine[[7,9,8][j]],19,208,81)
  if(depth){g.restore();continue}
  const o=roleModels[j]
  if(o){
   const ornate=Math.max(worn(o,1)?.t||0,worn(o,0)?.t||0,o.six)>=4||ornaments.active(o)
   const size=ornate?Math.min(2.02,gap/(125*k)):2.52
   g.scale(size,size)
   drawPerson(o,true,[1,0,7][j])
  }else{
   g.scale(j===2?-2.52:2.52,2.52)
   frame('high'+body[j],j===1?0:1,0,84)
  }
  g.restore()
 }
 if(depth)Oblique.lineup(vw/2,gap,y)
 for(let i=0;i<55;i++){
  const x=(i*167.91+clock*32)%vw,y=vh-((i*83.7+clock*57)%vh)
  line(x,y,x+1.5,y-2,'#ffc2459c',1.5)
 }
}
let camZone=-1,camTime=0,lookX=0,lookY=0
function followView(){
 const den=Oblique.active()&&layer===2
 const boss=den&&mobs.find(m=>m.boss&&m.hp&&tiles(m,hero)<=9)
 const a=target?.hp?target:boss
 const pos=displayPos(hero)
 const anchorX=pos.x-vw/2,anchorY=pos.y-vh*(inYard()?.634:zone.id?.54:.55)
 let x=anchorX,y=anchorY
 if(a){
  const other=displayPos(a)
  const distance=Math.max(Math.abs(other.x-pos.x)/CW,Math.abs(other.y-pos.y)/CH)
  x+=clamp((other.x-pos.x)*.45,-124,124)
  const zoom=Oblique.zoom()
  const margin=vh/2*(1-1/zoom)
  const top=unitHeight(a)+(a.boss?94:85)+margin+(Oblique.active()&&a.boss?(target?90:44):0)
  const bottom=vh-(Oblique.active()?(a.boss?66:104)+margin:182)
  if(other.y<pos.y)y=clamp(Math.min(y,other.y-top),pos.y-bottom,y)
  else y=clamp(Math.max(y,other.y-bottom),y,pos.y-198)
  const focus=clamp((14-distance)/5,0,1)
  x=anchorX+(x-anchorX)*focus;y=anchorY+(y-anchorY)*focus
 }
 // Anchor the map to the displayed foot position, smoothing only the combat framing.
 const changed=terrainSeed!==camZone
 const f=changed?1:1-Math.exp(-18*Math.max(0,clock-camTime))
 lookX+=f*(x-anchorX-lookX)
 lookY+=f*(y-anchorY-lookY)
 x=anchorX+lookX;y=anchorY+lookY
 x=clamp(x,0,W-vw);y=vh>=H?(H-vh)/2:clamp(y,0,H-vh)
 camX=x;camY=y;camZone=terrainSeed;camTime=clock
}
function drawWorld(){
 if(!hero)return drawIntro()
 followView()
 const visible=[hero,...(runArea?.followers||[]),...bots.filter(b=>b.present),...mobs,...(zone.id?[]:npcs),pet].filter(o=>o&&o.x>camX-140&&o.x<camX+vw+140&&o.y>camY-60&&o.y<camY+vh+350).sort((a,b)=>a.y-b.y)
 const zoom=Oblique.zoom()
 g.save()
 if(zoom!==1){
  g.translate(vw/2,vh/2);g.scale(zoom,zoom);g.translate(-vw/2,-vh/2)
 }
 const depth=Oblique.paint(visible)
 if(!depth){g.fillStyle='#241714';g.fillRect(0,0,vw,vh)}
 g.save();g.translate(-Math.round(camX),-Math.round(camY))
 if(!depth)terrain()
 else {Realm3.light();if(!zone.id)safetyCurtain()}
 g.save()
 if(depth&&aim<0)g.globalAlpha=target?.hp ? .43 : .2
 drawTiles()
 g.restore()
 drawFair();drawPath();drawSites()
 marchGround()
 if(onRiver())riverArt()
 if(inOracle())oracleArt()
 if(runArea?.judgment)drawJudgment()
 if(runArea?.mark)drawGateMark(runArea.mark)
 for(const z of hazards)drawWarning(z)
 if(goal)ellipse(goal.x,goal.y,16+Math.sin(clock*8)*5,9,null,'#ffef7e',2)
 for(const f of fx)if(f.type==='looted'){
  const age=time-f.t+(inTale()&&runArea.won?runArea.linger-(f.linger||0):0),u=clamp(age/.24,0,1)
  g.save();g.globalAlpha=clamp(1-age/f.life,0,1)
  drawDrop(f.drop,true)
  g.globalCompositeOperation='screen'
  if(u<1)iconDraw(iconOf(f.drop.e),f.x+(hero.x-f.x)*u,f.y+(hero.y-f.y-25)*u-12-32*Math.sin(u*Math.PI),32-17*u)
  g.restore()
 }
 for(const d of drops)drawDrop(d)
 for(const f of fx)if(f.type==='fire')drawFx(f)
 for(const a of visible){
  if(depth){Oblique.symbols(a);continue}
  if(a!==hero&&a.hp&&a.y>hero.y&&a.y-hero.y<Math.max(96,unitHeight(a))&&Math.abs(a.x-hero.x)<Math.max(39,unitHeight(a)*.4)){
   g.save();g.globalAlpha=a.mob&&a.lv>=400?.42:.65;drawUnit(a);g.restore()
  }else drawUnit(a)
 }
 drawSpirits(depth)
 for(const f of fx)if(f.type!=='text'&&f.type!=='fire'&&f.type!=='looted')drawFx(f)
 if(!depth&&zone.id&&target?.hp){
  const t=displayPos(target)
  ellipse(t.x,t.y,unitHeight(target)*.46,unitHeight(target)*.19,null,'#fff095cf',1.7)
 }
 labels.length=bodyCenters.length=healthBounds.length=0
 for(const o of visible){
  const p=displayPos(o)
  if(o.hp)bodyCenters.push({o,x:p.x,y:p.y-(zone.id?unitHeight(o)*.48:38)})
 }
 for(const a of visible.slice().sort((a,b)=>(b===hero?3:b===target?2:0)-(a===hero?3:a===target?2:0))){
  drawName(a)
 }
 dropNames()
 if(onRiver())riverArt(true)
 if(inOracle())oracleArt(true)
 if(runArea?.judgment)drawJudgment(true)
 if(runArea?.mark){
  const m=runArea.mark
  textAt((m.cross?'十字落雷 · 斜走两格':'焚天阵 · 离开红格')+'  '+(m.until-time).toFixed(1)+' 秒',camX+vw/2,camY+140,'#ffe877',19,true)
 }
 // Telegraph edges always go above sprites, wings, loot and damage text.
 const clear=hero.pref.clearFight&&hazards.length
 for(const f of fx)if(f.type==='text'&&(!clear||f.strong||f.str.includes('吸血')||!/^[-−+0-9]/.test(f.str)))drawFx(f)
 let threat
 for(const z of hazards){
  const f=clamp((time-z.t)/z.life,0,1)
  g.save();g.translate(z.x,z.y)
  if(!z.root)castLines(z,f,true)
  else if(clear&&z.root==='spines'){
   for(const p of z.cells){
    g.strokeStyle='#ffe196';g.lineWidth=3
    g.strokeRect(p.x-z.x-CW/2+1,p.y-z.y-CH/2+1,CW-2,CH-2)
   }
  }else if(clear&&z.root==='venom')drawCone(z,f,false)
  g.restore()
  if(clear&&(!threat||z.t+z.life<threat.t+threat.life)&&insideWarning(z,hero)&&visibleLine(z.source,hero))threat=z
 }
 if(threat){
  const action=threat.line?'横移':threat.root==='spines'?'离开黄格':threat.root==='venom'?'避开毒幕':'出圈'
  const h=displayPos(hero)
  ellipse(h.x,h.y,23,10,null,'#270e08',6)
  ellipse(h.x,h.y,23,10,null,'#ffb853',3)
  const cx=camX+vw/2,cy=camY+vh/2+((depth?100:62)-vh/2)/zoom
  g.fillStyle='#201009ef';g.fillRect(cx-94,cy-16,188,32)
  line(cx-94,cy+16,cx+94,cy+16,'#ffbd59',2)
  textAt(action+'　'+Math.max(0,threat.t+threat.life-time).toFixed(1)+' 秒',cx,cy,'#ffe79b',21,true)
 }
 g.restore();g.restore()
 if(showcase)previewFrame($('portrait'),showcase)
}
function minimap(){
 const c=$('mini');if(c&&hero)paintMap(c)
}

// Movement stays in the same world coordinates as the damage test.
function castLines(p,f,outline=false){
 const c=p.color||'#ff6c39',glint=f>.74?'#fffadd':'#ffd291',strong=!hero.pref.simple
 g.save();g.lineCap='round'
 if(outline)g.globalAlpha*=hero.pref.clearFight?1:.77
 if(p.line){
  const w=p.width,l=p.len,x=f*l
  g.rotate(p.ang)
  if(!outline){
   const halo=g.createLinearGradient(0,-w,0,w)
   for(const [i,a] of [[0,'66'],[.12,'19'],[.47,'0b'],[.5,'46'],[.53,'0b'],[.88,'19'],[1,'66']])halo.addColorStop(i,c+a)
   g.fillStyle=halo;g.fillRect(0,-w,l,2*w)
   for(let k=0;k<6;k++){
    const u=((k/6+f*.48)%1)*l
    for(const s of [-1,1])line(u-14,s*w*.25,u,0,c+'ce',2)
   }
   if(strong)glow(x,0,w*1.28,c,.45,.76)
   line(x,-w,x,w,glint,2)
  }
  for(const s of [-1,1]){
   if(outline&&hero.pref.clearFight)line(0,s*w,l,s*w,'#200907cf',6)
   line(0,s*w,l,s*w,c,outline?hero.pref.clearFight?3:1.4:4)
   line(0,s*w,x,s*w,glint,1.6)
   for(let k=0;k<=l;k+=48)line(k,s*w,k+5,s*(w-5),glint,1.3)
  }
  line(l,-w,l,w,c,2.5)
 }else{
  const r=p.r
  if(!outline){
   const halo=g.createRadialGradient(0,0,0,0,0,r)
   for(const [i,a] of [[0,'3b'],[.24,'10'],[.78,'16'],[.94,'42'],[1,'93']])halo.addColorStop(i,c+a)
   ellipse(0,0,r,r,halo,c,2.6)
   ellipse(0,0,r*(.90-.76*f),r*(.90-.76*f),null,c+'cc',1.5)
   if(strong){
    g.save();g.rotate(-f*1.9)
    for(let j=0;j<8;j++){
     g.rotate(TAU/8)
     line(.48*r,0,.38*r,.085*r,c+'d8',1.7)
     line(.48*r,0,.38*r,-.085*r,c+'d8',1.7)
     line(.47*r,0,.64*r,0,glint,1)
    }
    g.restore();glow(0,0,r*.43,c,.38+f*.36)
   }
  }
  if(outline&&hero.pref.clearFight)ellipse(0,0,r,r,null,'#1a0714df',6.8)
  ellipse(0,0,r,r,null,c,outline?hero.pref.clearFight?3.2:1.5:3.4)
  g.beginPath();g.arc(0,0,r-3,-Math.PI/2,TAU*f-Math.PI/2);g.strokeStyle=glint;g.lineWidth=2.3;g.stroke()
  for(let k=0;k<24;k++){
   const x=Math.cos(k*TAU/24),y=Math.sin(k*TAU/24),u=k%3?r-5:r-12
   line(x*u,y*u,x*r,y*r,glint,k%3?1:2.6)
  }
 }
 g.restore()
}
function impactDebris(f,t){
 const c=f.color,r=f.r*(.19+.96*Math.sqrt(t))
 ellipse(0,0,r,r*.68,null,c,4*(1-t)+.7)
 if(hero.pref.simple)return
 for(let i=0;i<17;i++){
  const angle=2.39996*i,d=r*(.53+.035*(i%13))
  const x=d*Math.cos(angle),y=d*Math.sin(angle)*.65,h=(28+i%6*12)*4*t*(1-t)
  ellipse(x,y,4,1.4,'#160e0955')
  line(x*.86,y-h*.85,x,y-h,c,3.6)
  line(x*.93,y-h*.96,x,y-h,'#fffade',1.7)
 }
}
function drawSpirits(depth=false){
 for(const a of companions){
  const b=a.owner
  if(!b.hp||b!==hero&&!b.present||tiles(b,hero)>15)continue
  const pos=displayPos(b),c=breeds[a.breed][6]
  g.save();g.translate(pos.x+(b===hero?-38:39),pos.y+7)
  ellipse(0,0,21,6,'#0c0907a8',c+'aa')
  g.translate(0,-9+Math.sin(clock*3+a.breed)*3)
  if(!hero.pref.simple)glow(0,-14,34,c,.39)
  if(!depth){g.save();drawCreature(a,47);g.restore()}
  if(b===hero||b.ally)textAt(a.name,0,7,c,12,true)
  g.restore()
 }
}
function marchGround(){
 if(!inMarch())return
 const r=runArea
 for(const p of r.wells){
  const c=p.lit?'#69ffcd':'#76caff'
  glow(p.x,p.y,74,c,.48,.56);rune(p.x,p.y,57,c)
  textAt(p.lit?'泉涌':'月井',p.x,p.y-22,c,16,true)
 }
 if(r.i>3)courtSeal()
}

