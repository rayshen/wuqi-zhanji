'use strict'

// One frame per place. Subviews keep their parent's tabs and selected entry.
const smithPages=[['work_enhance','强化'],['fusion','合成'],['work_repair','修理'],['work_oil','祝福油'],['work_edge','武器升级'],['work_recast','拆解重铸'],['work_buy','材料铺']]
const activityPages=[['adventures','日常'],['currentTide','四方星潮'],['marchHub','天外征途'],['festivals','江湖会馆'],['oracles','五神密令'],['practiceHall','万象演武'],['eventDetail','两界行令']]
const guidePages=[['wardrobe','神装试穿'],['oldBook','首领专属'],['lord','神器'],['starChart','十二生肖']]
const settingPages=[['config0','基础'],['config1','拾取'],['config4','回收'],['config2','战斗'],['config3','快捷栏'],['identity','角色管理'],['help','玩法说明']]

function panelSections(page=view){
 if(['bag','goodsBag','store','clearance','bagSigns','bagArtifacts','inbox'].includes(page)){
  const tabs=[['bag','背包'],['goodsBag','物品']]
  if(!inYard())tabs.push(['store','仓库'],['clearance','批量回收'],['bagSigns','生肖'],['bagArtifacts','神器'],['inbox','暂存'])
  return ['行囊',tabs,page]
 }
 if(page==='smith'||page==='fusion')return ['铁匠铺',smithPages,page==='fusion'?'fusion':'work_'+smithTab]
 if(page==='inspect')return ['查看角色',[['equipView','装备'],['statView','属性']],detailPage?'statView':'equipView']
 if(['gear','sets','tactics','companions','beastBag'].includes(page)){
  const tabs=[['equipView','装备'],['statView','属性'],['sets','套装'],['tactics','战印']]
  if(!inYard())tabs.push(['companions','宝宝',hero.lv<400])
  const key=page==='gear'?(detailPage?'statView':'equipView'):page==='beastBag'?'companions':page
  return ['角色',tabs,key]
 }
 if(['settings','rename','help'].includes(page))return ['设置',settingPages,page==='help'?'help':page==='rename'||settingsPage===5?'identity':'config'+settingsPage]
 if(['chronicle','riverIndex','letter','chapterLetter'].includes(page)&&!runArea){
  const tabs=[['storyHome','主卷'],['oldChapters','旧案'],['archive','证物']]
  if(tale().chapter>=4)tabs.push(['courtBook','两座王庭'])
  if(tale().chapter>=5)tabs.push(['riverIndex','远行录'])
  if(hero.lv>=200)tabs.push(['letterBook','闻灯来信'])
  const active=page==='chapterLetter'?'letterBook':page!=='chronicle'?'riverIndex':leaf===7?'archive':leaf>=8&&leaf<=10?'courtBook':leaf===-1?'oldChapters':'storyHome'
  return ['无旗志',tabs,active]
 }
 if(['map','grounds','quest','huntBook','huntPrize','inkPrize'].includes(page)){
  const quests=!['map','grounds'].includes(page)
  const tabs=landOrder.map((n,i)=>['chapter'+i,n?lands[n]:'无尽深渊'])
  tabs.push(quests?['huntBook','三王悬赏']:['huntNow','练级场'])
  return [quests?'悬赏':'传送',tabs,page==='grounds'?'huntNow':['quest','map'].includes(page)?'chapter'+groupTab:'huntBook']
 }
 const act={adventures:'adventures',gateMenu:'adventures',lodgeMenu:'adventures',treasure:'adventures',festivals:'festivals',exchange:'festivals',oracles:'oracles',practiceHall:'practiceHall',eventDetail:'eventDetail',marchHub:marchChoice<4?'currentTide':'marchHub'}[page]
 if(act)return ['活动',activityPages,act]
 const guide={wardrobe:'wardrobe',tierSources:'wardrobe',artifact:'lord',codex:'oldBook',starChart:'starChart'}[page]
 if(guide&&!inYard())return ['图鉴',guidePages,guide]
}
function sectionRail([name,tabs,active]){
 const links=tabs.map(([id,label,locked])=>{
  const at=id===active
  return `<button id="${id}" aria-current="${at?'page':'false'}" ${locked?'disabled aria-label="宝宝，400级开启"':''}><span>${label}</span>${locked?'<small>400 级</small>':''}</button>`
 }).join('')
 return `<nav class="pageRail" aria-label="${name}">${links}</nav>`
}
function sectionButton(id){
 if(id==='backFair'){show('festivals');return true}
 if(id==='eventDetail'){show('eventDetail');return true}
 if(['chapterLetter','riverIndex','letter'].includes(view)&&(id==='archive'||id==='courtBook')){
  leaf=id==='archive'?7:10;show('chronicle');return true
 }
 if(['help','rename'].includes(view)&&id.startsWith('config')){settingsPage=Number(id.slice(6));show('settings');return true}
 if(id==='inbox'){show('inbox');return true}
 if(id==='bagArtifacts'){
  bookZone=treasures.slice(1).find(e=>divine().seen[e.id])?.id||1
  show('bagArtifacts');return true
 }
 if(id==='openSigns'){nextMissingSign();show('bagSigns');return true}
 if(id==='bagSigns'){
  skyChoice=packedSigns()[0]??Math.max(0,animalNames.findIndex((_,i)=>stars().mask&(1<<i)))
  show('bagSigns');return true
 }
 if(id==='equipSign'&&['bag','bagSigns','starChart'].includes(view)){
  const i=view==='bag'?packedSigns()[selectedItem-hero.bag.length-bagGoods().filter(row=>row[2]).length]:skyChoice
  if(toggleSign(i)){skyChoice=i;show(view==='bag'?'bagSigns':view)}
  return true
 }
 if(id==='identity'||id==='backIdentity'){settingsPage=5;show('settings');return true}
 if(id==='practiceHall'&&!runArea){show('practiceHall');return true}
 if(id==='currentTide'){marchButton('marchSlot',tideWindow().index);return true}
 if((id==='equipView'||id==='statView')&&view!=='gear'&&view!=='inspect'){
  show('gear');detailPage=Number(id==='statView');panel();return true
 }
 // Fusion, rewards and the training grounds share their parent navigation.
 if(id.startsWith('work_')&&view==='fusion'){
  committedPlan=null;crucible=[];openSmith(id.slice(5));return true
 }
 return false
}

