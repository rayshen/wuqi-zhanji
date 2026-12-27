'use strict'
const jobs=['战士','法师','道士'],heroNames=['断江','泠月','松风'],body=['warrior','mage','taoist']
const tiers=['玄铁','赤血','苍月','雷霆','星魂','凌云','王者','火龙','皓月','天陨','太虚','混沌']
const colors=['#eee8d8','#83ef74','#62d6ff','#bb99ff','#ff86f7','#ffcf59','#ff9957','#ff6152','#85faff','#ff8fff','#ffce67','#fff389']
const shine=['#ffd986','#ee5433','#46bdfa','#9455ff','#ef4eff','#37c5ff','#ffb128','#ff5612','#65ddff','#c960ff','#ff4636','#ffc32e']
const names=[
 ['斩马刀','血饮斩','破军刀','雷霆战刃','星陨','裂雷斩','王者之锋','龙焰巨刃','皓月破军','天陨神锋','太虚·灭世','混沌·开天'],
 ['青木杖','赤焰杖','月魄权杖','天雷法杖','星河之杖','焚天魔杖','王者魔权','龙息权杖','皓月天罚','天陨魔魂','太虚·星劫','混沌·灭法'],
 ['青锋剑','灵蛇剑','云纹剑','玄雷扇','星魂拂尘','凌云道剑','王者灵扇','炎龙道扇','皓月无极','天陨乾坤','太虚·问道','混沌·轮回']]
