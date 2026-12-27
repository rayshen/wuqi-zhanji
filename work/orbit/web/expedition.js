'use strict'
// Keep activity records separate from world bosses, including their respawn clocks.
let runArea=null
function newJourney(){
 return {trails:{},tickets:3,maps:2,stones:0,album:{},miss:{},house:{},tracks:{},bestGate:0,bestGuard:0,cache:null,finds:0,escrow:null}
}
const relics=[null,
 ['镇魂铜铃',5,'对不死系增伤 25%'],['碧蛇毒牙',14,'绿毒伤害提高 45%'],['金甲命珠',15,'受到的近身伤害降低 12%'],
 ['守陵古玺',17,'物防上下限提高 20%'],['饮血红莲',4,'吸血增加 6%'],['潮生月螺',5,'每次命中回蓝 4 点'],
 ['奔雷狼牙',14,'暴击率增加 8%'],['金牛战勋',4,'生命上限提高 12%'],['焚天逆鳞',15,'免疫吸蓝，火龙对你伤害降低 25%'],
 ['冰魄寒晶',14,'免疫冰缓'],['藏锋剑穗',5,'隔位刺杀伤害提高 30%'],['白虎月符',15,'幸运增加 2 点'],
 ['渡魂鬼面',4,'魔御上下限提高 25%'],['天外陨心',14,'对首领增伤 12%'],['龙骨坠',5,'召唤物伤害提高 35%'],
 ['幻星罗盘',17,'暴击伤害提高 30%'],['万剑令',15,'命中三格外目标增伤 14%'],['镇狱军印',17,'生命低于四成时减伤 20%'],
 ['黑龙心炎',14,'满血时直接攻击增伤 16%'],['六道修罗章',4,'对半血以下敌人增伤 18%']
].map(v=>v&&({name:v[0],s:v[1],text:v[2]}))
function applyRelics(o){
 const set=o.relicIds=new Set(o.gear.filter(e=>usable(e)?.relic).map(e=>e.relic))
 if(set.has(4))o.stats[3]=o.stats[3].map(n=>Math.round(n*1.2))
 if(set.has(5))o.drain+=.06
 if(set.has(7))o.crit+=.08
 if(set.has(8))o.max=Math.round(o.max*1.12)
 if(set.has(12))o.luck=Math.min(9,o.luck+2)
 if(set.has(13))o.stats[4]=o.stats[4].map(n=>Math.round(n*1.25))
}
function relicDamage(o,src,damage,crit,toxic,magic){
 const has=id=>hero.relicIds.has(id)
 if(o===hero){
  if(has(3)&&tiles(src,o)===1&&!toxic)damage*=.88
  if(has(9)&&src.model==='red')damage*=.75
  if(has(18)&&hero.hp<hero.max*.4)damage*=.8
  if(src.mob){
   const range=tiles(src,o)
   if(has(22)&&hero.protect>time&&range===1&&!magic&&!toxic)damage*=.88
   if(has(24)&&mobs.filter(m=>m.hp&&tiles(m,o)<=3).length>=3)damage*=.90
   if(has(33)&&hero.slow>time)damage*=.80
   if(has(43)&&hero.hp<hero.max*.30&&magic)damage*=.82
   if(has(47)&&range<=2&&src.boss)damage*=.90
   if(has(48)&&range>=4)damage*=.88
  }
 }else if(src===hero){
  if(toxic&&has(2))damage*=1.45
  if(o.mob){
   if(has(26)&&o.slow>time)damage*=1.18
   if(has(30)&&crit&&hero.hp>hero.max/2)damage*=1.16
   if(has(34)&&toxic&&o.red>time)damage*=1.30
   if(has(40)&&crit&&(o.elite||o.shade))damage*=1.2
   if(has(44)&&o.exposed>time)damage*=1.20
   if(has(45)&&o.hp===o.max)damage*=1.35
  }
  if(has(1)&&isDeadType(o))damage*=1.25
  if(has(14)&&o.boss)damage*=1.12
  if(has(16)&&crit)damage*=1.3
  if(has(17)&&tiles(o,src)>3)damage*=1.14
  if(has(19)&&hero.hp===hero.max&&!toxic)damage*=1.16
  if(has(20)&&o.hp<o.max*.5)damage*=1.18
  if(has(6)&&!toxic)hero.mp=Math.min(hero.mpMax,hero.mp+4)
 }else if(src.pet){
  if(has(15))damage*=1.35
  if(has(27)&&o.mob&&o.poison>time)damage*=1.3
 }else if(src.spirit&&src.owner===hero&&has(50)&&o.mob&&o.hp<o.max/2)damage*=1.25
 return damage
}
function wildReward(m){
 const j=hero.journey,id=zone.id
 if(m.summon||m.tomb||runArea)return
 if(m.boss||m.elite||Math.random()<.015){
  if(grantStock('ticket'))log('拾得天关灵符 ×1','#f1cd73')
 }
 if(m.elite||m.boss&&Math.random()<.35||Math.random()<.008){
  if(grantStock('map'))log('拾得藏宝图 ×1','#83e7fa')
 }
 // Only the authentic regional boss can produce this item.
 if(!bossGround()||runArea||!m.boss||m.summon||m.tomb||m.secret||m.name!==zone.boss||m.region!==id)return
 bountyKill(zone);artifactRoll(id)
 if(id===54&&m.future)ascent().future=true
 j.miss[id]=(j.miss[id]||0)+1
 if(j.miss[id]<mercy(zone)&&Math.random()>=relicChance(zone))return
 const e={...item(relics[id].s,calcTier(zone),23+rand(7)),relic:id,lock:true}
 dropAt(m,e,0,4)
 j.miss[id]=0;j.album[id]=(j.album[id]||0)+1
 note('专属掉落 · '+titleOf(e));log('【专属】'+m.name+' 掉落 '+titleOf(e),'#ffe461')
}
function advanceRelic(){
 const e=hero.gear[gearSlot],j=hero.journey
 if(!e?.relic||e.t>=11||j.stones<3||setTier(hero.gear,2)<=e.t)return
 j.stones-=3;e.t++;updateGearStats();nextUpgrade();persist();cue('gear');note('专属升阶 · '+tiers[e.t]+' · '+titleOf(e))
}
// A treasure is generated at a reachable room in a level-appropriate region.
// Old activities are side routes, always below the current frontier.
const expeditionRank=()=>hero.lv<300?0:hero.lv>=400&&signsKnown()===12?2:1
const expeditionTier=()=>['','归墟','星宫'][expeditionRank()]
function sideGear(origin,rank=expeditionRank(),slot=rand(slots.length),rare=false){
 const e=highModel(slot,rank===2?(rare?5:4):(rare?1:0),1+rand(2),10+rand(10))
 if(rare)e.tide=rand(3)
 e.source=origin
 return e
}
function sidePrize(origin,k,chance,rare=false){
 if(!expeditionRank())return
 if(k)winExpedition(k)
 if(Math.random()>=chance)return
 const e=sideGear(origin,expeditionRank(),rand(slots.length),rare)
 if(!collect({e,beam:true},true,true))hero.unclaimed.push(e)
 log('【'+origin+'】'+titleOf(e)+' · '+gearLevel(e)+' 级','#ffda75')
}
function eligibleZone(){
 let id=1
 while(id<20&&zones[id+1]?.lv<=hero.lv)id++
 return id
}
function uncoverMap(){
 const j=hero.journey
 if(j.cache||!j.maps||runArea)return
 const id=pick(rankedAreas.filter(z=>!lockedLand(z)&&z.lv<=hero.lv).slice(-4)).id
 j.maps--;j.cache={id,roll:rand(100000),dug:false,rank:expeditionRank()}
 persist();travel(id)
}
function showCacheSite(){
 const c=hero.journey.cache
 if(c?.id!==zone.id)return
 // Relocating a live boss must not move an already revealed cache.
 if(!c.pos||!openAt(tx(c.pos),ty(c.pos))||!route(field.entry,c.pos,0,false,true)){
  const valid=field.rooms.filter(r=>tiles(r,field.entry)>20&&!field.points.some(p=>tiles(r,p)<7)
   &&!field.nests?.some(p=>tiles(r,p)<12)&&(!field.burrow||tiles(field.burrow,r)>8))
  const p=valid[c.roll%valid.length]||field.rooms[1]
  c.pos=square(p)
 }
 if(c.dug)spawnKeeper()
}
function nearCache(){
 const c=hero.journey.cache
 return c&&zone.id===c.id&&layer===0&&c.pos?c:null
}
function cacheDirection(c){
 const dx=tx(c.pos)-tx(hero),dy=ty(c.pos)-ty(hero)
 return tiles(hero,c.pos)<=2?'挖宝':(dx>1?'东':dx<-1?'西':'')+(dy<-1?'北':dy>1?'南':'')+' '+tiles(hero,c.pos)+'格'
}
function excavate(){
 const c=nearCache()
 if(!c)return
 if(c.dug){
  const m=mobs.find(m=>m.tomb&&m.hp)
  if(m&&tiles(m,hero)<=12)lockOn(m,true)
  else navigate(c.pos)
  return
 }
 if(tiles(hero,c.pos)>2||!visibleLine(hero,c.pos))return show('local')
 auto=false;stopAttack();goal=null
 if(c.roll%3===0){winCache(c.pos);return}
 c.dug=true;spawnKeeper();persist();note('守宝人现身，击败他取回宝藏')
}
function spawnKeeper(){
 const p=nearCache().pos,m=spawn(0,p.x,p.y)
 m.tomb=m.elite=true;m.name='守宝人';m.model=zone.id%3
 m.hp=m.max=Math.ceil(m.max*3.2);m.atk=Math.round(m.atk*1.25);m.lv=frontLevel(zone)+1
}
function winCache(m){
 const j=hero.journey
 if(!j.cache)return
 const rank=j.cache.rank
 j.cache=null;j.finds++;hero.gold+=500+100*zone.rank;addIron(3);grantStock('soul');gainBook(2)
 if(m.tomb)hero.kills++
 if(rank)sidePrize('寻龙探宝',m.tomb?10:6,m.tomb?.60:.22,m.tomb)
 for(let i=0;i<3;i++)dropAt(m,{...item(rand(slots.length),Math.min(9,zone.t),i?rand(15):22),source:'寻宝 · '+zone.name},i,3)
 effect('rise',m,'#ffde60',1,80);cue('drop');note('掘得宝藏 · 黑铁 +3　魂石 +1　残卷 +2');persist()
}
function revisitMap(){
 const c=hero.journey.cache
 if(!c)return
 if(!nearCache())travel(c.id)
 show('local')
}
// Solo and party fights share the same attack, defense and collision code as the world.
const gates=[
 ['山门试锋','guard','铁甲巡卒',4,'震地',65],
 ['蛛窟围杀','spider','毒蛛',6,'毒潭',65],
 ['雷狱双卫','wolf','雷牙兽',3,'天雷 召卫',75],
 ['断魂雷阵','ghost','索魂使',5,'冰封 毒潭',80],
 ['焚天神将','lord','镇关神将',3,'狂斩 火雨 突袭',95]
]
const gateTactics=['清除巡卒','小心蛛群围攻','先斩两翼，破除护阵','十字雷阵，斜走两格','火阵锁地，走出红格']
function wardCount(){
 return mobs.filter(a=>a.hp&&a.ward).length
}
function gatePattern(r){
 const boss=mobs.find(a=>a.boss&&a.hp)
 if(!boss){r.mark=null;return}
 if(!r.mark&&time>=r.nextMark){
  const cross=r.stage===4
  const cells=[]
  // Commit to a snapshot. The same cells feed the telegraph and hit test.
  for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
   if(cross?Math.min(Math.abs(x),Math.abs(y))>1:Math.max(Math.abs(x),Math.abs(y))>2)continue
   const p=atDir(hero,[x,y])
   if(openAt(tx(p),ty(p)))cells.push(p)
  }
  r.mark={cells,until:time+2.4,cross,center:square(hero)}
  r.nextMark=time+(cross?6.5:5.3)
 }
 if(r.mark&&time>=r.mark.until){
  const {cells,cross,center}=r.mark;r.mark=null
  effect(cross?'bolt':'flare',center,cross?'#c59aff':'#ff6f1f',.63,114)
  for(const a of livingTeam()){
   if(cells.some(p=>keyOf(p)===keyOf(a)))hurt(a,a.max*(cross?.39:.59),boss,true,false,'magic')
   else if(a===hero)label(a,'避开阵法','#97ffb6')
  }
 }
}
function gatePrize(stage){
 return {pages:stage+Math.floor(stage/2),stones:Math.floor(stage/2),frags:stage*3,gear:stage>=3?stage===5?2:1:0}
}
function startGate(next=false){
 const j=hero.journey
 if(next){
  if(!runArea?.cleared||layer!==4||runArea.stage>=5)return
 }else{
  if(!j.tickets||j.escrow||runArea)return
  j.tickets--
 }
 const stage=next?runArea.stage+1:1,id=next?zone.id:eligibleZone()
 const rank=next?runArea.rank:expeditionRank()
 // Each successful round upgrades a single unclaimed chest. Another attempt risks one rank.
 j.escrow=stage>2?{id,stage:stage-2,rank}:null
 const r={stage,rank,title:'天关 · '+gates[stage-1][0],limit:gates[stage-1][5],cleared:false}
 travel(id,4,'',r)
}
function finishGate(won){
 const r=runArea
 if(layer!==4||r.cleared||r.failed)return
 auto=false;stopAttack();goal=null
 if(won){
  r.cleared=true
  hero.journey.bestGate=Math.max(hero.journey.bestGate,r.stage)
  hero.journey.escrow={id:zone.id,stage:r.stage,rank:r.rank}
  effect('rise',hero,'#ffca56',1,95);cue('drop')
 }else r.failed=true
 persist();show('gatePrize')
}
function takePrize(choice){
 const j=hero.journey,v=j.escrow
 if(!v||layer===4&&!runArea.cleared&&!runArea.failed)return
 j.escrow=null
 const p=gatePrize(v.stage),z=zones[v.id]
 grantStock('crystal',p.frags);grantStock('soul',p.stones)
 if(choice===0)gainBook(p.pages*2)
 else if(choice===1){addIron(p.pages*2);gainBook(p.pages)}
 else{if(hero.lv<300)grantXp(600*v.stage);else winExpedition(3*v.stage);gainBook(p.pages)}
 const loot=Array.from({length:p.gear},()=>imprint({...item(rand(slots.length),Math.min(9,z.t),21+rand(6)),source:'天关 · 第'+v.stage+'关'},zones[20]))
 if(v.rank&&v.stage>=3){
  winExpedition(v.stage*2)
  loot[0]=sideGear('闯天关 · 第'+v.stage+'关',v.rank,rand(slots.length),v.stage===5)
 }
 for(const e of loot)if(!collect({e,beam:true},true,true))hero.unclaimed.push(e)
 if(layer===4)travel(0)
 else closePanel()
 persist();cue('drop');note('天关封赏已领 · '+v.stage+' 阶宝箱')
}
function gateSpawn(){
 const r=runArea,[,model,name,count,pattern]=gates[r.stage-1]
 r.until=time+r.limit;r.nextMark=time+2.8
 for(let i=0;i<count;i++){
  const p=atDir(field.entry,[[0,-6],[-5,-3],[5,-3],[3,-6],[-3,-6],[-4,2]][i])
  const boss=i===0&&r.stage>=3
  const m=spawn(i,p.x,p.y,boss)
  m.model=model;m.name=boss?name+'统领':name;m.pattern=pattern.split(' ');m.trial=true
  if(r.stage===3&&!boss){m.name=i===1?'左护卫':'右护卫';m.ward=true}
  if(r.stage===5&&boss)m.name=name
  m.hp=m.max=Math.ceil(m.max*(boss?[0,0,0,.47,.65,1.02][r.stage]:.84))
  m.atk=Math.round(m.atk*(boss?.86:.93));m.awake=true
  if(r.rank){
   m.lv=(r.rank===2?400:300)+r.stage*10
   m.max=m.hp=Math.ceil(m.max*(r.rank===2?1.85:1.20))
   m.atk=Math.round(m.atk*(r.rank===2?1.12:1))
  }
 }
 log('天关第 '+r.stage+' 关 · 清除 '+count+' 名守卫','#ffd890')
}
const lodges=[
 ['百兽庭', [1,2,3,4],0,'guard'],
 ['寒焰台', [7,8,9,10],5,'ice'],
 ['星罗殿', [11,12,13,14],3,'lord'],
 ['修罗狱', [15,17,18,19],6,'black']
]
// The four seals are optional. The other twenty fights stay available
// independently, including two rooted encounters directly west and east.
const houseLabel=['西北','东北','西南','东南','北坛']
const fixedLords=[['血棘母巢','stone','地刺','spines'],['沉渊毒蛟','azure','毒息','venom']]
const lodgeLive=i=>mobs.find(m=>m.lair===i&&m.hp)
const lodgeIndex=i=>i===4?'王':String(i<4?i+1:i).padStart(2,'0')
function lodgeField(box){
 const {tier,ids}=runArea,random=rng(field.seed+137),cx=80,cy=105
 const spots=[[0,0],[4,0],[0,4],[4,4],[2,-1],[1,2],[3,2]]
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  if(i===2&&j===2||spots.some(([a,b])=>a===i&&b===j))continue
  spots.push([i,j])
 }
 const pool=zones.slice(1,37).filter(z=>!ids.includes(z.id)&&z.id!==20)
 field.entry=cellAt(cx,cy)
 runArea.hunted=new Set()
 field.lairAt=new Uint8Array(field.w*field.h)
 // Roads between the courts give players a way past each territorial boss.
 for(let i=1;i<=4;i++){
  box(i*32,cy,2,64)
  box(cx,30+i*30,68,2)
 }
 // Two bypasses join the altar above the northern guard's full leash.
 box(cx,30,18,2)
 for(const x of [cx-16,cx+16])box(x,38,2,9)
 box(cx,cy,14,14);box(cx,cy,18,2);box(cx,cy,2,18)
 for(const [i,[col,row]] of spots.entries()){
  const x=16+32*col+random(5)-2,y=45+30*row+random(5)-2
  const q=cellAt(x,y),altar=i===4,root=fixedLords[i-5]
  const z=zones[ids[altar?3:i%4]]
  const type=i<5?z:pool.splice(random(pool.length),1)[0]
  const name=altar?'镇阁兽王':root?root[0]:'影·'+type.boss
  const site=addSite(altar?'altar':'nest',name,q,altar?12:9)
  Object.assign(site,{lair:i,region:z.id,shape:type.id,root:root?.[3]})
  const wide=11+random(3),deep=11+random(2)
  for(let v=-deep;v<=deep;v++){
   const edge=Math.max(0,Math.abs(v)-8)
   box(x,y+v,wide-Math.ceil(edge*(1+tier%2*.5)),0)
  }
  if(altar)box(x,y+11,2,9)
  else{
   box(x+(col===0?8:col===4?-8:0),y,col===0||col===4?12:19,2)
   box(x,y+(row===0?8:row===4?-8:0),2,row===0||row===4?11:18)
  }
  for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)field.lairAt[pathKey(x+a,y+b)]=i+1
 }
}
function startLodge(tier){
 if(!lodges[tier]||runArea&&layer!==5)return
 const [name,ids]=lodges[tier]
 travel(ids[0],5,'',{title:name,tier,ids,rank:tier===3?expeditionRank():0})
}
function houseLeft(i){
 const k=runArea.tier+'-'+i
 return Math.ceil(Math.max(0,(hero.journey.house[k]||0)-Date.now())/1000)
}
function houseMarks(){
 return hero.journey.tracks[runArea.tier]||0
}
function lodgeSpawn(site){
 const r=runArea,i=site.lair,final=i===4
 if(final&&houseMarks()!==15||houseLeft(i)||lodgeLive(i)||occupied(site))return
 const z=zones[site.region],shape=zones[site.shape],root=fixedLords[i-5]
 const m=spawn(0,site.x,site.y,true,false,false,{...z,model:root?root[1]:final?lodges[r.tier][3]:shape.model})
 m.lair=i;m.name=site.name;m.root=site.root
 m.pattern=final?['震地','天雷','暴怒','火雨']:shape.pattern.map(s=>s==='召卫'?'落石':s)
 m.hp=m.max=Math.ceil(m.max*(final?1.23:m.root?.93:i<4?.78:.66))
 m.atk=Math.round(m.atk*(final?1:m.root?.9:.8))
 if(r.rank){
  m.lv=(r.rank===2?400:300)+(final?70:i<4||m.root?40:20)
  m.hp=m.max=Math.max(m.max,Math.round((final?260000:i<4||m.root?128000:76000)*(r.rank===2?1.42:1)))
  m.atk=Math.max(m.atk,(final?1360:i<4||m.root?1040:850)+(r.rank===2?190:0))
 }
 if(final)log('四印齐聚，北坛镇阁兽王现身。','#ffcf53')
}
function refreshLodge(){
 for(const s of field.points)if(s.lair!=null)lodgeSpawn(s)
}
function patrolLodge(){
 const live=mobs.filter(m=>m.hp&&m.lair!=null&&!m.returning&&!m.lostAt)
 // Fast respawns must not trap slower builds on one side of the map.
 const visited=runArea.hunted
 const fresh=live.filter(m=>!visited.has(m.lair))
 if(!fresh.length)visited.clear()
 return live.find(m=>m.lair===4)||nearest(fresh.length?fresh:live)
}
function rewardLodge(m){
 const r=runArea,j=hero.journey,i=m.lair,final=i===4,z=zones[m.region]
 r.hunted.add(i)
 const seconds=final?110:i<4?50+i*5:m.root?90:60+(i%5)*5
 j.house[r.tier+'-'+i]=Date.now()+1000*seconds
 if(final)j.tracks[r.tier]=0
 else if(i<4)j.tracks[r.tier]=houseMarks()|(1<<i)
 const stones=final?4:i<4||m.root?1:0
 grantStock('soul',stones);grantStock('crystal',final?8:m.root?4:2)
 if(final){grantStock('ticket',2);grantStock('map')}
 if(r.rank)winExpedition(final?24:i<4||m.root?7:2)
 const n=final?6:m.root?4:i<4?3:2
 for(let a=0;a<n;a++){
  const slot=!a&&m.root?(m.root==='spines'?pick([1,3,9,12]):pick([2,5,6,11])):rand(slots.length)
  const t=Math.min(9,Math.max(0,z.t-(a?rand(2):0)))
  const roll=a?rand(15):final?24:m.root?18+rand(7):i<4?16:10+rand(11)
  const frontier=r.rank&&!a&&(final||Math.random()<(m.root||i<4?.32:.08))
  const e=frontier?sideGear(r.title,r.rank,slot,final):item(slot,t,roll)
  e.source=r.title+' · '+m.name
  dropAt(m,e,a,n)
 }
 const altar=houseLeft(4)?'北坛兽王 '+houseLeft(4)+' 秒后重生':'北坛已开启'
 const msg=final?'兽王伏诛 · 魂石 +4　灵符 +2　藏宝图 +1':i<4?m.name+' · 魂石 +1　'+(houseMarks()===15?altar:'已得'+houseLabel[i]+'印'):m.name+' 伏诛 · '+seconds+' 秒后重生'
 if(i<5||m.root)note(msg)
 log(msg,'#ffcf79');cue('drop');persist()
}
function rewardTrial(m){
 hero.kills++
 if(m.summon)return
 grantXp(12+zone.id*2);hero.gold+=30+zone.id*5
 if(layer===5&&m.lair!=null)rewardLodge(m)
}
function spawnTrial(){
 if(layer===4)return gateSpawn()
 refreshLodge()
 log('二十四处各守一王。西有血棘，东有毒蛟。点小地图选敌。','#ffd890')
}
function updateTrial(){
 if(layer===4&&!runArea.failed&&!runArea.cleared){
  if(!mobs.some(a=>a.hp))finishGate(true)
  else if(time>=runArea.until)finishGate(false)
  else if(runArea.stage>=4)gatePattern(runArea)
 }
}
function buildTrialField(l){
 const gate=l===4,w=gate?32:161,h=gate?30:181
 W=w*CW;H=h*CH
 field={w,h,seed:5371+(gate?0:runArea.tier),theme:gate?1:lodges[runArea.tier][2],
  floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 const box=(x,y,a,b)=>{
  for(let k=x-a;k<=x+a;k++)for(let j=y-b;j<=y+b;j++)field.floor[pathKey(k,j)]=1
 }
 if(gate){box(16,16,12,10);field.entry=cellAt(16,19);return}
 lodgeField(box)
}
function interactTrial(s){
 if(s.type==='nest'||s.type==='altar'){
  const m=mobs.find(a=>a.lair===s.lair&&a.hp)
  if(m)lockOn(m,auto)
  else if(houseLeft(s.lair))note('还有 '+houseLeft(s.lair)+' 秒刷新')
  else if(s.lair===4&&houseMarks()!==15)note('尚未集齐四方印')
  else note(occupied(s)?'巢穴被占，请让开一格':'首领即将重生')
 }else if(s.type==='returnCity')travel(0)
 else if(s.type==='cache')excavate()
}

// Pursuit, attack range, and the radius around a nest are separate limits.
function leash(m){
 if(m.trail)return m.root?10:21
 if(inMarch()||inFair()||inTale()||inOracle())return 65
 if(layer===4)return 32
 if(m.lair!=null)return 9
 return m.boss?denReach(zones[m.region]||zone):m.elite?10:['wolf','tiger','snake'].includes(m.model)?15:['seer','moth','azure'].includes(m.model)?9:12
}
function turnHome(m){
 m.contributors=null;m.awake=false;m.returning=true;m.pursuit=(m.pursuit||0)+1
 if(m.future){m.frost=0;m.covered=false;m.phase=0;m.epoch++;m.images=[]}
 m.wardStart=null;m.openUntil=0
 m.guardUntil=m.exposed=m.busy=m.stun=m.slow=m.red=m.poison=m.trap=m.rage=0
 for(const a of mobs)if(a.master===m&&a.hp){unclaim(a);a.hp=0;a.dead=time;a.respawn=time+1}
 m.roseAt=null;m.strike=-10;m.path=null;m.tryAt=0;m.returnAt=time;m.lostAt=0
 hazards=hazards.filter(a=>a.source!==m)
 if(target===m)stopAttack()
 if(m.boss||m.elite)label(m,'回巢','#9ce5ff')
}
function goHome(m,dt){
 if(tiles(m,m.home)>0&&time-m.returnAt<7){
  walk(m,m.home,dt,193);return
 }
 if(tiles(m,m.home)>0)relocate(m,m.home)
 if(m.wildLord&&field.vent){m.chilled=false;m.brittle=0}
 if(field.platforms&&m.boss){m.openStar=0;m.shiftCount=0;field.shift=null}
 m.returning=false;m.hp=m.max;m.cool=time+2;m.ready=time+.7;m.busy=0
 m.path=null;m.blocked=0;m.tryAt=0
}
function refreshPursuit(m,dt){
 // Hiding pauses the mirror's targeting, but cannot reset its split phases.
 if(!m.hp||m.image&&!m.future)return
 if(m.returning){goHome(m,dt);return}
 if(!m.awake)return
 const radius=leash(m)
 const lost=tiles(m,m.home)>radius||
  !prey(m).some(a=>!(a.hide>time)&&tiles(a,m)<=radius&&tiles(a,m.home)<=radius)
 if(!lost){m.lostAt=0;return}
 if(!m.lostAt)m.lostAt=time
 if(time-m.lostAt>.55)turnHome(m)
}

