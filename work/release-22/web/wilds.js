'use strict'
Object.assign(artRows,{moth:['giants',0],regent:['giants',1],island:['giants',2],azure:['giants',3]})
Object.assign(mobNames,{moth:'冥灯巨蛾',regent:'龙骧殿帅',island:'负岳神鼋',azure:'青霜长蛟'})
// Each region has its own denizens. A large silhouette is independent of rarity.
const lore=[null,
 ['矿灯一灭，尸兵就会从旧井钻出来。','矿井尸兵','黑腹矿蛛'],
 ['青鳞蛇与毒蛛共栖在谷底。','青鳞幼蛇','结网蛛母'],
 ['虫巢的赤甲是蜕下的旧壳。','赤甲长虫','针尾毒蝎'],
 ['石俑守着将军生前的军阵。','殉葬戟兵','镇墓石像'],
 ['血祭之后，祭司也成了夜鬼。','献祭刀卫','血翼祭司'],
 ['潮退才显神鼋背上的古刹。','缠舟水蟒','溺海冤魂','背寺龙鼋'],
 ['紫雷劈开山壁，矿蛛结了电网。','惊雷兽','电网妖蛛'],
 ['城破那晚，牛魔披上了禁军金甲。','遗城戍卒','金甲前锋'],
 ['龙焰把岩壁烧成了会走的石人。','地火翼龙','熔岩傀儡'],
 ['霜蛟循雪而来，吐息冻足。','冰川巨人','踏雪白虎','冻河霜蛟'],
 ['五年一度论剑，三门各守一径。','试剑刀客','听雨剑使','问松道人'],
 ['月华照进神殿，灯蛾逐魂而生。','月纹白虎','引路幽魂','望月巨蛾'],
 ['渡船无人，河灯引来巨蛾。','忘川游魂','引魂使','冥灯巨蛾'],
 ['星坠之处，铁石和蝎甲粘成一片。','陨铁巨灵','陨星魔蝎'],
 ['巨蛾食龙髓，最怕近身打断。','龙骨戍卫','残骸骨龙','噬髓巨蛾'],
 ['星使以雷为笔，云蛟为墨。','镜中雷兽','占星使','星海云蛟'],
 ['守墓人本是殉剑的铸剑师。','铸剑道人','剑中游魂','断剑卫'],
 ['战旗未倒，披甲龙将仍在列阵。','戍边魔将','铁骑力士','龙骧殿帅'],
 ['龙皇以翼为门，蛾群守住火种。','焚门火龙','暗鳞黑龙','混沌天蛾'],
 ['修罗把旧日败将炼成了守门人。','轮回星官','渊眼魔龙','深渊武卫'],
 ['竹林里藏着织网的青蛛。','翠竹毒蛛','竹叶青'],
 ['铜炉三更开，矿脉出精铁。','运炭尸奴','铜炉石工'],
 ['鬼市以寿换珠，灯蛾照亮暗铺。','鬼市骨龙','掌灯幽魂','紫灯蛾'],
 ['驿道断水后，只剩刀客守着古井。','漠北刀客','护井道人'],
 ['寨主把水寨建在了神鼋背上。','河滩毒蝎','水寨哨兵','镇寨巨鼋'],
 ['鸦岭常年落冰，白衣人驯蛟巡山。','寒岭苍狼','白霜巨人','苍羽冰蛟'],
 ['塔下悬印，先破支路再登塔。','饮魂夜叉','守印游鬼'],
 ['地火一涌，炉心就吐出高纯矿。','赤铜力士','炉中火龙'],
 ['密林深处，巨蛾吞食未散的磷火。','食骨妖狼','枯木骨龙','磷灯巨蛾'],
 ['宫人化为执念，仍守着玉匣。','紫宸宫魂','玉匣方士'],
 ['绝壁三剑互不相让，各守一峰。','绝壁剑修','御气剑师','藏锋道人'],
 ['龙帝葬在火海，蛾群携毒守陵。','守陵禁军','墓道火龙','赤焰巨蛾'],
 ['山道起雾，蛟影先至，落冰随后。','逐雪苍狼','寒铁巨人','青霜长蛟'],
 ['鬼帝掌生死，镇门神鼋不入轮回。','黄泉司命','幽都鬼将','镇门神鼋']
]
for(const [id,kind] of [[6,'island'],[10,'azure'],[12,'moth'],[13,'moth'],[15,'moth'],[16,'azure'],[18,'regent'],[19,'moth'],[23,'moth'],[25,'island'],[26,'azure'],[29,'moth'],[32,'moth'],[33,'azure'],[34,'island']])zones[id].adds.push(kind)
Object.assign(zones[32],{model:'regent',boss:'赤焰龙帝',pattern:['火雨','狂斩','震地','血祭']})
zones[25].model='island';zones[26].model='azure'
const bodySizes={spider:49,scorpion:53,centi:69,guard:76,wolf:72,tiger:84,bull:101,stone:112,red:106,ice:119,bone:125,black:132,ghost:77,vamp:94,asura:143,lord:104,seer:95,snake:69,pet:68,moth:141,regent:155,island:133,azure:144}
function monsterSize(o){
 if(o.root)return o.root==='spines'?142:163
 const base=bodySizes[o.model]||78
 const lv=clamp((o.lv-80)/205,0,1)
 if(o.pet)return o.model==='pet'?72:65
 if(o.boss)return o.secret?182:clamp(base*1.30+lv*21,112,205)
 return Math.round(base*(.93+lv*.18)*(o.elite?1.15:1))
}
function creatureTraits(m){
 if(m.model==='island'){m.armor+=.14;m.def=Math.ceil(m.def*1.45)}
 if(m.model==='moth'&&!m.boss)m.hp=m.max=Math.round(m.max*1.2)
}
function beastHit(m,v,qty){
 const cold=m.model==='azure',toxic=m.model==='moth'
 const color=cold?'#6edbff':toxic?'#a4ef45':'#de80ff'
 fireBad(m,v,qty,color,m.model===2?'paper':'orb',10,()=>{
  if(!hurt(v,qty,m,false,false,'magic'))return
  if(cold&&!v.relicIds?.has(10)){
   // In the wolf packs, several star serpents can hit between two steps.
   // Their hits still deal damage, but share a slow cooldown per target.
   if(m.frostPack&&v.chillReady>time)return
   if(m.frostPack)v.chillReady=time+5
   v.slow=m.frostPack?Math.max(v.slow||0,time+1.2):time+1.65
   effect('ice',v,color,.34,43)
  }
  if(toxic){applyPoison(v,m,false,m.atk*.13);effect('venom',v,color,.37,52)}
 })
}
function thornShard(x,y,height,lean){
 const w=height*.16
 g.save();g.translate(x,y);g.rotate(lean)
 const light=g.createLinearGradient(0,-height,0,0)
 light.addColorStop(0,'#fff6b8');light.addColorStop(.22,'#ff7040')
 light.addColorStop(.64,'#aa1422');light.addColorStop(1,'#280910')
 g.fillStyle=light;g.strokeStyle='#3b090b';g.lineWidth=1.4
 g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.64,-height*.56);g.lineTo(0,-height)
 g.lineTo(w*.88,-height*.32);g.lineTo(w,0);g.closePath();g.fill();g.stroke()
 g.fillStyle='#3e0b18aa';g.beginPath();g.moveTo(0,-height*.89);g.lineTo(w*.81,-height*.32);g.lineTo(w,0);g.lineTo(-w*.3,0);g.fill()
 line(0,-height*.95,-w*.25,-height*.27,'#ffd18d',1.2)
 g.restore()
}
function drawRooted(o,h){
 const thorn=o.root==='spines',c=thorn?'#ff3417':'#8aea31'
 const rise=o.roseAt==null?0:clamp((time-o.roseAt)*1.95,0,1)
 const phase=(time-o.strike)/(o.swingTime||1)
 const cast=phase>0&&phase<1.24?Math.sin(Math.PI*phase/1.24):0
 const [n,r]=artRows[o.model],breath=Math.sin(clock*3)*.018
 ellipse(0,0,81,29,'#181010ec',c+'8a',2)
 for(let i=0;i<3;i++){
  const f=(i+clock*1.26)%3/3
  ellipse(0,0,79*f,28*f,null,c+'80',1.6)
 }
 glow(0,-7,106,c,.48+cast*.34,.44)
 if(thorn)for(let i=-3;i<=3;i++)thornShard(i*19,-6,h*(.95-.11*Math.abs(i)+breath+cast*.09),i*.16)
 g.save()
 // Only the upper body rises above the rim of the nest.
 g.beginPath();g.rect(-220,-238,440,239);g.clip()
 if(Math.cos(o.face)<0)g.scale(-1,1)
 g.translate(0,h*((thorn?.22:.48)*(1-rise)+.06+breath))
 g.scale(1+cast*.06,1+cast*.06)
 frame(n,r,cast>.72?1:phase>=1&&phase<1.4?3:0,h,frames[n][r][0][3])
 g.restore()
 if(thorn){
  for(let i=-3;i<=3;i++)thornShard(i*21,22-2*i*i,38+Math.abs(i)*9+cast*21,i*.22)
  const y=-h*.42
  glow(0,y,47+cast*26,'#ff2518',.9)
  ellipse(0,y,16,10+cast*3,'#a2030c','#ff924c',2)
  ellipse(0,y,5+cast*3,9,'#ffe895')
  ellipse(0,y,2,8,'#4c0711')
 }else{
  for(let i=0;i<9;i++){
   const a=i*.39,x=70*Math.cos(a),y=23*Math.sin(a),v=(i*.71+clock*.85)%1
   ellipse(x,y,11,5,'#254022','#86b43e',1.2)
   glow(x,y-56*v,12,'#a4fa30',1-v)
   ellipse(x,y-56*v,3*(1-v),4*(1-v),'#c5fd67')
  }
 }
 sparks(0,5,c,12,82,62)
}
function drawCreature(o,h){
 if(o.root)return drawRooted(o,h)
 const [n,r]=artRows[o.model],age=time-o.strike,isFlying=['moth','azure','ghost','red','black','bone'].includes(o.model)
 const wind=o.swingTime||.19,phase=age/wind
 const lunging=phase>=0&&phase<2
 const side=Math.cos(o.face)<0?-1:1
 if(isFlying)g.translate(0,-6-4*Math.sin(clock*3+o.x))
 if(lunging){
  const reach=(phase<.55?-phase*.12:phase<1?-.066+(phase-.55)*.46:(2-phase)*.14)*h
  g.translate(Math.cos(o.face)*reach,Math.sin(o.face)*reach*.65)
  g.rotate(side*(phase<.6?-.06:.04)*Math.sin(phase*Math.PI*.5))
 }
 if(side<0)g.scale(-1,1)
 const back=Math.sin(o.face)<-.66
 const gait=Math.floor((clock+o.x)*(o.model==='moth'?7:5))%2
 const col=lunging?(phase<.57?1:phase<1.62?3:2):o.moving&&back?4:o.moving||o.model==='moth'?1+gait:0
 // Preserve the reach of the weapon and the species' consistent foot anchor.
 frame(n,r,col,h,frames[n][r][0][3])
 if(lunging&&phase<1)glow(0,-h*.55,h*.51,o.model==='azure'?'#75eeff':'#ff7b24',.16*phase)
}

