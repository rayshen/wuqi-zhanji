'use strict'
let smithTab='repair',kilnPlan,smithConfirm=null
function openSmith(tab){
 recastChoice=null;recastConfirm=false
 smithTab=tab;smithConfirm=null
 kilnPlan={n:3,gems:[],quick:true,safe:true}
 show('smith')
}
const costLine=(g,f=0)=>g+' 金币'+(f?'　'+f+' 玄晶':'')
function clockSmith(){
 if(view!=='smith'||!hero.smith.order||!$('takeBlade'))return
 const sec=kilnSeconds()
 val('remaining',sec?'还需 '+Math.floor(sec/60)+' 分 '+sec%60+' 秒':'已出炉')
 $('takeBlade').disabled=!!sec||!!zone.id
}
function smithPanel(){
 const h=hero,s=h.smith,o=s.order
 const tabs=[['enhance','强化'],['repair','修理'],['oil','祝福油'],['edge',o?'取回武器':'武器升级'],['buy','材料铺'],['recast','拆解重铸']]
 const top=`<div class="tabs">${btn('fusion','装备合成','forgeLink')+tabs.map(([a,t])=>btn('work_'+a,t,smithTab===a?'active':'')).join('')+btn('huntBook',bountyLabel(),'forgeLink')}</div>`
 const tip=smithTab==='recast'?'仅处理背包未锁装备 · 武器潮纹仍由三王悬赏定向 · 400 级后每级强化与重铸减价 0.25%':smithTab==='enhance'?'只强化已穿戴的装备，每级增加 7% 基础属性，最高 +9。':zone.id&&!nearShop()?'野外可强化，合成和升级武器须回城。营地能修理、买材料。':zone.id?'营地可修理和买材料，升级武器须回城。':'轻损同价。剩余持久 ≤50% 时，普修扣上限，特修保上限。'
 const footer=`<div class="foot">${btn('bag','背包')}<small>${tip}</small>${zone.id?btn('backHome','回城'):btn('char','角色装备')}</div>`
 if(!h.gear[gearSlot]&&h.gear.some(Boolean))gearSlot=h.gear.findIndex(Boolean)
 const part=smithTab==='recast'?recastPanel():smithConfirm?smithReview():smithTab==='enhance'?enhancePanel():smithTab==='repair'?repairPanel():smithTab==='oil'?oilPanel():smithTab==='edge'?edgePanel():goodsPanel()
 shell('铁匠铺',`金币 ${h.gold}${smithDiscount()?'　强化、重铸降 '+smithDiscount()+'%':''}　玄晶 ${h.frags}　黑铁 ${h.ore}　祝福油 ${s.oil}　·　${nearShop()?zone.id?'补给营地':'龙沙城':'野外'}`,top+`<div class="smithContent">${part}</div>`+footer)
 clockSmith()
}
function enhancePanel(){
 const e=hero.gear[gearSlot]
 if(!e)return '<div class="pane center">请先穿戴要强化的装备。</div>'
 const next={...e,plus:Math.min(9,e.plus+1)},gold=forgeCost(e),gems=Math.ceil((e.plus+1)/3)
 const row=(a,i)=>a?`<button id="enhanceSlot${i}" class="mendPick ${gearSlot===i?'on':''}">${ico(iconOf(a))}<span>${slots[i]}<br><small class="gold">+${a.plus}</small></span></button>`:''
 const before=itemStats(e),after=itemStats(next)
 const stats=before.map(([lo,hi],i)=>hi?`<div>${attrNames[i]}　${lo}–${hi}${e.plus<9?'　→　<b class="green">'+after[i].join('–')+'</b>':''}</div>`:'').join('')
 const reason=e.plus>=9?'强化已满':e.trialEdge?'请先试刀':!usable(e)?'请先修理':hero.gold<gold?'金币不足':hero.frags<gems?'玄晶不足':''
 return `<div class="divide"><div class="mendList scroll">${hero.gear.map(row).join('')}</div>
 <div class="pane center scroll enhancePreview">${cell(e)}<h3>${titleOf(e)}</h3>${stats}
 <p class="gold">${e.plus>=9?'已达上限':costLine(gold,gems)}</p>
 ${btn('strengthen',reason||'强化至 +'+next.plus+' · 必成','primary main',!!reason)}${e.relic?upgradeRelicButton(e):''}</div></div>`
}
function repairPanel(){
 const e=hero.gear[gearSlot],ok=nearShop()
 const row=(e,i)=>!e?'':`<button id="mendSlot${i}" class="mendPick ${gearSlot===i?'on':''}">${ico(iconOf(e))}<span>${slots[i]}<br><small class="${hpOfItem(e)<=2?'red':damaged(e)?'gold':'green'}">${condition(e)}</small></span></button>`
 const repair=(all,special)=>{
  const {gold,loss}=repairPlan(all,special)
  return btn('mend'+(all?2+Number(special):+special),`${all?'全身':'单件'}${special?'特修':'普修'}　${gold} 金币<small>${loss?'上限 −1 × '+loss+' 件':'持久上限不变'}</small>`,special?'primary':'',!ok||!gold||hero.gold<gold)
 }
 return `<div class="divide"><div class="mendList scroll">${hero.gear.map(row).join('')||'<p>暂无已穿戴装备</p>'}</div>
 <div class="pane center"><b class="gold">${e?titleOf(e):'点左侧装备'}</b><p>${e?'持久 '+condition(e):'持久为零时装备属性失效'}</p>
 <div class="mendOps">${repair(false,false)+repair(false,true)}<hr>${repair(true,false)+repair(true,true)}</div></div></div>`
}
function oilPanel(){
 const e=hero.gear[0],s=hero.smith,c=e&&oilChance(e)
 return `<div class="divide"><div class="pane center bigItem">${e?ico(iconOf(e))+gearLine(e):'<h3>请先穿戴武器</h3>'}
 <p class="gold">武器幸运 +${e?.luck||0}　全身幸运 ${hero.luck} / 9</p>
 <p class="green">${s.last||'首次祝福必成，武器幸运最高 +7'}</p></div>
 <div class="pane center bigItem">${ico(139)}<h3>祝福油 ×${s.oil}</h3>
 <p class="desc">每次消耗一瓶。高幸运有诅咒风险，可能降低一点。</p>
 <p class="gold">${!e?'':e.luck>=7?'武器幸运已满':`成功 ${c.up}%　无效 ${100-c.up-c.down}%　诅咒 ${c.down}%`}</p>
 ${btn('drinkOil','使用一瓶','primary main',!s.oil||!usable(e)||e.trialEdge||e.luck>=7)}</div></div>`
}
function goodsPanel(){
 return `<div class="pane smithGoods">${smithGoods.map(([name,icon,price],i)=>`<div class="shopRow">${ico(icon)}<div><b class="gold">${name}</b><p class="desc">${['首领与精英可掉落，给当前武器加幸运','矿脉可采出更高纯度。合计 60 可保住持久上限','放入背包，用于升级武器。高阶首饰效果更佳'][i]}</p></div><div class="push">${btn('supply'+i,price+' 金币','primary',!nearShop()||hero.gold<price)}</div></div>`).join('')}</div>`
}
function edgePanel(){
 const s=hero.smith,p=kilnPlan,a=s.order,e=hero.gear[0]
 if(a||e?.trialEdge||!e){
  const w=a?.weapon||e
  return `<div class="pane center bigItem">${w?ico(iconOf(w)):''}<h3>${w?titleOf(w):'未佩戴武器'}</h3>
   <p>${a?`<b id="remaining"></b>　·　${a.edge.safe?'已护刀':'未护刀'}`:s.last||'穿戴武器后可在城内开炉'}</p>
   <p class="desc">取刀后，佩戴它首次命中怪物或在城内砍木桩，揭晓升级结果。</p>
   ${a?btn('takeBlade','取回武器','primary'):w?btn('dummyBlade','砍木桩试刀','primary',!!zone.id):btn('char','查看角色')}</div>`
 }
 const q=quoteEdge(p)
 const gems=hero.bag.map((g,i)=>canMelt(g)?`<button id="material${i}" class="pick ${p.gems.includes(g)?'on':''}">${ico(iconOf(g))}<b>${titleOf(g)}</b><small>${statName(g)} ${statRange(g)}</small><span class="push">${p.gems.includes(g)?'◆ 已选':'选择'}</span></button>`:'').join('')
 return `<div class="edgeForm"><div class="pane"><b class="gold">${titleOf(e)}　炼刀 ${e.edge||0} / 7</b>
 <p class="desc">祭炼首饰 ${q.trim.length} / 3　·　炼至 3、5、7 另加武器基础值 7%</p>
 <div class="edgeGems scroll">${gems||'<p>无合适首饰。可到材料铺购买铜指环。</p>'}</div></div>
 <div class="pane center edgeInfo"><div class="actions">${btn('lessOre','−','',p.n<=3)}<b>黑铁 ${p.n} 块</b>${btn('moreOre','＋','',p.n>=6)}</div>
 <p>优先取高纯度　${q.metal.join(' + ')||'暂无矿石'}</p>
 <small class="gold">总纯度 ${q.purity}　·　成功后持久上限 ${q.delta>0?'+':''}${q.delta}</small>
 <div class="edgeModes">${btn('speedKiln',p.quick?'急炼 30 秒　2 玄晶':'常规 1 小时',p.quick?'active':'')+btn('protectKiln',p.safe?'护刀开启　3 玄晶':'未护刀 · 失败碎刀',p.safe?'active':'')}</div>
 <p class="green">成功率 ${q.chance}%　·　${attrNames[job]}上限 +1</p><p>${costLine(q.gold,q.frags)}</p>
 ${btn('submitBlade',zone.id?'回城交刀':!usable(e)?'请先修理':e.edge>=7?'已满阶':'核对材料','primary',!q.valid)}</div></div>`
}
function smithReview(){
 const a=smithConfirm
 if(a.kind==='repair'){
  const r=repairPlan(a.all,a.special)
  return `<div class="pane center confirmSmith"><h3>确认${a.special?'特殊':'普通'}修理</h3><p>${a.all?'身上 '+r.list.length+' 件装备':titleOf(r.list[0])}　·　${r.gold} 金币</p><p class="${r.loss?'red':'green'}">${r.loss?'其中 '+r.loss+' 件的持久上限将各永久降低 1 点。':'持久上限不变。'}</p>
  ${btn('cancelSmith','返回')+btn('confirmSmith','确认修理','primary')}</div>`
 }
 const p=kilnPlan,q=quoteEdge(p)
 return `<div class="pane center confirmSmith"><h3>交刀 · ${titleOf(q.e)}</h3><p>消耗 ${q.trim.map(e=>titleOf(e)).join('、')}，黑铁 ×${p.n}</p>
 <p>${costLine(q.gold,q.frags)}　·　${p.quick?'30 秒':'1 小时'}后取刀</p>
 <p class="${p.safe?'green':'red'}">${p.safe?'护刀已开启，失败保留武器。':'未护刀，失败会永久失去这把武器，包括原有强化与幸运。'}</p>
 ${btn('cancelSmith','返回')+btn('confirmSmith',p.safe?'确认交刀':'接受碎刀风险并交刀','primary')}</div>`
}
function smithButton(id,i){
 if(id==='fusion'||view==='fusion'&&id.startsWith('fuse'))return fusionButton(id,i)
 if(id==='enhanceGear'){openSmith('enhance');return true}
 if(id==='forge'||id==='smith'){openSmith(hero.smith.order?'edge':nearShop()?'repair':'enhance');return true}
 if(id==='rename'){show('rename');return true}
 if(id==='saveName'){
  const n=$('newName').value.trim()
  if(!validPlayerName(n)||takenName(n,saveSlot))note('请用 2–8 个汉字、数字或字母，不能与其他角色重名')
  else{hero.name=n;persist();show('gear')}
  return true
 }
 if(view!=='smith')return false
 if(smithTab==='recast'&&id.startsWith('ash')){
  if(id.startsWith('ashItem')){recastChoice=hero.bag[i];recastConfirm=false}
  else if(id==='ashBreak'&&ashYield(recastChoice))recastConfirm=true
  else if(id==='ashCancel')recastConfirm=false
  else if(id==='ashYes'&&recastConfirm){recastOrder(recastChoice,-1);recastConfirm=false}
  else if(id.startsWith('ashTide'))recastOrder(recastChoice,i)
  panel();return true
 }
 if(id.startsWith('work_')){recastConfirm=false;smithTab=id.slice(5);smithConfirm=null;panel();return true}
 const p=kilnPlan
 if(id.startsWith('enhanceSlot')||id.startsWith('mendSlot'))gearSlot=i
 else if(id==='strengthen'&&smithTab==='enhance')forge(hero.gear[gearSlot])
 else if(/^mend\d/.test(id))smithConfirm={kind:'repair',all:i>1,special:!!(i%2)}
 else if(id.startsWith('supply'))buySmith(i)
 else if(id.startsWith('material')){
  const e=hero.bag[i]
  if(p.gems.includes(e))p.gems=p.gems.filter(g=>g!==e)
  else if(canMelt(e)&&p.gems.length<3)p.gems.push(e)
  else note('最多放入三件首饰')
 }else switch(id){
  case 'cancelSmith':smithConfirm=null;break
  case 'confirmSmith':{
   const a=smithConfirm;smithConfirm=null
   if(a?.kind==='repair')repairGear(a.all,a.special)
   else if(a?.kind==='edge')submitEdge(p,a.e)
   break
  }
  case 'drinkOil':useOil();break
  case 'submitBlade':smithConfirm={kind:'edge',e:hero.gear[0]};break
  case 'speedKiln':p.quick=!p.quick;break
  case 'protectKiln':p.safe=!p.safe;break
  case 'lessOre':p.n=Math.max(3,p.n-1);break
  case 'moreOre':p.n=Math.min(6,p.n+1);break
  case 'takeBlade':claimEdge();break
  case 'dummyBlade':if(!zone.id)testBlade();break
  default:return false
 }
 panel();return true
}
function renamePanel(){
 shell('更改姓名',jobs[job]+'　'+hero.lv+' 级',`<p>可使用 2–8 个汉字、数字或字母。只更改当前角色。</p><input id="newName" maxlength="8" value="${hero.name}"><div class="foot">${btn('char','返回')+btn('saveName','确定','primary')}</div>`,true)
}

