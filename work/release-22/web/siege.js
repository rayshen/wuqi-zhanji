'use strict'
// This board uses its own time and currency. The current adventure stays paused.
let defense=null
const bows=[
 {name:'连珠弓',desc:'速射',cost:40,power:13,rate:.36,range:111,color:'#78ddff'},
 {name:'震山弩',desc:'溅射',cost:60,power:44,rate:1.32,range:127,color:'#ffb654'},
 {name:'寒梅弓',desc:'减速',cost:40,power:14,rate:.73,range:114,color:'#9dff85'}
]
const bowSpots=[[75,119],[75,241],[166,58],[166,302],[236,176],[330,112],[330,244],[430,164],[484,272],[150,176]]
const trails=[0,1].map(i=>{
 const p=[[-20,60],[89,60],[135,119],[240,119],[288,68],[375,68],[407,107],[390,176]]
 if(i)for(const v of p)v[1]=352-v[1]
 p.push([337,176],[314,201],[328,223],[431,223],[474,178],[562,178])
 let length=0
 const path=p.map(([x,y],k)=>{
  if(k)length+=Math.hypot(x-p[k-1][0],y-p[k-1][1])
  return {x,y,length}
 })
 return {path,length}
})
const waves=[
 ['双路探兵',12,.88,125,49,'guard','两路齐出，先守中路'],
 ['山狼急袭',18,.57,120,76,'wolf','快狼过隘，宜用寒梅'],
 ['群蛛破阵',24,.38,180,61,'spider','群蛛密集，宜用重弩'],
 ['魔将压阵',18,.61,258,68,'bone','双将压阵，集火拦截']
]
function openDefense(){
 if(runArea)return
 defense={rank:expeditionRank(),cash:160,bows:[],units:[],shots:[],clock:0,choice:0,selected:-1,
  wave:0,kills:0,lost:0,running:false,speed:1,remaining:0,drum:1}
 show('guard')
}
function buildBow(i){
 const d=defense
 if(!d||d.done||!bowSpots[i])return
 const b=bows[d.choice]
 if(d.moving){
  if(d.bows[i])return note('请选择空位，或取消移防')
  if(d.cash<10)return
  d.bows[i]=d.bows[d.selected];d.bows[d.selected]=null;d.selected=i
  d.moving=false;d.cash-=10;cue('gear');return
 }
 if(!d.bows[i]){
  if(d.cash<b.cost)return note('军饷不足，击杀来敌可得军饷')
  d.cash-=b.cost
  d.bows[i]={id:d.choice,level:1,ready:0,spent:b.cost}
  cue('gear')
 }
 d.selected=i
}
function changeBow(remove=false){
 const d=defense,b=d?.bows[d.selected]
 if(!b||d.done||d.moving)return
 if(remove){
  d.cash+=Math.floor(b.spent*.8);d.bows[d.selected]=null;d.selected=-1
 }else{
  const cost=b.level*25+10
  if(b.level>=3||cost>d.cash)return
  d.cash-=cost;b.spent+=cost;b.level++;cue('gear')
 }
}
function startWave(){
 const d=defense
 if(!d||d.running||d.done)return
 d.running=true;d.next=d.clock;d.remaining=waves[d.wave][1];d.drum=1;d.wave++
 cue('drop')
}
function beatDrum(){
 const d=defense
 if(!d?.running||!d.drum)return
 d.drum=0;d.boost=d.clock+4;cue('gear')
}
function endDefense(win){
 const d=defense,j=hero.journey
 if(d.done)return
 d.done=true;d.won=win;d.running=false
 if(win){
  const n=d.lost?1:2
  j.bestGuard=Math.max(j.bestGuard,d.kills);grantStock('ticket',n);grantStock('map');grantStock('soul',n)
  if(d.rank){
   grantStock('soul',n);sidePrize('布弓守关',0,d.lost?.20:.65,!d.lost)
  }
  gainBook(3);if(hero.lv<300)grantXp(2500);else winExpedition(12);cue('drop')
 }
 persist()
}
function updateDefense(delta){
 const d=defense
 if(!d?.running)return
 // Bound movement and attack drift even at double speed on a slow handset.
 for(let t=delta*d.speed;t>0&&d.running;t-=.025)guardStep(d,Math.min(t,.025))
}
function guardStep(d,dt){
 const [,count,gap,hp,speed,kind]=waves[d.wave-1]
 d.clock+=dt
 if(d.remaining&&d.clock>=d.next){
  const i=count-d.remaining,boss=d.wave===4&&d.remaining<=2,max=Math.round((boss?hp*8:hp)*(1+.055*(d.rank||0)))
  d.units.push({hp:max,max,lane:i%2,dist:0,speed:boss?38:speed,slow:0,kind:boss?'lord':kind,boss})
  d.remaining--;d.next+=gap
 }
 for(const a of d.units){
  const {path,length}=trails[a.lane]
  a.dist+=dt*a.speed*(a.slow>d.clock?.54:1)
  if(a.dist>=length){
   a.hp=0;d.lost+=a.boss?3:1
   if(d.lost>=6)return endDefense(false)
   continue
  }
  const i=path.findIndex(p=>p.length>a.dist),u=path[i-1],v=path[i],f=(a.dist-u.length)/(v.length-u.length)
  a.x=u.x+(v.x-u.x)*f;a.y=u.y+(v.y-u.y)*f
 }
 d.shots=d.shots.filter(s=>s.t>d.clock)
 d.bows.forEach((b,i)=>{
  if(!b||b.ready>d.clock)return
  const [x,y]=bowSpots[i],spec=bows[b.id]
  let target=null
  for(const a of d.units)if(a.hp>0&&(!target||a.dist>target.dist)&&Math.hypot(a.x-x,a.y-y)<spec.range+6*(b.level-1))target=a
  if(!target)return
  const damage=spec.power*(1+.58*(b.level-1))
  b.ready=d.clock+spec.rate*(d.boost>d.clock?.55:1)
  d.shots.push({x,y,u:target.x,v:target.y,color:spec.color,t:d.clock+.14})
  if(b.id===2)target.slow=d.clock+1.7
  for(const a of d.units)if(a.hp>0&&(a===target||b.id===1&&Math.hypot(a.x-target.x,a.y-target.y)<=42)){
   a.hp-=damage*(a===target?1:.66)
   if(a.hp<=0){d.kills++;d.cash+=6}
  }
 })
 d.units=d.units.filter(a=>a.hp>0)
 if(!d.remaining&&!d.units.length){
  d.running=false;d.boost=0
  if(d.wave===waves.length)endDefense(true)
  else{d.cash+=20;cue('drop')}
 }
}
