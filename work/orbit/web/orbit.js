'use strict'
// Perspective camera and its inverse. The simulation keeps its original
// 48×32 cell coordinates; camera poses and elevation use square world cells.
const Orbit=(()=>{
 const T=T3,rad=Math.PI/180
 const cam=new T.PerspectiveCamera(38,1,.14,90),ray=new T.Raycaster()
 const clips=new T.Matrix4(),pivot=new T.Vector3()
 const defaults={yaw:0,pitch:31,zoom:1}
 const want={...defaults},state={...defaults},contacts=new Map()
 let last=-1,stamp=-1,frameHeight=1,focusDistance=15,pinch=0,pushed=false
 const pos=()=>({...state})
 function preset(which){
  if(which==='home')Object.assign(want,defaults)
  if(which==='level')Object.assign(want,{pitch:0,zoom:1})
  if(which==='high')Object.assign(want,{pitch:46,zoom:1})
  // Cross the nearest angular seam when returning to north.
  if(which==='home')state.yaw=Math.atan2(Math.sin(state.yaw),Math.cos(state.yaw))
 }
 // Trial entrances may use a different bearing. Ordinary travel preserves the user's camera.
 function entry(scene=-1){
  cancel()
  Object.assign(want,defaults,{yaw:scene===2?.53:0})
  Object.assign(state,want)
  last=-1
 }
 function step(scene){
  const changed=stamp!==terrainSeed
  const delta=clock-last
  const k=changed||delta>.45||delta<0?1:1-Math.exp(-Math.max(0,delta)*(contacts.size?32:15))
  for(const key of ['pitch','yaw','zoom']){
   const d=want[key]-state[key]
   state[key]+=Math.abs(d)<.0001?d:k*d
  }
  stamp=terrainSeed;last=clock
  const {pitch,yaw,zoom}=state,theta=pitch*rad,si=Math.sin(theta),co=Math.cos(theta)
  const p=displayPos(hero),x=p.x/CW,z=p.y/CH
  const blend=clamp(pitch/33,0,1),fold=clamp(1.5-vw/vh,0,.5)
  focusDistance=(9.45+blend*(7.85+fold*3.1)+Math.max(0,pitch-47)*.076)/zoom
  const den=zone.id===1&&layer===2
  const base=(1.68-.9*blend)+(den?.74*blend:0)
  const lift=base*clamp(1/zoom,.78,1.24)+(zoom>1?.4*(zoom-1):0)
  pivot.set(x,lift,z)
  cam.aspect=vw/vh
  cam.position.set(x+Math.sin(yaw)*co*focusDistance,lift+si*focusDistance,z+Math.cos(yaw)*co*focusDistance)
  cam.lookAt(pivot);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  clips.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frameHeight=vh*.5*cam.projectionMatrix.elements[5]
  if(!scene.fog)scene.fog=new T.Fog(0xbaa083,28,62)
  const fog=scene.fog
  fog.color.set(den?0x17151b:zone.id?0xb6a186:0xa78a70)
  fog.near=focusDistance+(den?4.8:5.4);fog.far=focusDistance+(den?33:41)
  const label=$('pitch3'),toggle=$('tilt3')
  if(label)val('pitch3',Math.round(pitch)+'°')
  if(toggle)val('tilt3',want.pitch<16?'俯视':'平视')
 }
 // w is positive in front of the last world camera. Never project a point
 // behind the eye back onto the opposite side of the screen.
 function project(p,h=0){
  const e=clips.elements,x=p.x/CW,z=p.y/CH
  const d=x*e[3]+h*e[7]+z*e[11]+e[15]
  if(!(d>.15)||d>85)return null
  const u=(x*e[0]+h*e[4]+z*e[8]+e[12])/d
  const v=(x*e[1]+h*e[5]+z*e[9]+e[13])/d
  return {x:vw*.5*(1+u),y:vh*.5*(1-v),d,k:frameHeight/d}
 }
 function onScreen(p,pad=0){
  return p&&p.x>-pad&&p.y>-pad&&p.x<vw+pad&&p.y<vh+pad
 }
 function screen(e){
  const r=canvas.getBoundingClientRect()
  return {x:(e.clientX-r.left)*vw/r.width,y:(e.clientY-r.top)*vh/r.height}
 }
 function unproject(q){
  if(stamp!==terrainSeed)return null
  ray.setFromCamera({x:2*q.x/vw-1,y:1-2*q.y/vh},cam)
  const {origin:o,direction:d}=ray.ray
  if(d.y>=-.0001)return null
  const t=-o.y/d.y
  if(t>focusDistance+40)return null
  const p={x:(o.x+d.x*t)*CW,y:(o.z+d.z*t)*CH}
  return p.x>=0&&p.x<W&&p.y>=0&&p.y<H?p:null
 }
 function front(p,w,h){
  if(!p||p.d>=focusDistance-.33)return false
  return Math.abs(p.x-vw*.5)<w*p.k+53&&p.y>vh*.5-60&&p.y-h*p.k<vh*.5+85
 }
 // The minimap stays north-up. Indicate the world direction of a push
 // toward the top of the screen even on a non-square minimap.
 function bearing(ctx,x,y,sx,sy,full){
  const r=full?35:24
  const a=Math.atan2(-Math.cos(state.yaw)*sy,-Math.sin(state.yaw)*sx)
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  const grad=ctx.createLinearGradient(0,0,r*1.28,0)
  grad.addColorStop(0,'#fff97cc2');grad.addColorStop(1,'#fff29900')
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,1.28*r,-.52,.52);ctx.closePath()
  ctx.fillStyle=grad;ctx.fill()
  ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r-12,-5);ctx.lineTo(r-8,0);ctx.lineTo(r-12,5);ctx.closePath()
  ctx.lineWidth=1.6;ctx.strokeStyle='#362308';ctx.stroke()
  ctx.fillStyle='#fff781';ctx.fill();ctx.restore()
 }
 function direction(dir){
  if(!Oblique.active())return dir
  return ((dir-Math.round(state.yaw*4/Math.PI))%8+8)%8
 }
 function cancel(){
  const ids=[...contacts.keys()];contacts.clear();pinch=0;pushed=false
  for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 }
 function span(){
  const [a,b]=contacts.values()
  return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
 }
 function down(e){
  if(contacts.size>=2)return
  const p=screen(e)
  contacts.set(e.pointerId,{...p,sx:p.x,sy:p.y,zone:terrainSeed,button:e.button})
  if(contacts.size===2){pinch=span();pushed=true}
  if(canvas.setPointerCapture)try{canvas.setPointerCapture(e.pointerId)}catch{}
 }
 function drag(e){
  const a=contacts.get(e.pointerId)
  if(!a)return false
  const p=screen(e),dx=p.x-a.x,dy=p.y-a.y
  if(!pushed&&Math.hypot(p.x-a.sx,p.y-a.sy)<8)return true
  pushed=true
  Object.assign(a,p)
  if(contacts.size===2){
   const d=span()
   want.zoom=clamp(want.zoom*d/pinch,.64,1.65);pinch=d
  }else{
   want.yaw-=dx*Math.PI*2.1/vw
   want.pitch=clamp(want.pitch-dy*114/vh,0,72)
  }
  return true
 }
 function up(e,aborted=false){
  const a=contacts.get(e.pointerId)
  if(!a)return false
  if(!aborted)drag(e)
  const tap=!aborted&&!pushed&&a.button===0&&a.zone===terrainSeed&&hero&&!view&&Oblique.active()
  contacts.delete(e.pointerId)
  if(!contacts.size){pushed=false;pinch=0}
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
  if(tap)tapWorld(e)
  return true
 }
 function wheel(e){
  if(!hero||view||!Oblique.active())return
  e.preventDefault()
  want.zoom=clamp(want.zoom*Math.exp(-e.deltaY*(e.deltaMode?.045:.0013)),.64,1.65)
 }
 return {cam,pivot,entry,bearing,step,project,screen,unproject,front,onScreen,direction,preset,pos,down,drag,up,cancel,wheel,
  get busy(){return contacts.size>0},get low(){return want.pitch<16},get distance(){return focusDistance},get focus(){return frameHeight}}
})()

