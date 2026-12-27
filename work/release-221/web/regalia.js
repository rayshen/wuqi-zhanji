'use strict'
// Only the actual, intact pearl and seal can project these ornaments.
// The catalogue uses the very same rules with its temporary equipment.
const ornaments=(()=>{
 const pearl=14,seal=17
 const dragons=['','苍龙戏珠','双龙逐日','无极龙吟'],suns=['','金乌衔日','无极天轮']
 function rank(e){
  if(!e||e.s!==pearl&&e.s!==seal)return 0
  const lv=gearLevel(e)
  const tier=lv>=400?3:lv>=350?2:lv>=300?1:0
  return e.s===seal?Math.max(0,tier-1):tier
 }
 const name=e=>(e?.s===seal?suns:dragons)[rank(e)]
 const active=o=>!!(rank(worn(o,pearl))||rank(worn(o,seal)))
 function caption(o){
  return [pearl,seal].flatMap(i=>{
   const fx=name(worn(o,i))
   return fx?[slots[i]+' · '+fx]:[]
  }).join('　')
 }

 // Paint the chased metal and enamel once; the moving parts have their
 // own pivots. All geometry below uses the 84-unit actor as a reference.
 const cache=new Map()
 function stamp(key,r,paint){
  if(!cache.has(key)){
   const tile=document.createElement('canvas')
   tile.width=tile.height=8*r
   const pen=tile.getContext('2d')
   pen.setTransform(4,0,0,4,r*4,r*4)
   pen.lineJoin=pen.lineCap='round'
   paint(pen)
   cache.set(key,tile)
  }
  g.drawImage(cache.get(key),-r,-r,r*2,r*2)
 }
 function gradient(gr,...colors){
  colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c))
  return gr
 }
 function path(c,shape,color,edge,w=.45){
  const p=new Path2D(shape)
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 }
 function sun(c,high){
  const red=high?'#c13511':'#a62005',sunlight=high?'#ffbb40':'#ff8627'
  const halo=gradient(c.createRadialGradient(0,0,20,0,0,69),'#23021ba6','#761927a9','#ff692c70','#ed38141e','#ff750000')
  c.fillStyle=halo;c.fillRect(-72,-72,144,144)
  c.shadowColor=sunlight;c.shadowBlur=14
  const gold=gradient(c.createLinearGradient(0,-67,0,-36),'#fffed1','#fff290','#ee8520','#9e2902','#ffbd39','#fff5b1','#b13602')
  // Split flame-shaped feathers. Each tip has a dark carved edge, a
  // warm middle plane and a sliver of reflected light along the spine.
  for(let i=-8;i<=8;i++){
   c.save();c.rotate(i*TAU/24)
   const long=i===0,small=i%2
   const k=long?1.06:small?.32:high?.76:.57
   c.translate(0,-42);c.scale(small?.58:1,k);c.translate(0,42)
   path(c,'M0 -40 C-10 -44 -3 -52 -6 -56 Q-3 -55 -3 -52 C-5 -59 0 -60 0 -69 C1 -63 6 -59 3 -52 L6 -56 C4 -50 10 -46 0 -40Z',gold,red,.9)
   c.shadowBlur=0
   path(c,'M0 -41 Q-8 -45 -2 -51 Q-4 -48 -2 -47 C-4 -54 .7 -54 0 -65 Q5 -57 1 -51 Q4 -54 4 -57 C2 -50 9 -47 0 -41Z',red,'#ffec86')
   path(c,'M0 -41 C-4 -47 1 -50 -.2 -59 C3 -52 0 -52 1 -49 L3 -51 Q4 -45 0 -41Z','#ffcb43')
   path(c,'M0 -41 L-1.1 -46 L0 -51 L1.2 -46Z','#fffad4')
   c.restore()
  }
  c.shadowBlur=0
  // Two gilded phoenix plumes lift out of the sun's shoulders.
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   for(let i=0;i<(high?5:2);i++){
    c.save();c.rotate(i*.142-.045);c.scale(1-i*.071,1)
    path(c,'M21 -38 C35 -56 47 -39 57 -59 C56 -47 48 -48 44 -42 L54 -46 Q47 -38 34 -40 Q40 -37 43 -38 Q31 -32 21 -38Z',gold,'#a7450d',.8)
    path(c,'M21 -38 Q28 -45 39 -44 Q52 -46 57 -59 Q51 -43 39 -43 Q26 -42 21 -38Z','#fffad6')
    path(c,'M21 -38 Q32 -43 45 -42 Q33 -38 21 -38Z','#821b0a')
    c.restore()
   }
   c.restore()
  }
  if(high)for(const side of [-1,1]){
   c.save();c.scale(side,1)
   // Short chains with faceted jade pendants.
   for(let i=0;i<2;i++){
    const x=49+i*5
    c.save();c.translate(x,-6-i*8)
    for(let k=0;k<9;k++){
     path(c,'M0 0 L1 1.4 L0 2.7 L-1 1.4Z',k%3?'#ffe18a':'#ae4812','#fff9bb',.26)
     c.translate(0,2.46)
    }
    path(c,'M0 -1 Q8 7 0 14 Q-7 7 0 -1Z',gold,'#91350b')
    path(c,'M0 1 L2.2 6 L0 10 L-2.2 6Z','#166786','#fff0a4')
    path(c,'M0 2 L1 6 L-1 7Z','#93ffff')
    c.restore()
   }
   c.restore()
  }
  const metal=gradient(c.createRadialGradient(0,0,37,0,0,46),'#fff5ac','#ffe276','#9f3906','#4e160c','#b5490f','#fffbb2','#fe9d12')
  c.beginPath();c.arc(0,0,41.5,0,TAU);c.lineWidth=8.7;c.strokeStyle=metal;c.stroke()
  for(let i=0;i<16;i++){
   c.save();c.rotate(i*TAU/16)
   const jewel=high&&i%4===0
   path(c,'M-7 -41 L0 -44 L7 -41 L0 -38Z',jewel?'#49101a':'#972d08','#ffcd54',.6)
   path(c,'M-4 -41 L0 -42.5 L4 -41 L0 -39Z',jewel?'#48fcff':'#ff9a2e')
   path(c,'M-2 -41 L0 -42.5 L2 -41Z','#ffffda')
   c.restore()
  }
  // Break up the edge into hammered highlights; the bottom of the sun
  // dissolves into the cloak, even in a wingless costume.
  let seed=28
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<5900;i++){
   const a=random()*TAU,r=36+random()*28
   c.fillStyle=random()<.5?'#5b170e54':'#ffffcb75'
   c.fillRect(Math.cos(a)*r,Math.sin(a)*r,.16+random()*.61,.24+random()*.68)
  }
  c.globalCompositeOperation='destination-in'
  c.fillStyle=gradient(c.createLinearGradient(0,-13,0,42),'#fff','#fffc','#fff5','#fff0')
  c.fillRect(-78,-78,156,156)
 }
 function etching(c){
  // Layered scrolls in the recess inside the gold rim.
  c.globalAlpha=.73
  for(let i=0;i<12;i++){
   c.rotate(TAU/12)
   path(c,'M-8 -35 Q-3 -35 0 -30 Q5 -37 9 -35 C3 -34 6 -29 3 -29 Q0 -29 3 -32 Q-1 -28 0 -26 Q-3 -32 -8 -35Z','#ffe778c9')
   path(c,'M-5 -35 Q0 -37 5 -35 L0 -33Z','#fffcda')
  }
 }
 function glint(x,y,r,color){
  g.save();g.translate(x,y);g.scale(r,r)
  stamp('spark'+color,2,c=>{
   c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,1.8),'#fffdf0',color+'97',color+'00')
   c.fillRect(-2,-2,4,4)
   path(c,'M0 -1.7 Q.06 -.06 1 0 Q.06 .06 0 1.7 Q-.06 .06 -1 0 Q-.06 -.06 0 -1.7','#fffff0')
  });g.restore()
 }
 function aureole(n,t){
  const high=n===2,breathe=Math.sin(t*2)
  g.save();g.translate(0,-72-1.35*breathe)
  const k=high?1.03:.95
  g.scale(k,k)
  stamp('sun'+n,78,c=>sun(c,high))
  g.save();g.rotate(t*.21);stamp('scroll',39,etching);g.restore()
  g.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++){
   const angle=t*.8+i*TAU/3
   if(Math.sin(angle)<.22)glint(42*Math.cos(angle),42*Math.sin(angle),3.6+breathe,'#ff9428')
  }
  glint(0,-59,3.7+breathe*1.4,'#ffce43')
  if(high)for(const side of [-1,1]){
   for(let i=0;i<8;i++){
    const age=(t*.41+i*.618+side*.38)%1
    g.save();g.globalAlpha*=Math.sin(age*Math.PI)*.82
    glint(side*(12+i*4+Math.sin(t*1.7+i)*4),-39-age*30+3*Math.cos(i),1.05+i%3*.54,'#ffca66')
    g.restore()
   }
  }
  g.restore()
 }
 const jade=['#03274f','#0a4e9b','#00cad9','#a8ffff','#f8fff5']
 const ember=['#4b090c','#a8260b','#ff7316','#ffe27e','#ffffe6']
 function head(c,p){
  const [dark,mid,tint,light,white]=p
  // Profile of a horned river dragon, facing along the orbit tangent.
  const wash=gradient(c.createLinearGradient(-7,-7,1,4),white,tint,mid,dark,light)
  const bone=gradient(c.createLinearGradient(1,-9,0,3),'#fffdee','#fff293','#e78618','#fffde6')
  path(c,'M2 -4 Q-5 -6 -14 -12 L-9 -6 Q-13 -6 -16 -9 Q-15 -5 -10 -3 L-18 -3 Q-15 -1 -9 0 L-16 4 Q-11 6 -7 4 L-12 9 Q-6 8 -2 5 L0 9 L4 4Z',wash,light,.6)
  path(c,'M-1 -4 L-5 -8 L-10 -9 L-15 -15 L-9 -11 L-7 -11 L-9 -15 L-5 -11 L0 -9 L-1 -12 L4 -5Z',bone,dark,.45)
  path(c,'M-6 -4 Q-3 -10 3 -6 L8 -2 L14 -2 L14 1 L11 3 L5 1 L1 2 L11 4 L12 6 L4 7 L0 5 L-3 6 L-8 7 L-4 2 L-10 3 L-6 -1 L-11 -3Z',wash,white,.7)
  path(c,'M-7 -5 L0 -3 L4 -3 L6 -1 L1 -1 L-2 0Z',dark)
  path(c,'M-7 -6 Q3 -5 6 -1 L9 -4 L10 0 L14 -1 L12 1 L7 .5 L2 -3Z',white)
  path(c,'M0 -3 L4 -2 Q3 .2 0 -3Z','#fff7a0','#fffec7',.62)
  path(c,'M4 1 L7 1.6 L6 4 L9 2 L11 2.3 L10 5 L3 3Z',white)
  path(c,'M-1 3 Q3 9 6 7 Q3 10 0 7 L-5 10Z',light)
  path(c,'M10 0 Q15 -7 19 1 Q21 8 13 10 Q8 11 5 14 M10 1 Q17 6 12 10 Q6 14 -3 11 Q-8 10 -10 14',null,'#fff0ae',.52)
 }
 function swim(t,p,n){
  const radius=n===3?62:n===2?58:51
  const span=n===1?2.34:2.03,N=39
  const wake=[],sin=Math.sin,cos=Math.cos
  const alpha=g.globalAlpha
  // Project a ribbon in perspective. Width, turn and height change
  // with depth. The crest travels backwards from the head to the tail.
  for(let i=0;i<=N;i++){
   const f=i/N,a=t-f*span,depth=sin(a)
   const wave=sin(f*10-t*2.4)
   const x=cos(a)*radius,y=depth*(radius*.356+wave*4.1)-2
   const w=(1-f**1.5)*(3.55+depth*.6)*(.86+Math.cos(4*f)*.08)
   wake.push({x,y,w,depth})
  }
  for(let i=0;i<=N;i++){
   const b=wake[Math.max(i-1,0)],a=wake[Math.min(i+1,N)]
   const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1
   wake[i].nx=-y/d;wake[i].ny=x/d
  }
  const tip=wake[0],angle=Math.atan2(-tip.nx,tip.ny)
  function at(i,k){
   const a=wake[i],r=-a.w*k
   g.lineTo(a.x+a.nx*r,a.y+a.ny*r)
  }
  function ribbon(top,bottom,color){
   g.beginPath()
   for(let i=0;i<=N;i++)at(i,top)
   for(let i=N;i>=0;i--)at(i,bottom)
   g.fillStyle=color;g.fill()
  }
  g.save()
  g.globalAlpha=alpha*(.82+tip.depth*.18)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<N;i+=3){
   const a=wake[i],k=a.w*4.6
   g.save();g.translate(a.x,a.y);g.scale(k,k);g.globalAlpha*=.61
   stamp('mist'+p[2],1,c=>{
    c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,1),p[3],p[2]+'9a',p[1]+'42',p[1]+'00')
    c.fillRect(-1,-1,2,2)
   })
   g.restore()
  }
  g.globalCompositeOperation='source-over'
  ribbon(-.95,.92,p[0])
  ribbon(-.88,.6,p[2])
  ribbon(-.6,.32,p[1])
  ribbon(.36,.72,p[3])
  ribbon(-.93,-.62,p[4])
  // A continuous rippling fin breaks up into fine luminous filaments.
  for(let j=0;j<4;j++){
   g.beginPath()
   for(let i=0;i<=N;i++){
    const q=i/N
    at(i,(j%2?1:-1)*(.82+q*(2.1+.53*j))*(.8+.42*sin(q*12+t*2+j*2)))
   }
   g.strokeStyle=p[j%2?2:3];g.lineWidth=.51;g.stroke()
  }
  g.globalCompositeOperation='lighter'
  for(let i=0;i<N-4;i+=2){
   g.beginPath();at(i,-.7);at(i+2,-1.4-.4*sin(i*1.47));at(i+4,-2);at(i+2,-.68)
   g.fillStyle=p[2]+'ba';g.fill()
   g.beginPath();at(i,-.62);at(i+1,.18);at(i,.65)
   g.strokeStyle=p[3]+'a5';g.lineWidth=.51;g.stroke()
  }
  g.globalCompositeOperation='source-over'
  g.save();g.translate(tip.x,tip.y);g.rotate(angle)
  const z=(n===3?.95:.79)*(1+tip.depth*.17)
  g.scale(z,-z)
  stamp(p===jade?'jade':'ember',22,c=>head(c,p))
  g.restore()
  g.globalCompositeOperation='lighter'
  for(let i=0;i<16;i++){
   const v=(i*.618+t*.75)%1
   const w=wake[Math.floor(v*N)],x=w.x+sin(13*i)*7,y=w.y-v*(8+i%4*4)
   const k=sin(Math.PI*v)
   g.globalAlpha=alpha*k
   if(i%4===0)glint(x,y,2.6*k,p[2])
   else ellipse(x,y,.83,.83,p[4])
  }
  g.globalAlpha=alpha
  const pearl=t+.46,x=radius*cos(pearl),y=radius*.35*sin(pearl)-3
  if(n===3){
   // A brief plume of vapour flares towards the pearl on each pass.
   const u=.5-.5*cos(t*2)
   g.save();g.translate(tip.x,tip.y)
   g.rotate(Math.atan2(y-tip.y,x-tip.x))
   const gap=Math.hypot(x-tip.x,y-tip.y)
   g.globalAlpha=alpha*u*.88
   for(let i=-1;i<=1;i++){
    g.beginPath();g.moveTo(7,0)
    g.bezierCurveTo(gap*.55,i*7+sin(t*6)*2,gap*.84,-i*6,gap,0)
    g.lineWidth=i?.64:1.5;g.strokeStyle=i?p[2]:p[4];g.stroke()
   }
   g.restore()
   glow(x,y,12,p[2],.4*u)
  }
  glow(x,y,9,p[2],.84);glint(x,y,3.2,p[2]);ellipse(x,y,1.8,1.8,p[4])
  g.restore()
 }
 // Near ripples cross in front of a weapon. The rear of the orbit
 // dips behind the boots. Both passes share a single texture per tier.
 const planes=[]
 const nearArc=new Path2D('M-88 -48 Q0 35 88 -48 L88 48 H-88 Z')
 const farArc=new Path2D('M-88 -48 Q0 35 88 -48 Z')
 function orbit(n){
  let sheet=planes[n]
  if(!sheet){
   sheet=planes[n]=document.createElement('canvas')
   sheet.width=528;sheet.height=288
  }
  if(sheet.tick===clock)return sheet
  const prev=g
  try{
   g=sheet.getContext('2d');g.setTransform(3,0,0,3,264,144)
   g.clearRect(-88,-48,176,96)
   const phase=clock*1.4
   swim(phase,jade,n)
   if(n>=2)swim(phase+Math.PI,ember,n)
   sheet.tick=clock
  }finally{g=prev}
  return sheet
 }
 function draw(o,scene,lineup,front){
  const orb=rank(worn(o,pearl)),sun=rank(worn(o,seal))
  g.save()
  if(lineup)g.scale(.86,.86)
  if(scene==='battle')g.globalAlpha*=.46
  if(scene==='ally')g.globalAlpha*=.56
  if(!front&&sun)aureole(sun,clock)
  if(orb){
   if(!front)glow(0,0,65,orb===1?'#00c2ed':'#ffa338',.22,.44)
   g.clip(front?nearArc:farArc)
   g.drawImage(orbit(orb),-88,-48,176,96)
  }
  g.restore()
 }
 return {name,active,caption,draw}
})()
