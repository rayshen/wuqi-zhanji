'use strict'
// One logical cell per walker. The plaza decoration never defines PvP eligibility.
const townX=64,townY=60,townRadius=10
const townCell=(dx,dy)=>cellAt(townX+dx,townY+dy)
const safeBounds=[townX-townRadius,townY-townRadius,townX+townRadius,townY+townRadius]
const townStreets=[
 ['传送老兵',0,6,-4,'map'],['仓库掌柜',1,-25,34,'store'],['药铺老板娘',2,29,4,'shop'],
 ['铸剑师',3,20,-25,'forge'],['悬赏使',4,-6,-4,'quest'],['书铺先生',0,43,-11,'skillbook'],
 ['南关守卫',3,-3,38,'guard'],['西门卫士',3,-48,-3,'team'],['东门卫士',3,48,-3,'team']
]
const townsfolk=townStreets.map(([name,j,x,y,act])=>{const p=townCell(x,y);return [name,j,p.x,p.y,act]})
const townPopulation=204
const mainScouts=[[-3,2],[3,2],[-3,-4],[1,-5],[-8,3],[2,13]]
const surnames='司马 断 江 北辰 孤 令狐 玉 清风 百里 燕 楚 落花 上官 莫 凌霄 洛 小楼 无 双月 听雪'.split(' ')
const givenNames='长歌 问剑 无涯 飞白 行舟 不归 明月 知秋 吹雪 流云 少侠 轻尘 红袖 小鱼 渡鸦 天青 归客 逐鹿 如霜 牧云'.split(' ')
const iFace=id=>id%12<6?0:id%12<9?3:6
const cityName=i=>surnames[i%20]+givenNames[(i*7+Math.floor(i/20))%20]
const cityModel=i=>(i*7+Math.floor(i/7))%3
const townPlayerNames=new Set(Array.from({length:townPopulation},(_,i)=>cityName(i)))
// Town regulars have deterministic kits. Only changed kits and relationships need saving.
function makeRegular(i,old){
 const id=players.length+i,gen=old?.gen??(i%37===0?6:i%4),j=cityModel(i)
 const b=Object.assign(unit(cityName(i),j,0,0),{id,bot:true,resident:true,gen,lv:old?.lv??(80+gen*14+i%17),ally:!!old?.ally,missingUntil:old?.missingUntil||0,grace:old?.grace||0,gear:old?.gear,hunt:{id:0,layer:0,kills:0,bosses:0}})
 if(!b.gear){
  b.gear=fullGear(b.gen);statLine(b);b.gear=null
 }else statLine(b)
 return b
}
function prepareRegular(b){
 if(b?.resident&&!b.gear){b.gear=fullGear(b.gen);statLine(b);b.hp=b.max;b.mp=b.mpMax}
 return b
}
function townCrowd(){
 const pick=rng(126619),taken=field.taken
 for(const b of bots){
  if(!b.resident||b.ally)continue
  b.present=true
  let pos
  const inSquare=b.id-players.length<162
  for(let k=0;k<480;k++){
   const dx=inSquare?pick(21)-10:pick(55)-27,dy=inSquare?pick(21)-10:pick(45)-22
   const d=Math.max(Math.abs(dx),Math.abs(dy))
   if(inSquare?d<3:d<=10)continue
   if(!dx||!dy||Math.abs(dx)===Math.abs(dy)||Math.abs(dx)===1&&Math.abs(dy)<4)continue
   if(d<=5&&b.id%3)continue
   const p=townCell(dx,dy)
   if(!openAt(tx(p),ty(p))||taken.has(keyOf(p))||field.points.some(s=>tiles(s,p)<=1||Math.abs(s.x-p.x)<62&&p.y>=s.y&&p.y<s.y+131))continue
   pos=p;break
  }
  pos??=freeSpot(townCell(13,14),b)
  place(b,pos.x,pos.y);b.home=square(b);b.dest=null
  b.face=(iFace(b.id)+pick(3))*Math.PI/4;b.wander=time+2+pick(16);b.walk=pick(88)
  if(b.missingUntil>Date.now()){b.hp=0;b.dead=time;unclaim(b)}
 }
}
function throughTown(o,b){
 return !zone.id&&o===hero&&b?.bot&&!b.enemy&&target!==b&&(sanctuary(o)&&sanctuary(b))
}
function reservedStreet(p){
 return field.points.some(s=>tiles(p,s)<=1||Math.abs(s.x-p.x)<62&&p.y>=s.y&&p.y<s.y+131)
}
function cityWalker(b){
 if(time<b.wander||target===b)return
 b.wander=time+3.5+rand(9)
 const dir=dirs[rand(8)],p=atDir(b,dir)
 if(tiles(p,b.home)>3||reservedStreet(p)||sanctuary(p)!==sanctuary(b.home))return
 stepTo(b,dir,100)
}
function buildTown(){
 const f=field
 f.entry=townCell(0,0)
 for(let y=3;y<f.h-3;y++)for(let x=3;x<f.w-3;x++){
  const i=x-townX,j=y-townY
  // Four street gates, with an open desert and patrol roads outside.
  if((Math.abs(i)===49&&Math.abs(j)<=40&&Math.abs(j)>3)||(Math.abs(j)===40&&Math.abs(i)<=49&&Math.abs(i)>3))continue
  f.floor[pathKey(x,y)]=1
 }
 f.decor=[]
 function building(x,y,w,h,kind){
  f.decor.push({...townCell(x,y),kind,w,h})
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)f.floor[pathKey(townX+x+i-(w>>1),townY+y-j)]=0
 }
 building(-27,32,8,4,'store');building(29,2,8,4,'shop');building(20,-27,9,4,'forge')
 building(41,-13,8,4,'books');building(-6,-19,10,5,'store');building(-30,-12,9,4,'books')
 building(-21,6,8,4,'shop');building(17,28,10,4,'store');building(-39,18,9,4,'forge')
 building(33,19,8,4,'books');building(14,-32,4,2,12)
 for(const [x,y,k] of [[-13,-7,0],[-6,16,1],[8,15,8],[-15,8,2],[-8,-14,1],[13,-9,3],[24,5,0],[-33,35,1],[36,-10,2],[-34,-3,10],[35,9,8],[12,34,9],[-17,-28,13],[-28,21,12],[8,-36,14]])building(x,y,2,1,k)
 for(const [i,[name,j,x,y,act]] of townStreets.entries()){
  const p=townCell(x,y)
  const a=addSite('service',name,p,i)
  a.act=act;f.taken.set(keyOf(p),{...p,hp:1,npc:true})
 }
 addSite('portal','万里传送阵',townCell(4,-2),2)
 addSite('carnival','江湖会馆',townCell(-4,-2),12)
 for(const [x,y,t] of [[0,40,'南关'],[-49,0,'西门'],[49,0,'东门'],[0,-40,'北关'],[0,0,'回城点']])addSite('landmark',t,townCell(x,y),1)
}
function townMapPanel(){
 const routes=field.points.map((s,i)=>[s,i]).sort(([a],[b])=>(a.type==='service'?1:a.type==='landmark'?2:0)-(b.type==='service'?1:b.type==='landmark'?2:0))
 shell('龙沙城','当前位置　'+coords(hero)+'　·　'+(sanctuary()?'安全区':'可交战')+'　·　紫色光幕内禁武',`<div class="divide"><canvas id="localmap" width="500" height="360"></canvas><div class="routeList scroll fairRoutes">${routes.map(([p,i])=>`<button id="route${i}"><b style="color:${siteInk[p.type]}">${p.name}</b><small>${coords(p)}　·　${tiles(hero,p)} 格</small></button>`).join('')}</div></div><div class="foot">${btn('backHome','回城卷')}<small>点街道寻路，点商铺走到掌柜面前</small>${btn('gate','前往蓝阵','primary')}</div>`)
 const c=$('localmap');paintMap(c,true)
 c.onpointerdown=e=>{
  const r=c.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}
  const hit=c.sites.find(t=>Math.abs(t.x-p.x/W*c.width)<=t.w&&Math.abs(t.y-p.y/H*c.height)<10)
  const s=field.points.find(a=>dist(a,p)<64)||hit?.o||field.points.filter(a=>tiles(a,p)<4).sort((a,b)=>dist(a,p)-dist(b,p))[0]
  navigate(s||p,s)
 }
}

