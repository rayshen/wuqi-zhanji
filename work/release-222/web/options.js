'use strict'
const shortcutChoices=[
 ['wardrobe',65,'神装'],['adventures',128,'活动'],['forge',62,'铁匠'],['rec',23,'回收'],['shop',22,'商铺'],['lord',60,'神器'],['gate',35,'传送'],
 ['yard',134,'演武'],['goodsOre',137,'升刀'],['store',22,'仓库'],['bookcase',15,'秘籍'],['bounty',61,'悬赏'],['lootRules',64,'拾取'],['guard',131,'守关'],['openStory',15,'主线'],['tactics',60,'战印'],['marchHub',140,'征途'],['companions',92,'宝宝']
]
const standardBar=()=>[0,1,2,3,4,5,6]
const defaultFilter=()=>({floor:0,byLevel:true,scrapRare:1,scrapStyle:false,patrol:true,crowdLabels:false,extreme:true,better:true,hp:55,mp:25,quest:true,wing:true,fold:false})
let settingsPage=0,changeSlot=0
function loadControls(){
 hero.rules={...defaultFilter(),...hero.rules}
 hero.rules.music??=45
 hero.bar??=standardBar()
 follow=hero.rules.quest;smallChat=hero.rules.fold;menuPin=null
}
function keepRare(d){
 const e=d.e
 return e.reviveScroll||d.focus||d.owner||e.tide!=null||e.crown!=null||e.soul!=null||e.book!=null||e.relic||e.ring!=null||e.lock||e.luck||e.plus||e.trialEdge||e.edge
}
function meetsFloor(d){
 const r=hero.rules,e=d.e
 const meets=r.floor>=310?gearLevel(e)>=r.floor:combatTier(e)>=r.floor
 if(keepRare(d)||meets||r.extreme&&e.roll>=18||keepForFusion(e))return true
 if(!r.better)return false
 // Only cache the upgrade decision for this drop on the ground. statLine
 // replaces the stats array whenever gear, level, breakage or boons change.
 if(d.checkedStats!==hero.stats){
  d.keepUpgrade=worthKeeping(e)
  d.checkedStats=hero.stats
 }
 return d.keepUpgrade
}
const secureDrop=d=>d.kept||meetsFloor(d)
// A beam is cosmetic. Deliberately kept and manually selected loot must
// follow the same overflow and save paths even without a beam.
const bankableDrop=d=>d.beam||d.kept||d.focus||d.owner||d.e.origin!=null||keepForFusion(d.e)
function shortcutRow(med){
 return hero.bar.map(i=>i===-1?'':med(...shortcutChoices[i])).join('')
}
function optionPanel(){
 const p=hero.pref,r=hero.rules
 const row=(id,label,ok,off=false)=>`<button id="${id}" ${off?'disabled':''} class="checkOption ${ok?'checked':''}"><i>${ok?'✓':''}</i>${label}</button>`

 const toggle=(name,label)=>row('pref'+Object.keys(defaults).indexOf(name),label,p[name])
 const slider=(id,name)=>`<div class="threshold"><span>${name}</span>${btn(id+'Down','−')}<strong>${r[id]}%</strong>${btn(id+'Up','＋')}</div>`
 const basic=()=>`<h3>画面与辅助</h3><div class="checks">${row('grid','站位格与刺杀线',hero.grid)+row('follow','悬赏追踪',follow)+toggle('sound','战斗音效')+toggle('beams','掉落光柱')+toggle('simple','精简战斗特效')+toggle('clearFight','战斗精简遮挡')+row('wing','显示其他人物翅膀',r.wing)+row('roam','散人自主打宝',hero.roaming)+row('shrinkOpt','收起聊天记录',smallChat)}</div>
 <hr><div class="actions">${row('crowdLabels','显示城内所有散人名牌',r.crowdLabels)+btn('musicDown','−')+btn('musicMute',r.music?'音乐 '+r.music+'%':'音乐 · 关',r.music?'active':'')+btn('musicUp','＋')}</div>`
 const loot=()=>`<h3>自动拾取　<small class="green">常开 · 手打、挂机均生效</small></h3><div class="checks">${row('keepBetter','低于档次也捡提升装',r.better)+row('keepBest','低于档次也捡极品',r.extreme)+toggle('recycle','拾取后自动回收')}</div>
 <hr><h3>最低拾取档次　<small>${r.floor===12?'仅保留勾选项和珍品':(r.floor>=310?r.floor+'级':tiers[r.floor])+'及以上'}</small></h3>
 <div class="gradeButtons">${[...tiers.keys(),310,320,330,340,350,360,370,380,12].map(i=>btn('floor'+i,i===12?'仅优先项':i>=310?i+'级':tiers[i],r.floor===i?'active':'')).join('')}</div>
 <p class="desc">12 格内自动捡，低于门槛可点名走过去捡。锁定、秘籍、潮纹和留料优先。</p>`
 const recycling=()=>{
  const q=suggestedScrap()
  return `<div class="scrapOptions">
   <h3>自动回收　<small>${r.byLevel?'只收装等低于 '+(hero.lv-50)+' 的装备 · 不含 '+(hero.lv-50):'按同部位属性比较'}</small></h3>
   <div class="scrapModes">${['保留所有极品','只收低级极品','同级极品也收'].map((s,i)=>btn('rareMode'+i,s,r.scrapRare===i?'active':'')).join('')}</div>
   <div class="checks">${toggle('recycle','拾取后自动回收')+row('reserve',r.pattern?'留同款 · '+baseTitleOf(r.pattern):'保留全部合成材料',r.reserve||!!r.pattern)+row('scrapStyle','清理低级特性武器',r.scrapStyle)}</div>
   <div class="actions">${btn('byLevel',r.byLevel?'✓ 按人物等级减 50':'改按人物等级减 50',r.byLevel?'active':'')}<small>保留 390+、散人、投资、锁定、专属和物品。</small></div>
   <div class="scrapPreview"><div>规则匹配 <b>${q.count}</b> 件　含极品 <b>${q.rare}</b> 件<br><small>金币 +${q.gold}　玄晶 +${q.frags}</small></div>${btn('rec','选择装备','primary',inYard())}</div>
  </div>`
 }
 const battle=()=>`<h3>自动补给</h3><div class="checks">${toggle('potion','生命与魔法自动喝药')}</div>
 ${slider('hp','生命低于此值喝红药')+slider('mp','魔法低于此值喝蓝药')}
 <hr><h3>战斗辅助</h3><div class="checks${!job?' swordChecks':''}">${row('patrol','清场后巡猎',r.patrol)}${!job?swordSwitches(row):job===1?'<p class="desc">挂机自动开盾，远程施法。</p>':btn('venomMode','手动施毒 · '+['交替','红毒','绿毒'][hero.poisonMode],'active')}</div>`
 const customize=()=>`<h3>点上排选位置，再点下排换按钮</h3>
 <div class="barOptions">${hero.bar.map((k,i)=>`<button class="${changeSlot===i?'chosen':''}" id="barSlot${i}">${k<0?'空位':ico(shortcutChoices[k][1])+shortcutChoices[k][2]}</button>`).join('')}</div><hr>
 <div class="barOptions">${shortcutChoices.map(([,n,label],i)=>`<button id="barChoice${i}" class="${hero.bar[changeSlot]===i?'chosen':''}">${ico(n)}${label}</button>`).join('')}</div>
 <div class="actions">${btn('hideShortcut','隐藏此位')+btn('resetShortcut','恢复默认')}</div>`
 const identity=()=>`<div class="identityBox">${ico(65)}<h3>${safe(hero.name)}</h3><p>${['战士','法师','道士'][job]}　${hero.lv} 级</p><div class="actions">${btn('rename','改名','',!!runArea)+btn('role','切换角色','',!!runArea)}</div></div>`
 shell('系统设置',inYard()?'演武试用 · 本场更改离场还原':saveProblem?'无法保存，请检查本机空间':'每个角色独立保存',`<div class="pane configBody">${[basic,loot,battle,customize,recycling,identity][settingsPage]()}</div>
 <div class="foot">${settingsPage===0?btn('fullscreen','全屏'):''}${btn('closeSettings','完成','primary main')}</div>`)
}
let clearSelection=new Set(),clearStamp=''
const canMark=e=>e&&!isUtility(e)&&!e.lock&&!e.trialEdge
function startRecycle(e){
 if(inYard())return
 clearSelection=new Set(canMark(e)?[e]:[])
 show('clearance')
}
function changeOption(id,i){
 if(id==='rec'||id==='clearance'){
  if(view!=='clearance')startRecycle()
  return true
 }
 if(view==='clearance'&&id!=='recycleRules'){
  if(/^bagItem\d+$/.test(id)){
   const e=hero.bag[i]
   if(!canMark(e))return true
   if(clearSelection.has(e))clearSelection.delete(e)
   else clearSelection.add(e)
  }else if(id==='clearNone')clearSelection.clear()
  else if(id==='markOld')clearSelection=suggestedScrap().items
  else if(id==='clearTake'){
   if(!clearSelection.size)return true
   const n=clearByLevel(400,clearSelection,clearStamp)
   clearSelection.clear();panel()
   note(n?'已回收 '+n+' 件':'背包有变，请重新选择')
   return true
  }else return false
  panel();return true
 }
 if(id==='lootRules'||id==='recycleRules'){settingsPage=id==='lootRules'?1:4;show('settings');return true}
 if(view!=='settings')return false
 const r=hero.rules
 if(id.startsWith('config'))settingsPage=i
 else if(id==='byLevel')r.byLevel=!r.byLevel
 else if(id.startsWith('rareMode')&&i<=2)r.scrapRare=i
 else if(id.startsWith('floor'))r.floor=i
 else if(id.startsWith('barSlot'))changeSlot=i
 else if(id.startsWith('barChoice')){
  const old=hero.bar.indexOf(i)
  if(old>=0)hero.bar[old]=hero.bar[changeSlot]
  hero.bar[changeSlot]=i
 }else if(/^(hp|mp)(Up|Down)$/.test(id)){
  const k=id.slice(0,2);r[k]=clamp(r[k]+(id.endsWith('Up')?5:-5),10,95)
 }else switch(id){
  case 'musicUp':case 'musicDown':case 'musicMute':
   if(r.music)r.oldMusic=r.music
   r.music=id==='musicMute'?(r.music?0:r.oldMusic||45):clamp(r.music+(id==='musicUp'?10:-10),0,100)
   syncMusic();break
  case 'scrapStyle':r.scrapStyle=!r.scrapStyle;break
  case 'reserve':if(r.pattern)delete r.pattern;else r.reserve=!r.reserve;break
  case 'patrol':r.patrol=!r.patrol;break
  case 'crowdLabels':r.crowdLabels=!r.crowdLabels;break
  case 'keepBest':r.extreme=!r.extreme;break
  case 'keepBetter':r.better=!r.better;break
  case 'wing':r.wing=!r.wing;break
  case 'follow':follow=r.quest=!follow;break
  case 'shrinkOpt':smallChat=r.fold=!smallChat;break
  case 'hideShortcut':hero.bar[changeSlot]=-1;break
  case 'resetShortcut':hero.bar=standardBar();break
  case 'closeSettings':if(previousPages.length)returnPage();else closePanel();return true
  default:return false
 }
 if(id.startsWith('barChoice')||['resetShortcut','hideShortcut','shrinkOpt'].includes(id))hud()
 persist();panel();return true
}
function pageDisc(){
 return `<button id="swap" aria-label="切换技能页，当前第${hpage()}页">${metal(0)}<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3"><path d="M11 30A19 19 0 0 1 44 17L50 23M49 30A19 19 0 0 1 16 43L10 37M49 11L50 23L38 22M22 38L10 37L11 49"/></svg><b>${hero.page?'Ⅱ':'Ⅰ'}</b></button>`
}


