'use strict'
// Each profile is measured in model space, in thousandths of stature.
// A section is [down, lateral center, half-width, depth, forward, U, span, V].
// UV guides are independent of the section radii. Deformations operate on the
// closed shell, not on the projection. Hands, feet and faces have local pivots.
const Panoply=(()=>{
 const maps={},front=[268,770,1267,400,1170],back=[268,770,1267,400,1170]
 async function load(){
  await Promise.all(['armorFront','armorBack','cryptFront','cryptBack'].map(async key=>{
   const img=images[key]=new Image()
   img.src=window.resources?.[key+'.png']||key+'.png'
   await img.decode()
   const t=maps[key]=new T3.Texture(img)
   t.flipY=false;t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true
  }))
 }
 const {sin,cos,PI,exp,pow,abs}=Math
 const blend=(y,a,b)=>Math.min(1,Math.max(0,(y-a)/(b-a)))
 const J=(x,y,z)=>[x*.002,(1005-y)*.002,z*.002]
 const dark=0x20141a,rivet=0xc59343
 function forge(spec,weapon){
  const {role,tier,w,dead,boss,citizen}=spec
  const col=dead?boss?3:4:role,isKing=col===3,miner=col===4,robe=!!role&&!dead
  const small=spec.neighbour,mid=spec.simple
  const b=Forge3.sculpt(),{vertex,quad,tri,bind,horn,oval}=b
  const bone=(name,parent,...p)=>b.bone(name,parent,...J(...p))
  const tint=dead?0xffffff:citizen?0xd6c4ab:small?[0xd3bca4,0xb5aec8,0xaeccce,0xf9ebd3][spec.tint]:tier>=4?0xffe3bf:0xffffff
  function form(rows,anchor,opt={}){
   if(small&&rows.length>6)rows=rows.filter((_,i)=>!(i%2)||i===rows.length-1)
   const n=small?4:mid?6:opt.n||12
   let prev
   for(let ri=rows.length-1;ri>=0;ri--){
    const [y,x,rx,rz=rx,z=0,u=x,width=rx,ty=y]=rows[ri]
    const ring=[]
    for(let half=0;half<=1;half++)for(let i=0;i<=n;i++){
     const angle=(half-.5+i/n)*PI,s=sin(angle),c=cos(angle)
     const dx=rx*s,dz=rz*c
     const P=[x+dx,y,z+dz]
     if(opt.sculpt)opt.sculpt(P,s,c,ri,angle)
     if(typeof anchor==='string')bind(anchor)
     else anchor(P[1],P[0],P[2])
     const span=opt.wrap?Math.asin(s)*.637:s
     let a=u+width*span,t=ty
     if(half&&opt.rear)[a,t]=opt.rear(a,t,s,ri)
     const rear=half||opt.reverse?1:0
     const U=rear?back[col]-a:front[col]+a
     const f=half?(dead?.94:.91):1
     const lum=opt.lum||1
     const shade=(.84+.16*abs(c))*f*lum
     ring.push(vertex(...J(...P),opt.neutral?0xffffff:tint,shade,(U/1536)+rear+(dead?2:0),t/1024))
    }
    if(prev)for(let i=0;i<ring.length-1;i++)if(i!==n)quad(prev[i],prev[i+1],ring[i+1],ring[i])
    if(ri===rows.length-1||ri===0){
     const order=ri===0?1:-1
     for(let i=0;i<n;i++){
      const a=ring[i],d=ring[n*2+1-i],e=ring[n*2-i],f=ring[i+1]
      if(order>0)quad(a,f,e,d);else quad(d,e,f,a)
     }
    }
    prev=ring
   }
  }
  function face(offset=0){
   const head=offset?'jaw'+offset:'head'
   const d=isKing?56*offset:0
   if(isKing)bone(head,'head',d,138,67)
   const shift=role===1?14:role===2?5:0
   const normal=[[43,0,12,20,-5,0,15],[52,0,28,30,-4,0,26],[70,0,38,40,-5,0,36],[83,0,41,46,-5,0,37],[98,0,39,46,0,0,36],[107,0,38,45,1,0,36],[115,0,36,46,3,0,35],[125,0,33,45,6,0,32],[140,0,28,38,10,0,26],[152,0,17,26,21,0,16],[157,0,7,11,32,0,8]]
   const brute=[[11,0,5,5,18],[23,0,37,41,13],[49,0,50,55,15],[68,0,49,55,23],[83,0,41,52,27],[94,0,39,49,32],[111,0,36,53,29],[136,0,30,43,28],[146,0,18,31,32]]
   const rows=(isKing?brute:normal).map(([h,x,a,r,z,u=0,v=a])=>[h+shift,x+d,a,r,z+(isKing?69:miner?23:13),d+u,v,h+shift])
   form(rows,head,{n:18,neutral:true,lum:isKing?1.24:1.15,sculpt:(p,s,c,i)=>{
    if(c<.1)return
    const eye=exp(-pow((abs(s)-.408)/.22,2))
    const nose=exp(-pow(s/.161,2))
    p[2]+=c*(nose*([0,0,0,2,5,9,14,16,4,2,0][i]||0)-eye*(i===5?5:0))
    if(i===4)p[2]+=c*3.2
   }})
   if(isKing){
    for(const side of [-1,1])horn(0x94836b,[[...J(d+side*36,51,85),.028],[...J(d+side*55,27,77),.018],[...J(d+side*46,5,62),.001]])
   }else{
    form([[14,0,6,8,-21],[20,0,19,19,-18],[37,0,24,19,-12],[58,0,20,21,-16],[63,0,14,16,-16]],head)
    if(role===2&&!small)horn(rivet,[[...J(-59,52,0),.006],[...J(49,48,0),.004]])
    if(!small)for(const k of [-1,1]){
     if(role===1){
      horn(rivet,[[...J(k*13,63,21),.012],[...J(k*51,53,0),.014],[...J(k*69,14,-18),.001]])
      horn(rivet,[[...J(k*61,47,-13),.005],[...J(k*68,155,-9),.002]])
     }
     if(!dead)horn(dark,[[...J(k*35,84,21),.009],[...J(k*37,118,29),.005],[...J(k*34,152,31),.001]],5)
    }
    if(role===2)form([[143,0,17,8,59],[165,0,11,8,64],[203,0,2,5,75,0,3,165]],head)
   }
  }
  bone('pelvis',null,0,508,0)
  bone('chest','pelvis',0,413,0)
  const spine=y=>bind('chest','pelvis',blend(y,321,468))
  const bodies=[
   [[148,0,28,30],[168,0,52,39],[186,0,97,53],[219,0,104,68],[253,0,100,69],[283,0,89,61],[308,0,81,54],[337,0,76,51],[357,0,82,57],[384,0,86,59],[408,0,96,57],[457,0,98,62],[508,0,85,49]],
   [[158,0,21,27],[183,0,42,32],[200,0,72,42],[231,0,78,52],[258,0,77,58,5],[294,0,64,48],[318,0,54,38],[344,0,59,43],[364,0,56,41],[390,0,71,46],[438,0,91,55],[515,0,87,57]],
   [[141,0,27,34],[166,0,42,34],[199,0,87,44],[233,0,94,59],[270,0,86,57],[304,0,79,53],[322,0,77,48],[340,0,79,48],[361,0,78,46],[410,0,87,56],[456,0,93,64],[511,0,94,60]],
   [[69,0,84,65,17,0,78,129],[99,0,147,81,7],[135,0,188,97],[181,0,211,124],[218,0,184,121,11],[254,0,166,119,12],[279,0,159,109],[324,0,146,99],[369,0,123,91],[386,0,134,95],[424,0,137,98],[446,0,142,104],[499,0,151,99],[556,0,131,83]],
   [[100,0,39,54,8],[147,0,82,69],[179,0,125,84],[221,0,132,92],[259,0,117,86],[305,0,108,76],[330,0,101,69],[385,0,112,83],[411,0,117,84],[442,0,112,85],[506,0,134,84]]
  ]
  form(bodies[col],spine,{n:16,sculpt:(p,s,c)=>{
   const h=p[1]
   if(c>0){
    const bulge=exp(-pow((abs(s)-.46)/.4,2))*exp(-pow((h-(isKing?222:255))/42,2))
    p[2]+=bulge*(isKing?25:role===1?14:7)
    if(isKing)p[2]+=12*exp(-pow((abs(s)-.23)/.2,2))*Math.pow(Math.cos((h-309)*.069),2)
   }
  }})
  bone('head','chest',0,162,isKing?67:11)
  if(isKing){face(-1);face(1)}else face()
  const arms=[
   [[149,106,16,25],[168,123,46,51],[197,126,51,58],[224,132,42,48],[252,143,43,51],[271,148,34,39],[297,157,37,44],[323,164,34,33],[343,173,32,32],[366,180,35,36],[412,196,23,27],[436,202,21,24],[449,205,16,21],[477,211,23,28],[496,213,21,22],[505,209,11,15]],
   [[190,93,24,28],[210,99,35,44],[232,104,37,44],[255,110,32,33],[300,129,28,35],[334,139,21,25],[365,152,21,23],[388,168,22,22],[423,179,18,18],[453,192,15,16],[476,198,20,21],[498,201,16,17]],
   [[184,87,22,24],[203,105,43,41],[219,116,46,47],[240,122,29,31],[271,129,33,37],[321,146,43,48],[343,156,37,43],[372,169,27,32],[399,181,26,28],[431,191,23,23],[465,201,18,22],[483,205,21,24],[502,206,15,14]],
   [[130,174,30,43],[157,183,53,58],[195,193,61,76],[235,197,58,65],[267,212,62,72],[301,226,62,68],[333,247,54,53],[361,264,56,61],[404,276,74,72],[443,292,73,73],[474,296,66,59],[492,299,52,52],[522,306,62,61],[565,315,58,56],[605,313,51,43],[634,307,18,26]],
   [[134,118,15,24],[166,139,51,55],[191,153,56,69],[227,162,64,63],[249,167,53,59],[281,176,48,56],[327,205,46,53],[352,225,47,52],[403,252,48,56],[424,265,48,44],[461,281,54,57],[493,287,44,49],[508,292,31,38],[546,296,39,43],[574,297,29,33]]
  ]

  const arm=arms[col],[wy,wx]=arm[arm.length-2]
  const waist=[60,54,58,103,84][col],knee=[99,87,86,149,133][col],foot=[119,110,114,184,167][col]
  for(const s of [-1,1]){
   const shoulder=[110,91,102,188,141][col],elbow=[164,143,151,250,218][col]
   bone('arm'+s,'chest',s*shoulder,201,0)
   bone('elbow'+s,'arm'+s,s*elbow,isKing?342:332,0)
   bone('wrist'+s,'elbow'+s,s*wx,wy,19)
   const glove=y=>y<400?bind('arm'+s,'elbow'+s,blend(y,310,365)):bind('elbow'+s,'wrist'+s,blend(y,wy-48,wy-7))
   const mirror=([y,x,r,d,z=0,u=x,v=r*.89,h=y])=>[y,s*x,r,d,z,s*u,v,h]
   form(arm.map(([y,x,r,d])=>mirror([y,x,r,d,blend(y,342,wy)*19])),glove)
   if(!small&&!dead){
    const pad=role===0?[[136,144,4,8,1,141,3,146],[164,128,44,49],[185,124,55,63],[207,126,55,65],[227,137,42,57]]:
      role===1?[[166,140,4,6,0,127,2,184],[198,111,32,36],[218,108,45,50],[241,104,35,47]]:
       [[191,93,25,30],[201,115,45,46],[215,117,49,51],[235,120,34,38]]
    form(pad.map(mirror),'arm'+s,{lum:1.16})
   }
   if(dead&&!small){
    const base=isKing?480:477,side=isKing?354:332
    bind('elbow'+s)
    for(let j=0;j<(isKing?9:5);j++){
     const x=s*(side+10*sin(.72*j)),y=base+23*j,z=-14-1.4*j*j
     const chain=[]
     for(let i=0;i<=8;i++){
      const a=i*PI*.25,t=j%2
      chain.push([...J(x+cos(a)*(t?4:11),y+sin(a)*17,z+cos(a)*(t?11:4)),.009])
     }
     horn(0x60483b,chain,5)
    }
    if(isKing){
     bind('wrist'+s)
     for(let j=0;j<4;j++){
      const d=285+j*17
      horn(0x635147,[[...J(d*s,551,46),.021],[...J((d-8)*s,594+j*5,53),.018],[...J((d-21)*s,614+j*6,75),.011],[...J((d-41)*s,610+j*5,83),.001]])
     }
    }
   }
   bone('hip'+s,'pelvis',s*waist,512,0)
   bone('knee'+s,'hip'+s,s*knee,734,18)
   bone('shoe'+s,'knee'+s,s*foot,929,0)
   const step=y=>y<840?bind('hip'+s,'knee'+s,blend(y,676,778)):bind('knee'+s,'shoe'+s,blend(y,890,963))
   const r=isKing?67:miner?56:role===1?29:36
   form([[467,waist,r*1.17,r,0],[530,waist,r*1.49,r*1.48,0],[617,knee*.82,r*1.38,r*1.44,13],
    [672,knee*.91,r*1.26,r*1.31,18],[716,knee,r*1.06,r*1.09,19],[746,knee,r*1.19,r*1.21,17],
    [772,knee*1.04,r*1.17,r*1.25,10],[822,(foot+knee)/2,r*1.02,r*1.13,-2],
    [885,foot*.96,r*.74,r*.85,-7],[914,foot,r*.76,r*.79,0],[940,foot,r*.79,r*.81,2],
    [949,foot,r*.78,r*.96,12],[966,foot*1.018,r*.91,r*1.28,21],[979,foot*1.052,r*(dead?1.11:.99),r*1.57,31],
    [995,foot*1.052,r*(dead?1.09:.98),r*1.51,31],[1004,foot*1.05,r*.92,r*1.44,30,foot*1.05,r*.78,995]].map(mirror),step)
   // Separate panels overlap the thigh plates and flare out on each stride.
   const panels=dead?[[410,82,62,91],[489,89,81,103],[603,123,74,97],[668,134,65,88]]:
    role===0?[[393,64,44,56],[453,71,59,68],[473,74,62,72],[500,77,61,72],[526,80,69,74],
     [551,83,66,74],[592,88,70,72],[626,91,78,76],[674,104,69,72],[710,123,55,65]]:
    [[373,49,32,41],[430,54,46,55],[551,71,63,76],[675,88,69,91],[727,99,76,94],[817,107,83,101],[906,118,78,106]]
   form(panels.map(mirror),y=>bind('pelvis','hip'+s,blend(y,440,655)*.84),{sculpt:(p,sn,c,i,a)=>{
    const t=blend(p[1],490,903)
    p[2]+=t*(-62+13*sin(8*a))
    if(i===panels.length-1)p[1]+=(dead?23:14)*sin(6*a)
   }})
  }
  bone('tabard','pelvis',0,441,57)
  const belt=dead?[[399,0,97,14,93],[450,0,96,16,102],[595,0,82,11,107],[780,-7,49,8,105],[829,-8,19,3,101]]:
   [[375,0,36,14,46],[435,0,44,9,62],[565,0,42,12,77],[robe?842:703,0,42,8,89],[robe?901:743,0,3,4,90]]
  form(belt,'tabard',{sculpt:(p,s,c,i)=>{p[2]+=sin(s*9)*4;if(dead&&i===4)p[1]+=31*sin(s*17)}})
  if(!dead){
   bone('cloak','chest',0,177,-65);bone('hem','cloak',0,503,-127)
   form([[159,0,35,11,-49],[182,0,84,18,-58],[228,0,94,21,-73],[335,0,97,16,-79],[443,0,102,14,-96],
    [536,0,116,13,-111],[652,0,141,15,-123],[721,0,157,12,-136],[robe?902:784,0,138,10,-142],[robe?940:889,0,9,5,-157]],
    y=>bind('cloak','hem',blend(y,368,628)),{n:18,reverse:true,lum:1.14,sculpt:(p,s,c,i,a)=>{
     const t=blend(p[1],210,806)
     p[2]+=sin(s*15)*t*15+s*s*27
     p[1]+=t*(sin(s*11)*9-abs(s)*17)
    }})
   if(!citizen&&w>=0)weapon(b,0xa31212,rivet,0xffe8bb,[0xff6319,0x00dcff,0x42fff1][role],role===1,role===2,w,J(wx,wy,19),small)
  }
  return b.finish()
 }
 return {forge,load,maps}
})()
