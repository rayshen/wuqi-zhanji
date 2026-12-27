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
const baseIcon=[0,3,7,10,11,5,6,9,8,4,6,7,12,13,14,15,16,17]
const isAttack=[1,0,1,0,1,1,1,0,0,0,1,1,0,0,1,0,1,1]
const weights=[7,7,2,2,2,3,2,2,2,3,2,2,4,2,2,2,2,3]
const wingIndex=[-1,-1,-1,-1,0,2,3,1,6,4,7,8]
const skillSets=[
 [['半月弯刀',25,1.7,12,1.65,102,'身前扇形群斩，横扫近身敌人。'],
  ['烈火剑法',24,4.3,22,3.8,83,'蓄劲劈砍，附带三次灼烧。'],
  ['刺杀剑术',66,2.9,16,2.2,174,'直线穿刺，整条刀气无视护甲。'],
  ['野蛮冲撞',67,5.4,18,1.6,252,'冲向目标、击退并眩晕。首领免疫击退。']],
 [['雷电术',26,1.2,14,2.15,307,'引雷重击单体，短暂打断小怪。'],
  ['冰咆哮',28,4.2,26,2,278,'雪暴覆盖大片区域并减速四秒。'],
  ['魔法盾',29,14,22,0,0,'凝结护盾，十秒内受到的伤害减半。'],
  ['火墙',68,6,32,.73,276,'铺下五秒火海，反复烧伤途经的敌人。']],
 [['灵魂火符',30,1.25,12,1.95,284,'灵符追身爆开，波及近身目标。'],
  ['施毒术',31,5,18,.85,264,'五秒毒伤，期间目标额外承受两成伤害。'],
  ['治愈术',70,7,25,0,0,'为自己、队友及神兽回复三成生命。'],
  ['召唤神兽',69,9,30,0,0,'召来麒麟助阵，再次施放可为神兽回满生命。']]]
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
const townsfolk=[['传送老兵',0,897,355,'map'],['仓库掌柜',1,436,378,'store'],['药铺老板娘',2,661,316,'shop'],['铸剑师',3,985,348,'forge'],['悬赏使',4,765,283,'quest']]
const players=[['清风客',2,553,477],['斩风无痕',0,950,524],['暮雪',1,516,310],['酒剑仙',0,1082,297],['半夏',1,354,393],['无涯子',2,457,625]]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],TAU=2*Math.PI
const W=1536,H=1024
function titleOf(e,j=job){
 j=e.origin??j;const s=e.s,t=e.t
 const name=s===0?names[j][t]:tiers[t]+(s===1?['战甲','法袍','道衣'][j]:s===2||s===11?'戒指':s===6||s===10?'手镯':slots[s])
 return name+(e.plus?' +'+e.plus:'')
}
function iconOf(e,j=job){
 j=e.origin??j;const s=e.s,t=e.t
 if(s===0)return 36+j*6+(t<2?0:t<4?1:t<7?2:3)
 if(s===1)return 36+j*6+(t>=6?5:4)
 if(t>2&&[2,11,3,4].includes(s))return 54+(s===3?2:s===4?4:0)+(t>=7?1:0)
 return baseIcon[s]
}
function value(e){return e?Math.round(weights[e.s]*(1+(e.t+1)**1.46)*(1+e.roll/100+e.plus*.07)):0}
function item(s,t,roll=rand(13)){return {s,t:clamp(t,0,11),roll,plus:0,lock:false}}
function fullGear(t){return slots.map((_,s)=>item(s,t,8))}
function eqSlot(b,e){
 const a=e.s===2||e.s===11?[2,11]:e.s===6||e.s===10?[6,10]:[e.s]
 return a.sort((x,y)=>value(b.gear[x])-value(b.gear[y]))[0]
}
function setTier(g,count){
 return g.filter(Boolean).map(e=>e.t).sort((a,b)=>b-a)[count-1]??-1
}
function statLine(b){
 let a=0,d=0
 for(const e of b.gear)if(e){if(isAttack[e.s])a+=value(e);else d+=value(e)}
 const g=b.gear,j=b.model,l=b.lv
 b.two=setTier(g,2);b.four=setTier(g,4);b.six=setTier(g,6);b.eight=setTier(g,8)
 b.atk=Math.floor(([42,48,38][j]+l*.39+a)*(1+Math.max(0,b.two)*.012))
 b.max=Math.floor(([1020,680,820][j]+(l-80)*6+3.35*d)*(1+Math.max(0,b.four)*.014))
 b.mpMax=[170,320,250][j]+l
 b.armor=Math.min(.52,d/(d+1700))
 b.crit=.06+.011*(g[4]?g[4].t+1:0)+Math.max(b.six,0)*.01
 b.drain=(g[16]?.t+1||0)*.006+Math.max(b.eight,0)*.005
 if(b.boons){
  b.atk=Math.floor(b.atk*(1+b.boons[0]*.15))
  b.max=Math.floor(b.max*(1+b.boons[1]*.2))
  b.drain=Math.min(.42,b.drain+b.boons[2]*.02)
 }
 b.power=Math.round(b.atk*6+b.max*.5+d+b.crit*1300+b.drain*4000)
 b.hp=Math.min(b.max,b.hp)
}
function needXp(l){return 100+Math.max(0,l-80)*3}
function salvage(e){return Math.round((e.t+1)**1.5*36*(1+e.roll/100+e.plus*.4))}
function forgeCost(e){return (e.plus+1)*(e.t+1)*90}
function calcTier(z){return Math.min(11,z.t+(z.id===9?2:0))}
