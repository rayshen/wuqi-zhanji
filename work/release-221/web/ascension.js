'use strict'
const meritGoal=10800
const levelLimit=l=>l>=400?500:300
const levelBlocked=l=>l>=levelLimit(l)
const roadKills=id=>hero.quests[id]?.big||0
function initProgress(){
 const a=ascent()
 if(a.merit==null){
  let old=0
  for(let id=45;id<55;id++)old+=roadKills(id)*24+Math.floor((hero.quests[id]?.small||0)/2)
  a.merit=Math.min(9000,old)
 }
 a.cycled??={}
 hero.journey.divine??={seen:{},miss:{},slots:Array(6).fill(0)}
}
function gainMerit(n){
 if(hero.lv!==300||inYard()||!n)return
 const a=ascent(),old=a.merit
 a.merit=Math.min(meritGoal,Math.round((a.merit+n)*100)/100)
 if(old===a.merit)return
 if(n>=5)label(hero,'归墟历练 +'+Math.round((a.merit-old)*100)/100,'#84efc4')
 if(a.merit===meritGoal)log('【照心台】历练已足。前往归墟之眼，迎战沈砚舟。','#ffdf90')
}
function endgameEarnings(m,first){
 if(m.summon||m.tomb||inGround()||runArea)return
 const z=zone
 if(hero.lv===300&&z.lv>=246){
  const weight=z.land===4?(z.kind==='hunt'?.74:1):z.lv>=290?.65:.35
  gainMerit(weight*(m.boss?first&&!m.secret?60:20:m.elite?5:1))
 }
 if(m.boss&&!m.secret&&bossGround()&&z.land===(hero.lv===300?4:5)){
  const a=ascent(),bit=1<<((z.id-45)%5)
  a.cycled[z.land]=(a.cycled[z.land]||0)|bit
  if(a.cycled[z.land]===31){
   a.cycled[z.land]=0
   winExpedition(36)
   log('【巡猎】五域本尊已齐 · '+(hero.lv===300?'历练 +36':hero.lv<500?'经验 +7740':'五域全破'),'#ffdc74')
  }
 }
 if(hero.lv>=400&&z.land>=4){
  const xp=m.boss?first&&!m.secret?8500:4900:m.elite?780:z.kind==='hunt'?122:z.kind==='blade'?310:245
  grantXp(z.land===4?xp*.37:xp)
 }
}
function winExpedition(k){
 if(hero.lv<300)return
 if(hero.lv===300)gainMerit(k)
 else if(hero.lv>=400)grantXp(k*215)
}

