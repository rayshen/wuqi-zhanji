'use strict'
// World positions are always cell centres. Only the renderer interpolates movement.
const CW=48,CH=32,dirs=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]
const tx=o=>Math.floor(o.x/CW),ty=o=>Math.floor(o.y/CH)
const cellAt=(x,y)=>({x:(x+.5)*CW,y:(y+.5)*CH})
const square=o=>cellAt(tx(o),ty(o))
const tiles=(a,b)=>Math.max(Math.abs(tx(a)-tx(b)),Math.abs(ty(a)-ty(b)))
const coords=o=>zone.id?tx(o)+' · '+ty(o):(330+tx(o)-townX)+' · '+(330+ty(o)-townY)
const aligned=(a,b)=>tx(a)===tx(b)||ty(a)===ty(b)||Math.abs(tx(a)-tx(b))===Math.abs(ty(a)-ty(b))
const vector=(a,b)=>[Math.sign(tx(b)-tx(a)),Math.sign(ty(b)-ty(a))]
const atDir=(p,[x,y],n=1)=>cellAt(tx(p)+x*n,ty(p)+y*n)
const kinds=[0,0,2,0,1,3,4,4,1,6,5,2,1,4,7,7,4,2,3,6,4]
const annexes=['','运矿暗渠','青鳞涧','虫母巢穴','陪葬坑','残阳祭廊','断潮洞','雷池','兵营地窖','焦岩回廊','寒潭','试剑竹林','月井','渡魂栈道','星陨坑','埋骨坡','镜湖','断剑林','辎重营','熔金崖','无明渊']
const elites=['','执鞭监工','青鳞长老','金甲虫后','守陵校尉','血衣执事','潮汐祭司','雷牙狼王','牛魔统领','熔岩龙卫','白额虎王','落霞剑客','守月使','黄泉引路人','星岩守卫','枯骨龙将','紫衣星官','埋剑老人','镇关大将','黑鳞先锋','破界魔将']
let field,layer=0,terrainSeed=0
const isField=()=>zone.id&&layer!==2&&layer!==4
const bossHall=z=>z.id===54?'黄道天门 · 镜殿':z.boss+'殿'
const areaName=()=>inGround()?groundNames[zone.id]:runArea?runArea.title:!zone.id?zone.name:[zone.name,annexes[zone.id],bossHall(zone),'尸王旧窟'][layer]
const pathKey=(x,y)=>y*field.w+x
const keyOf=o=>pathKey(tx(o),ty(o))
function rng(s){return n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n}}
function openAt(x,y){return x>=0&&y>=0&&x<field.w&&y<field.h&&!!field.floor[pathKey(x,y)]}
function stepOK(x,y,dx,dy){
 return openAt(x+dx,y+dy)&&(!dx||!dy||openAt(x+dx,y)&&openAt(x,y+dy))
}
function visibleLine(a,b){
 const x=tx(a),y=ty(a),dx=tx(b)-x,dy=ty(b)-y,n=tiles(a,b)
 let px=x,py=y
 for(let i=1;i<=n;i++){
  const xx=x+Math.round(dx*i/n),yy=y+Math.round(dy*i/n)
  if(!stepOK(px,py,xx-px,yy-py))return false
  px=xx;py=yy
 }
 return true
}
function second(a,b){return tiles(a,b)===2&&aligned(a,b)&&visibleLine(a,b)}
function buildField(z,l){
 layer=l;terrainSeed++
 if(inMarch())return buildMarch()
 if(l===8||l===9)return taleField()
 if(l===6)return buildYard()
 if(l===7)return buildFair()
 if(l===4||l===5)return buildTrialField(l)
 const big=z.id&&l!==2,seed=135937+z.id*314159+l*71339,random=rng(seed)
 const training=l===groundLayer
 const cols=training?4:l===3?3:l?z.kind==='vault'?3:4+z.id%3:z.id<4?4:5+Number([7,10,15,16,19,24,25,26,31,33].includes(z.id))
 const rows=training?3:l===3?3:l?z.kind==='iron'?5:3+Number(z.id>10&&z.id%2===0):z.id<5?4:5+Number([15,18,20,27,30,32,34].includes(z.id))
 const dx=training?18:24,dy=training?17:22
 const w=big?cols*dx+12:z.id?43+2*(z.id%7):129,h=big?rows*dy+12:z.id?43+2*(z.id%5):125
 const theme=z.kind?(l===1?(z.theme+3)%8:z.theme):l===3?0:l===1?[0,0,2,4,7,1,0,4,3,6,5,2,4,1,0,7,5,2,1,6,4][z.id]:kinds[z.id]
 field={w,h,seed,theme,floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 W=w*CW;H=h*CH
 const f=field
 if(!z.id)return buildTown()
 function carve(x,y,a,b,square=false){
  for(let yy=-b;yy<=b;yy++)for(let xx=-a;xx<=a;xx++)if(square||xx*xx/a/a+yy*yy/b/b<=1.05){
   if(x+xx>1&&x+xx<w-2&&y+yy>1&&y+yy<h-2)f.floor[pathKey(x+xx,y+yy)]=1
  }
 }
 if(!big)return buildDen(z)
 if(!l&&reliefOf(z.id))return landscape(z,carve)
 // A seeded spanning tree connects all chambers. Cross paths vary by terrain.
 const squared=[1,3].includes(theme),garden=theme===2
 const nodes=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=training?15+i*dx+random(5)-2:18+i*dx+random(13)-6,y=training?14+j*dy+random(5)-2:17+j*dy+random(11)-5
  const rx=(garden?9:6)+random(5),ry=(garden?8:5)+random(5)
  carve(x,y,rx,ry,squared)
  if(!squared)for(let k=0;k<5;k++)carve(x+random(rx*2)-rx,y+random(ry*2)-ry,3,3)
  nodes.push({x,y});f.rooms.push(cellAt(x,y))
 }
 function connect(a,b){
  let {x,y}=nodes[a];const end=nodes[b]
  const width=garden||training?3:random(4)?1:2,expand=()=>carve(x,y,width,width,true)
  const across=()=>{while(x!==end.x){x+=Math.sign(end.x-x);expand()}}
  const down=()=>{while(y!==end.y){y+=Math.sign(end.y-y);expand()}}
  if(!squared&&random(5)){
   while(x!==end.x||y!==end.y){
    const dx=end.x-x,dy=end.y-y
    if(!dy||random(Math.abs(dx)+Math.abs(dy))<Math.abs(dx))x+=Math.sign(dx)
    else y+=Math.sign(dy)
    expand()
   }
  }else if(random(2)){across();down()}else{down();across()}
 }
 const root=(rows-1)*cols+Math.floor(cols/2),stack=[root],seen=new Set(stack)
 while(stack.length){
  const a=stack.at(-1),next=[a>=cols?a-cols:-1,a+cols,(a+1)%cols?a+1:-1,a%cols?a-1:-1].filter(i=>i>=0&&i<nodes.length&&!seen.has(i))
  if(!next.length){stack.pop();continue}
  const b=next[random(next.length)];connect(a,b);seen.add(b);stack.push(b)
 }
 for(let i=0;i<nodes.length;i++){
  if(i>=cols&&(training||random(100)<(garden?75:42)))connect(i,i-cols)
  if(i%cols&&(training||random(100)<(garden?72:36)))connect(i,i-1)
 }
 f.entry=f.rooms[root];f.root=root
 if(training){
  f.training={xp:0,kills:0}
  f.risk=new Set()
  addSite('out','返回'+z.name,atDir(f.entry,[0,1],4),1)
  addSite('camp','补给营地',atDir(f.entry,[-1,0],4),8)
  return
 }
 const left=z.id%2?0:cols-1,right=cols-1-left
 const branch=left+cols*(z.id%3),throne=right+cols*((z.id+1)%2)
 const mid=Math.floor((rows-1)/2)*cols+Math.floor(cols/2)
 // A supply spine gives a guaranteed approach to camp. Narrow branches still diverge.
 if(!l){
  for(let i=root;i>mid;i-=cols)connect(i,i-cols)
  for(const t of [throne,branch]){
   const end=f.rooms[t],size=route(f.entry,end,0,false,true)?.length||Infinity
   if(size>(z.id<=4?105:154)){
    const row=Math.floor(t/cols),goal=row*cols+mid%cols
    for(let i=mid;i>goal;i-=cols)connect(i,i-cols)
    for(let i=goal;i!==t;i+=Math.sign(t-i))connect(i,i+Math.sign(t-i))
   }
  }
 }
 if(l===0){
  addSite('annex',annexes[z.id],f.rooms[branch],0)
  addSite('hall',bossHall(z),f.rooms[throne],2)
  addSite('camp','补给营地',f.rooms[mid],8)
  if(z.id===1)f.burrow=f.rooms[cols+3]
 }else{
  addSite('out','返回岔口',atDir(f.entry,[-1,0],4),1)
  f.elite=f.rooms[left];addSite('elite',l===3?'地底尸王':elites[z.id],f.elite,9)
  if(l===1)addSite('hall',wildType(z.id)?'通往野巢':bossHall(z),f.rooms[right],2)
 }
 if(z.kind==='iron')for(let i=0;i<cols;i++)addSite('ore','富铁矿脉',atDir(f.rooms[(rows-1)*cols+i],[-2,-1]),5)
 if(z.kind==='iron'||[1,4,7,9,14,15].includes(z.id))for(let i=1;i<rows;i++)addSite('ore','黑铁矿脉',atDir(f.rooms[i*cols+1],[2,1]),5)
 guardApproach(f,carve)
 regionRisks()
 plantLetter()
 plantTrail(carve)
}
function addSite(type,name,p,art){
 const a={...p,type,name,art};field.points.push(a);return a
}
const point=type=>field.points.find(s=>s.type===type)
function occupied(p,o){const a=field.taken.get(keyOf(p));return a?.hp&&a!==o?a:null}
function freeSpot(p,o,radius=18){
 for(let r=0;r<=radius;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){
  if(Math.max(Math.abs(x),Math.abs(y))!==r)continue
  const u=cellAt(tx(p)+x,ty(p)+y)
  if(openAt(tx(u),ty(u))&&!occupied(u,o))return u
 }
 return square(p)
}
function unclaim(o){if(field.taken.get(keyOf(o))===o)field.taken.delete(keyOf(o))}
function relocate(o,p,animate=0){
 unclaim(o)
 const q=freeSpot(p,o)
 o.oldX=o.x;o.oldY=o.y;o.x=q.x;o.y=q.y;o.fromTime=time;o.arrival=time+animate
 if(o.hp)field.taken.set(keyOf(o),o)
 return o
}
// Crossing an occupied tile is a straight stride, never a swap with a monster.
// Stop at the first empty cell, at most two monsters away. Do not cross an
// arena opponent, a marked trap, another player, a wall or a blocked corner.
function pastMonsters(p,d){
 for(let n=0;n<2;n++){
  const a=occupied(p,hero)
  if(!a?.mob||a.contestant||a.mirror||a.bot||field.risk?.has(keyOf(p)))return
  if(!stepOK(tx(p),ty(p),...d))return
  p=atDir(p,d)
  if(!occupied(p,hero)&&tiles(p,hero))return p
 }
}
// An eight-way breadth-first search can prefer NE + SE to two eastward
// steps. Take the straight, minimum-step route first when it is clear.
function clearPath(o,p,reach,straight,ignore,cross){
 const path=[],n=tiles(o,p),avoid=avoidsRisk(o,p,reach)
 const at=i=>cellAt(tx(o)+Math.round((tx(p)-tx(o))*i/n),ty(o)+Math.round((ty(p)-ty(o))*i/n))
 let q=o
 for(let i=1;i<=n-reach;i++){
  let next=at(i)
  if(!stepOK(tx(q),ty(q),...vector(q,next))||avoid?.has(keyOf(next)))return null
  const b=occupied(next,o)
  if(!ignore&&b&&!b.ally&&!b.pet&&!throughTown(o,b)){
   if(!cross||!b.mob)return null
   const landing=pastMonsters(next,vector(q,next))
   if(!landing||avoid?.has(keyOf(landing)))return null
   i+=tiles(next,landing)
   if(i>n-reach||tiles(landing,at(i)))return null
   next=landing
  }
  path.push(next);q=next
 }
 return (!straight||aligned(q,p))&&visibleLine(q,p)?path.reverse():null
}
function avoidsRisk(o,p,reach){
 if(o!==hero)return null
 const home=field.lairAt
 if(home&&p.site?.lair!=null){
  const start=home[keyOf(o)],end=p.site.lair+1
  return {has:k=>home[k]&&home[k]!==start&&home[k]!==end}
 }
 const risk=field.risk
 return o.rules.detour&&risk?.size&&(reach===4||!risk.has(keyOf(p)))&&!risk.has(keyOf(o))?risk:null
}
function route(o,p,reach=0,straight=false,ignore=false,cross=false){
 if(o===hero){
  const direct=clearPath(o,p,reach,straight,ignore,cross)
  if(direct)return direct
 }
 // BFS on passable tiles. Path can end at attack distance, never inside a wall.
 const {w,prev,queue}=field,start=keyOf(o),avoid=avoidsRisk(o,p,reach)
 let head=0,tail=1,end=-1
 prev.fill(-1);prev[start]=start;queue[0]=start
 while(head<tail){
  const k=queue[head++],x=k%w,y=(k/w)|0
  if(Math.max(Math.abs(x-tx(p)),Math.abs(y-ty(p)))<=reach){
   const v=cellAt(x,y)
   if((!straight||aligned(v,p))&&visibleLine(v,p)){end=k;break}
  }
  for(const [dx,dy] of dirs){
   let next=k+dy*w+dx
   if(avoid?.has(next))continue
   if(prev[next]!==-1||!stepOK(x,y,dx,dy)||(o.border||o.enemy)&&sanctuary(cellAt(x+dx,y+dy)))continue
   const a=field.taken.get(next)
   if(!ignore&&a?.hp&&!(o===hero&&(a.ally||a.pet||throughTown(o,a)))){
    if(!cross||o!==hero||!a.mob)continue
    const landing=pastMonsters(a,[dx,dy])
    if(!landing)continue
    next=keyOf(landing)
    if(prev[next]!==-1||avoid?.has(next))continue
   }
   prev[next]=k;queue[tail++]=next
  }
 }
 if(end<0)return null
 const path=[]
 for(let k=end;k!==start;k=prev[k])path.push(cellAt(k%w,(k/w)|0))
 return path
}
function stepTo(o,d,speed,dt=0,cross=false){
 let p=atDir(o,d)
 const other=occupied(p,o)
 if(!stepOK(tx(o),ty(o),...d)||(o.border||o.enemy)&&sanctuary(p))return false
 if(o===hero&&cross&&other?.mob){
  p=pastMonsters(p,d)
  if(!p)return false
 }else if(other){
  if(o!==hero||!(other.ally||other.pet||throughTown(o,other)))return false
  const a=square(o)
  unclaim(o);relocate(other,a,.14);other.path=null
 }
 const cells=tiles(o,p),s=dist(o,p),duration=cells*(o.slow>time?1.9:1)*Math.max(.11,42/speed)
 // Carry sub-frame time only into a continuous straight stride. Starting
 // a turn, a cast or a new movement never borrows time from the last step.
 const chain=o===hero&&dt>0&&o.strideAt===o.fromTime&&o.arrival>o.fromTime&&
  o.arrival<=time&&o.arrival>time-dt-1e-9&&o.strike<o.fromTime&&
  o.x-o.oldX===d[0]*CW*o.strideCells&&o.y-o.oldY===d[1]*CH*o.strideCells
 const start=chain?o.arrival:time
 o.foot=o.arrival>=time-.18?((o.foot||0)+(o.strideCells||1))%2:0
 face(o,p);relocate(o,p,duration)
 o.fromTime=o.strideAt=start;o.arrival=start+duration;o.strideCells=cells
 o.walk+=s;o.moving=true;o.hide=0
 return true
}
function validStep(o,next,cross){
 if(!next||occupied(next,o))return false
 if(tiles(o,next)===1)return true
 if(!cross||!aligned(o,next))return false
 const d=vector(o,next),landing=pastMonsters(atDir(o,d),d)
 return landing&&!tiles(landing,next)
}
function walk(o,t,dt,speed,reach=0,straight=false){
 if(o.stun>time||o.strike>time-.24||o.arrival>time||o.tryAt>time)return
 const cross=o===hero&&t===goal&&!auto
 const key=keyOf(t)+','+reach+','+straight+','+cross
 if(o.pathKey!==key||!validStep(o,o.path?.at(-1),cross)){
  o.path=route(o,t,reach,straight,false,cross);o.pathKey=key
 }
 if(o.path?.length&&stepTo(o,vector(o,o.path.pop()),speed,dt,cross)){o.blocked=0;return}
 o.path=null;o.tryAt=time+.25;o.blocked=(o.blocked||0)+1
 if(o===hero&&o.blocked>=4){
  const a=nearest(mobs.filter(m=>tiles(m,hero)<=2))
  if(a&&auto&&!autoPlayer)lockOn(a)
  else{if(!auto)note('去路被挡，先清怪或换个位置');goal=null;stopAttack()}
  o.blocked=0
 }
}
function pushUnit(o,d,n){
 if(!o||o.boss||o.root||o.lv>=hero.lv)return
 for(let i=0;i<n;i++){
  if(sanctuary(atDir(o,d))||!stepOK(tx(o),ty(o),...d)||occupied(atDir(o,d),o))break
  relocate(o,atDir(o,d),.09)
 }
 stunFor(o,.75)
}
function randomStep(){
 const yard=inYard()
 if(!yard&&(!isField()||layer===3||runArea)){note('此处禁止随机传送');return false}
 // Keep the destination (including its arrival action), not a route from the previous tile.
 const patrol=auto&&!autoPlayer
 stopAttack();auto=patrol;hero.path=null;hero.pathKey=null;hero.tryAt=0;hero.blocked=0
 const p=yard?atDir(yardCenter(runArea.round),[rand(13)-6,rand(10)-4]):atDir(pick(field.rooms),[rand(7)-3,rand(7)-3])
 if(!yard)effect('rise',hero,'#ba76ff')
 relocate(hero,p);effect('rise',hero,'#ba76ff')
 return true
}

