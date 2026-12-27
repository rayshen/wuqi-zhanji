'use strict'
// Snapshot only the appearance. An image cannot wear out, trade or trigger
// equipment from the player's inventory, even when hit by the player's pet.
const echoMoves=['烈火十字斩','流星回火','蚀心毒阵']
const livingImages=()=>runArea.units.filter(m=>m.shade&&m.hp)
function reflectLook(m,shade=false){
 m.image=true;m.shade=shade;m.model=job;m.contestant=true;m.lv=hero.lv
 m.look=runArea.look??=hero.gear.map(e=>e?{...e}:null)
 m.awake=true;m.cool=Infinity
}
function summonReflection(){
 const r=runArea
 const m=r.boss=riverEnemy(field.boss,job,'十年后·'+hero.name,24)
 reflectLook(m)
 m.boss=true;m.lv=500;m.reflection=true;m.armor=.13
 m.atk=Math.ceil(m.atk*1.17);m.nextCast=time+2.8
 r.phase=0
 talk(m,'我知道你下一步走哪格。')
}
function splitMirror(n){
 const r=runArea,spots=[[4,-2],[-4,-2],[0,4]]
 for(let i=0;i<n;i++){
  const pos=atDir(hero,spots[i])
  const open=freeSpot(pos)
  const m=riverEnemy(open,job,'分身·'+['昨日','今朝','明日'][i],(voyage().picks[16]===1?.6:1)*(n>1?1.3:1.65))
  reflectLook(m,true)
  m.elite=true;m.atk=Math.ceil(m.atk*(n>1?.46:.66));m.nextCast=time+1.8+i*1.6
  effect('rise',m,'#64c6ff',.68,80)
 }
 const v=r.boss
 v.covered=true;v.busy=time+1.6
 label(v,'分身 · '+n+' 重','#aae6ff',true)
 // Stay on the chosen manual target unless the player is running auto-battle.
 if(auto&&!goal)lockOn(nearest(livingImages()))
}
function shadeFell(m){
 const r=runArea,v=r.boss
 effect('blast',m,'#94eaff',.6,80)
 if(voyage().picks[16]===0)heal(hero,hero.max*.12,'故人')
 const next=nearest(livingImages())
 if(!next){
  v.covered=false;v.riverShield=false;v.stun=time+1.4;v.nextCast=time+1.6
  if(v.reflection){
   v.knot=true
   note('镜锁未破 · 走出下一次红格')
  }
  label(v,'镜裂 · 破绽','#ffdf61',true)
  if(r.phase===2)talk(v,'我不过想让他们都活下去。')
 }
 if(auto&&!goal)lockOn(next||v)
}
function echoCast(m){
 if(!m.image||!m.hp||!m.awake||!hero.hp||hero.hide>time||m.nextCast>time||m.stun>time||m.covered||tiles(hero,m)>12||!visibleLine(m,hero))return
 const small=m.shade
 m.nextCast=time+(small?7.2:5.8)
 swing(m,hero,job===0?'fire':'slash');m.busy=time+.64
 const base=m.atk*(small?.85:1.08)
 if(small){
  if(m.model===0){
   label(m,'隔位刺杀','#89dcff')
   effect('line',m,'#65c8ff',.46,Math.min(420,dist(m,hero)+22),{ang:m.face})
   if(tiles(m,hero)<=2)hurt(hero,base,m,true)
  }else if(m.model===1){
   label(m,'雷电术','#8ad5ff');effect('bolt',hero,'#7cbdff',.6,70)
   hurt(hero,base,m,false,false,'magic')
  }else{
   label(m,'灵魂火符','#80daff')
   fireBad(m,hero,base,'#52e1ff','paper',12,()=>{hurt(hero,base,m,false,false,'magic');if(hero.hp)applyPoison(hero,m,false,base*.16)})
  }
  return
 }
 const r=runArea,p=square(hero),cells=[]
 for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
  const radius=Math.max(Math.abs(x),Math.abs(y))
  const hit=job===0?!x||!y:job===1?radius<=2:radius<=1||radius===4
  const a=atDir(p,[x,y])
  if(hit&&openAt(tx(a),ty(a)))cells.push(a)
 }
 label(m,echoMoves[job],'#ffb866',true)
 r.warning={cells,until:time+(r.phase===2?2:2.6),p}
 if(job===1)m.shield=time+2.2
 if(job===2)effect('paper',m,'#a9fc54',.6,12,{to:p})
}
function mirrorTick(){
 const r=runArea,m=r.boss
 if(r.phase<2&&!m.covered&&m.hp<=Math.floor(m.max*(r.phase?.3:.6))){
  r.phase++;r.warning=null
  return splitMirror(r.phase+1)
 }
 if(r.warning&&time>=r.warning.until){
  const {p,cells}=r.warning;r.warning=null
  if(job===0){
   for(let i=0;i<4;i++)effect('line',p,'#ff7d37',.37,235,{ang:i*Math.PI/2,heavy:true})
  }else if(job===1){
   for(let i=0;i<3;i++)effect('meteor',atDir(p,dirs[i*3],1),'#ff8524',.36,68)
  }else effect('venom',p,'#83f87b',.57,124)
  if(cells.some(a=>!tiles(hero,a))){
   hurt(hero,hero.max*.24,m,true,false,'magic')
   if(job===2&&hero.hp)applyPoison(hero,m,false,m.atk*.24)
  }else{
   m.knot=false;m.stun=time+1.6;r.evaded=(r.evaded||0)+1
   label(m,'招破','#70fadc',true);hurt(m,m.max*.05,hero,true,false,'seal')
  }
 }
}
function mirrorHint(){
 const r=runArea
 if(r.boss.covered)return '先斩蓝影 · 余 '+livingImages().length+' 具'
 if(r.warning)return ['斜走离开十字','退到三格外','离开毒阵红格'][job]
 if(r.boss.knot)return '镜锁 · 躲过下一次红格'
 return '十年后的你 · '+['试招','裂镜','决意'][r.phase]+'　›'
}
function riverDamage(o,d){
 if(!onRiver())return d
 if(o.covered)return 0
 if(o.riverShield)d=Math.min(d,Math.max(0,o.hp-Math.floor(o.max*.5)))
 const r=runArea
 if(o.reflection){
  const floor=o.knot?(r.phase===1?.45:.12):r.phase===0?.6:r.phase===1?.3:0
  d=Math.min(d,Math.max(0,o.hp-Math.floor(o.max*floor)))
 }
 return d
}