// The dark contour and repeated light plumes sit halfway between the last
// protected square and the first PvP square, not over the actors' heads.
function safetyCurtain(){
 const [l,t,r,b]=safeBounds,x=l*CW,y=t*CH,u=(r+1)*CW,v=(b+1)*CH
 const glowCell=(x,y,k)=>{
  if(x<camX-40||y<camY-40||x>camX+vw+40||y>camY+vh+52)return
  const s=(k*.72+time*1.64)%1
  glow(x,y-1,27,'#eeabff',.48,.54)
  const h=18+s*26
  g.save();g.translate(x,y)
  g.globalAlpha=.6+.35*Math.sin(k+clock*2)
  const flame=g.createLinearGradient(0,0,0,-h)
  flame.addColorStop(0,'#fff8ff');flame.addColorStop(.28,'#fec2ffac');flame.addColorStop(1,'#8141ff00')
  g.fillStyle=flame;g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-5,-7,5,-h);g.lineTo(7,0);g.fill()
  line(-6,-1,5,-1,'#fff4ff',2);ellipse(3,-s*25,1.6,2,'#f7c9ff')
  g.restore()
 }
 for(const [a,c,e,d] of [[x,y,u,y],[u,y,u,v],[u,v,x,v],[x,v,x,y]]){
  for(const [w,hue] of [[11,'#803f9c56'],[7,'#e5b1ef80'],[3,'#ffe4ffbd']])line(a,c,e,d,hue,w)
  for(let i=0;i<32;i++)glowCell(a+(e-a)*i/32,c+(d-c)*i/32,i)
 }
}
function cityGround(){
 if(!field.sand)field.sand=paving(3,442,302)
 g.fillStyle=field.sand;g.fillRect(camX-1,camY-1,vw+2,vh+2)
 const {x,y}=field.entry
 const seen=(a,b,w,h)=>a+w>camX&&a-w<camX+vw&&b+h>camY&&b-h<camY+vh
 if(seen(x,y,610,455)){
  g.save()
  g.beginPath();g.ellipse(x,y,539,323,0,0,TAU);g.clip()
  g.drawImage(images.plaza14,x-550,y-330,1100,660);g.restore()
  ellipse(x,y,539,323,null,'#432b17ba',5)
  ellipse(x,y+2,539,323,null,'#e7c58e9a',1.5)
  safetyCurtain()
 }
 const block=(x,y,w,h,kind)=>{
  if(!seen(x,y,w/2,h))return
  if(typeof kind==='number'){prop('wild',kind,x,y,w,h);return}
  const [sx,sy,sw,sh]=frontage[kind]
  ellipse(x,y-10,w*.48,h*.10,'#301e1242')
  g.drawImage(images.frontier,sx,sy,sw,sh,x-w/2,y-h,w,h)
 }
 // Side streets continue across the map, with worn stone paving under the stalls.
 for(const d of field.decor){
  if(typeof d.kind!=='string'||!seen(d.x,d.y,590,510))continue
  const r=rng(keyOf(d)+7)
  g.save()
  for(let n=0;n<110;n++){
   const i=r(16)-8,j=r(11)-4
   if(i*i+j*j>57)continue
   const xx=d.x+i*35+(j%2)*17,yy=d.y+j*16
   g.fillStyle=['#967a5d4f','#d5b99657','#69543b42','#98795a45'][r(4)]
   g.fillRect(xx,yy,34,15)
   line(xx,yy,xx+33,yy,'#efdfac50')
  }
  g.restore()
 }
 for(const sign of [-1,1]){
  for(let i=-48;i<=48;i+=4){
   if(Math.abs(i)<5)continue
   block(x+i*CW,y+sign*40*CH+21,197,160,'wall')
  }
  for(let i=-39;i<=39;i+=2)if(Math.abs(i)>3)block(x+sign*49*CW,y+i*CH+20,96,80,'rampart')
  for(const i of [-1,1]){
   block(x+i*6*CW,y+sign*40*CH+8,252,231,'tower')
   block(x+sign*49*CW,y+i*6*CH+8,252,220,'tower')
  }
 }
 for(const o of field.decor){
  const w=o.w*CW
  block(o.x,o.y+14,w+16,typeof o.kind==='number'?w*1.04:279,o.kind)
 }
 for(const o of field.decor)if(typeof o.kind==='string'&&seen(o.x,o.y,600,400)){
  if(o.kind==='forge')block(o.x+o.w*25+53,o.y-4,154,120,3)
  if(o.kind==='books')block(o.x-275,o.y-3,127,138,9)
  if(o.kind==='store')block(o.x-o.w*25-45,o.y+24,116,100,2)
 }
 for(const [i,m] of mobs.entries()){
  if(m.border)block(m.home.x+127,m.home.y-34,147,124,[1,2,15,4][i%4])
 }
}
const frontage={forge:[0,0,417,388],shop:[430,8,404,378],store:[845,22,409,366],inn:[0,399,421,403],books:[439,429,396,368],wall:[10,936,394,274],rampart:[506,1044,213,150],tower:[803,799,450,447]}