function nearbySite(){
 return field.points.find(s=>!s.openAir&&s.type!=='sentry'&&s.type!=='vent'&&s.lair==null&&!(s.type==='trail'&&field.trail.active)&&tiles(hero,s)<=2&&(!s.expires||s.expires>time)&&!['elite','quarry','landmark','trap'].includes(s.type)&&!s.used)
}
function navigate(p,site,exact=false,keepTarget=false){
 if(!p)return
 if(site?.type==='quarry'){
  const a=mobs.find(m=>m.boss&&m.hp)
  if(a){closePanel();stopAttack();lockOn(a);auto=true;return}
  return note('首领暂未刷新')
 }
 if(site?.lair!=null&&!lodgeLive(site.lair))return interactTrial(site)
 const reach=site?.openAir?6:site?.type==='sentry'?4:site?.lair!=null?9:site?.type==='trap'?4:site?1:0
 stopAttack(!keepTarget);if(site?.lair==null)auto=false
 const dest=site||exact?square(p):freeSpot(p,hero,5)
 const path=route(hero,{...dest,site},reach,false,true)
 hero.tryAt=0;hero.path=null
 if(!path){goal=null;return note('此处不通，请点浅色道路')}
 goal={...dest,site,reach}
 hero.blocked=0
 closePanel()
}
function nearShop(){return !zone.id||point('camp')&&tiles(hero,point('camp'))<=3}
function enterSite(s){
 if(!s||tiles(hero,s)>(s.openAir?6:s.lair!=null?9:['sentry','trap'].includes(s.type)?4:2)||!field.points.includes(s))return
 if(s.expires&&s.expires<time)return note('地洞已关闭')
 if(s.openAir||s.type==='sentry')return callHunt(s)
 if(s.type==='vent')return note('把首领引到冷泉两格内 · 冰封 3 秒，易伤 12 秒')
 if(s.type==='trail')return enterTrail(s)
 if(s.type==='letter'&&!s.used)return show('letter',s.i)
 if(s.type==='river')return riverSite(s)
 if(s.type==='clue')return takeClue(s)
 if(s.type==='objective')return usePost(s)
 if(s.type==='landmark')return
 if(s.type==='trap')return breakSnare(s)
 if(s.type==='quarry'){const a=mobs.find(m=>m.boss&&m.hp);if(a)lockOn(a,false);return}
 if(s.type==='service')return s.act==='map'?askPortal():s.act==='guard'?openDefense():show(s.act)
 if(isPassage(s)||s.type==='carnival')return openPassage(s)
 switch(s.type){
  case 'nest':case 'altar':case 'returnCity':case 'cache':return interactTrial(s)
  case 'camp':return show('shop')
  case 'elite':{
   const a=mobs.find(m=>m.hp&&m.elite)
   if(a&&tiles(hero,a)<=10)lockOn(a,false)
   else note(a?'精英已离开旗位，请在附近查找':'精英尚未刷新')
   return
  }
  case 'ore':{
   const k=zone.id+'-'+layer+'-'+keyOf(s)
   if(hero.mined[k]>Date.now())return note('矿脉休养中，稍后再来')
   hero.mined[k]=Date.now()+90000;addIron(2)
   label(hero,'黑铁 · 纯度 '+hero.smith.purities.slice(-2).join(' / '),'#ffff8b');persist();return
  }
 }
}
function spawnElite(){
 if(field.shortcut){
  field.points=field.points.filter(s=>s!==field.shortcut)
  field.shortcut=null
 }
 const p=field.elite
 if(!p)return
 const m=fieldFoe(0,p.x,p.y,'elite')
 m.elite=true;m.name=layer===3?'地底尸王':elites[zone.id]
 m.hp=m.max=m.max*3;m.atk=Math.ceil(m.atk*1.3);m.lv+=2
 return m
}
function populate(){
 if(inMarch())return spawnMarch()
 if(inOracle())return oracleSpawn()
 if(inTale())return taleSpawn()
 if(inYard())return yardCast()
 if(inFair())return spawnFair()
 if(runArea)return spawnTrial()
 const f=field,n=zone.id
 if(inGround()){
  const rnd=rng(f.seed+34)
  for(const [i,p] of f.rooms.entries()){
   for(let j=0;j<groundPopulation/f.rooms.length;j++){
    // Keep a small landing space for reading the map and stocking up.
    const pos=i===f.root?atDir(p,[j-5,-5-rnd(2)]):atDir(p,[rnd(11)-5,rnd(9)-4])
    spawn(rnd(120),pos.x,pos.y)
   }
  }
  log('【练级】'+areaName()+' · 基础经验 ×'+groundRate(zone)+' · '+groundRespawn+' 秒刷新','#ffe690')
  return
 }
 if(layer===2){
  if(!bossDelay(n))spawnBoss()
  const total=n===11||zone.kind==='blade'?2:n===20?8:5
  if(zone.kind==='vault')log(unsealed()?'镇印已破，抓紧时间进攻。':'镇印护体 · 减伤 65%，去支路击败守将可解除。','#ffb878')
  for(let i=0;i<total;i++){
   const p=atDir(f.boss,dirs[(2*i+n+i%2)%8],3+((i+n)%4))
   fieldFoe(i,p.x,p.y)
  }
  log(denTypes[f.profile]+' · 点小地图找首领','#ffc64b')
  return
 }
 const rnd=rng(f.seed+34)
 for(const [i,p] of f.rooms.entries()){
  if(f.trail&&tiles(p,f.trail.site)<=9)continue
  if(f.points.some(s=>s.type==='camp'&&!tiles(s,p)))continue
  if((n===11||zone.kind==='blade')&&i!==f.root&&i%3)continue
  const count=n===11||zone.kind==='blade'?1:i===f.root?4:(zone.kind==='hunt'?6:layer?3:2)+rnd(3)
  for(let j=0;j<count;j++){
   const v=i===f.root?atDir(p,dirs[(n*3+j*2+layer)%8],j===0?2+n%3:4+rnd(3)):atDir(p,[rnd(11)-5,rnd(9)-4])
   if(f.nests?.some(p=>tiles(v,p)<11)||f.points.some(s=>s.type==='sentry'&&tiles(v,s)<5))continue
   if(f.trail&&tiles(v,f.trail.site)<9||layer===1&&trailSites[n]&&tiles(v,f.entry)<=3)continue
   let index=i===f.root&&j===1?zone.adds.length-1:rnd(120)
   if(!layer&&i===f.root&&frontierMoves[n]){
    // Keep the original crowd size. Introduce the region's attack before
    // the player meets a guard using the same move at a faster cadence.
    const heavy=zone.adds.indexOf(frontierMoves[n][0])
    index=j===0?heavy:j===1?zone.adds.length-1:j===2?(heavy===0?1:0):index
   }
   fieldFoe(index,v.x,v.y)
  }
 }
 if(f.wild){
  if(f.wild==='guards')raisePosts()
  if(!bossDelay(n))spawnBoss()
 }
 if(layer===0)showCacheSite()
 if(f.burrow){
  const d=spawn(0,f.burrow.x,f.burrow.y)
  d.name='掘地尸兵';d.digger=true
  log('矿工说 '+coords(d)+' 一带有掘地尸兵。','#e5b769')
 }
 if(f.elite&&!(hero.eliteAt[zone.id+'-'+layer]>Date.now()))spawnElite()
 else if(f.elite)openGuardRoad()
 if(f.snares?.length)log('点阵眼拆除 · 地图可绕行','#ffd38a')
 if(!layer)log('【'+zone.name+'】'+lore[zone.id][0],'#e9c78c')
 if(zone.kind)log('【'+districtTypes[zone.kind][0]+'】'+districtTypes[zone.kind][1],'#93fabc')
 log(n<=4&&!hasSpell(manualFor(n))?(layer?'找守将':'走蓝洞')+' · 首杀得'+skillSets[job][manualFor(n)][0]:layer?'旗旁精英掉残卷、特戒':routeHint(zone)||'小地图寻路 · 红门通首领','#ffdb74')
}
function specialLoot(m){
 const z=zone,id=z.id,k=id+'-'+layer
 if(m.digger){
  field.points=field.points.filter(p=>p.type!=='hole')
  const site=addSite('hole','地洞 · 尸王旧窟',square(m),0)
  site.expires=time+45
  note('地洞开启 45 秒，靠近后进入');log('地洞开启 · '+coords(site),'#84ecff')
 }
 if(m.elite){
  hero.eliteAt[k]=Date.now()+55000
  openGuardRoad()
  gainBook(layer===3?5:2)
  const e=item(16,Math.min(9,z.t),18+rand(6))
  e.ring=(id-1)%6
  if(!hero.firstRing[k]||Math.random()<.29){
   hero.firstRing[k]=true;dropAt(m,e,0,1)
  }
  persist()
 }else if(m.boss)gainBook(m.secret?3:1)
 else if(!m.summon&&Math.random()<(layer===3?.35:layer===1?.07:.014))gainBook()
}

