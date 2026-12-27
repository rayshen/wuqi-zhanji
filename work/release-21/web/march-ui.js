'use strict'
let marchChoice=0,breedChoice=0,eventMinute=-1
function marchPicture(o,owner=false){
 const c=$('marchPic')
 if(!c)return
 const old=g;g=c.getContext('2d')
 try{
  const tint=o.color||'#ffbf63',x=120,y=149
  g.translate(x,y);glow(0,-58,106,tint,.32)
  ellipse(0,0,67,19,'#07040575');rune(0,0,70,tint)
  if(owner){g.scale(1.36,1.36);drawPerson({...hero,strike:-10,moving:false,face:1.57,dir:1})}
  else if(typeof o.model==='number')frame('high'+body[o.model],1,0,129)
  else{const [n,row]=artRows[o.model];frame(n,row,0,112)}
 }finally{g=old}
}
function marchLinks(){
 return btn('adventures','活动大厅')+btn('starChart','生肖 '+signsKnown()+'/12')+btn('companions',hasBond()?'宝宝 · '+breeds[ascent().breed][0]:'领养宝宝','',hero.lv<400)+btn('team','散人组队')+btn('huntBook','打宝图谱')
}
function marchHub(){
 eventMinute=Math.floor(Date.now()/60000)
 const t=tideWindow(),i=marchChoice,d=marches[i],a=ascent(),lock=marchLock(i)
 const rows=marches.map((c,k)=>`<button class="pick ${i===k?'on':''}" id="marchPick${k}">
  <b>${c.name}</b><small>${c.lv} 级</small><span class="push ${k===t.index?'cyan':'gold'}">${k<4?k===t.index?'潮汐中':tideHours(k).slice(4):k===4?hero.lv>=400?'已突破':'独行突破':k===5?'一人一宠':k>6?(a.bests?.[k]?'最佳 '+a.bests[k]+'秒':k===7?'450 开启':'500 开启'):'两人两宠'}</span></button>`).join('')
 const info=i>6?`<div class="tideBox"><b>天门后记　·　${i===7?'450 级 · 一人一宠':'500 级 · 两人两宠'}</b><small>${i===7?'先过黄道天门。无极殿通关后每四胜掉 400 装。':'先胜残烛与无极。每胜必得 400 装和太初宠装。'} 首胜另有魂石 ×12。</small></div>`:i<4?`<div class="tideBox"><b>${tideHours(i)} · ${tideRules[i]}</b><small>限战斗 145 秒，每轮首胜必出本区生肖、魂石 ×2。常驻挑战有 35% 出生肖，未出得 1 星砂。</small></div>`:
 i===4?`<div class="tideBox"><b>装等 ≥ 300　${equippedForGate()>=8?'已达标':equippedForGate()+'/8 件'} · 历练 ${Math.floor(a.merit)}/${meritGoal}</b><small>归墟打怪、首领、星潮都加历练。独战沈砚舟，胜后升 400 级，领养宝宝。</small></div>`:
 i===5?`<div class="tideBox"><b>不要求集齐生肖</b><small>掉落两件宝宝装备，三件同款可合成下一档。集齐生肖后去星宫打更高档的装备。</small></div>`:
 `<div class="tideBox"><b>${a.vault?'锻造已解锁 · 累计 '+a.wins[6]+' 胜':'星宫本尊 '+Math.min(2,starLords())+'/2　装等 ≥ 350　'+Math.min(8,equippedForGate(350))+'/8'}</b><small>单王无杂兵。首胜与每 4 胜必出 400，平时 25%，未出给 390。躲天罚可反击。</small></div>`
 shell('天外征途',`人物 ${hero.lv} 级　·　${hero.lv<400?'照心台突破 400 级':'已突破 · 生肖 '+signsKnown()+'/12'}　·　本机时钟轮换`,
 `<div class="marchBody"><div class="list scroll marchList">${rows}</div>
 <div class="pane marchCard"><div class="marchTop"><canvas width="240" height="180" id="marchPic"></canvas><div><small class="gold">${d.name}　${d.lv} 级</small><h3>${d.boss}</h3><span class="cyan">${d.loot}</span></div></div>
 <p>${d.tactic}</p>${info}
 <div class="actions">${i<4?btn('marchGo',lock||'常驻挑战','',!!lock)+btn('marchTide',t.index!==i?'等候潮汐':a.stamp>=t.stamp?'本轮已领':'潮汐 · 余 '+Math.ceil(t.left/60)+' 分','primary',!!marchLock(i,true)):
 ((i===6||i===8)&&!challengeParty().length?btn('inviteMarch','邀 400 级散人','',hero.lv<400):'')+btn('marchGo',lock||'进入'+d.name,'primary main',!!lock)}</div></div></div>
 <div class="foot">${marchLinks()}</div>`)
 marchPicture(d)
 const row=$('marchPick'+i);if(row)row.parentElement.scrollTop=Math.max(0,row.offsetTop-row.parentElement.offsetTop-68)
}
function bondPanel(){
 const a=ascent(),i=breedChoice,[name,model,j,skill,desc,icon,color]=breeds[i]
 const rows=breeds.map(([n,,k,s,,art],id)=>`<button class="pick ${i===id?'on':''}" id="bondPick${id}"><canvas id="smallBreed${id}" width="80" height="80"></canvas><b>${n}</b><small>${jobs[k]} · ${s}</small><span class="push cyan">${a.breed===id?'出战':''}</span></button>`).join('')
 const equip=a.gear.map((v,s)=>`<div>${ico([109,108,113][s])}<b>${v<0?beastParts[s]:beastName(v)}</b><small>${v<0?'未穿戴':beastBenefit(v)}</small></div>`).join('')
 shell('灵兽苑','六选一 · 随时回场换伴，装备共享 · 道士召唤物可同时出战',
 `<div class="marchBody"><div class="list scroll bondList">${rows}</div>
 <div class="pane marchCard"><div class="marchTop"><canvas width="240" height="180" id="marchPic"></canvas><div><small class="gold">${jobs[j]} · ${skill}</small><h3>${name}</h3><span class="cyan">随主人攻击，四击施技</span></div></div><p>${desc} <span class="gold">${bondArts[j]}</span></p>
 <div class="beastSlots">${equip}</div>
 <div class="actions">${btn('beastBag','宝宝装备','',!hasBond())+btn('bondSelect',a.breed===i?'正在出战':runArea?'历练结束可更换':hasBond()?'换伴出战':'领养出战','primary main',!!runArea||i===a.breed||hero.lv<400)}</div></div></div>
 <div class="foot">${btn('marchHub','天外征途')+btn('marchSlot5','灵兽谷')+btn('team','散人组队')+btn('bag','随身背包')}</div>`)
 marchPicture({model,color})
 const old=g
 try{
  for(const [k,[,actor]] of breeds.entries()){
   g=$('smallBreed'+k).getContext('2d');g.translate(40,74)
   const [sheet,row]=artRows[actor]
   frame(sheet,row,0,68)
  }
 }finally{g=old}
}
function beastBag(){
 const rows=Object.keys(companionStocks).map((key,i)=>{
  const n=stockCount(key),v=ascent().gear[i%3]
  return `<div class="caseRow">${ico([109,108,113][i%3])}<b>${beastName(i)} ×${n}</b><span class="cyan">${beastBenefit(i)}</span><div class="actions">${btn('beastWear'+i,v===i?'已穿戴':v>i?'换低档':'穿戴','',!n||!!runArea||v===i||!hasBond())+(i<6?btn('beastCraft'+i,'合成'+beastName(i+3),'',!!runArea||n<3||!hasBond()):btn('beastBreak'+i,'拆 1 件 · 魂石 +4','',!!runArea||!n))}</div></div>`
 }).join('')
 shell('宝宝装备','同款三合一 · 每种占一格 · 自动和批量回收均不收',`<div class="beastRows scroll">${rows}</div>
 <div class="foot">${btn('companions','返回灵兽苑')}<small>灵兽谷和十二星宫掉落 · 离开历练后换装</small>${btn('marchSlot5','前往灵兽谷')}</div>`)
}
function marchReport(){
 const r=runArea,c=marches[r.i],a=r.done
 const tale=r.i===4&&r.won?'沈砚舟交出了破境凭证。“白烛堂的第一道命令，落款是你。日子却在十年以后。” 闻灯从台下牵出一只灵兽。':c.tactic
 shell(a?r.won?r.i===4?'断烛 · 晋升四百级':'挑战告捷':'挑战未成':r.title,r.title+'　'+(a?r.elapsed+' 秒':r.timed?'潮汐限时':'常驻历练'),
 `<div class="pane center"><h3>${marchHint()}</h3><p>${tale}</p><small class="gold">${r.timed?tideRules[r.i]+'　·　145 秒战斗时间内击败首领':c.loot}</small></div>
 <div class="foot">${btn('backHome','回到龙沙城')+(a?btn('marchLeave',r.i===4&&r.won?'去领宝宝':'返回征途','primary'):r.i===6||r.i===8?btn('focusMarch','集火本尊','primary'):r.i===0?btn('seekWell','前往未亮月井','primary',r.wells.every(p=>p.lit)):btn('close','继续战斗','primary'))}</div>`,true)
}
function marchPanel(){
 if(view==='marchHub')marchHub()
 else if(view==='companions')bondPanel()
 else if(view==='beastBag')beastBag()
 else if(inMarch()&&['local','marchResult'].includes(view))marchReport()
 else return false
 return true
}
function marchButton(id,i){
 if(inMarch()&&id==='marchLeave'&&runArea.done){
  const bond=runArea.i===4&&runArea.won
  marchChoice=runArea.i;travel(0);show(bond?'companions':'marchHub')
 }else if(inMarch()&&id==='focusMarch'&&!runArea.done){
  closePanel();auto=true;lockOn(runArea.boss)
 }else if(inMarch()&&id==='seekWell'&&runArea.i===0){
  const p=runArea.wells.find(p=>!p.lit);if(p)navigate(p,null,true)
 }else if(inMarch()&&['activity','minimap','map','gate','adventures','story','marchHub'].includes(id))show('local')
 else if(id==='marchHub'||id.startsWith('marchSlot')||id.startsWith('marchPick')){
  if(runArea){note('请先离开历练');return true}
  marchChoice=id==='marchHub'?(hero.lv<400?4:signsKnown()<12?tideWindow().index:hero.lv>=500&&ascent().wins[7]?8:hero.lv>=450&&ascent().future?7:6):i
  show('marchHub')
 }else if(view==='marchHub'&&(id==='marchGo'||id==='marchTide')){if(!enterMarch(marchChoice,id==='marchTide'))panel()}
 else if(id==='inviteMarch'&&view==='marchHub'){
  const b=bots.find(b=>!b.ally&&b.lv===400&&b.hp&&!b.resident&&b.model!==job&&b.missingUntil<=Date.now())
  if(b){join(b);panel();if(b.ally)note(b.name+' 携 '+breeds[bondOf(b)][0]+' 入队')}
  else show('team')
 }else if(id==='companions'||id.startsWith('bondPick')){
  if(hero.lv<400||inYard())return true
  breedChoice=id==='companions'?Math.max(0,ascent().breed):i;show('companions')
 }else if(id==='bondSelect'&&view==='companions'){chooseCompanion(breedChoice);panel()}
 else if(id==='beastBag'&&hero.lv>=400)show('beastBag')
 else if(view==='beastBag'&&id.startsWith('beastWear')){wearCompanion(i);panel()}
 else if(view==='beastBag'&&id.startsWith('beastBreak')){if(breakBeast(i))panel()}
 else if(view==='beastBag'&&id.startsWith('beastCraft')){craftCompanion(i);panel()}
 else return false
 return true
}

