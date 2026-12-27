'use strict'
const validPlayerName=s=>typeof s==='string'&&/^[\u3400-\u9FFF0-9A-Za-z]{2,8}$/.test(s)
// Whole points are displayed. Fractional wear is retained across saves.
const takenName=(s,except=-1)=>townPlayerNames.has(s)||players.some(([n])=>n===s)||Object.entries(saves).some(([k,o])=>+k!==except&&(o.name||heroNames[+k])===s)
const itemMax=e=>e.cap??([32,27,9,14,12,10,10,13,11,15,10,9,16,12,10,11,8,12][e.s]+Math.floor(combatTier(e)/2))
const durability=e=>e.dur??itemMax(e)*100
const usable=e=>e&&durability(e)>0?e:null
const worn=(o,i)=>usable(o.gear?.[i])
const hpOfItem=e=>Math.ceil(durability(e)/100)
const condition=e=>(durability(e)/100)+' / '+itemMax(e)
const damaged=e=>!!e&&durability(e)<itemMax(e)*100
function spendDurability(o,i,n){
 const e=worn(o,i)
 if(!e)return
 const old=durability(e)
 e.dur=Math.max(0,old-n)
 if(o===hero&&(old>200&&e.dur<=200||!e.dur)){
  const msg=titleOf(e)+(e.dur?' 持久不足，请修理':' 持久耗尽，属性已失效')
  note(msg);log(msg,'#ff9d68')
 }
 return !e.dur
}
function refreshBrokenGear(o){
 if(o===hero){updateGearStats();nextUpgrade()}else statLine(o)
}
function wearSlot(o,i,n){
 if(spendDurability(o,i,n))refreshBrokenGear(o)
}
function damageWear(o){
 // One hit may exhaust both items. Resolve both before updating the sheet.
 const armor=spendDurability(o,1,3)
 const cycle=[9,2,3,6,5,11,8,10,4,7,12,13,14,15,16,17]
 const k=o.wearStep||0
 const other=spendDurability(o,cycle[k],6)
 o.wearStep=(k+1)%cycle.length
 if(armor||other)refreshBrokenGear(o)
}
// No permanent damage for regular maintenance. Only a repair on a
// half-worn or worse item needs special service to protect the cap.
const deepWear=e=>itemMax(e)>1&&durability(e)<=itemMax(e)*50
function repairQuote(e,special){
 if(!damaged(e))return 0
 const loss=itemMax(e)*100-durability(e)
 return Math.ceil(loss*(6+combatTier(e)*2)*(special&&deepWear(e)?2:1)/100)
}
function repairPlan(all,special){
 const list=(all?hero.gear:[hero.gear[gearSlot]]).filter(damaged)
 const gold=list.reduce((n,e)=>n+repairQuote(e,special),0)
 return {list,gold,loss:special?0:list.filter(deepWear).length}
}
function repairGear(all,special){
 if(!nearShop())return note('回城或到营地修理')
 const {list,gold}=repairPlan(all,special)
 if(!list.length||hero.gold<gold)return note(!gold?'无需修理':'金币不足')
 hero.gold-=gold
 for(const e of list){
  if(!special&&deepWear(e))e.cap=Math.max(1,itemMax(e)-1)
  e.dur=itemMax(e)*100
 }
 updateGearStats();nextUpgrade();persist();cue('gear')
 note((special?'特殊修理':'普通修理')+'完成 · '+list.length+' 件　金币 −'+gold)
}
function initSmith(){
 hero.smith={oil:4,purities:[],order:null,last:'',...hero.smith}
}
function addIron(n){
 return grantStock('ore',Array.from({length:n},()=>6+rand(13)))
}
function oilDrop(m){
 if(m.summon||m.tomb||m.trial||runArea)return
 if(m.boss||m.elite||Math.random()<.009){
  const n=m.boss?2:1
  if(grantStock('oil',n))log('拾得祝福油 ×'+n,'#f6da67')
 }
}
function oilChance(e){
 const l=e.luck||0
 return {up:l<0?100:[100,80,65,51,39,26,14,0][l],down:l>0&&l<7?Math.min(22,6+2*l):0}
}
function useOil(){
 const e=worn(hero,0),s=hero.smith
 if(!e||e.trialEdge||!s.oil||e.luck>=7)return
 const {up,down}=oilChance(e),v=rand(100)
 s.oil--;const plus=v<up?1:v>=100-down?-1:0
 e.luck=(e.luck||0)+plus
 s.last=(plus>0?'武器获得祝福，幸运 +1':plus<0?'武器受到诅咒，幸运 −1':'祝福油没有生效')+'　当前幸运 '+e.luck
 label(hero,plus>0?'幸运 +1':plus<0?'诅咒 −1':'无效',plus>0?'#ffe56d':'#ff7e60')
 log(s.last,'#ffdb77');updateGearStats();nextUpgrade();persist();cue(plus>0?'gear':'hit')
}
const smithGoods=[['祝福油',139,400],['黑铁矿 · 纯度 8',121,180],['铜指环 · 祭炼用',7,240]]
function buySmith(i){
 const g=smithGoods[i]
 if(!nearShop()||!g||hero.gold<g[2])return note('请到营地或城内备足金币')
 if(!roomForPurchase(['oil','ore',null][i]))return
 hero.gold-=g[2]
 if(!i)grantStock('oil')
 if(i===1)grantStock('ore',[8])
 if(i===2)hero.bag.push({...item(2,0,0),copper:true,source:'铁匠铺'})
 persist();cue('gear');note('购得'+g[0])
}
const kilnSeconds=()=>Math.max(0,Math.ceil(((hero.smith.order?.until||0)-Date.now())/1000))
const canMelt=e=>e&&!e.realm&&e.tide==null&&e.origin==null&&[2,5,6,10,11].includes(e.s)&&!e.lock&&!e.relic&&!e.plus&&!e.luck&&e.soul==null&&usable(e)&&e.roll<18
function quoteEdge(p){
 const e=hero.gear[0],s=hero.smith
 const metal=s.purities.slice().sort((a,b)=>b-a).slice(0,p.n)
 const purity=metal.reduce((a,b)=>a+b,0)
 const trim=Array.from(new Set(p.gems)).filter(g=>hero.bag.includes(g)&&canMelt(g))
 const bonus=trim.reduce((n,g)=>n+Math.min(15,5+g.t+Math.floor(g.roll/4)),0)
 const chance=clamp(70+bonus-8*(e?.edge||0),12,96)
 const delta=purity>=80?1:purity>=60?0:purity>=35?-1:-2
 const gold=500+100*(e?.edge||0),frags=(p.quick?2:0)+(p.safe?3:0)
 const valid=!zone.id&&usable(e)&&!s.order&&!e.trialEdge&&(e.edge||0)<7&&trim.length>0&&trim.length<=3&&metal.length===p.n&&p.n>=3&&p.n<=6&&hero.gold>=gold&&hero.frags>=frags
 return {e,metal,purity,trim,chance,delta,gold,frags,valid}
}
function submitEdge(p,expected){
 const q=quoteEdge(p),s=hero.smith
 if(!q.valid||q.e!==expected)return false
 for(const n of q.metal)s.purities.splice(s.purities.indexOf(n),1)
 hero.ore=s.purities.length
 hero.bag=hero.bag.filter(e=>!q.trim.includes(e))
 hero.gold-=q.gold;hero.frags-=q.frags
 s.order={weapon:q.e,until:Date.now()+(p.quick?30000:3600000),edge:{win:rand(100)<q.chance,safe:p.safe,delta:q.delta}}
 hero.gear[0]=null;s.last='已交刀 · 取回后首次命中试刀'
 updateGearStats();nextUpgrade();persist();cue('gear')
 return true
}
function claimEdge(){
 const s=hero.smith,a=s.order
 if(!a||zone.id||kilnSeconds())return
 const e=a.weapon
 if(hero.gear[0]&&!bagFree())return note('请先腾出一个背包空位')
 s.order=null;e.trialEdge=a.edge
 if(!hero.gear[0])hero.gear[0]=e
 else hero.bag.push(e)
 s.last=hero.gear[0]===e?'已佩戴 · 对怪物出手或砍木桩试刀':'已放入背包，穿戴后试刀'
 updateGearStats();nextUpgrade();persist();cue('drop');note(s.last)
}
function testBlade(wear=0){
 const e=worn(hero,0),q=e?.trialEdge,s=hero.smith
 if(!q)return
 delete e.trialEdge
 const name=titleOf(e)
 if(!q.win&&!q.safe){hero.gear[0]=null;s.last=name+' 试刀失败，武器破碎'}
 else{
  if(q.win){
   const before=edgeBonus(e);e.edge=(e.edge||0)+1
   e.cap=Math.max(1,itemMax(e)+q.delta);e.dur=Math.min(durability(e),e.cap*100)
   s.last=name+' 升级成功 · '+attrNames[job]+'上限 +'+(edgeBonus(e)-before)
  }else s.last='升级失败 · 护刀生效，武器保留'
 }
 if(wear)spendDurability(hero,0,wear)
 updateGearStats();nextUpgrade();persist();note(s.last);log(s.last,'#ffdc74');cue(q.win?'gear':'hit')
}
// One token belongs to a single cast, including its delayed hits. A lingering
// spell cannot try (or break) a blade that was equipped after casting.
function weaponContact(o,t,attack){
 if(!attack?.weapon||attack.spent||!t.mob&&!t.bot&&!t.gear)return
 attack.spent=true
 if(worn(o,0)!==attack.weapon)return
 if(o===hero&&t.mob&&attack.weapon.trialEdge)return testBlade(1)
 wearSlot(o,0,1)
}