// Dens use the same cells for collision, the map, telegraphs and AI sight lines.
const denTypes=['空庭','石柱回廊','双峡道','斜坡兽巢','中庭断墙','祭台四隅']
function denType(z){
 if(z.id>=35&&z.kind==='hunt')return z.id===43?4:3
 if(z.id>=35&&z.kind==='jewel')return z.id===46?4:1
 if(z.kind==='blade'||z.id===11)return 0
 if(z.kind==='vault')return 5
 if(z.kind==='iron'||z.kind==='ice')return 2
 return [0,0,3,2,1,5,4,1,4,3,2,0,5,1,3,2,5,4,1,3,5,3,2,1,0,4,2,5,1,3,4][z.id]
}
function denReach(z){return z.id===54?19:z.id===9?11:[12,10,13,14,11,10][denType(z)]}
function buildDen(z){
 const f=field,t=denType(z),x=f.w>>1,y=(f.h>>1)-1
 f.profile=t;f.boss=cellAt(x,y);f.cover=[]
 for(let j=3;j<f.h-3;j++)for(let i=3;i<f.w-3;i++){
  const dx=i-x,dy=j-y
  if(t===3&&Math.abs(dx)+Math.abs(dy)>Math.floor(f.w*.65)||t===5&&dx**2+dy**2>(x-2)**2)continue
  f.floor[pathKey(i,j)]=1
 }
 const wall=(i,j,span=1,tall=1)=>{
  for(let a=0;a<span;a++)for(let b=0;b<tall;b++){
   const p=cellAt(x+i+a,y+j+b)
   if(!openAt(tx(p),ty(p)))continue
   f.cover.push(p);f.floor[keyOf(p)]=0
  }
 }
 for(const s of [-1,1]){
  if(t===1)for(const a of [-9,-4,4,9])wall(s*5,a)
  if(t===2){wall(s*7,-11,1,8);wall(s*7,4,1,7)}
  if(t===3){wall(s*8,3*s,3,2);wall(-s*6,9*s,2,2)}
  if(t===4){wall(s*8-4,-5,8);wall(s*8-4,5,8)}
  if(t===5)for(const a of [-7,6])wall(s*6-1,a,2,2)
  if(t===0&&z.id!==1)wall(s*10,-8,1,3)
 }
 const len=z.id===1?8:9+z.id%6,side=z.id%2?1:-1
 const approach=([4,10,20,21,25,26,27,28,32,33].includes(z.id)?[0,-1]:[[0,1],[side,0],[0,1],[side,0],[0,1],[0,1]][t])
 f.entry=atDir(f.boss,approach,len)
 addSite('out','返回岔口',freeSpot(atDir(f.entry,[-approach[1]*4,approach[0]*4])),1)
 addSite('quarry',z.boss,f.boss,0)
 if(starHall(z.id))f.platforms=[-1,1].map(dx=>atDir(f.boss,[dx,0],5))
}
function regionRisks(){
 const f=field
 f.snares=[];f.risk=new Set()
 if(zone.lv<106||layer===3)return
 // Leave a genuine bypass on both sides of a marked stretch.
 for(const type of layer?['elite']:['hall','annex']){
  const at=point(type),path=route(f.entry,at,1,false,true)?.reverse()
  if(!path?.length)continue
  const count=zone.lv>=180?3:zone.lv>=130?2:1
  for(let i=1;i<=count;i++){
   const p=path[Math.floor(path.length*i/(count+1))]
   if(tiles(p,f.entry)<9||f.points.some(a=>tiles(p,a)<4)||f.snares.some(a=>tiles(p,a)<10))continue
   const x=tx(p),y=ty(p)
   for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++){
    if(x+dx<2||x+dx>=f.w-2||y+dy<2||y+dy>=f.h-2)continue
    f.floor[pathKey(x+dx,y+dy)]=1
    if(Math.abs(dx)<=2&&Math.abs(dy)<=2)f.risk.add(pathKey(x+dx,y+dy))
   }
   const v=addSite('trap',['碎岩','落剑','瘴气','流沙','夺魂','寒阵','炎阵','阴雷'][f.theme]+'阵眼',p,10)
   v.index=f.snares.length;v.record='ward-'+zone.id+'-'+layer+'-'+keyOf(v);f.snares.push(v)
   if(hero.mined[v.record]>Date.now())spendTrap(v,false)
  }
 }
}
function spendTrap(a,save=true){
 a.spent=a.used=true
 if(save)hero.mined[a.record]=Date.now()+180000
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)field.risk.delete(keyOf(atDir(a,[i,j])))
}
function roadTick(){
 if(!field.snares?.length)return
 for(const a of field.snares){
  if(a.spent||tiles(hero,a)>2)continue
  spendTrap(a)
  const col=['#e9b570','#f6ddaa','#99ec31','#f8c66b','#aa69ff','#8ebfff','#ff5f22','#dd98ff'][field.theme]
  effect('rise',a,col,.64,120)
  const wound=Math.round(hero.max*(zone.lv>=180?.255:.19))
  const d=Math.min(hero.hp-1,wound)
  if(d>0){hero.hp-=d;hero.lastDamage=time;label(hero,a.name.slice(0,2)+' −'+d,col,true)}
  hero.slow=time+1.4
  if(hero.pref.potion&&hero.hp<hero.max*hero.rules.hp/100)drink(0,false)
  log('【险路】'+a.name+'触发 · 小地图可改走侧道','#ffb466')
 }
}
function breakSnare(a){
 if(a.spent||tiles(hero,a)>4||!visibleLine(hero,a))return note('靠近阵眼至三四格，点阵眼拆除')
 spendTrap(a);hero.gold+=50+zone.rank*10
 if(zone.kind==='iron')addIron(1)
 else if(zone.kind==='blade'||zone.id===11)gainBook(1)
 else grantStock('crystal')
 effect('rise',a,'#a3f8b0',.5,88)
 persist();note('破阵 · 获得金币和'+(zone.kind==='iron'?'黑铁':zone.kind==='blade'||zone.id===11?'残卷':'玄晶'))
}