function divineColumn(){
 return '<div class="divineColumn">'+altars.map((name,i)=>{
  const e=treasures[divine().slots[i]]
  return `<button id="altar${i}" class="${e?'worn':''}" aria-label="神器 · ${e?e.name:name}">${e?ico(e.icon):''}<b>${name}</b></button>`
 }).join('')+'</div>'
}
function artifactPanel(){
 const a=divine(),id=bookZone,e=treasures[id],z=zones[id],n=a.seen[id]||0
 const worn=a.slots[e.s],current=treasures[worn],equipped=id===worn,left=divineTarget-(a.miss[id]||0)
 const rows=treasures.slice(1).map(k=>`<button class="${k.id===id?'on':''} ${a.seen[k.id]?'lit':''}" id="book${k.id}">${ico(k.icon)}<em>${a.slots[k.s]===k.id?'佩':a.seen[k.id]?'◆':altars[k.s]}</em><span>${k.name}</span></button>`).join('')
 shell('神器阁',`入藏 ${Object.keys(a.seen).length}/54　已佩 ${a.slots.filter(Boolean).length}/6　·　只计本尊归属，重复得 2 魂石`,
 `<div class="divide"><div class="relicGrid scroll treasures">${rows}</div>
 <div class="pane center relicView artifact">${ico(e.icon)}
 <h3>${altars[e.s]} · ${e.name}</h3>
 <b class="cyan">${treasureText(e)}</b>
 <small class="gold">${e.skill||'终阶 · 常驻加成最高'}</small>
 <p>${equipped?'已佩戴':current?'当前 · '+current.name+'　'+treasureText(current):'该位尚未佩戴'}</p>
 <hr><b class="gold">${z.name}　${z.boss}</b>
 <p>掉率 ${Math.round(divineChance(id)*100)}%　·　${left} 次内必出</p>
 ${btn('wearTreasure',!n?'尚未入藏':equipped?'卸下神器':current?'替换神器':'佩戴神器','primary',!n||!!runArea)}</div></div>
 <div class="foot">${btn('char','人物装备')+btn('oldBook','首领专属')}<small>${bossDelay(id)?'首领 '+bossDelay(id)+' 秒刷新':'仅佩戴生效 · 同位择一'}</small>
 ${runArea?btn('backHome','返回城内'):btn('seekBoss',zone.id===id?'追踪首领':'前往'+z.name,'primary')}</div>`)
 const tab=$('book'+id)
 if(tab)tab.parentElement.scrollTop=Math.max(0,tab.offsetTop-tab.parentElement.offsetTop-95)
}
function roadPanel(){
 const c=fieldLead(),z=zones[c.id],k=roadPath().chapter
 const detail=c.gate?'沈砚舟将要点起最后一支白烛。他救过你，也给三十七户人编过号。如今轮到你决定，能不能牺牲一户换十户。':
 c.sign?'十二枚生肖照亮黄道。四处星潮常驻开放，凑齐三粒星砂还能指定补一枚。':c.text
 const locked=lockedLand(z)
 manuscript('无旗志 · '+storyNotice(),'击败本尊推进地图 · 旧卷选择与首通奖独立保留',personArt(k===4?(c.id===31?2:0):1,k===4?thrones[c.id-30].name:'闻灯',k===4?'两王密令':'无旗社 · 掌灯人'),
  `<h3>${c.hint}</h3><p>${detail}</p>${c.line?'<blockquote>'+c.line+'</blockquote>':''}
   <p class="gold">${c.gate?'归墟历练 '+Math.floor(ascent().merit)+' / '+meritGoal+'　装等 ≥ 300 的装备 '+equippedForGate()+' / 8':c.sign?'活动 · 天外征途':locked||'推荐 '+(z.land===5?400:z.lv)+' 级 · '+(bossDelay(c.id)?bossDelay(c.id)+' 秒后刷新':'击败 '+z.boss)}</p>`,
  btn('oldChapters','旧卷 · '+chapterNames[tale().chapter].split(' · ')[0])+btn('archive','证物')+btn('tactics','战印谱')+btn('marchHub','天外征途')+btn('followLead',c.gate?'挑战照心台':c.sign?'前往星潮':zone.id===c.id?'追踪首领':'前往'+z.name,'primary'))
}
function roadButton(id,i){
 if(id==='oldChapters'){leaf=-1;show('chronicle')}
 else if(id==='followLead'){
  const c=fieldLead()
  if(c.gate||c.sign)marchButton('marchSlot',c.sign?tideWindow().index:4)
  else{bookZone=c.id;expeditionButton('seekBoss')}
 }else if(id==='wearTreasure'&&view==='artifact'){if(wearArtifact(bookZone))panel()}
 else if(id.startsWith('altar')){
  bookZone=divine().slots[i]||treasures.slice(1).reverse().find(e=>e.s===i&&divine().seen[e.id])?.id||i+1
  show('artifact')
 }else if(id==='oldBook')show('codex')
 else return false
 return true
}