// Enhancement suffixes and rolls do not identify an equipment model.
const sigils=['破军','饮血','长生'],sigilText=['暴击 +2%','吸血 +1.2%','生命 +3.5%']
function fusionBlock(e){
 if(!e||e.book!=null||e.copper||e.relic||e.ring!=null||e.crown!=null)return '特殊物品'
 if(highIndex(e)===highGear.length-1)return '已达 400 级'
 if(e.lock)return '请先解锁'
 if(e.trialEdge)return '请先试刀'
 if(!usable(e))return '请先修理'
 if(e.origin!=null)return '散人掉装'
 return ''
}
const fuseBase=e=>!fusionBlock(e)
function samePattern(a,b){
 return a.t===b.t&&partName(a.s)===partName(b.s)&&a.realm===b.realm&&highIndex(a)===highIndex(b)&&baseTitleOf(a)===baseTitleOf(b)
}
// Protect one recipe, never the whole tier. A deliberately tracked pattern
// survives reload. A weapon invested in and put in the bag also counts.
function keepForFusion(e){
 if(!fuseBase(e))return false
 const tracked=hero.rules.pattern&&samePattern(hero.rules.pattern,e)
 if(!tracked&&e.s!==0)return false
 const copies=hero.bag.filter(b=>fuseBase(b)&&samePattern(b,e))
 const invested=b=>b.plus||b.edge||b.luck||b.soul!=null||b.tide!=null
 if(!tracked&&!copies.some(invested))return false
 if(invested(e))return true
 // A later high roll beats a weaker copy. Prefer the first on exact ties,
 // and let the normal recycle preview handle any displaced piece.
 let ahead=0
 const index=copies.indexOf(e)
 for(const [i,b] of copies.entries()){
  if(b===e)continue
  if(invested(b)||b.roll>e.roll||b.roll===e.roll&&(index<0||i<index))ahead++
 }
 return ahead<3
}
// Preview uses the same model builder as the final transaction. Shape and
// region can change at a boundary, so never copy them back from the base.
const madeBySmith=e=>e.source==='龙沙城 · 三合一'
function forgeModel(base,roll=base.roll){
 const i=highIndex(base)
 if(i===highGear.length-1)return null
 const result=i>=0||base.t===11?highModel(base.s,i+1,base.house||1,roll):item(base.s,base.t+1,roll)
 if(i<0&&base.t<11&&base.realm)result.realm=base.realm
 for(const key of ['house','style','plus','luck','edge','tide','soul']){
  if(base[key]!=null)result[key]=base[key]
 }
 const bonus=itemMax(base)-itemMax({...base,cap:undefined})
 if(bonus>0)result.cap=itemMax(result)+bonus
 result.source='龙沙城 · 三合一'
 return result
}
function fusionPlan(parts,seal=-1){
 if(parts.length!==3||new Set(parts).size!==3||![-1,0,1,2].includes(seal))return null
 const list=parts.slice(),base=list[0]
 if(list.some(e=>!hero.bag.includes(e)||!fuseBase(e)||!samePattern(base,e)))return null
 if(seal>=0&&base.soul!=null)return null
 const result=forgeModel(base,Math.max(base.roll,Math.min(25,Math.max(...list.map(e=>e.roll))+2)))
 if(seal>=0)result.soul=seal
 if(result.soul!=null)result.lock=true
 const i=highIndex(result),cost=i<0?result.t:12+i
 const gold=200*cost,frags=cost<4?0:cost,stones=(seal>=0?2:0)+(result.t===11?3:0)
 const need=i<0?80+15*(cost-1):result.realm===5?400:300
 const error=zone.id?'回城后才能合成':hero.lv<need?'需要 '+need+' 级':result.realm===5&&signsKnown()<12?'需集齐十二生肖':result.summit===2&&!ascent().vault?'先斩无极殿主':hero.gold<gold?'金币不足':hero.frags<frags?'玄晶不足':hero.journey.stones<stones?'魂石不足':''
 return {parts:list,stamp:JSON.stringify(list),seal,result,gold,frags,stones,error}
}
function fuseGear(plan){
 if(!plan)return false
 const q=fusionPlan(plan.parts,plan.seal)
 if(!q||q.error||q.stamp!==plan.stamp||q.gold!==plan.gold||q.frags!==plan.frags||q.stones!==plan.stones||JSON.stringify(q.result)!==JSON.stringify(plan.result))return false
 hero.gold-=q.gold;hero.frags-=q.frags;hero.journey.stones-=q.stones
 hero.bag=hero.bag.filter(e=>!q.parts.includes(e))
 hero.bag.push(q.result);nextUpgrade();persist();cue('drop')
 log('合成成功 · '+titleOf(q.result),'#ffcf63')
 return q.result
}