// Distant layers at optical infinity. Sample the horizontal bearing of each
// ray so that a turn through north has no discontinuity or parallax jump.
const Horizon=(()=>{
 const tau=Math.PI*2
 function ridge(t,l){
  let v=0
  for(let j=0;j<8;j++){
   const n=5<<j,a=t*n/tau,i=Math.floor(a),f=a-i
   const rnd=k=>{
    const x=Math.sin(((k%n+n)%n)*15.1315+l*271.661+n)*3734.29
    return x-Math.floor(x)
   }
   v+=(rnd(i)*(1-f)+rnd(i+1)*f)*Math.pow(.615,j)
  }
  return v
 }
 const bands=Array.from({length:4},(_,j)=>Float32Array.from({length:4096},(_,i)=>ridge(i*tau/4096,j)))
 // Tileable fractal cloud cover. Build once, then pan with the same
 // heading as the peaks at the central bearing of the view.
 let vapor
 function clouds(){
  const c=document.createElement('canvas'),m=c.getContext('2d')
  c.width=2048;c.height=164
  const buf=m.createImageData(c.width,c.height),pixels=buf.data
  const random=rng(7218),field=Float32Array.from({length:65536},()=>random(1024)/1024)
  function noise(x,y){
   const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
   const u=a*a*(3-2*a),v=b*b*(3-2*b)
   const row=k=>field[(k&255)*256+(i&255)]*(1-u)+field[(k&255)*256+(i+1&255)]*u
   return row(j)*(1-v)+row(j+1)*v
  }
  for(let j=0,k=0;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
   const x=i/8,y=j/3.27
   let n=0
   for(let z=1;z<=32;z*=2)n+=noise(x*z,y*z)*Math.pow(z,-.77)
   const f=Math.max(0,n-.81)
   pixels[k]=251-f*38;pixels[k+1]=222-f*28;pixels[k+2]=188-f*20
   pixels[k+3]=Math.min(193,f*361)*Math.sin(Math.PI*j/c.height)
  }
  m.putImageData(buf,0,0)
  return c
 }
 function backdrop(){
  const {pitch,yaw}=Orbit.pos(),r=pitch*Math.PI/180,den=zone.id&&layer===2
  const f=Orbit.focus,h=vh/2-f*Math.tan(r),ground=den?'#17151b':zone.id?'#b6a186':'#a78a70'
  g.save()
  g.fillStyle=ground;g.fillRect(0,0,vw,vh)
  if(h>-f*.08){
   const grad=g.createLinearGradient(0,h-f*.427,0,h+f*.014)
   const colors=den?['#050710','#232031','#553128',ground]:['#475979','#90a4b1','#f7ceb1',ground]
   ;[0,.42,.83,1].forEach((k,i)=>grad.addColorStop(k,colors[i]))
   g.fillStyle=grad;g.fillRect(0,0,vw,Math.max(0,h+f*.014))
   if(!den&&h>0){
    if(!vapor)vapor=clouds()
    const width=f*tau,offset=vw*.5+clock*.82-f*yaw
    const start=(offset%width+width)%width-width
    for(let x=start;x<vw;x+=width)g.drawImage(vapor,x,h-f*.42,width,f*.45)
   }
   if(!den&&Math.cos(yaw-.34)>.32){
    const x=vw/2+Math.tan(yaw-.34)*f,y=h-f*.18
    const sun=g.createRadialGradient(x,y,0,x,y,f*.37)
    ;[[0,'#fffbe4'],[.076,'#fffde2'],[.08,'#ffe8b9'],[.22,'#ffd08896'],[1,'#ffc06600']].forEach(([k,c])=>sun.addColorStop(k,c))
    g.fillStyle=sun;g.fillRect(0,0,vw,vh)
   }
   const fill=den?['#30222a','#241921','#211923','#17151b']:['#b69c92','#947e7b','#776966','#635451']
   for(let j=0;j<4;j++){
    g.beginPath();g.moveTo(-2,h+f*.08)
    for(let x=-2;x<=vw+3;x+=2){
     const a=Math.atan((x-vw*.5)/f),t=(yaw-a)*4096/tau
     const i=Math.floor(t),b=bands[j],v=b[i&4095]+(b[i+1&4095]-b[i&4095])*(t-i)
     const y=h-f*((.092-.019*j)*v+.013-j*.009)/Math.cos(a)
     g.lineTo(x,y)
    }
    g.lineTo(vw+3,h+f*.08)
    const stone=g.createLinearGradient(0,h-.23*f,0,h+.017*f)
    stone.addColorStop(0,fill[j]);stone.addColorStop(.53,fill[j]);stone.addColorStop(1,ground)
    g.fillStyle=stone;g.fill()
   }
   const mist=g.createLinearGradient(0,h-f*.122,0,h+f*.044)
   mist.addColorStop(0,ground+'00');mist.addColorStop(1,ground)
   g.fillStyle=mist;g.fillRect(0,0,vw,Math.max(0,h+.08*f))
  }
  g.restore()
 }
 return {backdrop}
})()