const slots=['武器','衣甲','左戒','斗笠','勋章','项链','左镯','靴子','腰带','头盔','右镯','右戒','盾牌','面巾','宝珠','护身符','特戒','印玺']
const partName=s=>s===2||s===11?'戒指':s===6||s===10?'手镯':s===16?'灵戒':slots[s]
const baseIcon=[0,3,7,10,11,5,6,9,8,4,6,7,12,13,14,15,16,17]
const isAttack=[1,0,1,0,1,1,1,0,0,0,1,1,0,0,1,0,1,1]
const weights=[7,7,2,2,2,3,2,2,2,3,2,2,4,2,2,2,2,3]
const wingIndex=[-1,-1,-1,-1,0,2,3,1,6,4,7,8]
// id, map, recommended level, main equipment tier, floor, boss, boss model, mob models, attack rotation
const zones=[
 ['龙沙城',80,0,'city'],
 ['废弃矿井',80,1,'mine','矿洞尸王','guard',['guard','spider'],'震地 召卫'],
 ['青蛇峡谷',88,1,'lands11','碧鳞蛇母','snake',['snake','spider'],'毒潭 毒牙'],
 ['千足虫窟',96,2,'lands12','赤甲虫皇','centi',['centi','scorpion'],'突袭 召卫'],
 ['荒石古墓',106,2,'tomb','镇陵将军','lord',['guard','stone'],'落石 震地'],
 ['血色祭坛',116,3,'lands13','血祭魔君','vamp',['guard','vamp'],'血祭 狂斩'],
 ['苍月魔窟',126,3,'lands20','潮汐妖王','ghost',['snake','ghost'],'冰封 召卫'],
 ['雷狱晶窟',138,4,'lands21','紫电雷兽','wolf',['wolf','spider'],'天雷 突袭'],
 ['王城遗迹',150,4,'lands22','金甲牛魔','bull',['guard','bull'],'震地 狂斩 召卫'],
 ['火龙深渊',162,5,'lava','焚天火龙','red',['red','stone'],'吐息 火雨 暴怒'],
 ['雪域冰原',174,5,'snow','玄冰巨灵','ice',['ice','tiger'],'冰封 落冰 震地'],
 ['藏剑山庄',186,6,'manor','藏剑庄主',0,[0,1,2],'飞剑 突袭 剑雨'],
 ['皓月神殿',198,7,'lands23','月影白虎','tiger',['tiger','ghost'],'突袭 冰封 月蚀'],
 ['幽冥鬼域',210,7,'lands30','冥河判官','seer',['ghost','vamp'],'血祭 毒潭 召卫'],
 ['天陨废墟',222,8,'lands31','陨星巨像','stone',['stone','scorpion'],'落石 火雨 暴怒'],
 ['龙骨禁地',234,8,'lands32','万骨冥龙','bone',['guard','bone'],'毒牙 召卫 天雷'],
 ['太虚幻境',246,9,'lands33','太虚星使','seer',['wolf','seer'],'月蚀 天雷 剑雨'],
 ['万剑冢',258,9,'lands40','剑冢孤魂',2,[2,'ghost',0],'飞剑 剑雨 血祭'],
 ['神魔战场',270,10,'lands41','镇狱魔帅','lord',['lord','bull'],'狂斩 暴怒 突袭'],
 ['混沌之门',282,10,'lands42','混沌龙皇','black',['red','bone'],'吐息 月蚀 召卫 天雷'],
 ['无尽深渊',295,11,'abyss','六臂修罗','asura',['seer','black','lord'],'剑雨 暴怒 血祭 火雨 月蚀']
].map(([name,lv,t,floor,boss,model,adds,pattern],id)=>({id,name,lv,t,floor,boss,model,adds,pattern:pattern?.split(' ')}))
const chapters=['龙沙行省','苍月东陆','天外九境'],ranges=[[1,7],[8,13],[14,20]]
const mobNames={guard:'铁甲尸兵',bull:'牛魔战将',spider:'黑寡妇',snake:'青鳞毒蟒',centi:'百足妖虫',scorpion:'赤尾毒蝎',red:'幼火龙',ice:'冰原巨人',vamp:'嗜血长老',tiger:'霜纹虎',ghost:'游魂',bone:'骨翼飞龙',wolf:'雷狼',lord:'魔卫',stone:'石傀儡',black:'暗龙',seer:'星魇',asura:'修罗',0:'剑庄刀客',1:'剑庄术士',2:'剑庄道长'}
const artRows={pet:['extras',1],guard:['extras',2],bull:['extras',3]}
;[['beasts','spider','snake','scorpion','centi'],['dragons','red','ice','vamp','tiger'],['fiends','ghost','bone','wolf','lord'],['voids','stone','black','seer','asura']].forEach(([s,...r])=>r.forEach((m,i)=>artRows[m]=[s,i]))
const players=[['清风客',2,553,477],['斩风无痕',0,950,524],['暮雪',1,516,310],['酒剑仙',0,1082,297],['半夏',1,354,393],['无涯子',2,457,625]]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],TAU=2*Math.PI
let W=1536,H=1024
const schools=[['断浪斧','霜河','紫电刃','伏虎戟','金乌斩','龙牙刃'],['炽阳杖','冰轮杖','紫魄杖','玉如意','金凤杖','红莲杖'],['两仪剑','松风扇','鹤羽扇','诛邪剑','玉尘','朱雀剑']]
const traits=['烈阳 · 上限提高','霜河 · 下限提高','紫电 · 暴击 +5%','青玉 · 吸血 +3%','金乌 · 幸运 +2','红莲 · 命中 +6%']
const rings=['麻痹','护身','复生','吸血','精准','祈福']
const ringInfo=['近战命中有 10% 麻痹 1 秒，首领除外','魔法值抵消最多三成伤害','濒死自动回半血，冷却 30 秒，不耗卷轴','额外吸血 6%','近身命中 +10%','幸运 +3']
const attrNames=['攻击','魔法','道术','防御','魔御']
// Offensive rolls, including regional bonuses, follow the wearer. The item
// itself has no class. A book still has a school and PK loot keeps its source.
const relicStat=(r,j)=>r.index<3?j:r.index
const relicText=(r,j=job)=>r.amount?attrNames[relicStat(r,j)]+'上下限 +'+r.amount+(r.text?' · '+r.text:''):r.text
function extras(e,j=job){return e?.crown!=null?crownTrait(e):e?.relic?relicText(relics[e.relic],j):e?.ring!=null?ringInfo[e.ring]:e?.style!=null?traits[e.style]:''}
const heavenlyArms=[
 ['斩马刀','陌刀','雁翎刀','魔·万劫诛仙','帝·太虚镇世','圣·九霄焚天','神皇·开天辟地'],
 ['赤铜杖','青藤杖','霜月杖','魔·九幽降世','帝·太虚灭法','圣·金乌逐日','神皇·万象归墟'],
 ['青锋剑','玄铁扇','松纹剑','魔·六道轮回','帝·紫霄镇魂','圣·天罡敕令','神皇·乾坤无极']
]
const mantle=['青鳞','赤铜','玄铁','魔·血月','帝·太一','圣·烛龙','神皇·不灭']
const weaponCell=(j,t)=>(j===1?5:0)+[0,1,2,3,3,4,4][t-5]
function baseTitleOf(e,j=job){
 if(e.reviveScroll)return '复活卷轴'
 const s=e.s,t=e.t
 if(e.book!=null)return '《'+skillSets[e.origin][e.book][0]+'》'
 const name=e.crown!=null?crownNames[e.crown][j]:!e.relic&&t>=5&&s===0?heavenlyArms[j][t-5]:!e.relic&&t>=5&&s===1?mantle[t-5]+['战甲','法衣','神袍'][j]:!e.relic&&t>=5&&s===3?mantle[t-5]+'斗笠':e.copper?'铜指环':e.relic?relics[e.relic].name:e.ring!=null?tiers[t]+'·'+rings[e.ring]+'特戒':e.style!=null?tiers[t]+'·'+schools[j][e.style]:s===0?names[j][t]:tiers[t]+(s===1?['战甲','法袍','道衣'][j]:partName(s))
 return gearName(e,j,name)
}
function titleOf(e,j=job){
 return baseTitleOf(e,j)+(e.trialEdge?'·待试刀':e.edge?'·炼'+e.edge:'')+(e.plus?' +'+e.plus:'')
}
function iconOf(e,j=job){
 if(e.reviveScroll)return 21
 const s=e.s,t=e.t
 if(e.book!=null)return 15
 if(!s&&highIndex(e)>=0&&!e.relic)return 200+highIndex(e)*3+j
 if(!s&&t>=5&&!e.relic)return 150+weaponCell(j,t)
 if(e.relic)return relics[e.relic].icon??107+e.relic
 if(e.ring!=null)return 90+e.ring
 if(e.style!=null)return 72+j*6+e.style
 if(t>=8&&[5,4,3,12].includes(s))return 96+[5,4,3,12].indexOf(s)
 if(t>=8&&s===1)return j?101:100
 if(s===0)return 36+j*6+(t<2?0:t<4?1:t<7?2:3)
 if(s===1)return 36+j*6+(t>=6?5:4)
 if(t>2&&[2,11,3,4].includes(s))return 54+(s===3?2:s===4?4:0)+(t>=7?1:0)
 return baseIcon[s]
}
function value(e){
 if(!e)return 0
 const scale=highGear[highIndex(e)]?.scale??(e.realm===5?1.33:e.realm===4?1.16:1)
 return Math.round(weights[e.s]*(1+(combatTier(e)+1)**1.46)*(1+e.roll/100+e.plus*.07)*scale)
}
function item(s,t,roll=rand(13)){return {s,t:clamp(t,0,11),roll,plus:0,lock:false}}
function fullGear(t){return slots.map((_,s)=>item(s,t,8))}
function orderedSlots(b,e){
 const a=e.s===2||e.s===11?[2,11]:e.s===6||e.s===10?[6,10]:[e.s]
 const free=a.filter(i=>!b.gear[i]?.lock&&!b.gear[i]?.relic)
 const byGrade=(x,y)=>grade(b.gear[x],b.model)-grade(b.gear[y],b.model)
 // A locked hand still counts for comparison and protection from salvage.
 return free.sort(byGrade).concat(a.filter(i=>!free.includes(i)).sort(byGrade))
}
function eqSlot(b,e){
 if(e.s!==2&&e.s!==11&&e.s!==6&&e.s!==10)return e.s
 return b===hero?gearAssessment(e).slot:orderedSlots(b,e)[0]
}
function setTier(g,count){
 return g.filter(usable).map(combatTier).sort((a,b)=>b-a)[count-1]??-1
}
function edgeBonus(e,n=e.edge||0){return n+Math.floor(value(e)*.07*[3,5,7].filter(k=>n>=k).length)}
function itemStats(e,j=job){
 const a=Array.from({length:5},()=>[0,0])
 if(!usable(e)||e.book!=null)return a
 const v=value(e),s=e.s
 const set=(i,top,lo=.47)=>{a[i]=[Math.floor(top*lo),Math.round(top)]}
 if(isAttack[s]){
  set(j,v*(e.style===0?1.23:1),e.style===1?.85:e.style===0?.28:.54)
  if(!s)a[j][1]+=edgeBonus(e)
  if(j&&s===0)set(0,v*.32)
  if(s===4||s===17)set(4,v*.14)
 }else{
  set(3,v,s===1?.41:.6);set(4,v*([1,12,9].includes(s)?.64:1.14),.52)
  if([1,3,15].includes(s))set(j,v*.21,.35)
 }
 const mod=relics[e.relic]
 if(mod?.amount){
  const i=relicStat(mod,j)
  a[i]=a[i].map(n=>n+mod.amount)
 }
 return a
}
const luckyChance=b=>b.luck/9
function meanMain(b,p=luckyChance(b)){
 const [lo,hi]=b.stats[b.model]
 return (lo+hi+(hi-lo)*p)/2
}
// Use actual luck for the damage check. For displayed power, give equal
// weight to proccing once and to proccing on both hits of a pair. At luck
// 0 and 9 the two probabilities agree. Combat still rolls each hit once.
function attackRating(b,p=luckyChance(b)){
 const accuracy=b.model?1:Math.min(1,b.accuracy+.1+.012*(b.mastery?.[4]||0))
 const f=b.families
 const burst=(f[2]>=9?.035:0)+(f[4]>=6?.04:0)+(f[5]>=6?.08:0)+(b.tides[2]>=3?.04:b.tides[2]?.015:0)
 return meanMain(b,p)*accuracy*5.35*(1+.82*b.crit+burst)
}
function statLine(b){
 const g=b.gear.map(usable),j=b.model,l=Math.min(400,b.lv)+Math.floor(Math.max(0,b.lv-400)*.2)
 b.two=setTier(g,2);b.four=setTier(g,4);b.six=setTier(g,6);b.eight=setTier(g,8)
 const a=[0,1,2,3,4].map(i=>{
  const n=i===j?([42,48,38][j]+l*.39):i===0?l*.36:i>2?l*.075:0
  return [n*.74,n]
 })
 for(const e of g)if(e)itemStats(e,j).forEach(([lo,hi],i)=>{a[i][0]+=lo;a[i][1]+=hi})
 const power=(1+Math.max(0,b.two)*.012)*(1+(b.boons?.[0]||0)*.15)
 b.stats=a.map((v,i)=>v.map(x=>Math.round(x*(i===j?power:1))))
 const d=b.stats[3][1],style=g[0]?.style,ring=g[16]?.ring
 b.atk=b.stats[j][1]
 b.max=Math.floor(([1020,680,820][j]+(l-80)*6+3.35*d)*(j===0?1.16+(l-80)*.0005:j===2?1.03:1)*(1+Math.max(0,b.four)*.014)*(1+(b.boons?.[1]||0)*.2))
 b.mpMax=[170,320,250][j]+l
 b.armor=0
 b.luck=Math.min(9,(g[0]?.luck||0)+(ring===5?3:0)+(style===4?2:0))
 b.accuracy=.85+(style===5?.06:0)+(ring===4?.1:0)
 b.crit=.06+.011*(g[4]?combatTier(g[4])+1:0)+Math.max(b.six,0)*.01+(style===2?.05:0)
 b.drain=Math.min(.42,(g[16]?combatTier(g[16])+1:0)*.006+Math.max(b.eight,0)*.005+(b.boons?.[2]||0)*.02+(ring===3?.06:0)+(style===3?.03:0))
 b.souls=[0,1,2].map(i=>Math.min(5,g.filter(e=>e?.soul===i).length))
 b.crit+=b.souls[0]*.02
 b.drain+=b.souls[1]*.012
 b.max=Math.round(b.max*(1+b.souls[2]*.035))
 applyRelics(b);familyStats(b,g)
 const p=luckyChance(b)
 const guard=(b.stats[3][0]+b.stats[3][1]+b.stats[4][0]+b.stats[4][1])/3
 b.power=Math.round(attackRating(b,(p+p*p)/2)+b.max*.5+guard+b.drain*4000)
 divineStats(b)
 b.hp=Math.min(b.max,b.hp)
}
function rollStat(b,i=b.model,attack=true){
 if(!b.stats)return b.atk
 const [lo,hi]=b.stats[i]
 return attack&&b.luck&&Math.random()<luckyChance(b)?hi:lo+rand(hi-lo+1)
}
function needXp(l){return l<200?3000+Math.max(0,l-80)*30:l<400?9000+(l-200)*60:40000+(l-400)*280}
function salvage(e){return Math.round((combatTier(e)+1)**1.5*36*(1+e.roll/100+e.plus*.4))}
const smithDiscount=()=>clamp((hero.lv-400)*.25,0,25)
const masterPrice=gold=>Math.ceil(gold*(100-smithDiscount())/100)
function forgeCost(e){return masterPrice((e.plus+1)*(combatTier(e)+1)*90)}
function calcTier(z){return Math.min(11,z.t+(z.id===9?2:0))}
