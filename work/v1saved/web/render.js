'use strict'
const $=id=>document.getElementById(id),canvas=$('world'),images={}
let g=canvas.getContext('2d',{alpha:false}),vw=1080,vh=608,scale=1,pixel=1,camX=0,camY=0,clock=0
const resource=n=>window.resources?.[n+'.webp']||n+'.webp'
const allArt=['icons','relics','wings','hardware','title','city','tomb','intro','manor',...Object.keys(frames),'mine','lava','snow','abyss','lands1','lands2','lands3','lands4']
async function loadArt(){
 await Promise.all(allArt.map(n=>new Promise((resolve,reject)=>{
  let im=images[n]=new Image()
  im.onload=resolve;im.onerror=()=>reject(new Error('无法载入 '+n));im.src=resource(n)
 })))
 // Fade the perimeter of each atlas cell so adjacent wing feathers do not form hard seams.
 const sheet=images.wings
 const wings=document.createElement('canvas'),d=sheet.width/3,c=wings.getContext('2d')
 wings.width=sheet.width;wings.height=sheet.height;c.drawImage(sheet,0,0)
 c.globalCompositeOperation='destination-in'
 for(let i=0;i<9;i++){
  let x=i%3*d,y=Math.floor(i/3)*d
  c.save();c.beginPath();c.rect(x,y,d,d);c.clip()
  for(let a=0;a<2;a++){
   const fade=c.createLinearGradient(x,y,x+(a?0:d),y+(a?d:0))
   for(let v of [0,.105,.895,1])fade.addColorStop(v,v===0||v===1?'transparent':'#fff')
   c.fillStyle=fade;c.fillRect(x,y,d,d)
  }
  c.restore()
 }
 images.wings=wings
 for(const k of ['icons','relics','hardware','title'])document.documentElement.style.setProperty('--'+k,'url("'+resource(k)+'")')
}
function resize(){
 const w=window.innerWidth,h=window.innerHeight
 const ratio=clamp(w/h,1,2.35)
 vw=Math.round(Math.max(1080,608*ratio));vh=Math.round(Math.max(608,1080/ratio))
 scale=Math.min(w/vw,h/vh);pixel=clamp(scale*(window.devicePixelRatio||1),1,1.6)
 const el=$('stage')
 el.style.cssText='width:'+vw+'px;height:'+vh+'px;transform:translate(-50%,-50%) scale('+scale+')'
 canvas.width=Math.round(vw*pixel);canvas.height=Math.round(vh*pixel)
 g.setTransform(pixel,0,0,pixel,0,0)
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
 const im=images[idx<36?'icons':'relics'],i=idx%36,k=im.width/6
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
 if(t>=4){
  const s=(t===4?97:100+t*6)*(1+Math.sin(clock*2.7)*.027)
  const j=wingIndex[t],im=images.wings,d=im.width/3
  glow(0,-45,63,col,.3)
  g.drawImage(im,d*(j%3)+3,d*Math.floor(j/3)+2,d-6,d-4,-s/2,-47-s*.44,s,s*.81)
  if(t>=7)sparks(0,-18,col,t+4,84,s*.46)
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
function drawPerson(o,portrait=false){
 const j=o.model,base=o.gear?.[1]?.t??(o.gear?0:o.gen||0),wt=o.gear?.[0]?.t??(o.gear?0:o.gen||0)
 const t=Math.max(base,Math.max(0,o.six??0)),a=clamp(Math.round(Math.abs(Math.atan2(Math.cos(o.face),Math.sin(o.face)))*4/Math.PI),0,4)
 const r=portrait?1:a,step=Math.floor(o.walk/22)%4
 const d=time-o.strike
 const c=portrait?0:d<.39?(d<(o.attackKind==='fire'?.27:.15)?4:5):o.moving?[1,2,3,2][step]:0
 if(t>=4&&(!hero?.pref?.simple||o===hero||portrait))aura(o,t)
 if(o.six>=2||t>=7)rune(0,0,31+t*1.4,shine[Math.max(t,o.six||0)])
 if(!portrait&&Math.cos(o.face)<-.05)g.scale(-1,1)
 const name=(base>=6&&frames['high'+body[j]]?'high':'')+body[j]
 const size=o===hero||portrait||o.boss?84:78
 const metrics=frame(name,r,c,size,frames[name][r][0][3])
 enchant(j,r,c,wt,metrics)
}
function unitHeight(o){
 return o.npc?78:typeof o.model==='number'?o.boss?96:o===hero?86:77:o.boss?o.secret?141:123:o.pet?62:['snake','spider','centi','scorpion'].includes(o.model)?49:66
}
function drawUnit(o){
 if(!o.hp&&time-o.dead>.58)return
 const h=unitHeight(o)
 g.save();g.translate(Math.round(o.x),Math.round(o.y))
 if(!o.hp)g.globalAlpha=Math.max(0,1-(time-o.dead)/.58)
 ellipse(0,-1,h*.35,h*.107,'#10080061')
 ellipse(0,-1,h*.24,h*.081,'#1b10054d')
 if(o===target||o===hero||o.boss){
  const c=o===hero?'#ffee77':o.boss?'#ff4514':'#ff3922'
  ellipse(0,-1,h*.49,h*.218,c+'23',c+'cb',1.7)
  if(o===target||o.boss)rune(0,0,h*.51,c)
 }
 if(!o.hp){g.rotate(1.45*(time-o.dead)*2);g.translate(0,10)}
 if(o.hurt>time)g.globalAlpha*=.74
 if(o.npc)frame('extras',0,o.model,h)
 else if(typeof o.model==='number')drawPerson(o)
 else {
  const [n,r]=artRows[o.model],column=time-o.strike<.39?3:o.moving?(Math.sin(o.face)<-.58?4:1+Math.floor(o.walk/18)%2):0
  if(Math.cos(o.face)<0)g.scale(-1,1)
  frame(n,r,column,h,frames[n][r][0][3])
 }
 if(o.shield>time){ellipse(0,-42,39,55,'#289ffe38','#97ebffef',2);glow(-26,-58,21,'#6cbcff',.65)}
 if(o.rage>time||o.poison>time||o.slow>time)sparks(0,0,o.rage>time?'#ff4722':o.poison>time?'#68ed24':'#9cf7ff',10,h,27)
 g.restore()
}
function drawName(o){
 if(!o.hp)return
 const h=unitHeight(o),y=Math.floor(o.y-h-8),x=Math.floor(o.x)
 const col=o===hero?'#fffa65':o.npc?'#acff62':o.enemy?'#ff3131':o.bot?o.ally?'#6cfcff':'#fff9db':o.boss?'#ff682e':o.pet?'#a8ebff':'#f7e5cd'
 if(!o.npc&&!o.pet){
  const w=o.boss?93:48
  g.fillStyle='#150901';g.fillRect(x-w/2-1,y-2,w+2,6)
  g.fillStyle='#710d02';g.fillRect(x-w/2,y-1,w,4)
  g.fillStyle='#eb1c12';g.fillRect(x-w/2,y-1,w*o.hp/o.max,4)
  g.fillStyle='#ff6d4c';g.fillRect(x-w/2,y-1,w*o.hp/o.max,1)
 }
 const tag=o.ally?'[队] ':o.boss?'◆ ':o===hero&&auto?'[自动] ':''
 textAt(tag+o.name,x,y-(o.npc?0:11),col,o.npc||o.boss?16:14,o===hero||o.npc||o.boss)
 if(o.npc&&o.act==='map'||o===target)textAt('▼',x,y-33+Math.sin(clock*4)*3,'#ffd140',16,true)
 if(o.stun>time)textAt('眩晕',x,y-32,'#fff167',14,true)
 if(o.until>time){
  const w=o.say.length*14+21
  g.fillStyle='#100d0bdb';g.fillRect(x-w/2,y-58,w,27)
  textAt(o.say,x,y-44,'#fff6cb',14)
 }
}
const npcs=townsfolk.map(([n,j,x,y,act])=>({...unit(n,j,x,y),npc:true,act}))
function mapImage(z){
 const n=z.floor
 if(n.startsWith('lands')){
  const img=images[n.slice(0,-1)],s=img.width/2,t=+n.slice(-1)
  return [img,(t%2)*s+2,Math.floor(t/2)*s+2,s-4,s-4]
 }
 const im=images[n];return [im,0,0,im.width,im.height]
}
function terrain(){
 const [im,x,y,w,h]=mapImage(zone)
 g.drawImage(im,x,y,w,h,0,0,W,H)
 if(!zone.id){
  rune(906,350,66,'#57d7ff');sparks(907,354,'#8fefff',13,85,53)
  rune(770,438,91,'#ffc75c')
 }else if([9,10,14,16,19,20].includes(zone.id)){
  let snow=zone.id===10||zone.id===16
  for(let i=1;i<=62;i++){
   const px=(i*919.83+15*Math.sin(i+clock))%W,py=(i*501.93+H*30+clock*(snow?45:-36))%H
   if(snow)ellipse(px,py,1.4,1.4,'#ffffffac')
   else line(px,py,px-1,py+4,i%2?'#ffbb3966':'#ff581793',1.5)
  }
 }
}
function drawDrop(d){
 const {x,y,e}=d,c=colors[e.t]
 if(d.beam&&hero.pref.beams){
  const h=107+Math.sin(clock*4+d.x)*12
  g.save();g.globalCompositeOperation='lighter'
  const fill=g.createLinearGradient(x,y-h,x,y)
  fill.addColorStop(0,c+'00');fill.addColorStop(1,c+'bc')
  g.fillStyle=fill;g.fillRect(x-5,y-h,10,h);g.fillRect(x-1,y-h,2,h)
  glow(x,y,28,c,.79,.43);sparks(x,y,c,10,h*.67,13);g.restore()
 }
 g.save();g.globalCompositeOperation='screen';iconDraw(iconOf(e),x,y-11+Math.sin(clock*4)*2,34);g.restore()
}
function dropNames(){
 const rects=[]
 for(const d of drops){
  let name=titleOf(d.e),x=d.x,y=d.y+12,w=name.length*15+10
  while(rects.some(r=>Math.abs(y-r.y)<18&&Math.abs(x-r.x)<(w+r.w)/2))y+=18
  rects.push({x,y,w});d.label={x,y,w}
  g.fillStyle='#110d0ac2';g.fillRect(x-w/2,y-9,w,18)
  textAt(name,x,y,colors[d.e.t],14,true)
 }
}
function drawWarning(p){
 const f=(time-p.t)/p.life
 g.save();g.translate(p.x,p.y)
 if(p.line){
  g.rotate(p.ang);g.fillStyle='#fb2e1260';g.fillRect(0,-p.width,p.len,p.width*2)
  g.strokeStyle='#ffab61';g.lineWidth=2;g.strokeRect(0,-p.width,p.len,2*p.width)
  g.fillStyle='#ff3c2d79';g.fillRect(0,-p.width,p.len*f,2*p.width)
 }else{
  ellipse(0,0,p.r,p.r,'#ff290d44','#ff5b27',2.5)
  ellipse(0,0,p.r*f,p.r*f,'#ff62302d','#ffd991',2)
 }
 g.restore()
}
function drawFx(f){
 const t=clamp((time-f.t)/f.life,0,1),s=f.r,c=f.color,alpha=Math.min(1,2.4*(1-t))
 g.save();g.translate(f.x,f.y);g.globalAlpha=alpha
 if(f.type==='text'){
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
 }else{
  const wall=f.type==='fire'
  g.globalAlpha=wall?Math.min(1,(1-t)*7):alpha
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
function previewFrame(canvas,o){
 if(!canvas)return
 const prev=g;g=canvas.getContext('2d')
 let w=canvas.width,h=canvas.height
 g.clearRect(0,0,w,h);g.save();g.translate(w*.5,h*.85);g.scale(w/189,w/189)
 glow(0,-38,71,shine[o.gear[1]?.t||0],.39)
 drawPerson(o,true)
 g.restore();g=prev
}
function drawIntro(){
 const im=images.intro,k=Math.max(vw/im.width,vh/im.height)
 g.drawImage(im,(vw-im.width*k)/2,(vh-im.height*k)/2,im.width*k,im.height*k)
 const y=vh*.68,gap=clamp(vw*.24,242,315)
 g.drawImage(images.title,vw/2-207,vh*.025,414,138)
 for(let j=0;j<3;j++){
  const x=vw/2+(j-1)*gap
  g.save();g.translate(x,y)
  const k=clamp(vh/608,1,1.3)
  g.scale(k,k);ellipse(0,0,80,21,'#080403a8')
  rune(0,0,72,shine[[7,9,8][j]],1)
  glow(0,-95,105,shine[[7,9,8][j]],.25,1.2)
  sparks(0,-9,shine[[7,9,8][j]],19,208,81)
  g.scale(j===2?-2.52:2.52,2.52)
  frame('high'+body[j],j===1?0:1,0,84);g.restore()
 }
 for(let i=0;i<55;i++){
  const x=(i*167.91+clock*32)%vw,y=vh-((i*83.7+clock*57)%vh)
  line(x,y,x+1.5,y-2,'#ffc2459c',1.5)
 }
}
let camZone=-1,camTime=0
function followView(){
 const a=target?.hp?target:null
 let x=hero.x-vw/2,y=hero.y-vh*(zone.id?.54:.61)
 if(a){
  x+=clamp((a.x-hero.x)*.45,-124,124)
  // Keep a boss and a ranged character between the top menu and the quick slots.
  const top=unitHeight(a)+118,bottom=vh-194
  if(a.y<hero.y)y=clamp(Math.min(y,a.y-top),hero.y-bottom,y)
  else y=clamp(Math.max(y,a.y-bottom),y,hero.y-198)
 }
 x=clamp(x,0,W-vw);y=vh>=H?(H-vh)/2:clamp(y,0,H-vh)
 const f=zone.id===camZone?1-Math.exp(-13*Math.max(0,clock-camTime)):1
 camX+=f*(x-camX);camY+=f*(y-camY);camZone=zone.id;camTime=clock
}
function drawWorld(){
 if(!hero)return drawIntro()
 followView()
 g.fillStyle='#241714';g.fillRect(0,0,vw,vh)
 g.save();g.translate(-Math.round(camX),-Math.round(camY))
 terrain()
 for(const z of hazards)drawWarning(z)
 if(goal)ellipse(goal.x,goal.y,16+Math.sin(clock*8)*5,9,null,'#ffef7e',2)
 for(const d of drops)drawDrop(d)
 const visible=[hero,...bots.filter(b=>b.present),...(zone.id?mobs:npcs),pet].filter(o=>o&&o.x>camX-140&&o.x<camX+vw+140&&o.y>camY-60&&o.y<camY+vh+194).sort((a,b)=>a.y-b.y)
 for(const f of fx)if(f.type==='fire')drawFx(f)
 for(const a of visible)drawUnit(a)
 for(const f of fx)if(f.type!=='text'&&f.type!=='fire')drawFx(f)
 for(const a of visible)drawName(a)
 dropNames()
 for(const f of fx)if(f.type==='text')drawFx(f)
 g.restore()
 if(showcase)previewFrame($('portrait'),showcase)
}
function minimap(){
 const c=$('mini');if(!c||!hero)return
 const ctx=c.getContext('2d'),w=c.width,h=c.height
 ctx.drawImage(...mapImage(zone),0,0,w,h);ctx.fillStyle='#10080044';ctx.fillRect(0,0,w,h)
 const dot=(o,color,r)=>{
  if(!o?.hp)return
  ctx.beginPath();ctx.arc(o.x/W*w,o.y/H*h,r,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#160e08';ctx.lineWidth=2;ctx.stroke()
 }
 for(const o of zone.id?mobs:npcs)dot(o,o.npc?'#65ff73':o.boss?'#ff3225':'#ff9c62',o.boss?9:4)
 for(const o of bots)if(o.present)dot(o,o.enemy?'red':o.ally?'#56fafa':'#eee2b7',4.5)
 dot(hero,'#ffff56',8)
}