// The smith only consumes the exact loose piece shown in the preview.
// Locked items, outstanding trials and the last copy of a relic are excluded.
function ashYield(e){
 if(!e||isUtility(e)||e.lock||e.trialEdge||e.ring!=null||e.crown!=null||!hero.bag.includes(e))return 0
 if(e.relic)return [...hero.bag,...hero.gear,...hero.store].some(a=>a!==e&&a?.relic===e.relic)?5:0
 return highIndex(e)>=0?2+Math.floor(highIndex(e)/3):0
}
const canEtch=e=>!!e&&!!e.s&&highIndex(e)>=0&&!e.lock&&!e.relic&&e.crown==null&&e.ring==null&&!e.trialEdge&&!!usable(e)
function recastOrder(e,i){
 if(zone.id||!hero.hp||runArea||!hero.bag.includes(e))return false
 if(i===-1){
  const n=ashYield(e)
  if(!n)return false
  hero.bag.splice(hero.bag.indexOf(e),1);grantStock('soul',n)
  log('【拆解】'+titleOf(e)+' · 魂石 +'+n,'#86ffce')
 }else{
  const gold=masterPrice(80000)
  if(!canEtch(e)||!Number.isInteger(i)||!tides[i]||e.tide===i||hero.gold<gold||hero.journey.stones<8)return false
  hero.gold-=gold;hero.journey.stones-=8;e.tide=i;e.lock=true
  log('【重铸】'+titleOf(e)+' · '+tides[i]+'，已上锁','#87ffde')
 }
 nextUpgrade();persist();cue('gear');return true
}
function breakBeast(i){
 const a=ascent()
 if(!hero.hp||runArea||!Number.isInteger(i)||i<6||i>8||!(a.pack[i]>0))return false
 a.pack[i]--;grantStock('soul',4)
 log('【拆解】'+beastName(i)+' · 魂石 +4','#87ffde')
 persist();cue('gear');return true
}