// Separate from campaign loot. Six seats, exactly one active effect per seat.
const altars=['锋','甲','心','眼','泉','命']
const divine=()=>hero.journey.divine
const divineChance=id=>[.18,.16,.14,.12,.10][zones[id].land-1]||.14
const divineTarget=18
// Equip-only effects are evaluated against the live attacker and target.
const regionalTraits=[
 '绿毒每跳吸取实伤 12% 气血',             // 21
 '持有物防术时，所受近战伤害 −12%',
 '暴击命中怪物回复 8 点法力',
 '挨打时若身边三格内有三只怪，减伤 10%',
 '斩普通怪回蓝 4 点',
 '对冰缓中的怪物增伤 18%',
 '对中绿毒的怪物，召唤物增伤 30%',
 '烈火剑法冷却缩短 1 秒',
 '斩不死怪回复生命 4%',
 '生命过半时对怪暴击伤害 +16%',
 '第二格刺杀命中怪物回蓝 12 点',       // 31
 '魔法盾生效时火墙伤害 +18%',
 '受到冰缓时，对怪物伤害减免 20%',
 '绿毒、红毒并存时，绿毒伤害 +30%',
 '怪物攻击落空露出破绽时，首击回蓝 12%',
 '对怪暴击时若生命不足一半，按实伤额外吸血 14%',
 '流星火雨冷却缩短 1.5 秒',
 '神兽与骷髅命中怪物，主人吸取实伤 9%',
 '对半血以下的怪物，灭天火增伤 25%',
 '对精英与分身暴击增伤 20%',
 '无极真气冷却缩短 3 秒',               // 41
 '开天斩冷却缩短 2 秒',
 '生命不足三成时，受到怪物法术伤害 −18%',
 '对破绽中的怪物增伤 20%',
 '对满血怪物的第一击增伤 35%',
 '破绽期首击使职业绝技回气 3 秒',
 '站在首领两格内时承受伤害 −10%',
 '距离四格以上时受到怪物伤害 −12%',
 '击碎分身使职业绝技回气 4 秒',
 '宝宝对半血以下怪物增伤 25%',
 '流星火雨命中火墙中的怪物增伤 25%',
 '逐日剑法第三格起额外增伤 24%',
 '噬血术命中带绿毒的怪物增伤 25%',
 '斩首领时重置职业绝技'
]
regionalTraits.forEach((text,k)=>{relics[k+21].text=text})
const signatureArt=()=>[7,16,15][job]
function hastenArt(seconds){
 const k=signatureArt()
 if(hasSpell(k)&&cd[k]>time){
  cd[k]=Math.max(time,cd[k]-seconds)
  label(hero,skillSets[job][k][0]+' · 回气','#84ffde')
 }
}
function regionalHit(o,src,damage,toxic,crit,type){
 if(!o.mob||!hero.hp||!damage)return
 const set=hero.relicIds
 if(src.pet&&set.has(38))heal(hero,damage*.09,'护主')
 if(src!==hero)return
 if(toxic&&set.has(21))heal(hero,damage*.12,'毒汲')
 if(crit&&set.has(23))hero.mp=Math.min(hero.mpMax,hero.mp+8)
 if(type==='stab'&&set.has(31))hero.mp=Math.min(hero.mpMax,hero.mp+12)
 if(crit&&set.has(36)&&hero.hp<hero.max/2)heal(hero,damage*.14,'血誓')
 if(o.exposed>time&&o.rewardedGap!==o.exposed){
  o.rewardedGap=o.exposed
  if(set.has(35))hero.mp=Math.min(hero.mpMax,hero.mp+Math.ceil(hero.mpMax*.12))
  if(set.has(46))hastenArt(3)
  if(hero.altars[0]===2)hastenArt(2)
 }
 if(o.boss&&hero.altars[3]===2&&crit&&!(o.eyeAfter>time)){
  o.eyeAfter=time+5;o.red=Math.max(o.red||0,time+2);label(o,'烛瞳 · 破甲','#ff964b')
 }
 if(hero.altars[4]===2&&toxic)hero.mp=Math.min(hero.mpMax,hero.mp+9)
}
// Early altar pieces trade some permanent stats for a situational bonus.
const divineTraits=[
 ['破绽期增伤 6%','首领三成血下增伤 6%'],
 ['贴身抵挡首领伤害 4%','远隔四格抵挡首领伤害 4%'],
 ['击破分身回复 6% 气血','斩首领回复 15% 气血'],
 ['对怪暴击伤害 +5%','对精英伤害 +6%'],
 ['斩怪回蓝 5 点','破分身回蓝 25%'],
 ['中毒伤害降低 7%','半血以下受法术伤害降低 4%']
]
const lastTraits=['破绽期首次命中使本职绝技回气 2 秒','受首领攻击时若断脉，承伤 −14%','击碎分身清断脉并回复 5% 生命','对首领暴击附红毒 2 秒，间隔 5 秒','绿毒每跳回蓝 9 点','击杀精英或首领时清自身双毒']
const treasures=[null,...zones.slice(1).map(z=>{
 const id=z.id,s=(id-1)%6,rank=Math.floor((id-1)/6)
 const names=['照雪锋','镇河璧','归心灯','烛龙瞳','九曲泉','长生契']
 const limit=[1.4,1.3,1.5,.6,.4,1.2][s]+[.3,.3,.33,.15,.12,.28][s]*rank
 const trait=rank===8?2:rank%2
 return {id,s,trait,skill:trait===2?lastTraits[s]:divineTraits[s][trait],name:relics[id].name.replace(/^[墟敕]·/,'').slice(0,2)+names[s],icon:relics[id].icon??107+id,
  label:['对首领伤害','首领减伤','气血上限','暴击率','吸血','魔御上下限'][s],value:Math.round(limit*100)/100}
})]
const treasureText=e=>e.label+' +'+e.value+'%'
function artifactRoll(id){
 const a=divine(),miss=(a.miss[id]||0)+1
 if(miss<divineTarget&&Math.random()>=divineChance(id)){a.miss[id]=miss;return false}
 a.miss[id]=0
 const e=treasures[id],dup=!!a.seen[id]
 a.seen[id]=(a.seen[id]||0)+1
 if(dup)grantStock('soul',2)
 const msg=dup?'重复神器 · 魂石 +2':'神器入藏 · '+e.name
 label(hero,msg,'#ffe373',true);log('【'+zones[id].boss+'】'+msg,'#ffe373')
 effect('rise',hero,'#ffdd70',1,100)
 return true
}
function wearArtifact(id){
 const e=treasures[id],a=divine()
 if(!e||!a.seen[id]||inYard()||runArea||!hero.hp)return false
 a.slots[e.s]=a.slots[e.s]===id?0:id
 updateGearStats();nextUpgrade();cue('gear');persist();return true
}
function altarDamage(o,src,raw,crit,magic,toxic){
 if(src===hero&&o.mob){
  const [edge,,,eye]=hero.altars
  if(o.boss&&(edge===0&&o.exposed>time||edge===1&&o.hp<=o.max*.3))raw*=1.06
  if(eye===0&&crit||eye===1&&o.elite)raw*=eye?1.06:1.05
 }else if(o===hero&&src.mob){
  const [,ward,,,,veil]=hero.altars
  if(src.boss&&ward===2&&hero.wound>time)raw*=.86
  if(src.boss&&(ward===0&&tiles(src,o)<=1||ward===1&&tiles(src,o)>=4))raw*=.96
  if(veil===0&&toxic||veil===1&&magic&&hero.hp<hero.max/2)raw*=veil?.96:.93
 }
 return raw
}
function altarKill(m){
 if(!hero.hp||inYard()||winningHunter(m)||m.summon&&!m.shade)return
 const [,,life,,mana]=hero.altars
 const set=hero.relicIds
 if(m.shade&&set.has(49))hastenArt(4)
 if(m.boss&&set.has(54))hastenArt(Infinity)
 if(isDeadType(m)&&set.has(29))heal(hero,hero.max*.04,'百骨')
 if(!m.elite&&!m.boss&&!m.summon&&set.has(25))hero.mp=Math.min(hero.mpMax,hero.mp+4)
 if(m.shade&&life===2){hero.wound=0;heal(hero,hero.max*.05,'归心')}
 if((m.elite||m.boss)&&hero.altars[5]===2)hero.red=hero.poison=0
 if(m.shade&&life===0||m.boss&&life===1)heal(hero,hero.max*(life?.15:.06),'神器')
 if(mana===0||mana===1&&m.shade)hero.mp=Math.min(hero.mpMax,hero.mp+(mana?Math.ceil(hero.mpMax/4):5))
}
function divineStats(b){
 const a=b.journey?.divine
 b.bane=b.guardLord=0
 if(!a)return
 b.altars=altars.map((_,s)=>{const e=treasures[a.slots[s]];return e&&e.s===s&&a.seen[e.id]?e.trait:-1})
 const [atk,def,hp,crit,drain,mag]=altars.map((_,s)=>{
  const id=a.slots[s],e=treasures[id]
  return e&&e.s===s&&a.seen[id]?e.value/100:0
 })
 b.bane=atk;b.guardLord=def
 b.max=Math.round(b.max*(1+hp));b.crit+=crit;b.drain+=drain
 b.stats[4]=b.stats[4].map(n=>Math.round(n*(1+mag)))
 b.power+=Math.round(b.power*(atk+def+hp+crit+drain+mag*.5)*.46)
}