let crucible=[],inscription=-1,committedPlan=null,fusionScroll=0
function fusionButton(id,i){
 if(id==='fusion'){fusionScroll=0;crucible=[];inscription=-1;committedPlan=null;show('fusion');return true}
 if(id==='fuseTown'&&zone.id&&!runArea&&!inYard()){
  travel(0);show('fusion');return true
 }
 if(id==='fuseConfirm'){
  const result=fuseGear(committedPlan)
  if(!result){
   committedPlan=null;crucible=[];inscription=-1;panel();note('材料或费用已变，请重新选择')
   return true
  }
  committedPlan=null;crucible=[]
  show('bag',hero.bag.indexOf(result));note(saveProblem?'存档失败，暂勿退出。请腾出空间，关面板后自动重试':'合成成功 · '+titleOf(result));return true
 }
 if($('materials'))fusionScroll=id==='fuseReset'?0:$('materials').scrollTop
 if(id==='fuseReview')committedPlan=fusionPlan(crucible,inscription)
 else if(id==='fuseBack')committedPlan=null
 else if(!committedPlan){
  if(id==='fuseReset'){crucible=[];inscription=-1}
  else if(id==='fuseTrack'&&crucible[0]){
   const r=hero.rules,e=crucible[0]
   if(r.pattern&&samePattern(r.pattern,e)){
    delete r.pattern;note('不再保留此款')
   }else{
    r.pattern={s:e.s,t:e.t,style:e.style,realm:e.realm,house:e.house,summit:e.summit}
    r.reserve=false
    note('优先捡取并保留 '+baseTitleOf(e)+' · 最多三件')
   }
   persist()
  }
  else if(id.startsWith('fuseSoul')&&crucible[0]?.soul==null)inscription=i===inscription?-1:i
  else if(id.startsWith('fusePart')){
   const e=hero.bag[i]
   if(crucible.includes(e))crucible=crucible.filter(a=>a!==e)
   else if(crucible.length<3&&fuseBase(e)&&(!crucible.length||samePattern(crucible[0],e)))crucible.push(e)
   if(crucible[0]?.soul!=null)inscription=-1
  }
 }
 panel();return true
}
function materialLine(e){
 const attrs=[gearLevel(e)+'级',e.house?lands[e.house]:'',e.roll>=18?'极品 +'+e.roll+'%':'附加 +'+e.roll+'%']
 if(e.luck)attrs.push('幸运 +'+e.luck)
 if(e.style!=null)attrs.push(traits[e.style].split(' ')[0])
 if(e.tide!=null)attrs.push(tides[e.tide])
 if(e.soul!=null)attrs.push('魂·'+sigils[e.soul])
 return attrs.filter(Boolean).join('　')
}
function fusionPanel(){
 const base=crucible[0],q=committedPlan||fusionPlan(crucible,inscription)
 const title=`金币 ${hero.gold}　玄晶 ${hero.frags}　魂石 ${hero.journey.stones}`
 const price=q?costLine(q.gold,q.frags)+(q.stones?'　'+q.stones+' 魂石':''):''
 if(committedPlan){
  const line=(a,label,cls)=>`<div class="forgeLine">${cell(a)}<strong class="${cls}">${label}</strong><div><b>${titleOf(a)}</b>　${statName(a)} ${statRange(a)}　持久 ${condition(a)}<br><small>${materialLine(a)}</small></div></div>`
  shell('确认合成',title,`<div class="pane forgeSummary">
   ${q.parts.map((a,i)=>line(a,i?'辅材':'主材',i?'red':'cyan')).join('')}
   <hr>${line(q.result,'成品','gold')}
   <p class="red">${q.parts[0].realm===4&&q.result.realm===5?'墟套将换为敕套。':''}三件原装备将消耗。主材强化、幸运、炼刀和额外持久会保留。辅材独有属性会失去。</p>
   </div><div class="foot">${btn('fuseBack','返回')}<strong class="gold">${price}</strong>${btn('fuseConfirm','确认合成','primary main')}</div>`)
  return
 }
 const items=hero.bag.map((e,i)=>({e,i,reason:fusionBlock(e)}))
  .filter(({e})=>e.book==null&&(!base||samePattern(base,e)))
 const matches=e=>items.filter(a=>!a.reason&&samePattern(a.e,e)).length
 // Keep bag indices stable for the input handler. Put complete sets first.
 if(!base){
  for(const row of items)row.count=row.reason?0:matches(row.e)
  items.sort((a,b)=>Number(b.count>=3)-Number(a.count>=3)||Number(!!a.reason)-Number(!!b.reason)||gearLevel(b.e)-gearLevel(a.e))
 }
 const rows=items.map(({e,i,reason,count})=>{
  const index=crucible.indexOf(e),n=count||0
  const status=reason||(index>=0?(index?'辅材':'主材'):base?'':n>=3?'可合 ×'+n:n+'/3')
  return `<button class="pick ${index>=0?'on':''}" id="fusePart${i}" ${reason?'disabled':''}>
   ${ico(iconOf(e))}<b>${titleOf(e)}<br><small>${materialLine(e)}</small></b>
   <span class="push ${reason?'gray':n>=3?'green':'gold'}">${status}</span></button>`
 }).join('')
 const count=base?matches(base):0,tracked=base&&hero.rules.pattern&&samePattern(hero.rules.pattern,base)
 const caption=base?baseTitleOf(base)+' · '+(count<3?'还缺 '+(3-count)+' 件':'已选 '+crucible.length+'/3'):'三件同款 · 合成下一款'
 const next=q?.result||(base&&forgeModel(base,Math.min(25,Math.max(...crucible.map(e=>e.roll))+2)))
 const preview=next?`<div class="forgeNext"><b style="color:${gearColor(next)}">${baseTitleOf(next)}</b>
 <div>${gearLevel(base)} 级　→　<em>${gearLevel(next)} 级</em></div>
 <div>${statName(base)} ${statRange(base)} → <span class="green">${statRange(next)}</span></div>
 <small>${q?'成品附加 +'+next.roll+'% · '+(next.house?lands[next.house]+'套':'沿用主材'):'按已选材料预估，附加取最高再加 2%'}</small>
 ${base.realm===4&&next.realm===5?'<small class="gold">敕套 · 400 级且生肖齐</small>':''}</div>`:
 '<p class="desc">先选主材，立即查看下件装备。<br>再选两件同名同等级的背包装备。</p><p>保留主材强化、幸运、炼刀、特性、阵营、潮纹和器魂。</p>'+btn('huntBook','查看满级装备图谱','forgeLink')
 shell('装备合成',title,`<div class="divide"><div class="list scroll" id="materials">${rows||'<div class="pane">背包内没有装备。可先取回仓库装备，或卸下身上的装备。</div>'}</div>
 <div class="pane center scroll"><b class="gold">${caption}</b>
 <p class="recipe">${[0,1,2].map(i=>cell(crucible[i],'',false,i?'辅':'主')).join('')} ➤ ${cell(next,'',false,'成')}</p>
 ${preview}
 <hr>${base?.soul!=null?'<p class="cyan">沿用主材器魂，成品锁定</p>':`<div class="actions">${sigils.map((n,i)=>btn('fuseSoul'+i,n,inscription===i?'active':'')).join('')}</div>
 <p class="small cyan">${inscription<0?'可选器魂 · 另耗 2 魂石，成品锁定':sigilText[inscription]+' · 解锁后可继续合成'}</p>`}</div></div>
 <div class="foot">${btn('fuseReset','重选')+btn('smith','铁匠铺')+btn('bag','背包')+(base?btn('fuseTrack',tracked?'取消留同款':hero.rules.reserve||hero.rules.pattern?'改留此款':'留同款 ×3',tracked?'active':''):'')}<small>${q?price:'合成必成 · 成品放入背包'}</small>${zone.id&&!runArea?btn('fuseTown','回城合成','primary main'):btn('fuseReview',q?.error||'预览消耗','primary main',!q||!!q.error)}</div>`)
 $('materials').scrollTop=fusionScroll
}

