'use strict'
// Map ids are also save keys. Keep the original twenty ids, and use rank for combat scaling.
for(const z of zones)z.rank=z.id
const districtTypes={
 hunt:['练级','小怪经验翻倍，成群出没'],
 iron:['矿场','矿脉密集，守将掉高纯黑铁'],
 jewel:['首饰','守将偏出戒镯，首领出项链'],
 vault:['秘库','击败支路守将，解除殿内封印'],
 blade:['兵冢','人形怪稀疏，首领偏出兵刃'],
 ice:['冰原','首领会冻结脚下，留意落冰']
}
chapters.push('中州旧路','天外秘境');ranges.push([21,27],[28,34])
// area, level, rank, tier, surface, hall, purpose, annex, elite, boss, art, adds, attacks, unique, slot, stat, value
const roadData=[
 ['翠竹谷',118,5,3,2,0,'hunt','青蟒涧','竹林毒手','千年蛇蛟','snake',['spider','snake'],'毒牙 召卫','青竹灵镯',6,2,14],
 ['铜炉矿山',130,6,3,0,1,'iron','荒井','铁面监工','熔岩金刚','stone',['guard','stone'],'震地 落石','赤铁战带',8,3,12],
 ['百鬼夜市',142,7,4,4,3,'jewel','鬼市当铺','夜游鬼使','鬼市判官','ghost',['bone','ghost'],'毒潭 血祭','夜明指环',2,1,16],
 ['黄沙古道',152,8,4,3,1,'blade','古道客栈','青衣刀客','漠北刀王',0,[0,2],'飞剑 震地','漠北玄盔',9,0,17],
 ['盘龙水寨',164,9,5,2,0,'hunt','暗河口','毒牙统领','碧水龙王','centi',['scorpion','snake'],'吐息 召卫','碧波月链',5,4,25],
 ['寒鸦岭',172,10,5,5,2,'ice','冻石巷','白衣祭司','霜羽法王',1,['wolf','ice'],'落冰 冰封 突袭','寒羽法镯',6,1,23],
 ['锁妖古塔',180,10,6,7,3,'vault','塔下密室','噬魂狱卒','锁妖尊者','seer',['vamp','ghost'],'天雷 狂斩','锁魂玉佩',15,2,28],
 ['赤铜地宫',188,11,6,6,1,'iron','旧炉心','龙血匠师','炎甲战将','bull',['guard','red'],'火雨 暴怒','焰心铜印',17,0,27],
 ['白骨林海',194,12,6,2,0,'hunt','乱葬岗','白骨行者','百骨魔帅','bone',['wolf','bone'],'召卫 月蚀','百骨灵靴',7,3,24],
 ['紫宸行宫',202,12,7,4,3,'jewel','玉匣回廊','玉阶卫士','明宸帝·裴衡',2,['ghost',2],'天雷 毒潭 召卫','宸星戒',11,2,32],
 ['天剑绝壁',210,13,7,1,2,'blade','藏锋石室','无名剑侍','魔王·谢烬',0,[0,1,2],'剑雨 飞剑 突袭','孤峰剑坠',5,0,36],
 ['赤焰王陵',222,14,8,6,1,'vault','帝陵偏殿','封门石灵','炎狱魔龙','red',['lord','red'],'火雨 吐息 血祭','赤帝龙勋',4,1,38],
 ['风雪栈道',238,15,9,5,2,'ice','极寒泉眼','寒冰统领','霜牙兽皇','tiger',['ice','wolf'],'突袭 落冰 震地','霜天面甲',13,4,42],
 ['幽都天阙',258,17,9,7,3,'vault','轮回井','忘川使者','幽都鬼帝','asura',['seer','lord'],'月蚀 天雷 血祭 召卫','幽都镇符',15,3,48]
]
for(const row of roadData){
 const [name,lv,rank,t,theme,hall,kind,branch,elite,boss,model,adds,pat,unique,s,index,amount]=row
 const id=zones.length
 zones.push({id,rank,name,lv,t,theme,kind,boss,model,adds,pattern:pat.split(' '),floor:'halls13'+hall})
 annexes.push(branch);elites.push(elite)
 relics.push({name:unique,s,index,amount,icon:baseIcon[s]})
}
const rankedAreas=zones.slice(1).sort((a,b)=>a.lv-b.lv)
const scoutFor=lv=>rankedAreas.filter(z=>z.id<=34&&z.lv<=lv).at(-1)||zones[1]
const rareRate=z=>z.land===5?.21:z.land===4?.15:z.id===20?.055+.02*Math.min(6,Math.floor(((hero?.depth||1)-1)/2)):z.lv<160?0:z.kind==='vault'?.12:z.kind==='blade'?.08:z.lv>=185?.055:z.id===9?.035:.025
const ceiling=z=>Math.min(11,calcTier(z)+(rareRate(z)>0?1:0))
const commonTier=z=>Math.min(z.land>=4?9:7,Math.max(0,z.t-1))
const relicChance=z=>!z.kind?.26:z.kind==='hunt'?.12:z.kind==='vault'?.18:.22
const mercy=z=>z.kind==='hunt'?8:z.kind==='vault'?6:z.kind?5:4
function bossSeconds(z){return 30+z.rank*3}
const fieldGearChance=z=>z.id===11||z.kind==='blade'?1:z.kind==='hunt'?.12:.23
const ordinaryTier=(z,offset)=>Math.max(0,commonTier(z)-offset)
const fireDragonBonus=z=>z.id===9?.2:0
const normalFirstTier=z=>Math.min(10,z.t)
// Only the first item of a normal boss and one field kill. Other rolls,
// hidden bosses, guaranteed relics and training grounds have separate tables.
function gearOdds(z,t,school=0){
 const rare=rareRate(z),alt=fireDragonBonus(z)
 const match=(u,p)=>u===t?p:0
 const boss=match(ceiling(z),rare)+(1-rare)*(match(7,alt)+match(normalFirstTier(z),1-alt))
 const mob=fieldGearChance(z)*(match(ordinaryTier(z,0),.5)+match(ordinaryTier(z,1),.5))
 let bias=1
 if(school===1||school===2)bias=z.land>2||!z.land?.5:z.land===school?.8:.2
 else if(school)bias=Number(school===z.land)
 return {z,boss:boss*bias,mob:mob*bias}
}
function pickGear(z,m,i,first){
 const boss=m.boss,blade=z.kind==='blade',jewel=z.kind==='jewel'
 let t=ordinaryTier(z,rand(2)),s=rand(slots.length),roll=rand(12)
 if(boss){
  t=Math.max(0,z.t-1-rand(2))
  if(!i){
   const rare=Math.random()<rareRate(z)*(m.secret?2:1)
   t=rare?ceiling(z):fireDragonBonus(z)&&Math.random()<fireDragonBonus(z)?7:normalFirstTier(z)
   if(first)s=z.id%2?0:1
   if(blade)s=0
   if(jewel)s=5
   roll=first||m.secret||rare?18+rand(8):10+rand(10)
  }else if(Math.random()<.09){t=Math.min(10,z.t);roll=18+rand(8)}
 }else{
  if(z.id===11||blade)s=pick([0,1,2,4,6,11])
  if(jewel)s=pick([2,5,6,10,11])
  if(m.elite){t=Math.min(z.t,9);roll=16+rand(6)}
  else if(Math.random()<.012)roll=18+rand(5)
 }
 if(z.land>=4&&boss&&i===0&&!jewel&&Math.random()<.32)s=0
 const e=item(s,t,roll)
 if(!s&&(boss?Math.random()<.65:m.elite||z.id===11||blade||Math.random()<.15))e.style=(z.id-1+(m.secret?1:0))%6
 return imprint(e,z,m,i===0)
}
const dropTierName=(z,t)=>z.land>=4&&t>=8?highLevel((z.land-4)*4+t-8)+'级':tiers[t]
function describeZone(z){
 const kind=z.kind?districtTypes[z.kind][1]:z.id===11?'人形剑客稀疏，必掉一件装备':z.id===20?'连续挑战 · 深渊赐福':'首领本尊掉落专属'
 const odds=rareRate(z)
 if(trailSites[z.id]){
  const mark=markText(z)
  const detail=z.kind==='vault'&&!unsealed(z)?'镇印减伤 65%':z.kind==='jewel'?'首件偏项链':z.kind==='blade'?'首件偏武器':z.kind==='iron'?'守将出高纯铁':'专属'
  return `<p class="gold">${z.land>=4?'小怪 '+(z.land===4?'310–320':'350–360')+'　首件 '+(z.land===4?'330 / 340':'370 / 380')+' ('+Math.round(odds*100)+'%)':'小怪'+tiers[commonTier(z)]+'　首领'+tiers[ceiling(z)]+' · 越阶 '+Number((odds*100).toFixed(1))+'%'}</p><p class="green">${trailBrief(z)}</p><p>${mark||detail} · ${relics[z.id].name}</p>`
 }
 return `<p class="gold">小怪 ≤ ${tiers[commonTier(z)]}　首领 ≤ ${tiers[ceiling(z)]}</p><p class="desc">${kind}</p><p class="green">${odds?'首件有 '+Number((odds*100).toFixed(1))+'% 冲击'+tiers[ceiling(z)]:'不掉越阶装备'}　·　${relics[z.id].name}</p>`
}
function unsealed(z=zone){return (hero.seals?.[z.id]||0)>Date.now()}
function sealed(m){return m.boss&&!m.secret&&zone.kind==='vault'&&!runArea&&!unsealed()}
function annexLoot(m){
 if(!m.elite||m.tomb||!zone.kind)return
 if(zone.kind==='vault'){
  hero.seals[zone.id]=Date.now()+5*60000
  log('镇印破除，五分钟内本地首领失去护体。','#9ffff1');note('镇印已破 · 前往首领殿')
 }
 if(zone.kind==='iron'){
  if(grantStock('ore',[16,18]))note('熔炉黑铁 · 纯度 16、18')
 }
 if(zone.kind==='jewel')dropAt(m,item(pick([2,6,10,11]),zone.t,18+rand(4)),1,4)
}