const pickupDwell=.5,lootReach=12
const dropDwell=d=>d.e.roll>=18||d.e.t>=9||keepRare(d) ? .5 : .35
function lootInReach(d,range=tiles(hero,d)){
 return d.inReach||range<=lootReach&&visibleLine(hero,d)||d.fell&&tiles(hero,d.fell)<=lootReach&&visibleLine(hero,d.fell)
}
// A tap requests a walk. The dwell timer begins on arrival, even for old loot.
function approachDrop(d){
 if(!drops.includes(d))return
 stopAttack();auto=false;goal=null
 const b=occupied(d,hero)
 if(b&&!b.ally&&!b.pet)return note('物品上有人，等他让开再捡')
 if(!route(hero,d,0,false,false,true))return note('前方受阻，先清开一条路')
 for(const other of drops)other.requested=false
 d.requested=true;d.since=null
 if(tiles(hero,d))navigate(d,null,true)
}
function tickDrops(settle=false){
 // Story combat freezes on victory, but the reward reveal keeps running.
 const linger=inTale()&&runArea.won?runArea.linger:0
 for(let i=drops.length-1;i>=0;i--){
  const d=drops[i],range=tiles(hero,d)
  if(time-d.t>100&&!d.exhibit){
   if(bankableDrop(d)&&secureDrop(d)&&!collect(d,true))hero.unclaimed.push(d.e)
   drops.splice(i,1);continue
  }
  if(d.requested&&range&&(!goal||tiles(goal,d)))d.requested=false
  // The picker is independent of auto-combat. Check the kill cell too:
  // a scatter offset can land behind a rock even if the enemy was visible.
  if(!d.exhibit&&!d.requested&&lootInReach(d,range)&&meetsFloor(d)){
   d.since=null
   // Allow the player to keep moving during the brief ground display.
   if(!settle&&time-d.t+linger+1e-8<dropDwell(d)){d.inReach=true;continue}
   d.inReach=false
   if(collect(d)){
    drops.splice(i,1)
    effect('looted',d,gearColor(d.e),(d.e.t>=9||d.e.relic) ? .86 : .4,0,{drop:d,linger})
   }
   continue
  }
  if(range||hero.arrival>time||!d.requested&&!d.exhibit&&!meetsFloor(d)){d.since=null;continue}
  d.since??=time
  if(time-d.since+1e-8>=pickupDwell){
   if(collect(d,false,!!d.requested||!!d.exhibit))drops.splice(i,1)
   else d.since=time
  }
 }
}
