'use strict'
// Original bind-pose models for the three careers and the mine bestiary.
const Figures3=(()=>{
 const {sculpt,mix}=Forge3
 const gold=0xf8b449,bright=0xffe7a1,brass=0x956036,black=0x1b1520,dk=0x24171b
 const ivory=0xe6d8ab,iron=0x566277,steel=0xc1d6da,silver=0xf4ffff
 const sides=[-1,1],pi=Math.PI
 function weapon(b,c,metal,light,gem,staff,dao,w,grip,far){
  const {bone,shell,horn,rod,oval,box}=b
  const [x,y,z]=grip
  bone('weapon','wrist1',x,y,z)
  if(far){
   rod(metal,[x,y-.18,z],[x,y+.23,z],.029,.024,5)
   if(staff){
    rod(brass,[x,y+.23,z],[x,y+.95,z],.025,.015,5)
    shell(gem,x,y+1.045,z,[[-.12,.002],[0,.089],[.13,.002]],5)
   }else{
    rod(metal,[x-.131,y+.149,z],[x+.131,y+.149,z],.038,.038,5)
    horn(dao?steel:0xf4bd71,[[x,y+.138,z,.059],[x+.039,y+.892,z,dao?.062:.094],[x+.112,y+1.094,z,.001]],5,.55)
   }
   return
  }
  const size=1+Math.min(12,w)*.023
  const a=staff?.68:.23
  rod(dk,[x,y-a,z],[x,y+.32,z],.03,.029)
  for(let j=0;j<6;j++)rod(j===5?light:metal,[x,y-a+j*.055,z],[x,y-a+j*.055+.022,z],.038)
  oval(metal,x,y-a,z,.047,.078,.045)
  if(staff){
   rod(metal,[x,y+.18,z],[x,y+1.06,z],.03,.025)
   for(let j=0;j<4;j++)oval(j%2?light:c,x,y+.7+j*.072,z,.051,.068,.05)
   for(const s of sides){
    horn(metal,[[x,y+.84,z,.041],[x+s*.092,y+.96,z,.059],[x+s*.163,y+1.08,z,.044],[x+s*.126,y+1.21,z,.029],[x+s*.046,y+1.295,z,.002]],8)
    horn(light,[[x,y+.9,z,.036],[x+s*.15,y+1.03,z,.025],[x+s*.214,y+1.214,z,.001]])
   }
   shell(gem,x,y+1.09,z,[[-.172,.004],[-.021,.092],[.006,.088],[.17,.002]],6)
   return
  }
  const span=(dao?.059:.14)*(w>=7?1.2:1)
  const length=(dao?1:1.17)*size
  const flare=dao?0:.105
  // Four bevels on the edge and an asymmetric, forward sweeping tip.
  function blade(mat,width,depth,offset){
   const rows=[[0,.48],[.11,.78],[.17,.72],[.62,.96],[.8,1],[.92,.56],[1,.007]].map(([u,k])=>
    [u*length,span*width*k,.032*k*depth,flare*u*u*u+offset*k,0,u<.18?.82:1.32])
   shell(mat,x,y+.14,z,rows,4)
  }
  blade(dao?steel:0xffbc52,1,.99,0);blade(dao?0x1c4862:0x743620,.71,1.35,.008)
  blade(w>=5?gem:light,.19,1.63,.006)
  for(const s of sides){
   const f=dao?.145:.201
   horn(metal,[[x,y+.13,z,.064],[x+f*s*.51,y+.16,z,.068],[x+f*s*.84,y+.24,z,.035],[x+f*s,y+.33,z,.001]],7,.74)
   horn(light,[[x,y+.155,z+.055,.027],[x+f*s*.69,y+.195,z+.047,.024],[x+f*s*.92,y+.28,z,.001]])
   if(w>=5)for(let i=0;i<3;i++){
    const h=y+.27+i*.076
    horn(i%2?brass:gold,[[x,h,z,.031],[x+s*span,h+.07,z,.032],[x+s*span*1.27,h+.15,z,.001]])
   }
  }
  oval(metal,x,y+.18,z,.081,.106,.072)
  oval(gem,x,y+.18,z+.061,.04,.062,.025,6,4)
 }
 // Hollow ridged vanes, bent across both chord and span. Flight feathers
 // inherit the wrist motion; coverts stay attached to the inner joint.
 function wingMesh(key){
  const b=sculpt(),{bone,horn,oval,vertex,quad}=b
  const [base,lit,deep]=key
  bone('back',null,0,1.49,-.114)
  for(const s of sides){
   const A=[s*.099,1.492,-.118],B=[s*.576,1.67,-.29],C=[s*.96,2.036,-.421]
   bone('shoulder'+s,'back',...A)
   function feather(p,to,width,c,k){
    const rings=[]
    const a=to[0]-p[0],d=to[1]-p[1],L=Math.hypot(a,d)
    for(let i=0;i<=6;i++){
     const t=i/6,arc=t*(t-1),mid=mix(p,to,t)
     mid[0]+=s*arc*.203;mid[1]+=arc*.268;mid[2]+=arc*.172
     const w=width*[.15,.69,1,.96,.74,.44,.008][i]
     const ring=[]
     for(const j of [-1,-.15,0,.15,1]){
      const z=mid[2]+w*(1-Math.abs(j))*.568
      ring.push(vertex(mid[0]+w*j*d/L,mid[1]-w*j*a/L,z,Math.abs(j)<.1?bright:j<0?c:lit,(.35+.74*t)*(j===1?.72:1)))
     }
     if(i)for(let q=0;q<4;q++)quad(rings[i-1][q],ring[q],ring[q+1],rings[i-1][q+1])
     rings.push(ring)
    }
    if(k)horn(gold,[[...p,.021],[...mix(p,to,.71),.012],[...to,.001]],4)
   }
   for(let i=0;i<8;i++){
    const u=i/7
    feather(mix(A,B,.2+.8*u),[s*(.59+.924*u),.101+1.12*u,-.71-.14*u],.129,i<2?deep:base,i===1)
   }
   horn(gold,[[...A,.089],[...B,.064],[s*.765,1.914,-.35,.005]],8)
   oval(lit,s*.31,1.605,-.149,.072,.068,.041)
   bone('fan'+s,'shoulder'+s,...B)
   for(let i=0;i<12;i++){
    const u=i/11,t=u*1.69-.83
    feather(mix(B,C,u),[s*(.675+1.372*Math.cos(t)),1.654+1.414*Math.sin(t),-.791-.19*Math.cos(t)],.168,i<3?deep:base,i%4===0)
   }
   for(let i=0;i<9;i++){
    const u=i/8,t=u*1.87-1.07
    const q=mix(B,C,u);q[2]+=.104
    feather(q,[s*(.562+1.079*Math.cos(t)),1.74+.916*Math.sin(t),-.48],.144,i%3?base:gold,false)
   }
   horn(gold,[[...B,.085],[...C,.063],[s*1.156,2.437,-.472,.001]],9)
   oval(lit,s*.743,1.861,-.303,.105,.107,.066)
  }
  return b.finish()
 }
 function spider(){
  const b=sculpt(),{bone,horn,oval,rod}=b
  const ink=0x21191c,red=0x852a19,amber=0xaa6832
  bone('abdomen',null,0,.4,0)
  oval(ink,0,.466,-.263,.356,.325,.416,14,8)
  // Chitin ridges and guard hairs sit on the shell, independent of the jaw rig.
  for(let j=0;j<8;j++){
   const z=-.606+j*.083,t=(z+.26)/.421
   const r=.357*Math.sqrt(Math.max(.01,1-t*t))
   const rim=[]
   for(let k=0;k<=12;k++){
    const a=k*pi/12
    rim.push([r*Math.cos(a),.462+.941*r*Math.sin(a),z+.048*Math.sin(a),.016])
   }
   horn(j%3===0?0x79331a:0x473632,rim,5)
  }
  oval(0x3d2519,0,.411,.221,.27,.199,.281,12)
  for(const s of sides){
   for(let i=0;i<4;i++)horn(i===0?red:amber,[[0,.75-i*.018,-.442+i*.114,.032],[.171*s,.73-i*.018,-.33+i*.103,.038],[s*.266,.615,-.332+i*.11,.004]])
   for(let i=0;i<3;i++)oval(0xff3c0a,s*(.05+.068*i),.473+i*.018,.48-.043*i,.043-i*.006)
   horn(ivory,[[s*.092,.368,.447,.055],[s*.13,.313,.533,.047],[s*.126,.244,.58,.029],[s*.057,.203,.586,.001]])
   for(let j=0;j<4;j++){
    const z=(j-1.5)*.155,r=(j-1.5)*.38,x=s*(.778-Math.abs(r)*.34)
    bone('leg'+s+'_'+j,'abdomen',s*.15,.405,z)
    horn(ink,[[s*.154,.434,z,.073],[s*.401,.561,r*.567,.083],[x,.762,r,.047],[x+s*.091,.874,r,.002]])
    rod(amber,[s*.38,.559,r*.573],[s*.451,.624,r*.686],.075,.061)
    bone('claw'+s+'_'+j,'leg'+s+'_'+j,x,.762,r)
    horn(0x301823,[[x,.762,r,.064],[x+s*.158,.414,r*1.242,.065],[x+s*.24,.154,r*1.36,.029],[x+s*.209,0,r*1.364,.001]])
    oval(red,x,.741,r,.073,.081,.074,7,4)
    horn(amber,[[x+s*.14,.421,r*1.24,.045],[x+s*.216,.165,r*1.32,.001]])
   }
  }
  return b.finish()
 }
 function familiar(kind){
  const b=sculpt(),{bone,oval,horn}=b
  const tone=kind==='wolf'?0x8fbed9:kind==='pet'?0xed4211:kind==='tiger'?0xe78325:0x299b93
  bone('beast',null,0,.624,0)
  oval(tone,0,.616,-.088,.31,.319,.659,12)
  horn(tone,[[0,.694,-.652,.112],[0,.588,-.974,.068],[0,.752,-1.198,.075],[0,.79,-1.37,.002]])
  bone('skull','beast',0,.797,.434)
  oval(tone,0,.786,.453,.33,.345,.32,12)
  oval(0xffd989,0,.686,.745,.219,.153,.191)
  oval(black,0,.753,.907,.104,.065,.051)
  for(const s of sides){
   horn(gold,[[s*.197,.925,.384,.103],[s*.296,1.186,.146,.043],[s*.411,1.313,-.093,.002]])
   oval(black,s*.144,.858,.707,.067,.053,.045)
   oval(0xffce4e,s*.149,.863,.741,.028)
   for(let j=0;j<6;j++)horn(j%2?brass:gold,[[s*.187,.952-j*.078,.383,.119],[s*.353,.992-j*.076,.23,.061],[s*.431,1.08-j*.076,.046,.001]])
   for(const k of sides){
    bone('limb'+s+'_'+k,'beast',s*.191,.617,k*.419)
    horn(tone,[[s*.194,.63,k*.41,.154],[s*.221,.322,k*.489,.112],[s*.222,.118,k*.437,.078]])
    oval(brass,s*.216,.092,k*.448+.041,.126,.101,.171)
   }
  }
  return b.finish()
 }
 function specification(o,close=false){
  if(o.model==='spider')return {special:'spider'}
  if(typeof o.model!=='number'&&!['guard','asura','lord','vamp','seer'].includes(o.model))return {special:o.model||'pet'}
  const dead=typeof o.model!=='number',boss=!!o.boss
  const role=dead?0:o.npc?[0,1,2,0,2][o.model]??0:o.model
  const garment=worn(o,1),weapon=worn(o,0)
  const tier=dead?boss?7:0:garment?.t??(o.gear?0:o.gen||0)
  const w=dead?boss?7:0:weapon?.t??(o.gear?-1:o.gen||0)
  const shade=tier>=10?9:tier>=4?(garment?.house===2?7:6)+role%2:tier>=2?role+3:role
  if(o.resident&&!o.ally&&o!==target&&!close&&tiles(o,hero)>4)return {neighbour:true,role,tint:(o.id||0)%4,tier:tier>=3?3:1,w:w>=0?0:-1}
  return {role,shade,tier:Math.min(4,tier),w,dead,boss,citizen:!!o.npc,simple:!close&&!boss&&o!==hero&&o!==target&&!o.ally}
 }
 const shape=s=>s.special==='spider'?spider():s.special?familiar(s.special):Panoply.forge(s,weapon)
 const smooth=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)}
 function animate(rig,o,t,preview){
  const p=rig.pose,dead=rig.spec.dead,boss=rig.spec.boss
  const moving=!preview&&o.moving&&o.arrival>time&&o.arrival>o.fromTime
  const u=moving?(time-o.fromTime)/(o.arrival-o.fromTime)*(o.strideCells||1)+(o.foot||0):0
  const swing=moving?Math.cos(pi*u):0,step=moving?Math.sin(pi*u):0
  const breath=Math.sin(2.8*t+(o.id||o.index||0)*2.7)
  const a=preview?-1:time-o.strike
  const duration=o.swingTime||((o.attackKind==='fire')?.215:.145)
  const phase=a>=0?a/duration:4
  const pull=smooth(phase/.54)*(1-smooth((phase-.54)/.46))
  const cut=a<0?0:smooth((phase-.52)/.48)*(1-smooth((a-duration)/.277))
  const twitch=!preview&&o.hurt>time?Math.sin(clamp((o.hurt-time)/.15,0,1)*pi):0
  const bob=moving?.043*(.6-Math.abs(step)):.013*breath
  if(p.abdomen){
   p.abdomen.position.y=.4+bob+.071*pull-.124*cut
   p.abdomen.position.z=.197*cut-.084*pull
   p.abdomen.rotation.set(-.21*pull+.29*cut,0,swing*.068)
   for(const s of sides)for(let i=0;i<4;i++){
    const k=s*(i%2?1:-1)
    p['leg'+s+'_'+i].rotation.set(.111*swing*s,step*k*.364+.06*breath,s*Math.max(0,k*swing)*.47+s*(i===3?.521:0)*pull)
    p['claw'+s+'_'+i].rotation.z=s*(.11*swing*k+.274*cut)
   }
   return
  }
  if(p.beast){
   p.beast.position.y=.624+bob*1.6
   p.skull.rotation.x=.391*cut-.2*pull
   for(const s of sides)for(const k of sides)p['limb'+s+'_'+k].rotation.x=s*k*swing*.69
   return
  }
  const spell=rig.spec.role===1,stoop=dead?(boss?.11:.213):0
  p.pelvis.position.y=p.pelvis.rest.y+bob-.052*pull-.074*cut
  p.pelvis.position.z=.159*cut-.09*pull
  p.pelvis.rotation.set(0,.13*swing+pull*.202-cut*.21,.033*step)
  p.chest.rotation.set(stoop+.015*breath+(moving?.17:.02)+.156*cut-.158*pull-.232*twitch,
    -.25*swing+pull*.668-cut*.722,dead?.082:.014*breath)
  p.head.rotation.set(-stoop*.82-(moving?.233:.128)-.043*breath-.085*cut,.171*swing-.481*pull+.48*cut,dead?-.138:.016)
  for(const s of sides){
   if(p['jaw'+s])p['jaw'+s].rotation.set(.073*Math.sin(t*3+s)+.27*cut,s*(.19+.13*breath),-.085*s)
   const lead=swing*s,flex=moving?Math.max(0,step*s):0
   p['hip'+s].rotation.set(-.179-lead*.631-.31*flex+s*(.21*pull-.32*cut),-.031*s,s*(-.032+.057*(pull+cut)))
   p['knee'+s].rotation.x=.26+flex*.867+Math.max(0,-lead)*.26+.23*cut
   p['shoe'+s].rotation.x=-.115+.392*lead-.12*flex
   const right=s===1
   p['arm'+s].rotation.set((right?.061:.122)+lead*.47+(right?-.794*pull-1.064*cut:.26*cut-.45*pull)+(dead&&!boss?-.64:0),s*.1,
    s*(-.142+.028*breath+(right?.72*pull+.14*cut:.114*pull+.31*cut)))
   p['elbow'+s].rotation.set(-.429-(moving?.198:.03)+(right?-.654*pull+.268*cut:-.151*pull)-(spell&&right?.139:0),0,-s*.083)
   p['wrist'+s].rotation.x=right?.12*breath:.017
  }
  if(p.weapon){
   p.weapon.rotation.set((spell?.511:1.018)+.106*breath+.144*swing-(spell?.08:.19)*pull+1.339*cut,
    .192+.524*pull-.433*cut,-(spell?.23:.93)-.19*pull+.152*cut)
  }
  if(p.tabard)p.tabard.rotation.set(-.024-(moving?.477:.035)-.169*step-.32*cut,.086*step,.069*breath)
  if(p.cloak){
   p.cloak.rotation.set(.013+.036*breath+(moving?.302:.02)+.171*cut,.2*swing,.09*step)
   p.hem.rotation.set(.024+.146*Math.sin(t*3.2)+.224*step,.173*step,.07*breath)
  }
 }
 return {specification,shape,animate,wingMesh}
})()
