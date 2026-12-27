'use strict'
let chosenJob=-1,rotation=1,spinning=false,lastTurn=0,hideWings=false,detailPage=0
// A cold start has one physical curtain. No career buttons exist beneath it.
function openCity(){
 const gate=$('arrival')
 const finish=()=>{
  if(!gate.isConnected)return
  clearTimeout(timer)
  gate.remove()
  roles()
  drawIntro()
 }
 gate.querySelector('.gateHint').textContent='轻触跳过'
 gate.addEventListener('animationend',e=>{if(e.animationName==='gateOpen')finish()})
 gate.onclick=finish
 const timer=setTimeout(finish,2900)
 drawIntro()
 gate.classList.add('opening')
 requestAnimationFrame(loop)
}
function onTitleButton(id,i){
 if($('arrival'))return true
 if(hero)return false
 if(id.startsWith('job')){
  chosenJob=i
  roleChosenAt=clock
  for(const b of document.querySelectorAll('.choose')){
   b.classList.toggle('chosen',b.id===id)
   b.setAttribute('aria-pressed',b.id===id)
  }
  const s=saves[i],old=validPlayerName(s?.name)?s.name:heroNames[i]
  $('joinPanel').innerHTML=`<b>${jobs[careerOf(i)]}</b>${s?'<span>'+old+'　'+s.lv+' 级</span>':'<input id="roleName" maxlength="8" autocomplete="off" placeholder="输入角色名" aria-label="角色名"><button id="rollName" class="miniBtn">随机</button>'}${btn('enterWorld',s?'进入游戏':'创建并进入','primary main')}`
  $('joinPanel').classList.add('chosen')
  if(!s)$('roleName').focus()
  $('toast').hidden=true
 }else if(id==='rollName'&&$('roleName')){
  $('roleName').value=pick(['剑','云','酒','沐','风','月','龙','云中','塞北','长安'])+pick(['无双','天涯','归来','凌霄','轻歌','破晓','清秋','半城','不败','九州','山河','旧梦'])
 }else if(id==='enterWorld')enterWorld()
 return true
}
function enterWorld(){
 if(chosenJob<0||hero)return
 const j=chosenJob,s=saves[j],name=s?(validPlayerName(s.name)?s.name:heroNames[j]):$('roleName').value.trim()
 if(!validPlayerName(name))return note('请输入 2–8 个汉字、字母或数字')
 if(!s&&takenName(name))return note('名字已被占用，请换一个')
 document.activeElement?.blur()
 if(!s)saves[j]={name}
 start(j);chosenJob=-1;cue('gear')
 drawWorld()
}
function portrait(){
 return `<div class="turntable"><canvas id="portrait" width="720" height="600" aria-label="拖动角色旋转"></canvas><div class="turnControls">
 <button id="turnLeft" aria-label="左转">◀</button><button id="spin">${spinning?'暂停':'旋转'}</button>
 <button id="turnRight" aria-label="右转">▶</button><button id="conceal">${hideWings?'显翼':'隐翼'}</button>
 </div></div>`
}
function changeFacing(q){
 rotation=(q+80)%8;spinning=false;val('spin','旋转')
}
function dressButton(id){
 if(id==='turnLeft')changeFacing(rotation-1)
 else if(id==='turnRight')changeFacing(rotation+1)
 else if(id==='spin'){spinning=!spinning;lastTurn=clock;if(spinning)rotation=(rotation+1)%8;val('spin',spinning?'暂停':'旋转')}
 else if(id==='conceal'){hideWings=!hideWings;val('conceal',hideWings?'显翼':'隐翼')}
 else if(id==='statView'||id==='equipView'){detailPage=+(id==='statView');panel()}
 else return false
 return true
}
function bindPortrait(c){
 let anchor=null,face=0
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);anchor=e.clientX;face=rotation;changeFacing(face)}
 c.onpointermove=e=>{if(anchor!=null)changeFacing(face+Math.round((e.clientX-anchor)/(35*scale)))}
 c.onlostpointercapture=()=>{anchor=null}
}
// Each pair of wings is a curved mesh in local XYZ, hinged at the shoulder blades.
// Depth sorting puts the near wing in front of the back and the far one behind it.
const featherCache=new Map()
function wingPose(t,heading,pulse,large){
 const k=[t,heading,pulse,+large].join('/')
 if(featherCache.has(k))return featherCache.get(k)
 const img=images.wings,index=wingIndex[t],d=img.width/3
 const cs=Math.cos(heading*TAU/8),sn=Math.sin(heading*TAU/8)
 const scale3=large?2:1,span=t===4?106:104+t*5.2
 const output=[]
 for(const side of [-1,1]){
  const near=cs<-.8||Math.abs(sn)>.5&&sn*side<0
  const c=document.createElement('canvas')
  c.width=208*scale3;c.height=166*scale3
  const u=c.getContext('2d')
  u.scale(scale3,scale3);u.translate(104,83)
  const point3=(x,y)=>{
   const flex=pulse*.044
   const scallop=.059*Math.sin(y*Math.PI*8+.56)*x*x
   const flare=.85+.12*Math.cos((y-.34)*5.3)+scallop
   const lateral=side*((near?9:3)+x*span*.446*(flare+flex))
   const depth=-7-span*x*(.04+.11*x-flex*.54)*(.56+1.53*sn**4)+(y-.42)*span*x*.08
   const z=depth*cs-lateral*sn
   const px=lateral*cs+depth*sn,py=(y-.46)*span*.76-x*span*flex+.14*z
   return [px,py,(index%3+.5)*d+side*x*(d/2-3),Math.floor(index/3)*d+2+y*(d-4)]
  }
  const tri=(a,b,h)=>{
   const [x,y,s,v]=a,du=b[2]-s,dv=b[3]-v,eu=h[2]-s,ev=h[3]-v,den=du*ev-eu*dv
   const f=i=>[(ev*(b[i]-a[i])-dv*(h[i]-a[i]))/den,(du*(h[i]-a[i])-eu*(b[i]-a[i]))/den]
   const [xx,xy]=f(0),[yx,yy]=f(1)
   if(Math.abs(xx*yy-xy*yx)<.001)return
   const cx=(x+b[0]+h[0])/3,cy=(y+b[1]+h[1])/3
   u.save();u.beginPath()
   for(const p of [a,b,h]){
    const m=1+.5/Math.max(1,Math.hypot(p[0]-cx,p[1]-cy))
    u.lineTo(cx+(p[0]-cx)*m,cy+(p[1]-cy)*m)
   }
   u.closePath();u.clip();u.globalCompositeOperation='copy'
   u.transform(xx,yx,xy,yy,x-xx*s-xy*v,y-yx*s-yy*v)
   u.drawImage(img,0,0);u.restore()
  }
  const rows=large?12:6
  for(let v=0;v<rows;v++)for(let i=0;i<5;i++){
   const j=near?i:4-i
   const a=point3(j/5,v/rows),b=point3((j+1)/5,v/rows),h=point3(j/5,(v+1)/rows),f=point3((j+1)/5,(v+1)/rows)
   tri(a,b,f);tri(a,f,h)
  }
  output.push({near,c})
 }
 if(featherCache.size>=48)featherCache.delete(featherCache.keys().next().value)
 featherCache.set(k,output)
 return output
}
function drawWings(pair,front,size=1){
 if(!pair.length)return
 const pulse=Math.sin(clock*2.8),lift=Math.sin(clock*2.8-.7)
 for(const w of pair)if(w.near===front){
  g.save();g.translate(0,-49);if(front){g.globalAlpha*=.8;g.scale(.89,1)}g.scale(size*(1+.055*pulse),size*(.90+.082*lift));g.translate(0,2*lift);g.drawImage(w.c,-104,-83,208,166);g.restore()
 }
}
function previewFrame(canvas,o){
 if(!canvas)return
 if(spinning&&clock-lastTurn>.49){rotation=(rotation+1)%8;lastTurn=clock}
 const prev=g;g=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height
 g.clearRect(0,0,w,h);g.save();const t=Math.max(worn(o,0)?.t||0,worn(o,1)?.t||0,o.six||0)
 g.translate(w*.5,h*(t>=8?.729:.763))
 g.imageSmoothingEnabled=true
 const size=worn(o,0)?.realm?2.5:t>=8?2.86:t>=4?3.55:4.52
 g.scale(size,size)
 glow(0,-39,67,shine[worn(o,1)?.t||0],.29)
 ellipse(0,0,41,11,'#050403ab','#ac875772',1.1)
 drawPerson(o,true)
 g.restore();g=prev
}
// The third row of the atlas has eight cells, all other rows have seven.
function spellIcon(id,j=job){
 if(id<0)return ico(36)
 const n=[0,9,26][j]+id,row=n<14?Math.floor(n/7):n<22?2:3+Math.floor((n-22)/7)
 const col=n<14?n%7:n<22?n-14:(n-22)%7,count=row===2?8:7
 return `<i class="spellArt" style="background-size:${count*100}% 600%;background-position:${col/(count-1)*100}% ${row*20}%"></i>`
}