let recastChoice=null,recastConfirm=false
function recastPanel(){
 const list=hero.bag.filter(e=>ashYield(e)||canEtch(e))
 if(!list.includes(recastChoice)){recastChoice=list[0];recastConfirm=false}
 const e=recastChoice,n=ashYield(e),price=masterPrice(80000)
 const rows=list.map(x=>`<button class="pick ${e===x?'on':''}" id="ashItem${hero.bag.indexOf(x)}">${ico(iconOf(x))}<b>${titleOf(x)}</b><small>${gearLevel(x)} 级　+${x.plus}　${tides[x.tide]||''}</small></button>`).join('')
 const cost=`<p>选定非武器潮纹　${price} 金币 · 魂石 8 / 持有 ${hero.journey.stones}<br>保留强化、器魂与极品，重铸后自动锁定。</p>`
 const etch=tides.map((t,i)=>btn('ashTide'+i,t,'',!canEtch(e)||!!zone.id||e?.tide===i||hero.journey.stones<8||hero.gold<price)).join('')
 const controls=recastConfirm?`<p class="red">拆解会永久销毁选中装备及其全部强化。</p>${btn('ashCancel','保留')+btn('ashYes','确认拆解 · 魂石 +'+n,'primary')}`:
  (canEtch(e)?cost+'<div class="actions">'+etch+'</div>':'')+'<hr>'+btn('ashBreak',zone.id?'回城后操作':'拆解 · 魂石 +'+n,'',!n||!!zone.id)
 return `<div class="divide"><div class="list scroll">${rows||'背包中没有可用材料'}</div><div class="pane center scroll">${e?'<h3>'+titleOf(e)+'　+'+e.plus+'</h3><small>'+gearLevel(e)+' 级　'+(tides[e.tide]||'无潮纹')+'　幸运 '+(e.luck||0)+'</small>'+controls:'解锁背包内的 310 级以上装备或重复的地区专属，即可回城拆解。最后一件专属不可拆。'}</div></div>`
}