// Map leads are derived from actual victories. Only playable chapters can
// write choices, letter eligibility and first-clear rewards.
const roadCases=[1,5,8,30,31]
function roadPath(){
 const s=tale(),a=ascent(),win=id=>id===54?a.future:roadKills(id)
 const kings=[30,31].map((id,i)=>s.kings[i]||win(id))
 const through=a.future||a.proof||win(49)||win(44)||[35,36].every(win)||kings.every(Boolean)
 let k=0
 while(k<3&&(s.choices[k]||win(roadCases[k])))k++
 if(!through)return {chapter:k+1,id:roadCases[k===3&&kings[0]?4:k]}
 let step=Math.max(voyage().step,a.future?18:a.proof||win(49)?13:win(44)?8:0)
 while(step<journeyLine.length&&win(journeyLine[step].id))step++
 return {chapter:5,step,id:journeyLine[step]?.id||(!a.future?54:0)}
}
function fieldStory(cleared){
 if(!hero.quests)return
 const s=tale(),a=ascent(),p=roadPath()
 if(!a.entered&&(p.chapter>1||s.chapter)){
  a.entered=true
  if(!s.chapter)setDefaultMarks(3)
 }
 if(!cleared)return
 if(cleared===30||cleared===31||cleared===44)fieldNews(zones[cleared],true)
 if(cleared===54||!roadKills(cleared)||roadKills(cleared)===1)log('【主线】'+fieldLead().hint+' · 旧卷取证可另行追查','#f5db91')
}
function fieldLead(){
 const s=roadPath(),c=journeyLine[s.step]||(!ascent().future&&journeyLine.at(-1))
 if(!s.id)return {id:0,hint:endings[tale().ending]?'已结案 · 查阅旧事':'回城选择结局'}
 if(s.chapter>=5){
  if(c.id>=50&&hero.lv<400)return {id:49,hint:'归墟之眼 · 照心台突破',gate:true}
  if(c.id>=50&&signsKnown()<12)return {id:50,hint:'点亮十二生肖 '+signsKnown()+'/12',sign:true}
  return {id:c.id,hint:zones[c.id].name+' · '+zones[c.id].boss,text:c.text,line:c.line}
 }
 const id=s.id,n=roadCases.indexOf(id)
 return {id,hint:zones[id].name+' · '+zones[id].boss,text:cases[n]?.text||'两位君王每月打一场假仗，掩护银船过关。带回两处军令，查明白烛的来历。',line:cases[n]?.loss||thrones[n-3]?.line}
}
function fieldNews(z,after=false){
 if(runArea||inGround()||!z.id)return
 const id=z.id
 if(!after&&[30,31,44].includes(id)){
  log('【'+z.name+'】'+({30:'殿门从里面落了闩。角门外，空轿还在等。',31:'暗河边拴着一条黑船，船尾有一盏没有点燃的灯。',44:'闻灯捡到半册名簿。最后一页还攥在守军手里。'})[id],'#edd18b')
  return
 }
 const text=({
  30:'紫宸殿被攻破。裴衡摘下冠冕，渡口上有人替他点起一支白烛。',
  31:'谢烬跳入暗河。沉下去的王旗正面绣着火，背面绣着无旗社的灯。',
  44:'闻灯找到了一份弃民名单。笔迹出自与你并肩守城的沈砚舟。',
  45:'沈砚舟曾为救一户人家丢掉左手。如今他的白烛堂却在井边挑选祭品。',
  48:'白烛堂奉令分水。十户里抽一户作灯油，落款处是你的名字。',
  49:'照心台的寒冰杖属于旧友。归墟历练足够后，从活动挑战沈砚舟。',
  50:'白烛堂第一张手令来自十年后。天门里，有人替你走完了一生。',
  54:'碑上有你十年来下过的每一道命令。最后一道命令，写着不许今天的你活着离开。'
 })[id]||journeyLine.find(c=>c.id===id)?.line||cases[roadCases.indexOf(id)]?.text
 if(text)log('【'+z.name+'】'+text,'#edd18b')
}

