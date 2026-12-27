'use strict'

// A pair of articulated wings. Only individual vanes, brooches and glints
// are cached. Joint angles, overlaps and highlights are evaluated per pose.
const plumage=(()=>{
 const {sin,cos,abs,hypot,PI}=Math
 // Shadow, secondary vanes, enamel, bright barbs, tip, chased relief.
 const lacquer={
  bronze:['#341817','#682e18','#c57735','#ffd482','#fff9ce','#ffb744'],
  frost:['#181443','#203785','#3585db','#81eaff','#f3ffff','#b2f8ff'],
  dawn:['#611b0a','#b44c14','#fcab45','#ffdf91','#fffff4','#ffe59f'],
  scarlet:['#420718','#930723','#ed2318','#ff8536','#fff49b','#ffbf35'],
  storm:['#0b103e','#1c2788','#225df5','#3bcaff','#ebffff','#ffcd53'],
  lotus:['#250935','#4c176e','#9632d5','#eb83ff','#fff1ff','#ffcf77'],
  raven:['#10081a','#301127','#7a1326','#ea2a17','#ffeda3','#fa9a28'],
  jade:['#0a1936','#0b4262','#078c9d','#48efdb','#fffee3','#ffe26d'],
  solar:['#361323','#872808','#f2810e','#ffd45e','#fffed1','#ffec88'],
  moon:['#16172c','#253968','#536ebe','#9ae3ff','#fffcef','#ffe490']
 }
 const standard=['bronze','frost','dawn','scarlet','storm','lotus','raven','jade']
 function style(t,armor){
  const rank=highIndex(armor)
  if(rank>=0)return ['frost','frost','storm','storm','scarlet','scarlet','moon','jade','lotus','solar'][rank]
  if(armor?.house&&t>=6)return armor.house===2?t>=9?'raven':'scarlet':t>=9?'jade':'storm'
  return standard[t-4]
 }
 const atlas=new Map()
 function asset(key,w,h,paint){
  if(!atlas.has(key)){
   const tile=document.createElement('canvas')
   tile.width=w*3;tile.height=h*3
   const ctx=tile.getContext('2d')
   ctx.setTransform(3,0,0,3,0,h*1.5)
   ctx.lineCap='round';ctx.lineJoin='round'
   paint(ctx)
   atlas.set(key,tile)
  }
  return atlas.get(key)
 }
 function wash(gr,...tones){
  tones.forEach((col,i)=>gr.addColorStop(i/(tones.length-1),col))
  return gr
 }
 function ink(c,d,fill,edge,width=.48){
  const path=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path)}
 }
 // Individual flight feathers have two vanes on either side of a curved
 // shaft. Draw the barbs into the feather once, in its own local space.
 function quill(key,kind,bent){
  return asset(key+kind+(bent?'a':'b'),104,66,c=>{
   const [night,shade,body,silk,tip,trim]=lacquer[key]
   const accent=kind===2,covert=kind===1
   const bow=(covert?9:kind===3?14:16)*(bent?1:.32)
   const spine=x=>bow*sin(x*.031416)*(.78+x*.0038)
   const width=x=>10.4*Math.pow(Math.max(0,sin(x*.031416)),covert?.62:.67)*(1.24-x*.0056)
   const col=(...v)=>wash(c.createLinearGradient(0,0,99,0),...v)
   const fill=accent?col(night,'#732312','#d76217','#ffaf21','#ffdf7a',tip):col(night,night,shade,body,silk,tip)
   const coat=accent?col('#51120b','#af390a','#ffcb53','#fff8bb','#fdcb4c',tip):col(night,shade,body,silk,covert?silk:tip,tip)
   let seed=74+kind*37
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   c.translate(1,0)
   for(const side of [1,-1]){
    const edge=x=>spine(x)+side*width(x)*(side>0?1.13:.76)
    c.save();c.beginPath()
    for(let x=0;x<=100;x+=2)c.lineTo(x,spine(x)-side*.35)
    for(let x=100;x>=0;x--){
     if(x>32&&x<95&&random()<.102){
      const gap=width(x)*(.37+random()*.45)
      c.lineTo(x-gap*1.75,edge(x-gap*1.75)-side*gap)
     }
     c.lineTo(x,edge(x))
    }
    c.closePath();c.fillStyle=side===1?fill:coat;c.fill()
    c.strokeStyle=side===1?night+'c7':tip+'da';c.lineWidth=.96;c.stroke();c.clip()
    const back=wash(c.createLinearGradient(0,0,100,0),night+'99',night+'00',tip+'38',tip+'02')
    c.fillStyle=back;c.fillRect(0,-32,102,64)
    for(let i=0;i<54;i++){
     const x=i*1.77+random(),j=Math.min(99,x+3+width(x)*(1.1+random()*.7))
     c.beginPath();c.moveTo(x,spine(x))
     c.quadraticCurveTo((j+x)/2,spine((j+x)/2)+side*width(x)*.81,j,edge(j))
     c.strokeStyle=i%5===0?tip+'86':i%2?night+'3e':silk+'49'
     c.lineWidth=.22+random()*.55;c.stroke()
    }
    c.beginPath()
    for(let x=0;x<=100;x+=2)c.lineTo(x,edge(x))
    for(let x=100;x>=0;x-=2)c.lineTo(x,edge(x)-side*width(x)*.32)
    c.fillStyle=side>0?night+'47':tip+'6a';c.fill()
    c.restore()
   }
   // Streak along the rachis and a tapered cleft below it.
   c.beginPath()
   for(let x=1;x<=99;x++)c.lineTo(x,spine(x))
   c.lineWidth=1.5;c.strokeStyle=night+'9a';c.stroke()
   c.lineWidth=.83;c.strokeStyle=col(trim,tip,trim,tip,tip+'68');c.stroke()
   if(accent){
    ink(c,'M11 7 Q31 7 48 20 Q36 15 28 18 Q37 11 11 7Z',shade,trim,.62)
    ink(c,'M32 14 Q53 30 71 20 Q56 31 32 14Z','#fff5b6')
   }
   if(kind===3){
    ink(c,'M13 9 Q28 23 57 16 Q47 24 32 20 L39 23 Q21 21 13 9Z',trim+'c5')
    ink(c,'M24 16 Q43 34 62 13 Q36 10 24 16Z',night,trim,.73)
    ink(c,'M30 17 Q45 27 54 15 Q37 12 30 17Z',silk,tip,.5)
    ink(c,'M35 17 Q42 22 48 15 Q39 14 35 17Z',shade)
    ink(c,'M39 17 L46 15 L42 18Z',tip)
   }
  })
 }
 function mount(key){
  return asset('clasp'+key,46,48,c=>{
   const [dark,shade,base,light,white,gold]=lacquer[key]
   const gilt=wash(c.createLinearGradient(2,-17,9,15),'#e0760c','#ffefa4','#9e4414','#fff8bb','#ffb83c','#692508')
   const stone=wash(c.createRadialGradient(11,-2,0,12,0,7),white,light,base,shade,dark)
   // Swept gilt brow, recessed jewel, and a split hook under the socket.
   ink(c,'M0 3 Q7 -17 22 -12 Q32 -12 42 -19 Q39 -11 25 -7 L36 -9 Q31 -4 19 -3 Q26 2 35 -3 Q32 6 17 4 Q21 9 28 7 Q18 15 8 7 L2 14Z',gilt,'#6a2911',1.05)
   ink(c,'M3 1 Q10 -15 23 -11 Q32 -12 42 -19 Q36 -11 24 -10 Q12 -9 3 1Z','#fff7c4')
   ink(c,'M6 -3 Q13 -10 25 -9 Q18 -8 16 -5 Q24 -7 30 -7 Q13 1 9 -1Z',dark)
   ink(c,'M6 4 Q15 1 23 6 Q15 5 18 9 Q10 8 6 4Z',dark)
   ink(c,'M2 2 L8 -5 Q13 -10 21 -1 Q17 9 7 6Z',gilt,'#5f2b14',.7)
   ink(c,'M5 2 Q10 -8 18 -1 Q14 7 5 2Z',stone,gold,.86)
   ink(c,'M7 2 L13 -3 L10 2Z',white)
   ink(c,'M9 7 Q19 17 9 21 Q13 17 9 13 L4 16Z',gilt,'#ffdb83')
  })
 }
 function spark(key){
  return asset('light'+key,16,16,c=>{
   const tone=lacquer[key][3]
   c.translate(8,0)
   c.fillStyle=wash(c.createRadialGradient(0,0,0,0,0,8),'#ffffea',tone+'8c',tone+'22',tone+'00')
   c.fillRect(-8,-8,16,16)
   ink(c,'M0 -7 Q.35 -.4 5.5 0 Q.3 .3 0 7 Q-.3 .3 -5.5 0 Q-.35 -.4 0 -7','#ffffe9')
  })
 }

 // Render-only spring state. Use each actor's actual stride time, not
 // screen displacement (which also includes camera travel and warps).
 const currents=new WeakMap()
 function damping(o,heading){
  const duration=o.arrival-o.fromTime
  const walking=o.moving&&o.strideAt===o.fromTime&&o.arrival>time&&duration>0
  const speed=walking?clamp((o.strideCells||1)/duration/6.15,0,1.12):0
  let s=currents.get(o)
  const jump=s&&(s.x!==o.x||s.y!==o.y)&&(!walking||o.oldX!==s.x||o.oldY!==s.y)
  if(!s||jump||s.map!==terrainSeed||clock<s.at||clock-s.at>.45){
   s={map:terrainSeed,at:clock,x:o.x,y:o.y,heading,bank:0,fold:0,rate:0,trail:0,drift:0}
   currents.set(o,s)
  }
  const delta=((heading-s.heading+12)%8)-4
  if(abs(delta)<4)s.bank=clamp(s.bank+delta*.51*Math.max(speed,s.fold),-1,1)
  const elapsed=clock-s.at
  for(let left=elapsed;left>0;left-=1/90){
   const dt=Math.min(1/90,left)
   // The shoulder follows first. Flexible quills follow a little later,
   // overshoot after braking and then settle without a discontinuity.
   s.rate+=((speed-s.fold)*228-s.rate*24)*dt
   s.fold+=s.rate*dt
   s.drift+=((s.fold-s.trail)*146-s.drift*14)*dt
   s.trail+=s.drift*dt
  }
  s.bank*=Math.exp(-elapsed*6)
  s.heading=heading;s.at=clock;s.x=o.x;s.y=o.y
  return s
 }
 const still={fold:0,trail:0,bank:0,drift:0}
 function pose(o,t,garment,heading,portrait,lineup){
  const wind=portrait?still:damping(o,heading)
  const rank=highIndex(garment),key=style(t,garment)
  const age=clock*2.43+(o.bot?(+o.id||0)*.78:0)
  const yaw=heading*PI/4,sn=sin(yaw),cs=cos(yaw)
  const scale=(rank>=0?.81+.023*rank:.43+.059*(t-4))*(lineup?.68:1)
  const full=portrait||o===hero||o===target||o.ally
  const moving=!portrait&&o.moving
  const step=moving&&o.arrival>o.fromTime?((time-o.fromTime)/(o.arrival-o.fromTime)*(o.strideCells||1)+(o.foot||0))*PI:0
  const pair=[]
  for(const side of [-1,1]){
   const beat=age+.041*side
   const bank=side*wind.bank
   const beatPower=1-.44*wind.fold
   const up=(sin(beat)+.125*sin(beat*2+.6))*beatPower
   const reach=sin(beat-.48)*beatPower
   const root=7.5+1.1*side*sin(step),rise=moving?1.7*sin(2*step-.8):0
   const getPoint=(span,height,sweep)=>{
    // The two flights cup inward. Shorten their projected sweep at
    // oblique headings so the far wrist stays outside the wearer's face.
    const projected=sweep*(1-.53*abs(2*sn*cs))
    const x=side*(root+span*scale*cos(projected)),d=-6-span*scale*sin(projected)
    const z=d*cs-x*sn
    return {x:x*cs+d*sn,y:-53+rise-height*scale+.19*z,z}
   }
   // Shoulder, elbow, wrist. Both half-wings fold about the vertical
   // axis. Tip depth, lift and foreshortening differ on each heading.
   const rootPoint=getPoint(0,0,0)
   const shoulder=.36-.10*up+.17*wind.fold+.083*bank
   const bend=.26+.22*up-.075*wind.fold
   const wristAngle=.66+.18*reach-.10*wind.fold
   const ex=18*cos(bend),ey=18*sin(bend)
   const wx=ex+26*cos(wristAngle),wy=ey+26*sin(wristAngle)
   const anchor=u=>{
    const x=u<=1?ex*u:ex+(wx-ex)*(u-1)
    const h=u<=1?ey*u:ey+(wy-ey)*(u-1)
    return [x,h,getPoint(x,h,shoulder+.058*u)]
   }
   const elbow=anchor(1)[2],wrist=anchor(2)[2]
   const near=elbow.z>0
   const thin=.76+.24*abs(cos(yaw-side*(shoulder+.15)))
   const feathers=[]
   function feather(u,x,y,w,curl,kind,tone,delay){
    const [ax,ay,start]=anchor(u)
    const lag=sin(beat-delay)*beatPower
    const f=Math.min(1,Math.max(0,(x-23)/81))
    const flex=lag*(.067+.108*f)+.023*sin(beat*2-delay)+.047*bank
    const dx=x-(u<=1?17*u:17+19*(u-1)),dy=y-(u<=1?5*u:5+17*(u-1))
    const a=ax+dx*cos(flex)-dy*sin(flex)
    const h=ay+dx*sin(flex)+dy*cos(flex)-wind.trail*(3+f*6)+side*wind.bank*5
    const sweep=shoulder+.063+.08*f+.114*wind.trail-.085*lag+.018*wind.drift*f
    const tip=getPoint(a,h,sweep)
    const curve=Math.sign(curl)*(cs*side-.45*sn<0?-1:1)
    feathers.push({start,tip,curve,width:w*scale*thin,kind,tone,bent:abs(curl)===1})
   }
   // Long primaries, trailing secondaries, then the two overlapping
   // rows of coverts. Spacing opens toward the tips of the primaries.
   const bright=key==='solar',royal=bright||key==='jade'
   const flames=key==='scarlet'||key==='raven',ice=key==='frost'||key==='storm'||key==='moon'
   const edging=key==='frost'||key==='moon'?'frost':'dawn'
   const count=t>=8||rank>=0?11:t>=6?9:7
   if(t>=7||rank>=0){
    const drift=sin(beat-1.77)
    feather(.7,36+7*drift,-48+3*drift,12,-1,3,key,1.9)
    if(full)feather(.65,54+8*drift,-44+5*drift,7,-1,0,edging,2.27)
   }
   for(let i=count-1;i>=0;i--){
    const u=i/(count-1),a=u*PI*.68-.94
    const sweep=1-.14*clamp((u-.5)*2,0,1)
    const length=flames?1-.1*(i%2):ice?1.06-.15*(i%2):1-.046*(i%3)
    const x=39+78*length*cos(a)*sweep
    const y=16-67*length*sin(a)+(1-u)*6+(flames?7*cos(i*1.78):ice?-6:0)
    const tone=bright&&i>=6?'jade':key==='raven'&&i<3?'scarlet':flames&&i%3===0?'dawn':key
    const trim=t>=6&&i===0||t>=9&&i===5&&!ice
    feather(2-1.52*u,x,y,20+2*sin(u*PI)+(11-count)*1.45,u<.36?1:u<.5?.5:u<.68?-.5:-1,trim?2:royal&&i>6?3:0,tone,.67+u*.84)
   }
   const cover=full?8:5
   for(let i=cover-1;i>=0;i--){
    const u=i/(cover-1),a=2.34*u-1.08
    const tone=royal&&i<3?'dawn':bright?'jade':key
    feather(1.76-u*1.4,25+54*cos(a),11-49*sin(a),full?17:22,u<.37?1:u<.5?.5:u<.7?-.5:-1,royal&&u>.61?3:1,tone,.46+u*.77)
   }
   if(full)for(let i=0;i<6;i++){
    const u=i/5,a=2.38*u-1.16
    feather(1.3-u*1.23,17+35*cos(a),6-34*sin(a),14,u<.5?1:-1,i===0||i===3?2:1,key,.19+u*.51)
   }
   // The train curves independently below the shorter secondaries.
   const train=[]
   if(full&&(rank>=4||t>=10)){
    for(let i=0;i<(royal||flames?2:1);i++){
     const lag=beat-1.7-i*.53,flutter=sin(lag)
     const drift=wind.trail+.054*wind.drift
     const angle=shoulder+.22+.18*drift-.15*flutter
     train.push([
      getPoint(78+i*9,-3+i*9,angle-.13),
      getPoint(36+16*flutter+i*12,-37-i*5+wind.fold*13,angle),
      getPoint(59+13*sin(lag-.4)+i*22,-59+i*16+6*cos(lag)+drift*7,angle+.09*cos(lag))
     ])
    }
   }
   pair.push({near,root:rootPoint,elbow,wrist,feathers,key,scale,full,thin,beat,side,depth:elbow.z,t,rank,train})
  }
  return pair.sort((a,b)=>a.depth-b.depth)
 }

 function tail(wing){
  const [dark,,base,light,white,trim]=lacquer[wing.key==='solar'?'jade':wing.key]
  const {scale,thin,root,train}=wing
  for(let i=0;i<train.length;i++){
   const [a,b,c]=train[i]
   const color=wash(g.createLinearGradient(root.x,root.y,c.x,c.y),dark,base,light,trim,white)
   const w=scale*thin*(i?2.3:3.1)
   g.beginPath();g.moveTo(root.x,root.y)
   g.bezierCurveTo(a.x,a.y,b.x,b.y,c.x,c.y)
   g.bezierCurveTo(b.x,b.y-w*2,a.x,a.y+w*4,root.x,root.y)
   g.fillStyle=color;g.fill()
   g.strokeStyle=trim;g.lineWidth=.64*scale;g.stroke()
   g.save();g.translate(c.x,c.y)
   g.rotate(Math.atan2(c.y-b.y,c.x-b.x));g.scale(w/3,w/3)
   ink(g,'M-23 -3 Q-12 -5 2 0 Q-14 5 -23 -3Z',dark,trim,.72)
   ink(g,'M-17 -2 Q-11 -5 -3 0 Q-12 3 -17 -2Z',light,white,.54)
   ink(g,'M-14 -2 L-6 0 L-11 1Z',base)
   g.restore()
   glow(c.x,c.y,w*2.1,light,.5)
  }
 }
 function draw(pair,front){
  for(const wing of pair){
   if(wing.near!==front)continue
   const {key,root,elbow,wrist,feathers,scale,full,thin,beat,t,rank}=wing
   const [night,,body,,,trim]=lacquer[key]
   const s=Math.sign(wrist.x-root.x)||1
   const fade=g.globalAlpha*(full?1:.83)
   g.save();g.globalAlpha=fade
   if(wing.train.length)tail(wing)
   // The leading edge sits in shadow below the feathers.
   g.beginPath();g.moveTo(root.x,root.y);g.lineTo(elbow.x,elbow.y);g.lineTo(wrist.x,wrist.y)
   g.strokeStyle=night;g.lineJoin='round';g.lineWidth=scale*10;g.stroke()
   if(full)glow(wrist.x,wrist.y,39*scale,body,.28)
   for(const f of feathers){
    const {start,tip:q,curve,width,kind,tone}=f
    const dx=q.x-start.x,dy=q.y-start.y,len=hypot(dx,dy)
    if(len<1)continue
    const k=curve*width/(20*len)
    g.save()
    g.transform(dx*.01,dy*.01,-dy*k,dx*k,start.x,start.y)
    g.drawImage(quill(tone,kind,f.bent),-1,-33,104,66)
    g.restore()
   }
   // Articulated ridge in two pieces, supported by the same joints
   // as the feather roots. A travelling glint walks along each ridge.
   function ridge(a,b,size){
    const x=b.x-a.x,y=b.y-a.y,len=hypot(x,y)
    if(len<1)return
    g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(y,x))
    g.scale(len*1.59/42,s*size*scale*thin)
    g.drawImage(mount(key),-3,-24,46,48);g.restore()
   }
   ridge(elbow,wrist,.68);ridge(root,elbow,.86)
   if(full){
    g.globalCompositeOperation='lighter'
    const gleam=spark(key)
    for(let i=0;i<feathers.length;i+=2){
     const {start,tip:q}=feathers[i]
     const u=(beat*.17+i*.026)%1,alpha=Math.pow(sin(PI*u),4)
     const x=start.x+(q.x-start.x)*u,y=start.y+(q.y-start.y)*u
     g.globalAlpha=fade*alpha*.84
     const r=(3.3+sin(beat+i))*scale
     g.drawImage(gleam,x-r,y-r,r*2,r*2)
    }
    if(t>=7||rank>=0){
     for(let i=0;i<5;i++){
      const f=feathers[2+i*2]
      const strength=.24+.22*cos(beat*1.4+i)
      g.globalAlpha=fade*strength
      g.drawImage(gleam,f.tip.x-scale*7,f.tip.y-scale*7,scale*14,scale*14)
      const u=(clock*.73+i*.383)%1,v=Math.sin(u*PI)
      const x=f.tip.x+scale*s*sin(beat+i)*u*7,y=f.tip.y-scale*12*u
      const r=scale*(i%2?2.6:4.8)*v
      g.globalAlpha=fade*v*.92
      g.drawImage(gleam,x-r,y-r,2*r,2*r)
     }
    }
    g.globalAlpha=fade
    glow(elbow.x,elbow.y,6*scale,trim,.75+.22*sin(beat))
   }
   g.restore()
  }
 }
 return {pose,draw}
})()