// Training grounds are separate layers of existing regions. They inherit the
// local bestiary, terrain and equipment cap, never the boss or its rewards.
const groundNames={
 1:'尸潮矿道',3:'千足巢穴',21:'竹海蛇阵',7:'惊雷兽谷',
 25:'盘龙浅滩',27:'百鬼回廊',29:'白骨围场',38:'沉舟礁岸',
 15:'龙骨荒原',17:'断剑峡谷',43:'流沙虫海',44:'听雷云台'
}
const groundLayer=10,groundPopulation=120,groundRespawn=12,groundGearChance=.1
const inGround=()=>layer===groundLayer
const grounds=()=>rankedAreas.filter(z=>groundNames[z.id])
const groundRate=z=>z.lv<118?1.25:z.lv<212?2:3
const expRate=(z,lv)=>clamp(1-(lv-z.lv-10)/39,.04,1)/(1+Math.max(0,z.rank-1)*.45)
const groundBase=z=>(46+z.rank*15)*expRate(z,hero.lv)*groundRate(z)
function groundExp(z){
 const lv=hero.lv
 if(lv>=300)return 0
 const xp=Math.floor(groundBase(z)*(currentBanner()===0?1.5:1))
 return lv===299?Math.min(needXp(lv)-hero.xp,xp):xp
}
function bestGround(){
 const near=grounds().filter(z=>!lockedLand(z)&&z.lv<=hero.lv+8)
 return near.reduce((best,z)=>groundBase(z)>groundBase(best)?z:best,zones[1])
}
function groundReward(m){
 const f=field.training,xp=groundExp(zone),bonus=currentBanner()
 hero.kills++;f.kills++
 if(xp){
  const oldLv=hero.lv
  grantXp(xp)
  f.xp+=xp
  if(oldLv===hero.lv)label(m,'经验 +'+xp,'#ffe481')
 }
 hero.gold+=(10+zone.rank)*(bonus===2?2:1)+(bonus===0&&!xp?100:0)
 if(Math.random()<.23)grantStock('pot'+rand(2))
 if(Math.random()<groundGearChance)dropAt(m,pickGear(zone,m,0,false),0,1)
}