// World-space grip anchors use the same facing and animation frame as the torso.
const bladeLight=['#468cff','#ff2626','#55eaff','#be5bff','#ffb323']
function steelFrame(cell,w,h,y){
 const col=cell%5,row=cell>=5?1:0,cx=[160,464,768,1086,1387][col]
 g.drawImage(images.arsenal,cx-143,row?509:0,286,row?512:504,-w/2,y,w,h)
}
// Grip and tip in the 84-unit reference pose. The base sprites hold a short
// weapon. Occlude its blade before drawing a long weapon or empty hand.
const handPoints=[
 [[-17,37,-40,2],[-18,36,-38,2],[-10,35,-25,1],[10,33,25,1],[17,36,33,5]],
 [[-14,51,-15,78],[-13,51,-14,78],[-8,48,-11,79],[14,48,17,78],[15,54,17,78]],
 [[-18,38,-32,5],[-16,37,-27,2],[-6,36,1,2],[11,35,25,4],[17,39,28,9]]
]
function grip(j,r,c){
 let [x,y,u,v]=handPoints[j][r]
 if(c===4){
  if(j===0)return [-16,-74,22,-89]
  if(j===1)return [r===4?10:-8,-61,r<3?-14:7,-83]
  return r===4?[20,-73,7,-94]:[-19,-66,0,-86]
 }
 if(c===5){
  if(j===2&&r<2)return [-5,-54,-41,-51]
  return [28,-[50,44,50,56,61][r],j===1?54:62,-[56,34,56,68,77][r]]
 }
 if(c){
  const offset=j===1?[-2,2,2,0,0][r]:[-4,-5,-10,-14,-10][r]
  x+=offset;u+=offset
  if(c===2){x+=2;u+=4;y-=6;v+=8}
  if(j===0&&r>=3){u=x-5;v=3}
 }
 return [x,-y,u,-v]
}
const staffX=(r,high)=>(high?[-14,-13,-8,16,17]:[-14,-13,-9,15,16])[r]
// Bridge the robe under the thin staff shaft with a strip from its inner seam.
function sleeve(name,r,s,high){
 const x=staffX(r,high),inner=r<3?1:-1
 const [a,b,,h,p]=frames[name][r][0],u=h/84
 const seam=x+(r===2?2:r>2?-1:0)
 g.drawImage(images[name],a+p+(seam+inner*4-1.5)*u,b+37*u,3*u,39*u,(seam-3.5)*s,-47*s,7*s,39*s)
}
function clipHand(j,r,c,s,high){
 const cut=points=>{
  g.beginPath();g.rect(-120,-160,240,190)
  for(const [k,[x,y]] of points.entries())k?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s)
  g.closePath();g.clip('evenodd')
 }
 if(c===5){
  const left=j===2&&r<2
  const gripX=left?-12:j===0?31:j===1?23:26,edge=left?-86:86
  return cut([[gripX,-98],[edge,-98],[edge,-26],[gripX,-26]])
 }
 if(!j&&!c){
  // The long red scimitar curves inwards towards the boots.
  const side=r<3?-1:1
  const root=(high?[14,14,8,9,15]:[16,16,9,8,15])[r]
  const foot=(high?[19,17,11,14,17]:[19,18,11,14,18])[r]
  return cut([[root*side,-31],[44*side,-48],[56*side,4],[foot*side,4]])
 }
 if(j===1&&!c){
  const staff=staffX(r,high)
  const offset=r===2?2:r>2?-2:0
  cut([[staff-7,-100],[staff+7,-100],[staff+7,-63],[staff-7,-63]])
  cut([[staff-2,-65],[staff+2,-65],[staff+offset+2,-54],[staff+offset-2,-54]])
  const base=staff+(r===2?3:0)
  return cut([[staff+offset-1.7,-47],[staff+offset+1.7,-47],[base+2,1],[base-2,1]])
 }
 const [x,y,u,v]=grip(j,r,c)
 const d=Math.hypot(u-x,v-y),dx=(u-x)/d,dy=(v-y)/d
 const thick=j===0?6:j===1?6:3
 const begin=j===1&&c<4?Math.max(5,d-11):4
 g.beginPath();g.rect(-120,-160,240,190);g.moveTo(s*(x+begin*dx+thick*dy),s*(y+begin*dy-thick*dx))
 for(const [f,n] of [[begin,-1],[begin,1],[d+6,1],[d+6,-1]])g.lineTo(s*(x+f*dx-n*thick*dy),s*(y+f*dy+n*thick*dx))
 g.closePath();g.clip('evenodd')
}
function armGuard(o,r,c){
 const e=worn(o,12)
 if(!e||r>2||c>=4)return
 const x=[18,16,11][r],y=c?-38:-42,col=shine[e.t],k=.76+.022*e.t
 g.save();g.translate(x,y);g.scale([.84,.76,.48][r]*k,k)
 if(e.t>=5)glow(0,0,17,col,.51)
 const metal=g.createLinearGradient(-9,-10,9,11)
 for(const [i,color] of [[0,'#fff6ad'],[.26,'#6b3414'],[.54,'#f1ca6d'],[.67,'#713921'],[1,'#fdee9c']])metal.addColorStop(i,color)
 g.beginPath();g.moveTo(0,-13);g.lineTo(10,-9);g.quadraticCurveTo(11,6,0,14)
 g.quadraticCurveTo(-11,6,-10,-9);g.closePath();g.fillStyle='#381612';g.strokeStyle=metal;g.lineWidth=2;g.fill();g.stroke()
 g.save();g.clip();g.globalCompositeOperation='screen';iconDraw(iconOf(e,o.model),0,0,26);g.restore()
 if(e.t>=8)glow(0,-1,5,col,.85+.15*Math.cos(clock*4))
 g.restore()
}
// One composition is used in the hand, in the loot beam, and on the
// equipment cards. 0–9 are arsenal cells, 10–15 are sky weapons.
const weaponForms=[
 [0,5,3],[2,7,0],[10,11,12],[3,8,2,10],
 [1,6,0,3],[4,9,15],[2,8,3,1],[13,14,15],
 [3,11,12,13],[4,14,15,10]
]
function forgedFrame(id,w,h,y){
 const i=Math.floor(id/3),j=id%3,form=weaponForms[i],main=form[j],side=form[3]
 const draw=(n,width,height,top)=>n>=10?skyFrame(n-10,width,height,top):steelFrame(n,width,height,top)
 g.save()
 g.translate(0,y+h*.8)
 if(side!=null){
  const end=i>=8
  for(let k=0;k<(end?2:1);k++)for(const dir of [-1,1]){
   g.save()
   g.scale(dir,1)
   g.translate(w*(end?.08:.045),-h*.23)
   g.rotate(k?.63:i===4?.3:.43)
   draw(k?2:side,w*(k?.29:.53),h*(k?.31:.48),-h*(k?.23:.37))
   g.restore()
  }
 }
 draw(main,w*(main<10?1.18:1),h,-h*.8)
 g.restore()
}
// Use canvases rather than serializing bitmaps so file:// builds work too.
function paintForgeIcons(root){
 for(const node of root.querySelectorAll('canvas[data-arm]')){
  const prev=g
  try{
   g=node.getContext('2d')
   iconDraw(+node.dataset.arm,56,56,106)
  }finally{g=prev}
 }
}
function drawArtifact(o,j,r,c,t,portrait,lineup=false){
 const e=worn(o,0),cell=weaponCell(j,t),ex=e?.realm||0,rank=highIndex(e),col=rank>=0?gearColor(e):e?.house===2?'#ff3c1e':e?.house===1?'#ffe88e':bladeLight[cell%5],magic=j===1
 const full=portrait||o===hero
 const attack=c>=4,facing=r<3?-1:1
 const normalLength=(magic?94:72)+(t-5)*(magic?5.5:8.2)+(t===11?10:0)+(e?.edge||0)*.62+(rank>=0?12+rank*2.6+(11-t)*(magic?5.5:8.2):0)
 const len=lineup?Math.min(normalLength,magic?83:114):normalLength
 const width=len*(ex?(magic?.53:j===2?.46:.43):magic?.47:j===2?.36:.49)
 let x=0,y=0,a=0
 const unit=unitHeight(o)/86
 const hand=grip(j,r,c)
 x=hand[0]*unit;y=hand[1]*unit
 if(c===4){
  a=r===4?-.55:.62
  if(!magic)y+=7
 }else if(c===5){
  // Project the slash into the same eight directions as the hit grid.
  const angle=r*Math.PI/4
  x=(Math.sin(angle)*28-Math.cos(angle)*9)*unit
  y=(-52+7*Math.cos(angle))*unit
  a=Math.atan2(Math.sin(angle)+.04,-Math.cos(angle)*.67)
 }else if(magic)a=facing*(lineup?.24:.12)
 else{
  a=Math.atan2(hand[2]-hand[0],hand[1]-hand[3])
  if(r===2)a=-2.35
  if(r>=3&&c)a=2.36
  if(!c&&r!==2)a=facing*(j===2?2.14:2.09)
 }
 const reach=ex?.81:magic?.68:.84,top=-len*reach
 g.save();g.translate(x,y);g.rotate(a)
 if(c===5)g.scale(1,1-.38*Math.abs(Math.cos(r*Math.PI/4)))
 if(!attack)g.rotate(.024*Math.sin(clock*2.9))
 if(full||attack){
  glow(0,top*.66,width*.64,col,.43+.12*Math.sin(clock*5),1.7)
  if(t>=8)for(const sign of [-1,1]){
   g.beginPath()
   for(let i=0;i<18;i++){
    const f=i/18
    g.lineTo(sign*width*(.13+.09*Math.sin(clock*5+f*8))*Math.sin(f*3.14),top*f)
   }
   g.lineWidth=t===11?2:1;g.strokeStyle=col+'cf';g.stroke()
  }
 }
 if(e.house&&t>=6&&(full||attack)){
  if(e.house===2){
   for(let i=0;i<3;i++){
    const v=(i/3+clock*.62)%1,a=(.48-v)*5
    glow(Math.sin(a)*width*.28,top*v,10,col,.75)
   }
  }else{
   for(const i of [-1,1]){
    g.save();g.translate(i*width*.36,top*.55);g.rotate(i*.16)
    g.fillStyle='#ffeeb3';g.beginPath();g.moveTo(0,-15);g.lineTo(2,2);g.lineTo(0,10);g.lineTo(-2,2);g.fill()
    glow(0,0,9,col,.9);g.restore()
   }
  }
 }
 if(rank>=0){
  forgedFrame(rank*3+j,width,len,top)
  if(rank>=8&&full&&!lineup){
   for(let k=0;k<rank-6;k++){
    const a=clock*3+k*TAU/(rank-6),x=Math.cos(a)*width*.57,y=top*(.54+.29*Math.sin(a))
    glow(x,y,width*.19,col,.8);line(x,y-5,x,y+5,'#fffde0',1.6)
    line(x-3,y,x+3,y,'#fffde0',1.4)
   }
  }
 }
 else if(ex)skyFrame((ex-4)*3+j,width,len,top)
 else steelFrame(cell,width,len,top)
 if(j===2){
  // The ritual blade carries two moving paper seals below the guard.
  for(let i=0;i<2;i++){
   const q=clock*3+i*2,dx=(i?1:-1)*width*.34
   line(0,-8,dx,1,'#f9c95a',1)
   g.save();g.translate(dx,1);g.rotate(.33*Math.sin(q)-.48)
   g.fillStyle='#fff295';g.fillRect(-3,0,6,16)
   for(let n=0;n<4;n++)line(-2,2+n*3,2,4+n*3,'#bc3116',1.2)
   line(0,3,0,13,'#dc390f',.85);g.restore()
  }
 }
 if(full){
  const k=(clock*1.18)%1
  glow(0,top*.72,width*.29,col,.87)
  glow(0,top*k,7+t*.4,'#fff2bd',.65)
  line(-5,top*k,5,top*k,'#fffbd9',.85)
  if(t>=7)sparks(0,-4,col,8+t,-top,width*.37)
  if(t>=10||e?.edge>=5){
   const v=top*1.01
   glow(0,v,14,col,.89)
   line(-9,v,9,v,'#fff9ac',1);line(0,v+9,0,v-9,'#ffffee',1)
  }
 }
 g.restore()
}
function orbitArmor(o,t,front){
 const color=shine[t],azure=t===11?'#ffe39e':t>=9?'#efbcff':'#d5faff'
 const count=t>=10?3:t>=7?2:1
 for(let i=0;i<count;i++){
  const a=clock*(2.1+t*.08)+TAU*i/count
  const pt=v=>[Math.cos(v)*(21+t*1.68),-47+13*Math.sin(v)+8*Math.sin(2*v+i*.9)]
  const trail=18+t
  for(let k=trail;k>0;k--){
   const z=a-k*.045
   if((Math.sin(z)>0)!==front)continue
   const [x,y]=pt(z),[u,v]=pt(z+.054),q=1-k/trail
   g.save();g.globalAlpha*=q
   line(x,y,u,v,color,1.5+3*q);line(x,y,u,v,azure,1.4*q);g.restore()
  }
  if((Math.sin(a)>0)!==front)continue
  const [x,y]=pt(a)
  glow(x,y,10,color);ellipse(x,y,2,2,'#fffbe5')
 }
 if(t>=8&&front)for(const side of [-1,1]){
  const x=side*(17+2*Math.sin(clock*3)),y=-55+Math.sin(clock*3.5)*2
  glow(x,y,12,color,.7)
  sparks(x,y,color,5,17,7)
 }
}
function hatGleam(o,j,head,t){
 if(t<4)return
 g.save();g.translate(0,-(j===2?69:71)*(unitHeight(o)/78))
 const c=shine[t],k=clock*1.8,r=j===2?16:11
 ellipse(0,-3,r,3,null,c+'ac',1.1)
 for(let i=0;i<(t>8?3:1);i++){
  const a=k+i*TAU/3,x=r*Math.cos(a),y=-3+Math.sin(a)*3
  glow(x,y,5,c,.91);ellipse(x,y,1.1,1.1,'#fffac4')
 }
 if(t===11){
  const halo=g.createLinearGradient(0,-18,0,0)
  halo.addColorStop(0,'#fffbb9');halo.addColorStop(.46,'#e99728');halo.addColorStop(1,'#af2613')
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.beginPath();g.moveTo(4,-6);g.lineTo(11,-8);g.lineTo(19,-16);g.lineTo(16,-7)
   g.lineTo(21,-9);g.lineTo(13,-3);g.lineTo(9,-1);g.closePath()
   g.fillStyle=halo;g.fill();g.strokeStyle='#ffde72';g.lineWidth=.64;g.stroke()
   g.restore()
  }
 }
 if(t>=9){
  const x=Math.sin(head*TAU/8)*5
  for(const sign of [-1,1]){
   const a=x+sign*4
   line(a,-4,x+sign*9,-12,c,2);line(a,-4,x+sign*9,-12,'#fff8a6',.7)
  }
  glow(x,-10,6,c)
 }
 g.restore()
}
function sigilStorm(f,t){
 const n=f.job===1?9:f.job===2?8:6
 const phase=f.ang+t*2.8,r=f.r*(.45+t*.67)
 g.save();g.globalCompositeOperation='lighter';g.scale(1,.59)
 ellipse(0,0,r,r,null,f.color+'a0',3)
 for(let i=0;i<n;i++){
  const a=phase+i*TAU/n
  g.save();g.rotate(a);g.translate(r,0)
  if(f.job===2){
   g.rotate(t*3);g.fillStyle='#ffcc44';g.fillRect(-5,-13,10,25)
   g.strokeStyle='#ac3a24';g.lineWidth=2;g.strokeRect(-3,-9,6,12)
  }else{
   const d=f.job===1?48:79
   line(-5,0,4,-d,f.color,3.2)
   line(-5,0,4,-d,'#fff6b0',1.3)
   glow(0,0,15,f.color)
  }
  g.restore()
 }
 g.restore()
}

const skyCrops=[[168,0,187,596],[496,33,253,564],[853,0,272,595],[142,596,236,653],[459,600,325,650],[843,594,294,656]]
function skyFrame(i,w,h,y){g.drawImage(images.skyArms,...skyCrops[i],-w/2,y,w,h)}
function skyMantle(realm){
 const solar=realm===5,c=solar?'#ffb429':'#2edbfc'
 g.save();g.translate(0,-63);g.globalCompositeOperation='lighter'
 g.rotate(clock*(solar?.35:-.36));const n=solar?12:6
 for(let i=0;i<n;i++){
  g.rotate(TAU/n)
  const r=solar?52:43+Math.cos(clock*2+i)*6
  line(0,r-8,0,r+3,c,2.8)
  if(solar){line(0,r,-8,r+6,c,1);line(0,r,8,r+6,c,1)}
  glow(0,r-3,7,c,.72)
 }
 ellipse(0,0,solar?44:42,solar?44:42,null,c+'b5',1.6)
 g.restore()
}

