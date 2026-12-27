'use strict'
// Optional landmarks in the existing overworld. Only finished hunts and the
// next local drop are saved. A half-finished fight never becomes a daily task.
const trailSites={
 13:['引魂灯渡','tide',15],14:['陨铁天坑','forge',1],15:['龙髓虫床','brood',7],
 16:['照影台','twins',2],17:['断剑擂','duel',0],18:['破旗谷','brood',8],
 19:['熔金池','forge',1],30:['双生玉匣','twins',2],31:['试剑崖','duel',0],
 32:['帝陵石狮','seal',9],33:['裂冰潭','tide',12],34:['断魂碑','seal',4],
 35:['斩令台','seal',17],36:['断链擂','duel',0],37:['倒生虫巢','brood',8],
 38:['溺船礁','tide',3],39:['真假铺','twins',2],40:['落雷铁砧','forge',1],
 41:['封字碑','seal',13],42:['渡口刀擂','duel',0],43:['时砂蚁穴','brood',7],
 44:['截雨台','seal',14],45:['鲸落寒潭','tide',12],46:['双星池','twins',2],
 47:['裂潮铁砧','forge',1],48:['悬索擂','duel',0],49:['镇潮碑','seal',3],
 50:['啸月狼穴','brood',8],51:['日月双璧','twins',2],52:['折戟擂','duel',0],
 53:['烛龙铁砧','forge',1],54:['镇命碑','seal',17]
}
const trailRecord=(z=zone)=>hero.journey.trails[z.id]
const trailLeft=(z=zone)=>Math.max(0,Math.ceil(((trailRecord(z)?.until||0)-Date.now())/1000))
const trailMark=(z=zone)=>trailRecord(z)?.mark
const trailPart=mark=>mark.style==null?partName(mark.s):traits[mark.style].split(' ')[0]+'兵器'
function trailTide(z){
 const cycle=trailRecord(z)?.round||0
 // All six traits can eventually roll with each of the three tides.
 const offset=trailSites[z.id][1]==='duel'?Math.floor(cycle/3):0
 return z.land>=3?(z.id+cycle+offset)%3:null
}
const trailLoot=z=>({
 duel:'特性兵器',twins:'戒指 / 手镯',brood:'腰带 / 靴子',forge:'衣甲 / 盾牌'
}[trailSites[z.id][1]]||partName(trailSites[z.id][2]))
function trailChoice(z,n){
 const [,kind,slot]=trailSites[z.id]
 if(kind==='duel'){
  const cycle=trailRecord(z)?.round||0
  return {s:0,style:(z.id-1+cycle*2+n)%6}
 }
 return {s:kind==='twins'?n?6:2:kind==='forge'?n?12:1:kind==='brood'&&n?15-slot:slot}
}
// Take a short detour from the real entrance-to-hall route. Going through
// a hunt must never teleport the fastest players past the rest of the map.
function plantTrail(carve){
 const entry=trailSites[zone.id]
 if(!entry||layer!==0)return
 const [name,kind]=entry
 const road=route(field.entry,point('hall'),1,false,true)
 let best=Infinity,p,link
 for(let i=0;i<road.length;i++){
  const a=road[i]
  if(tiles(a,field.entry)<16||tiles(a,point('hall'))<16)continue
  for(const dir of dirs){
   const b=atDir(a,dir,10)
   if(tx(b)<12||tx(b)>=field.w-12||ty(b)<11||ty(b)>=field.h-11||
    field.points.some(s=>tiles(b,s)<11)||field.nests?.some(p=>tiles(b,p)<19)||tiles(b,field.entry)<18)continue
   const score=Math.abs(i/road.length-.55)*40+Math.abs(Math.min(...road.map(v=>tiles(v,b)))-10)
   if(score<best){best=score;p=b;link=a}
  }
 }
 if(!p)return
 const long=kind==='duel'||kind==='seal'
 carve(tx(p),ty(p),long?11:9,kind==='brood'?10:8,long)
 const dir=vector(p,link)
 for(let i=0;i<10;i++)carve(tx(p)+dir[0]*i,ty(p)+dir[1]*i,2,2,true)
 const site=addSite('trail',name,p,0)
 field.trail={site,kind}
}
// The blue passage remains traversable end to end. A shorter approach near
// the warden and a temporary way out remove the long second crossing.
function guardApproach(f,carve){
 if(!trailSites[zone.id]||layer!==1)return
 const path=route(f.entry,f.elite,0,false,true)
 const p=path?.[Math.min(23,path.length-1)]
 if(!p)return
 f.entry=p
 const x=clamp(tx(p),6,f.w-7),y=clamp(ty(p),6,f.h-7)
 carve(x,y,5,5,true)
 const exit=point('out')
 Object.assign(exit,cellAt(x+(x<tx(f.elite)?-4:4),y))
}
function openGuardRoad(){
 if(!trailSites[zone.id]||layer!==1||field.shortcut)return
 const pos=dirs.map(d=>atDir(field.elite,d,3)).find(p=>openAt(tx(p),ty(p))&&
  !field.points.some(a=>tiles(a,p)<2)&&visibleLine(field.elite,p))
 if(!pos)return
 const gate=addSite('hall','守将密道',pos,2)
 gate.shortcut=true;field.shortcut=gate
}
function pathToTrail(){
 const t=field.trail
 if(!t)return
 if(t.active){
  if(t.cooling)return show('trail')
  if(!auto||target&&!attacking){
   auto=true;goal=null
   if(target?.hp&&target.trail)lockOn(target,true)
   else trailAuto()
   return
  }
  return show('local')
 }
 if(trailLeft())return t.cleared?navigate(point('hall'),point('hall')):show('local')
 if(tiles(hero,t.site)<=2)return enterTrail(t.site)
 navigate(t.site,t.site)
}
function enterTrail(s){
 const t=field.trail
 if(!t||s!==t.site||tiles(hero,s)>2||t.active)return
 if(t.cleared&&trailLeft())return navigate(point('hall'),point('hall'))
 if(trailLeft())return note('此地休整中 · '+trailLeft()+' 秒后再来')
 show('trail')
}
function trailMob(t,name,model,dx,dy,hp,power){
 const p=atDir(t.site,[dx,dy])
 const m=spawn(0,p.x,p.y)
 m.name=name;m.model=model;m.trail=true;m.elite=true;m.awake=true
 m.hp=m.max=Math.round(m.max*hp)
 m.atk=Math.round(m.atk*power);m.lv=frontLevel(zone)+1
 m.arrival=time+.35
 effect('rise',m,'#ff9d38',.6,56)
 return m
}
const trailFoes=()=>mobs.filter(m=>m.trail&&m.hp)
function lureTrail(t){
 const p=atDir(t.plate,[1,0])
 navigate(p,null,true);t.luring=true
}
function beginTrail(choice=0){
 const t=field.trail
 if(!t||view!=='trail'||t.active||tiles(hero,t.site)>2||trailLeft()||!hero.hp)return
 closePanel();stopAttack();goal=null;pk=false;auto=true
 field.trail={site:t.site,kind:t.kind}
 return startTrail(field.trail,choice)
}
function startTrail(t,choice){
 Object.assign(t,{active:true,choice,perfect:true,start:time})
 if(t.kind==='duel'){
  const a=trailMob(t,choice?'游剑客':'铁衣剑客',choice?1:0,choice?6:-5,0,choice?3.5:4,1.38)
  if(choice){t.blink=time+2.3;t.shadow=atDir(t.site,[-1,0],4)}
  else {a.armor=.52;a.ironGuard=true}
  t.lead=a
 }else if(t.kind==='twins'){
  for(const i of [0,1]){
   const m=trailMob(t,i?'月魄 · 镯':'日魂 · 戒',i?'ghost':'seer',i?4:-4,0,1.85,.86)
   m.twin=i
   if(i===choice)t.lead=m
  }
 }else if(t.kind==='brood'){
  t.wave=0;t.next=time+.25;t.pack=0
  if(!choice)spawnLeader(t)
 }else if(t.kind==='seal'){
  t.lead=trailMob(t,'镇碑卫','bull',-7,0,3.6,1.37)
  t.lead.armor=.66;t.lead.guardPlate=true
  t.plate=atDir(t.site,[3,0]);t.broken=false
 }else{
  const iron=t.kind==='forge'
  const m=trailMob(t,iron?'熔铁地魁':'寒潭毒蛟',iron?'stone':'azure',-5,0,5,1.85)
  m.root=iron?'spines':'venom';t.lead=m
 }
 if(t.lead)lockOn(t.lead,true)
 log('【'+t.site.name+'】'+trailHint(t),'#ffdc79')
}
function spawnLeader(t){
 t.lead=trailMob(t,zone.id===50?'啸月狼王':zone.id===18?'黑旗都尉':'育巢母兽',zone.adds[0],0,-5,3.25,1)
}
function trailHint(t){
 switch(t.kind){
  case 'duel':{
   const left=Math.ceil(t.start+(t.choice?12:13)-time)
   const move=t.counter?'已破招':t.choice?'占蓝圈截剑':'收剑时退一格'
   return move+(left>0?' · 上品 '+left+'秒':' · 击杀领宝')
  }
  case 'twins':return t.first==null?'先杀日魂得戒，月魄得镯':t.until<time?'已定部位 · 击杀领宝':'同命破 · '+Math.ceil(t.until-time)+' 秒内再斩'
  case 'brood':return '伏兵 '+t.wave+'/3　已斩 '+t.pack+(t.choice?' · 清三波':(t.wave<2?' · 速斩！':' · 斩首停援'))
  case 'seal':return t.broken?'已破甲 · 斩卫取宝':'点金圈引敌破甲 · '+coords(t.plate)
  case 'forge':return t.cooling?'踏蓝砧取甲 · 金砧取盾':'击破地魁 · 躲地刺'
  case 'tide':return t.perfect?'侧移避毒 · 无伤获加成':'已中毒息 · 仍可取宝'
 }
}
function trailAuto(){
 const t=field.trail
 if(!t?.active||!auto||autoPlayer)return false
 if(t.cooling)return true
 if(!target?.hp||!target.trail){
  const next=nearest(trailFoes())
  if(next)lockOn(next,true)
 }
 return !target?.trail
}
function duelFootwork(t,m){
 if(t.counter||!m.hp)return
 if(t.choice){
  if(t.blink>time||m.stun>time)return
  // Position is committed one tick before the walk clears its goal.
  // Resume a tap on this ring on both success and miss, never a new order.
  if(t.intercept&&(!goal||!tiles(goal,t.shadow))&&!move.x&&!move.y){
   auto=true;lockOn(m,true)
  }
  t.intercept=false
  if(tiles(hero,t.shadow)>1){
   effect('rise',m,'#99dfff',.5,64);relocate(m,t.shadow);m.home=square(m)
   effect('rise',m,'#99dfff',.5,64);label(m,'移形','#a7f5ff')
   t.shadow=atDir(t.site,[tx(m)<tx(t.site)?1:-1,0],4);t.blink=time+4.6
   return
  }
 }else if(!(m.recover>time&&tiles(hero,m)===2&&aligned(hero,m)))return
 t.counter=true;m.stun=time+1.8;m.armor=0
 effect('rise',m,'#81fff6',.72,85)
 label(m,'破招 · 卸甲','#99fce8',true)
}
function trailTick(){
 const t=field.trail
 if(!t?.active)return
 if(!hero.hp||tiles(hero,t.site)>13){
  for(const m of trailFoes()){unclaim(m);m.hp=0;m.dead=time;m.respawn=time+1}
  if(target?.trail)stopAttack()
  if(t.luring)goal=null
  auto=false
  hazards=hazards.filter(h=>!h.source.trail)
  field.trail={site:t.site,kind:t.kind}
  if(hero.hp)note('已离开'+t.site.name+'，可返回重新挑战')
  return
 }
 const m=t.lead
 if(t.kind==='duel')duelFootwork(t,m)
 else if(t.kind==='brood'&&(!m||m.hp)&&t.next<=time&&t.wave<3){
  t.next=time+4.4;t.wave++
  for(let i=0;i<4;i++){
   const [x,y]=dirs[(i*2+t.wave)%8]
   const a=trailMob(t,zone.id===50?'逐月狼':'伏兵',zone.adds[i%zone.adds.length],x*5,y*5,.45,.53)
   a.pack=true
  }
  if(t.choice&&t.wave===3)spawnLeader(t)
 }else if(t.kind==='seal'&&!t.broken&&tiles(m,t.plate)<=1){
  m.armor=0;t.broken=true;m.stun=time+3
  effect('rise',t.plate,'#ffde61',.7,108);label(m,'破甲 · 眩晕','#ffe66c',true)
 }else if(t.kind==='seal'&&t.luring&&!goal&&t.broken){
  auto=true;lockOn(m,true);t.luring=false
 }else if(t.cooling){
  const pick=t.anvils.findIndex(a=>!tiles(hero,a))
  if(pick>=0)finishTrail(t,pick)
 }
}
function trailKill(m){
 const t=field.trail
 if(!t?.active)return
 hero.kills++;quest().small++
 if(t.kind==='twins'){
  if(t.first==null){
   t.first=m.twin;t.until=time+4
   const sister=trailFoes()[0]
   if(sister){sister.rage=t.until;label(sister,'同命 · 四息','#ff8852',true)}
   return
  }
  t.perfect=time<=t.until
  return finishTrail(t,t.first)
 }
 if(t.kind==='brood'){
  if(m.pack)t.pack++
  else t.swift=t.wave<2
  if(!t.lead||trailFoes().length)return
  t.perfect=t.choice?t.pack===12&&time-t.start<=20:t.swift
 }else if(t.kind==='forge'){
  t.cooling=true;auto=false
  t.anvils=[atDir(t.site,[0,-1],4),atDir(t.site,[0,1],4)]
  note('点蓝砧淬衣甲，点金砧铸盾牌');return
 }else if(t.kind==='seal'){
  t.perfect=t.broken
  if(t.broken)hero.seals[zone.id]=Date.now()+300000
 }else if(t.kind==='duel')t.perfect=time-t.start<=(t.choice?12:13)
 finishTrail(t,t.choice)
}
function finishTrail(t,choice){
 if(!t.active||t!==field.trail)return
 const mark=trailChoice(zone,choice),round=(trailRecord()?.round||0)+1
 if((t.perfect||t.counter)&&zone.land>=3)mark.tide=trailTide(zone)
 if(t.counter&&zone.land>=3)mark.selectable=true
 hero.journey.trails[zone.id]={round,until:Date.now()+150000,mark}
 t.active=false;t.cooling=false;t.cleared=true;auto=false
 if(target?.trail)stopAttack()
 const e=item(mark.s,normalFirstTier(zone),t.perfect?25:18+rand(5))
 if(mark.style!=null)e.style=mark.style
 imprint(e,zone)
 if(mark.tide!=null)e.tide=mark.tide
 e.source=zone.name+' · '+t.site.name
 dropAt(hero,e,0,1,null,true)
 if(t.kind==='forge'){
  const ore=t.perfect?[18,20]:[17]
  grantStock('ore',ore)
 }
 if(t.kind==='brood')grantStock('crystal',t.pack*2)
 const msg=trailPart(mark)+'已落地 · '+(mark.selectable?field.wild?'破招成功，小地图选潮纹':'破招成功，殿前可选潮纹':'本图首领首件同部位')
 log('【'+t.site.name+'】'+msg+'，原越阶率不变','#ffdc7e')
 label(hero,t.perfect?'绝佳 · '+trailPart(mark):trailPart(mark),'#ffe15c',true)
 note(msg);persist()
}
// Resolve a single existing roll. Never add a second jackpot, advance pity
// on a substitute enemy, or transfer the mark between zones.
function toggleMark(which){
 const r=trailRecord()
 if(!r?.mark)return
 if(which==='trailToggle')r.paused=!r.paused
 else if(r.mark.selectable){
  if(r.freeTide){r.mark.tide=0;r.freeTide=false}
  else if(r.mark.tide===2)r.freeTide=true
  else r.mark.tide++
 }else r.freeTide=!r.freeTide
 persist()
}
function focusFirst(m,e){
 const r=trailRecord()
 if(!r?.mark||r.paused||runArea||!bossGround()||!m.boss||m.secret||m.summon||m.tomb||m.region!==zone.id||m.name!==zone.boss)return
 e.source=zone.name+' · '+m.name+' · 定向首件'
 delete e.style
 e.s=r.mark.s
 if(r.mark.style!=null)e.style=r.mark.style
 if(!r.freeTide&&e.tide!=null&&r.mark.tide!=null)e.tide=r.mark.tide
 log('【定向】'+zone.boss+' · '+trailPart(r.mark)+'已兑现','#ffe559')
 delete r.mark
 return true
}