// Read live ownership. Pending loot, escrow and equipped pet gear must
// never become copies that the player could recycle or redeem twice.
function inboxPanel(){
 const h=hero,j=hero.journey,a=ascent(),rows=[]
 const row=(pic,name,state)=>rows.push(`<div>${pic}<span>${name}</span><small>${state}</small></div>`)
 for(const e of h.unclaimed)row(ico(iconOf(e)),titleOf(e),'待领 · 腾格后过图')
 for(const key of stockKeys){
  const [name,art]=stockKinds[key],n=h.pendingGoods[key],stored=storedStock(key)
  if(n)row(ico(art),name+' ×'+(key==='ore'?n.length:n),'待领 · 腾格自动入包')
  if(stored)row(ico(art),name+' ×'+stored,'寄存 · 在物品页取回')
 }
 animalNames.forEach((_,i)=>{if(signWaiting(i))row(signMedal(i),signName(i),'待领 · 生肖页可佩戴')})
 if(j.escrow)row(ico(128),'天关宝箱 · 第'+j.escrow.stage+'关','闯天关 · 待领取')
 if(h.smith.order)row(ico(iconOf(h.smith.order.weapon)),titleOf(h.smith.order.weapon),'铁匠铺 · '+(kilnSeconds()?'锻造中':'待取回'))
 if(j.cache)row(ico(130),'已揭藏宝图 · '+zones[j.cache.id].name,'寻龙探宝 · 进行中')
 a.gear.forEach(i=>{if(i>=0)row(ico(stockKinds[beastKey(i)][1]),beastName(i),'宝宝已穿戴')})
 oracles.forEach((t,i)=>{if(stars().won&(1<<i))row(ico([142,137,82,89,140][i]),t[5],'五神密令 · '+t[0])})
 cases.forEach((c,i)=>{if(tale().choices[i]&2)row(ico(15),c.deed,'证物 · '+c.place)})
 lampLetters.forEach((_,i)=>{if(letterKnown(i))row(ico(15),'鱼灯信 · '+journeyLine[i].title,'远行录')})
 if(h.lettersRead&1)row(ico(15),'闻灯来信 · 二百级','主卷')
 if(h.lettersRead&2)row(ico(15),'闻灯来信 · 三百级','主卷')
 if(a.proof)row(ico(140),'破境凭证','已用于突破')
 row(ico(24),'回城卷 ×∞','随身常备')
 shell('暂存与凭证','待领、寄存与已交付的物品不占背包格',`<div class="pendingShelf scroll">${rows.join('')}</div>`)
}

// Only a jump between different places creates a return link. Switching
// tabs never adds history. Battle, movement and settlement are not pages.
const previousPages=[]
function pageFamily(page){
 return ({menu:'界面',shop:'商铺',career:'商铺',manualSources:'技能',skillbook:'技能',team:'组队'})[page]||panelSections(page)?.[0]
}
function rememberPage(to){
 if(!view||runArea){previousPages.length=0;return}
 const family=pageFamily(view),next=pageFamily(to)
 if(!family||!next){previousPages.length=0;return}
 if(family===next)return
 const at=previousPages.findIndex(p=>p.family===next)
 if(at>=0){previousPages.length=at;return}
 previousPages.push({view,family,selectedItem,selectedMap,settingsPage,bookZone,skyChoice,leaf,detailPage,learn,gearSlot,tier,fancy,lookIndex,goodsIndex,
  marks:view==='clearance'?[...clearSelection]:null})
}
function returnPage(){
 if(!previousPages.length||runArea||!hero.hp)return
 const p=previousPages.pop()
 ;({view,selectedItem,selectedMap,settingsPage,bookZone,skyChoice,leaf,detailPage,learn,gearSlot,tier,fancy,lookIndex,goodsIndex}=p)
 if(view==='map'||view==='quest')groupTab=landTab(selectedMap)
 clearSelection=new Set((p.marks||[]).filter(e=>hero.bag.includes(e)&&canMark(e)))
 showcase=null
 panel()
}