// Hand-authored routes in local 0..100 coordinates. Each variant changes
// direction, spacing and the optional connections, without rotating artwork.
const reliefs=[
 ['百足巢道',[3,15,22]],['重门夹城',[4,8,30,35,52]],['环祭石坛',[5,12,27,32,51,54]],
 ['断潮列岛',[6,13,25,38,42,45]],['天星长桥',[7,16,44,46,49,50]],
 ['熔脊裂谷',[9,19,28,47,53]],['风蚀冰原',[10,26,33]],
 ['三峰剑道',[11,17,31,48]],['陨坑矿带',[14,40]],['大漠长关',[18,24,36,43]],
 ['古木深涧',[2,21,29,37]],['灯市回廊',[23,34,39,41]]
]
const reliefOf=id=>reliefs.find(([,ids])=>ids.includes(id))
// A red mark on a wild map is a combat destination, never a portal.
const wildType=id=>[2,3,10,15,21,25,26,29,33,37,38,43,45,50].includes(id)?'roam':
 [8,18,24,31,36,42,48].includes(id)?'guards':[9,14,19,28,40,47,53].includes(id)?'vent':''
const wildInfo={
 roam:'双巢 · 击败后下次换巢，红标指向当前巢位',
 guards:'双哨 · 可直取主将，斩一哨多造成 25% 伤害',
 vent:'引炉 · 把首领引到蓝色冷泉，冻住破甲'
}
function routeHint(z){
 const relief=reliefOf(z.id)
 if(!relief)return ''
 return relief[0]+' · '+(wildInfo[wildType(z.id)]||(starHall(z.id)?'星台移形 · 抢站亮起的星台可打断':'红门入殿'))
}
const starHall=id=>[16,46,49].includes(id)
const bossGround=()=>layer===2||!!field?.wild
const wildLord=()=>mobs.find(m=>m.hp&&m.wildLord)
function landscape(z,carve){
 const f=field,[name,ids]=reliefOf(z.id),v=ids.indexOf(z.id),r=rng(f.seed+37)
 f.relief=name;f.wild=wildType(z.id)
 const straight=[1,2,4,7,11].includes(reliefs.indexOf(reliefOf(z.id)))
 const map=(x,y)=>{
  if(v%2)x=100-x
  if(v===2||v===3)[x,y]=[y,100-x]
  if(v>=4)y=100-y
  const drift=straight?0:3.8
  return cellAt(Math.round(9+(f.w-19)*(x+drift*Math.sin(y/13+z.id))/100),
   Math.round(9+(f.h-19)*(y+drift*Math.sin(x/16+v))/100))
 }
 const pad=(p,a,b=a,box=false)=>carve(tx(p),ty(p),a,b,box)
 const island=(x,y,a,b=a,box=false)=>pad(map(x,y),a,b,box)
 function road(width,...nodes){
  let a
  for(const [x,y] of nodes){
   const b=map(x,y)
   if(a){
    const n=tiles(a,b)
    for(let i=0;i<n;i++){
     const u=i/n
     carve(Math.round(tx(a)*(1-u)+tx(b)*u),Math.round(ty(a)*(1-u)+ty(b)*u),width,width,true)
    }
   }
   if(!f.rooms.some(p=>tiles(p,b)<9))f.rooms.push(b)
   a=b
  }
 }
 function ring(x,y,rx,ry,width,n=16){
  const nodes=[]
  for(let i=0;i<=n;i++)nodes.push([x+rx*Math.cos(2*Math.PI*i/n),y+ry*Math.sin(2*Math.PI*i/n)])
  road(width,...nodes)
 }
 let entry,branch,camp,end,other
 function sites(a,b,c,d,e){[entry,branch,camp,end,other]=[a,b,c,d,e].map(p=>p&&map(...p))}
 switch(name){
 case '百足巢道':
  // A twisting spine, ribs with dead ends, and a single bypass.
  road(5,[47,96],[55,85],[52,73],[37,64],[35,54],[49,45],[64,39],[65,25],[52,15],[49,5])
  for(const [x,y,side] of [[52,79,-1],[53,73,1],[39,65,-1],[35,54,-1],[48,45,-1],[60,40,1],[65,26,1],[52,15,-1]]){
   const a=[x+side*(17+r(7)),y+4],b=[clamp(x+side*34,5,94),y-5]
   road(2,[x,y],a,b);island(...b,6,4)
  }
  road(2,[53,73],[78,66],[82,50],[60,40])
  if(v)road(2,[35,54],[17,38],[17,18],[52,15])
  sites([47,96],[82,50],[37,64],[49,5],[18,10])
  road(3,[52,15],[18,10]);break
 case '重门夹城':
  for(const y of [15,48,81]){
   island(50,y,20,11,true)
   for(const x of [11,89]){
    road(3,[x,y],[x===11?27:73,y],[50,y])
    island(x,y,8,9,true)
   }
  }
  for(const x of [11,89])road(2,[x,15],[x,31],[x,48],[x,65],[x,81])
  road(4,[50,96],[50,81],[50,64],[50,48],[50,32],[50,15],[50,4])
  for(const x of [38,62])for(const y of [15,48,81]){
   if(v%2)road(2,[x,y-11],[x,y+11])
   else island(x,y,5,13,true)
  }
  if(v>=2)road(2,[11,31],[32,31],[32,48],[68,48],[68,65],[89,65])
  sites([50,96],[11,15],[50,48],[50,4]);break
 case '环祭石坛':
  ring(50,50,43,43,4,8);ring(50,50,25,25,3,8)
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
   road(3,[50+43*x,50+43*y],[50+25*x,50+25*y])
   island(50+43*x,50+43*y,8,8,true)
  }
  island(50,50,13,13,true)
  road(2,[50,25],[50,50])
  if(v%2)road(2,[75,50],[50,50])
  if(v>2)road(2,[20,80],[32,68],[50,50],[68,32],[80,20])
  sites([50,93],[7,50],[75,50],[50,50]);break
 case '断潮列岛':
  for(const p of [[14,84,14,10],[43,80,10,15],[76,90,15,8],[83,56,12,17],[48,50,17,12],[18,46,14,9],[9,13,10,12],[45,14,14,10],[82,16,16,12]])island(...p)
  road(2,[14,84],[27,79],[43,80],[60,91],[76,90],[83,74],[83,56],[90,35],[82,16])
  road(2,[14,84],[9,63],[18,46],[32,52],[48,50],[63,46],[83,56])
  road(1,[9,13],[25,17],[45,14],[66,7],[82,16])
  road(2,[48,50],[45,32],[45,14])
  if(v%2)road(2,[43,80],[48,50])
  else road(1,[18,46],[9,13])
  sites([14,84],[83,56],[43,80],[82,16],[9,13]);break
 case '天星长桥':
  ring(50,49,34,34,2,8)
  for(const [x,y] of [[50,96],[5,49],[95,49],[50,4],[17,16],[83,82],[83,16],[17,82]]){
   island(x,y,8,7)
   const u=Math.sign(x-50),w=Math.sign(y-49)
   road(2,[x,y],[50+u*24,49+w*24],[50+u*12,49+w*12],[50,49])
  }
  if(v%2)ring(50,49,19,19,2,8)
  if(v>=3)road(2,[17,16],[50,4],[83,16])
  island(50,49,11)
  sites([50,96],[5,49],[50,49],[50,4],[83,16]);break
 case '熔脊裂谷':
  road(6,[4,92],[18,79],[12,61],[20,50],[10,31],[21,14],[36,6])
  road(5,[68,94],[84,79],[77,62],[91,44],[79,30],[89,10])
  road(2,[18,79],[38,72],[52,77],[77,62])
  road(2,[10,31],[34,23],[51,32],[63,26],[79,30])
  road(3,[38,72],[50,55],[42,44],[51,32])
  if(v%2)road(1,[50,55],[69,44],[91,44])
  if(v>1)road(2,[36,6],[51,32])
  island(50,55,10,9)
  sites([4,92],[36,6],[18,79],[89,10]);break
 case '风蚀冰原':
  // Broad traversable snow interrupted by long staggered glacial shelves.
  island(50,53,Math.floor(f.w*.46),Math.floor(f.h*.44))
  for(const [x,y,a] of [[17,38,20],[60,29,18],[78,60,19],[33,71,17],[44,50,8]]){
   const p=map(x,y)
   for(let j=-a;j<=a;j++){
    const k=ty(p)+Math.round(j*(v===2?.57:-.27)+Math.sin(j/4))
    for(let h=-2;h<=2;h++)if(openAt(tx(p)+j,k+h))f.floor[pathKey(tx(p)+j,k+h)]=0
   }
  }
  road(4,[36,95],[31,83],[16,71],[11,54],[27,51],[37,37],[51,33],[38,22],[27,12])
  road(4,[36,95],[53,80],[60,64],[48,55],[61,44],[75,42],[86,28],[73,12],[54,8],[38,22])
  road(4,[60,64],[78,76],[92,61],[87,46],[75,42])
  sites([36,95],[11,54],[48,55],[73,12],[27,12]);break
 case '三峰剑道':
  for(const x of [12,50,88]){
   const d=x===50?v%2?-1:1:x<50?1:-1
   road(3,[50,93],[x,81],[x+8*d,68],[x-4*d,54],[x+7*d,37],[x,22],[x,9])
   island(x,9,11,9);island(x-4*d,54,7)
  }
  road(1,[19,37],[36,42],[57,37],[81,37])
  if(v)road(1,[12,9],[50,9],[88,9])
  sites([50,93],[12,9],[50,81],[88,9]);break
 case '陨坑矿带':
  ring(50,47,40,36,5);ring(50,47,21,17,3,12)
  road(3,[7,94],[21,75],[36,60],[36,44],[50,47])
  road(3,[90,91],[86,66],[67,56],[71,47],[85,30],[93,11])
  road(2,[15,29],[29,36],[38,31],[50,47])
  if(v)road(2,[50,11],[50,30],[67,34],[71,47])
  sites([7,94],[90,91],[15,29],[93,11]);break
 case '大漠长关':
  road(8,[6,86],[19,70],[36,76],[48,57],[62,51],[71,34],[92,21])
  road(4,[6,86],[11,49],[26,54],[33,43],[28,26],[55,18],[71,34])
  road(4,[36,76],[53,89],[70,83],[82,67],[96,55],[82,44],[92,21])
  road(3,[33,43],[48,57],[70,55],[82,67])
  for(const [x,y] of [[11,49],[28,26],[53,89],[82,67],[71,34]])island(x,y,10,9,v!==3)
  if(v%2)road(2,[28,26],[13,9],[11,49])
  sites([6,86],[28,26],[36,76],[92,21],[55,18]);break
 case '古木深涧':
  road(5,[48,94],[27,84],[18,70],[25,51],[11,38],[15,16],[34,9],[49,22],[64,11],[85,18],[79,38],[92,53],[73,68],[77,88],[48,94])
  road(4,[25,51],[39,61],[55,54],[64,35],[79,38])
  road(3,[55,54],[61,75],[48,94])
  if(v!==2)road(3,[49,22],[37,37],[55,54])
  if(v%2)road(3,[15,16],[37,37],[25,51])
  for(const [x,y] of [[27,84],[18,70],[25,51],[15,16],[49,22],[85,18],[73,68],[55,54]])island(x,y,10+r(5),7+r(5))
  sites([48,94],[92,53],[39,61],[85,18],[15,16]);break
 case '灯市回廊':
  road(5,[7,90],[29,90],[50,90],[70,90],[92,90],[92,68],[92,48],[92,27],[92,8],[70,8],[51,8],[29,8],[7,8])
  road(3,[7,90],[7,66],[7,48],[7,28],[7,8])
  for(const y of [28,48,68]){
   road(2,[7,y],[28,y],[50,y],[72,y],[92,y])
   island(v%2?72:28,y,8,6,true)
  }
  for(const x of v%2?[28,50]:[50,72])road(2,[x,90],[x,68],[x,48],[x,28],[x,8])
  sites([7,90],[92,90],[28,48],[92,8]);break
 }
 pad(entry,7);pad(branch,7);pad(camp,6)
 f.rooms=[entry,...f.rooms.filter(p=>tiles(p,entry)>8)]
 f.root=0;f.entry=entry
 addSite('camp','补给营地',camp,8)
 addSite('annex',annexes[z.id],branch,0)
 const mark=addSite('hall',f.wild?z.boss:bossHall(z),end,2)
 pad(end,f.wild?11:6)
 if(f.wild){
  mark.openAir=true;f.nests=[end]
  if(f.wild==='roam'){
   pad(other,11);f.nests.push(other)
  }
  if(f.wild==='guards'){
   // Select two wayside posts flanking the approach; both are optional.
   const candidates=f.rooms.filter(p=>[entry,branch,camp,end].every(q=>tiles(p,q)>16))
   const posts=[]
   for(let i=0;i<2;i++){
    const p=candidates.filter(p=>!posts.length||tiles(p,posts[0])>=22)
     .sort((a,b)=>tiles(a,end)-tiles(b,end)-(i?tiles(a,posts[0])-tiles(b,posts[0]):0))[0]
    if(!p)continue
    pad(p,6);posts.push(p)
    addSite('sentry',i?'右翼旗官':'左翼旗官',p,9).bit=1<<i
   }
  }
  if(f.wild==='vent'){
   const p=atDir(end,vector(end,camp),5)
   f.vent=addSite('vent','冷泉',p,10)
  }
 }
 if(z.kind==='iron'||[4,7,9,14,15].includes(z.id)){
  const spots=f.rooms.filter(p=>tiles(p,entry)>9&&!f.points.some(a=>tiles(a,p)<8))
  const count=z.kind==='iron'?8:4
  for(let i=0;i<count;i++)addSite('ore',z.kind==='iron'&&i%2?'富铁矿脉':'黑铁矿脉',spots[Math.floor(i*spots.length/count)],5)
 }
 // Terrain generation must never depend on which nest is active.
 regionRisks();plantLetter();plantTrail(carve)
 if(f.wild)setNest()
}
function raisePosts(){
 for(const s of field.points.filter(p=>p.type==='sentry')){
  s.used=!!(quest().brokenFlags&s.bit)
  if(s.used||mobs.some(m=>m.hp&&m.bannerPost===s))continue
  const a=spawn(0,s.x,s.y)
  a.bannerPost=s;a.name=s.name;a.hp=a.max=a.max*2
 }
}
function resetPosts(id){
 quest(id).brokenFlags=0
 if(zone.id===id&&field.wild==='guards')raisePosts()
}
function setNest(){
 const f=field
 const site=point('hall'),q=quest()
 f.boss=f.nests[(q.big+(q.rivals||0))%f.nests.length]
 Object.assign(site,f.boss)
 if(goal?.site===site){Object.assign(goal,f.boss);hero.path=null;hero.blocked=0}
 // A cleared annex returns near the nest, outside automatic aggro range.
 const p=route(f.entry,f.boss,0,false,true).find(p=>tiles(f.boss,p)>=10)
 f.flank=p||f.entry
}
function starShift(){
 const m=mobs.find(a=>a.boss&&!a.secret&&a.hp)
 if(!m||m.returning||m.lostAt||!m.awake){field.shift=null;return}
 if(!field.shift){
  const n=m.shiftCount||0
  if(n>1||m.hp>m.max*(n?.35:.7))return
  const [a,b]=field.platforms
  const to=tiles(m,a)>tiles(m,b)?a:b
  field.shift={to,until:time+3}
  label(m,'移星 · 抢占金台','#ffdd60',true)
  return
 }
 const {to,until}=field.shift
 if(tiles(hero,to)<=1){
  m.stun=Math.max(m.stun,time+3)
  m.openStar=time+7
  effect('flash',to,'#ffe37b',.6,98);label(m,'断星 · 易伤 7 秒','#8fffff',true)
 }else if(time>=until){
  effect('rise',m,'#c890ff',.56,100);relocate(m,to);m.path=null
  effect('rise',m,'#ffc96d',.68,96);label(m,'移星','#ffed9a')
 }else return
 m.shiftCount=(m.shiftCount||0)+1;field.shift=null
}
function fieldBattle(){
 if(field.platforms)return starShift()
 if(!field.wild)return
 const m=wildLord()
 if(!m||m.returning||!m.awake||!field.vent||m.chilled||tiles(m,field.vent)>2)return
 m.chilled=true;m.stun=time+3;m.brittle=time+12
 effect('ice',m,'#9ce6ff',.9,92)
 label(m,'寒裂 · 破甲 12 秒','#8fffff',true)
}
function callHunt(site){
 const m=site.openAir?wildLord():mobs.find(a=>a.hp&&a.bannerPost===site)
 if(!m?.hp)return note(site.openAir?'首领刷新还需 '+bossDelay(zone.id)+' 秒':'旗官已倒下')
 if(tiles(hero,m)>13){navigate(m);if(goal){goal.quarry=m;goal.reach=5}return}
 lockOn(m);auto=true
}

