'use strict'
let careerChoice=-1,menuPin=null,learn=0,compareOpen=true
let offerStats,offerPack,msgTimer,uiAge=0,selectedMap=1,selectedItem=0,person=0,gearSlot=0,tier=11,oldUpgrade,smallChat=false,follow=true,groupTab=0
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ico=id=>id>=200?`<canvas width="112" height="112" class="ico forgedIcon" data-arm="${id}"></canvas>`:id>=160?skyIcon(id-160):id>=150?`<i class="ico steel" style="background-position:${id%5*25}% ${id>=155?100:0}%"></i>`:`<i class="ico ${id>=108?'heir':id>=72?'anc':id>35?'r':''}" style="background-position:${id%6*20}% ${Math.floor(id%36/6)*20}%"></i>`
const metal=(id,cls='abs')=>`<i class="hdw ${cls}" style="background-position:${id%3*50}% ${Math.floor(id/3)*50}%"></i>`
const btn=(id,t,c='',off=false)=>`<button id="${id}" class="btn ${c}" ${off?'disabled':''}>${t}</button>`
const logsHtml=(n=60)=>logs.slice(-n).map(([t,c])=>`<div style="color:${c}">${safe(t)}</div>`).join('')
const val=(id,s)=>{const el=$(id);if(el&&el.textContent!==String(s))el.textContent=s}
const fill=(id,s)=>{const el=$(id);if(el&&el.__last!==s){el.innerHTML=s;el.__last=s}}
function note(s){
 clearTimeout(msgTimer)
 const brief=hero?.pref?.clearFight&&zone.id&&!view&&(attacking||hazards.length||mobs.some(m=>m.boss&&m.awake&&m.hp))
 $('toast').classList.toggle('brief',!!brief)
 if(brief&&String(s).length>20){log(s,'#ffdc96');s=String(s).slice(0,19)+'…'}
 $('toast').hidden=false;val('toast',s)
 msgTimer=setTimeout(()=>$('toast').hidden=true,2250)
}
// This layer stays outside both replaceable panels and the paused world.
let gearTimer
function showGearChanges(changes=[]){
 const el=$('gearChanges')
 clearTimeout(gearTimer)
 el.innerHTML=changes.map(({name,amount,unit},i)=>
  `<div class="${amount>0?'gain':'loss'}" style="animation-delay:${Math.min(360,i*48)}ms"><span>${name}</span><b>${amount>0?'+':'−'}${Math.abs(amount)}${unit}</b></div>`).join('')
 if(changes.length)gearTimer=setTimeout(()=>{el.textContent=''},2900+Math.min(360,changes.length*48))
}
let roleChosenAt=0,roleModels=[]
function roles(){
 $('hud').classList.remove('depth','exposed')
 showGearChanges()
 releaseJoystick()
 persist()
 if(depthArchive){saves=depthArchive;depthArchive=null}
 chosenJob=-1;hero=null;syncMusic();view=showcase=null;$('veil').hidden=true;$('toast').hidden=true
 roleModels=jobs.map((_,j)=>{
  const gear=saves[j]?.gear
  return gear?{model:careerOf(j),gear,six:setTier(gear,6)}:null
 })
 $('hud').innerHTML=`<section aria-label="选择角色" class="choices">${jobs.map((name,j)=>`<button id="job${j}" class="choose" aria-pressed="false"><span class="title">${jobs[careerOf(j)]}</span><div>${['近战 · 爆发','远攻 · 群法','召唤 · 治愈'][careerOf(j)]}</div><small>${saves[j]?(validPlayerName(saves[j].name)?saves[j].name:heroNames[j])+'　'+saves[j].lv+' 级':'初入江湖　80 级'}</small></button>`).join('')}</section><div id="joinPanel" class="choiceTip">${Oblique.canRenderIntro()?"自由视角 3D　·　选择角色":"WebGL 2 不可用　·　当前为平面画面"}</div>`
 layout()
}
function layout(){
 for(const b of document.querySelectorAll('.choose'))b.style.width=clamp(vw*.24,242,315)+'px'
}
function hud(){
 oldUpgrade=null;offerStats=offerPack=null
 releaseJoystick()
 const med=(id,ic,t,cls='medal')=>`<button id="${id}" class="${cls}">${ico(ic)}${metal(0)}<span>${t}</span></button>`
 $('hud').innerHTML=`
 <div id="danger" hidden></div>
 <div id="camera3"><button id="tilt3" aria-label="切换平视和俯视">平视</button><button id="center3" aria-label="回正镜头">回正</button><small id="pitch3">31°</small></div>
 <div id="life3"><b id="name3"></b><div><i id="red3"></i><small id="health3"></small></div><div><i id="blue3"></i><small id="mana3"></small></div></div>
 <button id="more3" class="miniBtn" aria-expanded="false">展开</button>
 <div class="topbar">${ico(63)}<b id="money"></b>${ico(14)}<b id="gem"></b>${depthArchive?btn("trialQuit","试战 · 退出"):""}<span class="push green" id="peace"></span><span id="localtime"></span></div>
 <div class="rail"><button id="mode">和平</button><button id="menu">界面</button><button id="quest">任务</button><button id="skillbook">技能</button><button class="storyTab" id="story">主线</button></div>
 <button id="track"></button><div class="activeBar"><button id="activity" hidden></button><button id="hourEvent" hidden></button></div>
 <div id="topmenu" class="topmenu"><button class="miniBtn" id="pin" aria-label="折叠功能栏">›</button>${shortcutRow(med)}</div>
 <div class="mapbox"><div class="maptabs"><button class="miniBtn" id="map">地图</button><button class="miniBtn" id="home">回城</button><button class="miniBtn" id="settings">设置</button></div>
 <button id="minimap"><canvas id="mini" width="244" height="212"></canvas><span id="mapname">${areaName()}</span><span id="loc"></span></button></div>
 <div id="targetbar" hidden></div><span id="effects"></span><button class="miniBtn" id="cancelAim" hidden></button><button id="enterSite" class="btn primary" hidden></button><button id="unselect" hidden>×</button>
 <div id="joy"><div id="knob"></div></div>
 <div class="bottom"><span id="where"></span><span class="push gold">等级</span><span id="level"></span><span class="gold">经验</span><div id="xpBox"><div id="xp"></div><span id="xpText"></span></div></div>
 <button id="orb" aria-label="角色"><canvas id="avatar3" width="160" height="160"></canvas><div id="fluid"><i id="hp"></i><i id="mp" class="blue"></i></div>${metal(1)}</button>
 <div id="vitals"></div>
 <div class="middle ${smallChat?'fold':''}" id="middle"><div class="quickbar">
 ${['金创药','魔法药','随机卷','回城卷'].map((n,i)=>`<button title="${n}" id="pot${i}" class="quickBtn">${ico(18+i)}${metal(2)}<span id="cnt${i}"></span></button>`).join('')}</div>
 <button id="chat"></button><button id="shrink" class="miniBtn">${smallChat?'▲':'▼'}</button></div>
 <div class="battle">${pageDisc()}<div class="skills">${[2,3,0,1].map(i=>`<button class="skill ${hotkey(i)<0||hasSpell(hotkey(i))?``:`locked`}" id="sk${i}">${spellIcon(hotkey(i))}${metal(0)}<span>${skillSets[job][hotkey(i)]?.[0]||'普通攻击'}</span><i class="cd" id="cd${i}"></i></button>`).join('')}</div>
 ${med('team',34,'组队','round')+med('auto',60,'挂机','round')+med('bag',64,'背包','round')+med('char',65,'角色','round')}
 <button id="strike" aria-label="普通攻击">${metal(3)}</button>
 <button id="pickPlayer">${metal(4)}<span style="position:relative">玩家</span></button>
 <button id="pickMob">${metal(4)}<span style="position:relative">怪物</span></button>
 </div><div id="upgrade" hidden></div><button id="chapterBell" hidden></button>`
 if(images.armorFront)$('avatar3').getContext('2d').drawImage(images.armorFront,[268,770,1267][job]-83,17,166,189,0,0,160,160)
 bindAim();refresh();syncMusic()
}
function refresh(){
 if(!hero)return
 clockSmith()
 announceChapter()
 const h=hero
 const depth=Oblique.active()
 $('hud').classList.toggle('depth',depth)
 if(depth){
  val('name3',h.name+'　'+jobs[job]+' '+h.lv+'级')
  val('health3',Math.ceil(h.hp)+' / '+h.max);val('mana3',Math.ceil(h.mp)+' / '+h.mpMax)
  $('red3').style.width=clamp(h.hp/h.max*100,0,100)+'%'
  $('blue3').style.width=clamp(h.mp/h.mpMax*100,0,100)+'%'
 }
 $('hp').style.height=h.hp/h.max*100+'%';$('mp').style.height=h.mp/h.mpMax*100+'%'
 $('danger').hidden=h.hp>h.max*.24
 val('vitals',Math.round(h.hp)+'/'+h.max+'　'+Math.round(h.mp)+'/'+h.mpMax)
 val('level',jobs[job]+' '+h.lv+'级');val('money',h.gold);val('gem',h.frags)
 if(sound&&time>=(h.audioAt||0)){h.audioAt=time+1;syncMusic()}
 const xp=h.lv===300?ascent().merit/meritGoal*100:h.lv>=500?100:h.xp/needXp(h.lv)*100
 $('xp').style.width=xp+'%';val('xpText',h.lv>=500?'已达 500 级':h.lv===300?'历练 '+Math.floor(ascent().merit)+'/'+meritGoal+' · 照心台':h.xp+'/'+needXp(h.lv)+'  ('+xp.toFixed(1)+'%)')
 val('localtime',new Date().toTimeString().slice(0,5))
 val('mode',autoPlayer?'锁人':pk?'全体':'和平');$('mode').classList.toggle('hot',pk)
 val('peace',inGround()&&!saveProblem?'练级场':saveProblem?'存档失败':inYard()?'演武 · 试用':runArea?'历练':zone.id?zone.id===20?'深渊 第'+hero.depth+'层':'野外':sanctuary()?'安全区':'可交战')
 $('peace').classList.toggle('unsafe',!zone.id&&!sanctuary())
 val('loc',coords(h));val('where',areaName()+'  '+coords(h))
 $('hud').classList.toggle('warning',!!(h.pref.clearFight&&hazards.length))
 val('effects',statusText(h));$('cancelAim').hidden=aim<0
 if(aim>=0)val('cancelAim',skillSets[job][aim][0]+(job?' · 点地施法':' · 点选方向')+'　×')
 const near=nearbySite(),s=near?.type==='landmark'?null:near;$('enterSite').hidden=!s&&!goal
 if(s||goal)val('enterSite',s?s.type==='trail'&&field.trail.cleared&&trailLeft()?'寻路 · 首领':(s.type==='ore'?'开采 · ':'进入 · ')+s.name:'停止寻路 '+coords(goal))
 $('auto').classList.toggle('active',auto);$('auto').querySelector('span').textContent=auto?'停止':target?.bot&&!protectedPair(hero,target)&&!target.ally?'追击':'挂机'
 for(let i=0;i<4;i++){
  const k=hotkey(i);val('cd'+i,cd[k]>time?(cd[k]-time).toFixed(1):'')
  val('cnt'+i,i===3?'∞':h.pots[i])
 }
 fill('chat',logsHtml(3)+'<div class="ch"><b>附近</b><i></i><b>发送</b></div>')
 const z=zones[zone.id||hero.active],q=quest(z.id),done=q.small>=5&&q.big
 updateActivityHud()
 showLiveEvent()
 $('track').hidden=!!runArea||!!nearCache()||!follow||!inGround()&&!!target?.hp
 fill('track',inGround()?groundProgress():!zone.id?storyTrack():`<b>【悬赏】${z.name}　</b><br><small>${q.claim?'已完成 · 首领击杀 '+q.big:done?'完成悬赏，点击领奖':'清剿 '+Math.min(q.small,5)+'/5　'+z.boss+' '+Math.min(q.big,1)+'/1'}</small>`)
 const collapse=!!(runArea?.bolt||runArea?.warning||runArea?.judgment)||(menuPin??(depth||inYard()||!!target?.hp))
 $('topmenu').classList.toggle('compact',collapse);val('pin',collapse?'‹':'›')
 $('targetbar').hidden=!target?.hp
 $('unselect').hidden=!target?.hp
 if(target?.hp){
  const t=target,dis=tiles(h,t),pct=t.hp/t.max*100
  const spot=!visibleLine(h,t)?'受阻':dis===1?'贴身':!job&&second(h,t)?'隔位刺杀':dis+' 格'
  const detail=t.read>time?'防 '+(t.def??t.stats?.[3]?.[1]??0)+' · 魔御 '+(t.res??t.stats?.[4]?.[1]??0)+(isDeadType(t)?' 不死系':''):statusText(t)
  fill('targetbar',`<button id="targetInfo"><b>${t.name}</b>　${unitRole(t)} ${t.lv}级　${spot}<div><i style="width:${pct}%"></i></div><small>${Math.ceil(t.hp)} / ${t.max}　${Math.ceil(pct)}%　(${coords(t)})</small></button><span>${detail}</span>${t.bot?'<button class="miniBtn" id="viewBot">查看装备</button> <button class="miniBtn" id="targetTeam">组队 / 切磋</button>':''}`)
 }
 if(upgrade&&(upgrade!==oldUpgrade||target?.hp)){
  const foe=target?.hp?target:nearest(mobs,hero,9*CW)
  $('upgrade').classList.toggle('west',!foe||foe.x>=hero.x)
 }
 const pack=upgrade&&hero.store.includes(upgrade)?'store':'bag'
 if(oldUpgrade!==upgrade||upgrade&&(offerStats!==hero.stats||offerPack!==pack)){
  oldUpgrade=upgrade;offerStats=hero.stats;offerPack=pack
  if(upgrade){
   const a=gearAssessment(upgrade)
   if(!meritsOffer(upgrade,a)){nextUpgrade();oldUpgrade=null;$('upgrade').hidden=true;return}
   const important=[attrNames[job]+'上限',attrNames[job]+'下限','气血上限','防御上限','魔御上限','暴击','吸血','幸运','命中']
   const gain=important.map(key=>a.changes.find(d=>d.name===key&&d.amount>0)).find(Boolean)
   const label=gain?gain.name+' +'+gain.amount+gain.unit:''
   fill('upgrade',`<button class="close" id="skip" aria-label="略过这件装备">×</button>
    <button id="compareUpgrade" aria-label="查看装备详情">${cell(upgrade)}<span>详情</span></button>
    <b style="color:${gearColor(upgrade)}">${titleOf(upgrade)}</b>
    <small class="gold">${pack==='store'?'已入仓 · ':''}${gearLevel(upgrade)}级 · ${equipmentPart(upgrade)}</small>
    <strong class="green">↑ 战力 +${a.power}</strong>${label?'<small>'+label+'</small>':''}
    ${btn('wear','立即穿戴','primary')}`)
   paintForgeIcons($('upgrade'))
  }
 }
 $('upgrade').hidden=!upgrade||!!field.trail?.active
 minimap()
}
function closePanel(){previousPages.length=0;if(view==='clearance')clearSelection.clear();view=showcase=null;$('veil').hidden=true;keys={};move={x:0,y:0};$('panel').innerHTML=''}
function show(n,opt){
 releaseJoystick()
 if(!hero)return
 if(!hero.hp&&n!=='dead'&&n!=='gatePrize')return
 $('toast').hidden=true
 if(inMarch()&&runArea.done&&n!=='marchResult')return
 if(inFair()&&runArea.result&&n!=='festivalResult')return
 if(n==='letter'&&opt!=null)oldLetter=opt
 rememberPage(n)
 if(view==='clearance'&&n!==view)clearSelection.clear()
 if(n==='forge')return openSmith('enhance')
 if(n==='shop'&&inYard())return note('演武中不能购物')
 if(n==='grounds')selectedMap=opt&&groundNames[opt]?opt:bestGround().id
 if(n==='manualSources')moreSources=false
 if(n==='skillbook'&&view!==n)learn=Math.max(0,hotkey(0)??0)
 if(view!==n&&['bag','store'].includes(n)){
  selectedItem=opt??0
  compareOpen=true
 }
 if(view!==n&&n==='team')person=Math.max(0,bots.indexOf(nearest(bots.filter(a=>a.present))))
 if(['map','quest'].includes(n)){
  selectedMap=opt||zone.id||hero.active
  groupTab=landTab(selectedMap)
 }
 if(n==='team'&&opt!==undefined)person=opt
 if(['gear','inspect','wardrobe'].includes(n)&&n!==view){detailPage=0;rotation=0;spinning=false;hideWings=false;gearSlot=0}
 if(n==='wardrobe'){tier=11;fancy=0;lookIndex=-1;if(opt!=null)lookAtModel(opt)}
 view=n;showcase=null;keys={};held=false;move={x:0,y:0}
 $('veil').hidden=false
 panel()
}
function shell(title,info,s,slim=false){
 const sections=panelSections()
 if(sections){
  slim=false
  s=sectionRail(sections)+'<div class="leafBody">'+s+'</div>'
 }
 s=s.replace(/<button id="(\w+)"/g,(all,id)=>$('hud').querySelector('#'+id)?'<button data-do="'+id+'" id="panel_'+id+'"':all)
 $('panel').className=(slim?'slim ':'')+'page-'+view+(view==='goodsBag'||view==='clearance'?' page-bag':'')+(sections?' bookFrame':'')
 const prev=previousPages.at(-1)
 const back=prev?`<button id="returnPage">‹ ${prev.family}</button>`:''
 $('panel').innerHTML=`<header>${metal(8,'')}${title}<small>${info}</small>${back}</header>${view==='marchResult'||view==='dead'||view==='gatePrize'||view==='festivalResult'||inOracle()&&runArea.done||onRiver()&&runArea.failed?'':'<button class="close" id="close">×</button>'}${s}`
 paintForgeIcons($('panel'))
 if($('portrait'))bindPortrait($('portrait'))
}
function statName(e,j=job){return isAttack[e.s]?attrNames[j]:'防御'}
function itemMark(e,compact){
 return e.house?`<b class="crest family${e.realm||e.house}">${province(e)}${e.tide==null||compact?'':'·'+tides[e.tide][0]}</b>`:''
}
function gainArrow(e,a=gearAssessment(e)){
 return a.auto?'<i class="gainMark" aria-label="建议换上">↑</i>':''
}
function cell(e,id='',on=false,empty='',mode='',assessment){
 const tag=id?'button':'span',marking=mode==='recycle'
 const level=mode&&e&&e.book==null?gearLevel(e):null
 const label=mode&&e?safe(titleOf(e,showcase?.model??job)).replaceAll('"','&quot;')+(level==null?'':'，装备等级 '+level):''
 const check=marking?(canMark(e)?'aria-pressed="'+on+'"':'disabled'):''
 const classes=['item',e&&!usable(e)&&'broken',on&&'selected',e?.roll>=18&&'hot'].filter(Boolean).join(' ')
 let body=empty
 if(e){
  body=ico(iconOf(e,showcase?.model??job))
  if(damaged(e))body+=`<span class="durBar ${hpOfItem(e)<=2?'low':''}" style="width:${Math.max(4,hpOfItem(e)/itemMax(e)*96)}%"></span>`
  if(e.plus)body+='<em>+'+e.plus+'</em>'
  if(e.lock||e.roll>=18)body+='<small>'+(e.lock?'锁':'极')+'</small>'
  if(mode==='bag')body+=gainArrow(e,assessment)
  if(level!=null)body+='<span class="itemLv">'+level+'</span>'
  if(id)body+=itemMark(e,!!mode)
  if(marking&&on)body+='<b class="pickTick">✓</b>'
 }
 return `<${tag} ${id?'id="'+id+'"':''} class="${classes}" ${label?'aria-label="'+label+'"':''} ${check} ${e?'style="--t:'+gearColor(e)+'"':''}>${body}</${tag}>`
}
function statRange(e,j=job){return itemStats(e,j)[isAttack[e.s]?j:3].join('–')}
function gearLine(e,j=job){
 if(!e)return '此处尚未装备'
 const effect=ornaments.name(e)
 const lines=itemStats(e,j).map(([lo,hi],i)=>hi?attrNames[i]+' '+lo+'–'+hi:'').filter(Boolean)
 return `<b style="color:${gearColor(e)}">${titleOf(e,j)}</b><div class="gradeLine">装备等级 <strong>${gearLevel(e)}</strong></div><div class="range">${lines.map(s=>'<span>'+s+'</span>').join('')}</div>
 ${effect?'<div class="gold small">光效 · '+effect+(usable(e)?'':'（已熄灭）')+'</div>':''}${e.roll>=18||e.luck?'<div class="small gold">'+(e.roll>=18?'极品 +'+e.roll+'%　':'')+(e.luck?'幸运 +'+e.luck:'')+'</div>':''}${e.house?'<div class="small cyan">'+affix(e)+'</div>':''}${extras(e,j)?'<small class="green">'+extras(e,j)+'</small>':''}
 ${e.soul!=null?'<div class="cyan">器魂 · '+sigils[e.soul]+'　'+sigilText[e.soul]+'</div>':''}<div class="durLine ${hpOfItem(e)<=2?'low':''}">持久　${condition(e)}${!usable(e)?'　已损坏':e.edge?'　锻炼 +'+e.edge:''}</div>
 ${e.source?'<div class="small gray">'+safe(e.source)+'</div>':''}`
}
function panel(){
 if(view==='practiceHall')return practiceHall()
 if(view==='pact')return pactPanel()
 if(view==='artifact')return artifactPanel()
 if(marchPanel())return
 if(view==='trail')return trailPanel()
 if(view==='clearance')return bagPanel()
 if(view==='bagSigns')return starChart()
 if(view==='bagArtifacts')return artifactPanel()
 if(view==='inbox')return inboxPanel()
 if(!view||expeditionPanel(view)||realmPanel(view))return
 if(view==='riverIndex')return riverIndex()
 if(view==='dial')return dialPanel()
 if(view==='letter')return letterPanel()
 if(view==='festivals')return fairList()
 if(view==='exchange')return exchangePanel()
 if(view==='festivalResult')return fairRewardPanel()
 if(view==='chapterLetter')return chapterLetter()
 if(view==='passage')return passageDialog()
 if(view==='eventDetail')return clockPanel()
 if(view==='chronicle')return talePanel()
 if(view==='tactics')return sealPanel()
 if(view==='fusion')return fusionPanel()
 if(view==='smith')return smithPanel()
 if(view==='rename')return renamePanel()
 const h=hero
 if(view==='local')return localPanel()
 if(view==='map'||view==='quest')return mapsPanel()
 if(view==='gear'||view==='inspect')return characterPanel()
 if(view==='goodsBag')return packGoodsPanel()
 if(['bag','store'].includes(view))return bagPanel()
 if(view==='wardrobe'){
  const o={...unit('试穿',job,0,0),lv:h.lv,gear:fullGear(tier)}
  if(fancy>=4)o.gear=slots.map((_,s)=>highModel(s,lookIndex,1,8))
  else if(fancy)for(const e of o.gear)e.house=fancy
  statLine(o);showcase=o
  const asc=fancy>=4,last=lookIndex>7,model=o.gear[0]
  const heading=asc?gearLevel(model)+' 级 '+highGear[lookIndex].name+'套':'第 '+(tier+1)+' 代'
  const list=asc?(fancy===4?[0,1,2,3]:[4,5,6,7,8,9]).map(i=>btn('highLook'+i,highLevel(i)+' '+highGear[i].name,lookIndex===i?'active':'')).join(''):tiers.map((v,i)=>btn('tier'+i,v,tier===i?'active':'')).join('')
  const source=last?'无极殿 / 合成 · '+highLevel(lookIndex-1)+' 级同款 ×3':'产地　'+(wardrobeAreas().slice(0,3).map(z=>z.name).join('、')||'前期各地')
  shell('神装图鉴','仅试穿，不会替换身上装备',`<div class="wardrobe"><div class="pane center">${portrait()}<div style="color:${gearColor(model)}">${titleOf(model)}　${titleOf(o.gear[1])}</div></div>
  <div><h3>${jobs[job]} · ${heading}</h3><div class="tierList">${list}</div><hr>
  <div class="actions tryBanks">${[1,2,4,5].map((i,k)=>btn('costume'+i,['衡 · 御军','烬 · 烈潮','墟 · 归墟','敕 · 黄道'][k],fancy===i?'active':'')).join('')}</div>
  <p>满套参考战力　<b class="gold">${o.power}</b></p><p class="desc">${ornaments.caption(o)||(fancy?'再次点选恢复普通套装，拖动人物可转身。':'两件增伤，四件增血，六件暴击，八件吸血。')}</p><p class="cyan">${source}</p></div></div>
  <div class="foot">${last?'<small>在铁匠铺合成获得</small>':btn('source','查看产地','primary')}</div>`)
  return
 }
 if(view==='team')return huntersPanel()
 if(view==='chat'){
  shell('附近聊天','本地角色使用预设对话，不联网',`<div class="pane scroll" id="chatText">${logsHtml()}</div><div class="foot"><input id="chatInput" autocomplete="off" placeholder="说点什么…" maxlength="48">${btn('send','发送','primary')}</div>`,true)
  $('chatText').scrollTop=9999;return
 }
 if(view==='career'){
  const next=careerChoice,can=next>=0&&next!==job
  const choices=jobs.map((name,i)=>{
   if(i===job)return ''
   const old=h.schools?.[i],known=manuals[i].filter(k=>old?.known[k]).length
   return `<div class="shopRow">${ico(skillSets[i][0][1])}<div><b class="gold">${name}</b>　${['近战爆发','远程群攻','召唤治愈'][i]}<br><small>${old?'恢复原技能与快捷栏 · 已学秘籍 '+known+' / 4':'首次转入 · 高阶技能需打书'}</small></div><div class="push">${btn('chooseCareer'+i,next===i?'已选':'选择',next===i?'active':'')}</div></div>`
  }).join('')
  shell('转职 · '+jobs[job],'持有 '+h.gold+' 金币',`<div class="supplies">${choices}
   <p class="desc">保留等级、装备、物品和任务。各职业单独记录技能、熟练度和快捷栏。每次转职均需 10 万金币。</p>
   <p class="center gold">${!sanctuary()?'请回龙沙城安全区办理转职':h.gold<careerPrice?'还差 '+(careerPrice-h.gold)+' 金币':can?jobs[job]+' → '+jobs[next]+'　剩余 '+(h.gold-careerPrice)+' 金币':'选择新职业后确认'}</p></div>
   <div class="foot">${btn('shop','返回商铺')+btn('careerConfirm',can?'确认转为'+jobs[next]+' · 10万':'确认转职 · 10万','primary',!can||!sanctuary()||h.gold<careerPrice)}</div>`,true)
  return
 }
 if(view==='shop'){
  const local=nearShop(),count=local?(job===2?6:3):0
  const scroll=`<div class="shopRow reviveOffer">${ico(21)}<div><b class="gold">复活卷轴 ×1</b>　持有 ${h.reviveScrolls} 张<br><small>倒地可原地复活 · 首领也会掉落</small></div><div class="push">${btn('scrollBuy',scrollPrice+' 金币','primary',h.gold<scrollPrice)}</div></div>`
  shell('全局商铺','金币 '+h.gold,`<div class="supplies">${scroll}${local?'':'<p class="center desc">野外可购买卷轴。药水、符毒请到补给营地或龙沙城购买。</p>'}${supplies.slice(0,count).map((s,i)=>`<div class="shopRow">${ico(supplyIcons[i])}<div>${s} ×${bundleSize[i]}<br><small class="gray">${['回复 32% 生命','回复 45% 魔法','野外随机换位','施符、召唤使用','提高所受伤害','持续损失生命'][i]}　余 ${h.pots[i]}</small></div><div class="push">${btn('buy'+i,prices[i]+' 金币','primary')}</div></div>`).join('')}</div><div class="foot"><span class="small">同类叠放占一格</span>${btn('career','转职 · 10万')}</div>`,true);return
 }
 if(view==='manualSources')return sourcePanel()
 if(view==='skillbook')return skillsPanel()
 if(view==='settings')return optionPanel()
 if(view==='menu'){
  const pages=[['gear',65,'角色'],['bag',64,'背包'],['skillbook',26,'技能'],['map',35,'传送'],['quest',61,'悬赏'],['team',34,'组队'],['adventures',128,'活动'],['shop',63,'商铺'],['smith',62,'铁匠铺'],['wardrobe',3,'图鉴'],['settings',17,'设置'],['chronicle',15,'主线']]
  shell('江湖界面','无旗战纪 · 单机版 2.2',`<div class="options">${pages.map(([id,i,t])=>btn('go_'+id,ico(i)+t)).join('')}</div><div class="foot"><small>击杀 ${h.kills}　切磋胜 ${h.pkKills}　深渊最高 ${h.best} 层</small></div>`,true);return
 }
 if(view==='help'){
  shell('江湖指南','无转生 · 照心台突破至 400 级',`<div class="pane"><p><b class="gold">出城</b>　蓝阵出城，金阵入会馆。小地图寻路，蓝洞打书，红标追野王或进殿。守将和首领掉的秘籍要在背包里学。</p><p><b class="gold">战斗</b>　摇杆轻推慢走，拉远快跑。点一次选中，再点出手。战士在亮点隔位刺杀。技能页能换招、研习和设置自动剑术。</p><p><b class="gold">换装</b>　落地稍停后自动捡。装备三职业通用，主属性随穿戴者。绿箭头建议换上。平均主属性按实际幸运计算，战力兼顾出手稳定性和生存。技能书仍分职业。</p><p><b class="gold">组队</b>　点人看装备、组队。在安全区外选散人点追击就会开战。对方阵亡掉装备，进安全区停战。</p><p><b class="gold">活动</b>　万象演武可试技能和光柱装备，离场归还。会馆十六境攒行令。首领图鉴可追踪专属。</p><p><b class="gold">存档</b>　三职业独立保存，面板打开时暂停战斗。卸载会清除本机存档。</p></div>`,true);return
 }
 if(view==='bless'){
  shell('深渊赐福','第 '+h.depth+' 层已通关 · 最高纪录 '+h.best+' 层',
   '<p>选择一道赐福，恢复状态并挑战下一层。赐福逐层叠加，离开深渊后重置。</p>'+
   boons.map(([n,d,ic],i)=>'<div class="shopRow">'+ico(ic)+'<div><b class="gold">'+n+' · '+h.boons[i]+' 重</b><p>'+d+'</p></div><div class="push">'+btn('bless'+i,'选取并深入','primary')+'</div></div>').join('')+
   '<div class="foot">'+btn('backHome','带战利品回城')+'<small>每两层首件混沌率 +2%，上限 17.5%</small></div>',true)
  return
 }
 if(view==='dead'){
  const n=availableScrolls()
  shell('力竭倒地',areaName(),`<div class="center"><p>装备与背包已保留。含待领可用复活卷轴 <b class="gold">${n}</b> 张。</p>
   <p class="desc">${n?'消耗一张可原地回满气血和魔法，获得 6 秒护盾。':'没有复活卷轴，只能免费回城。首领可掉落，也可提前在商铺购买。'}</p></div>
   <div class="foot">${btn('backHome','免费回城',n?'':'primary')+(n?btn('revive','原地复活 · 卷轴 ×1','primary'):'')}</div>`,true)
 }
}
function mapsPanel(){
 const isQ=view==='quest',z=zones[selectedMap],q=quest(z.id)
 const list=routes[groupTab]
 const abyss=z.land===0
 const members=list.map(v=>{
  const s=quest(v.id),r=bossDelay(v.id)
  return `<button id="zone${v.id}" class="pick ${z===v?'on':''}"><b>${v.name}</b><small class="${v.lv>hero.lv+12?'red':'green'}">${v.land>=4?frontLevel(v)+'–'+frontLevel(v,true):v.lv}级</small><em>${trailSites[v.id]&&!isQ?trailLoot(v)+' · ':v.kind?districtTypes[v.kind][0]+' · ':''}${v.boss}</em><small class="push ${isQ&&s.claim?'gray':'gold'}">${isQ?s.claim?'已领取':s.small>=5&&s.big?'可领取':Math.min(s.small,5)+'/5　'+Math.min(s.big,1)+'/1':lockedLand(v)?'未开放':r?r+' 秒':'可挑战'}</small></button>`
 }).join('')
 const deeper=zone.id===20&&z.id===20&&hero.cleared
 const boss=!runArea&&zone.id===z.id&&mobs.find(m=>m.boss&&m.hp)
 shell(isQ?'悬赏令':abyss?'深渊挑战':portalHere()?'万里传送阵':'大陆图志',isQ?'已领 '+zones.filter(v=>v.id&&quest(v.id).claim).length+' / '+rankedAreas.length+'　·　清剿五只小怪与一名首领':portalHere()?'选择目的地 · 入阵后到外围':'传送需回城走近蓝阵',`
 <div class="divide"><div class="list scroll regionList">${members}${abyss&&!isQ?abyssGuide():''}</div>
 <div class="pane travelInfo scroll ${z.land>=4?'highMap':''}"><canvas class="mapshot" id="mapshot" width="488" height="292"></canvas>
 <h3>${z.boss}　<small class="small">${frontLevel(z,true)}级</small></h3><div class="small">${frontLevel(z)}级 · ${lore[z.id].slice(1).join('、')}</div><small class="cyan">${landHint(z)}</small>${reliefOf(z.id)?'<div class="small gold">'+routeHint(z)+'</div>':''}
 ${isQ?`<p>清剿 ${Math.min(5,q.small)}/5　首领 ${Math.min(1,q.big)}/1</p><p class="gold">金币 +${z.rank*350+650}　玄晶 +${z.rank+2}</p><p class="desc">红蓝药补给${hero.lv<300?' · 经验 +'+bountyXp(z):z.lv>=246&&hero.lv<500?(hero.lv===300?' · 历练 +':' · 经验 +')+(z.land>=4?20:6)*(hero.lv>=400?215:1):''}</p>`:
 describeZone(z)}</div></div>
 <div class="foot"><small class="gold">${lockedLand(z)||('可掉《'+skillSets[job][manualFor(z.id)][0]+'》 · '+(hasSpell(manualFor(z.id))?'已学':'未学'))}</small><div class="actions">${isQ?btn('claim',q.claim?'已领取':'领取赏金','',q.claim||!q.big||q.small<5):''}${btn(deeper?'deeper':boss?'hunt':'travel',lockedLand(z)?'未开放':deeper?'深入下一层':boss?'追击首领':!runArea&&!inGround()&&zone.id===z.id?'本地路线':portalHere()?'入阵前往':zone.id?'回城寻阵':'前往蓝阵','primary main',!!lockedLand(z))}</div></div>`)
 const listNode=document.querySelector('.regionList'),pickNode=$('zone'+z.id)
 if(pickNode)listNode.scrollTop=Math.max(0,pickNode.offsetTop-listNode.offsetTop-135)
 const c=$('mapshot').getContext('2d')
 c.drawImage(...mapImage(z),0,0,488,292)
 const old=g;g=c;c.save();c.translate(244,246)
 ellipse(0,0,89,18,'#120c0777')
 if(z.id===54){c.scale(1.85,1.85);drawPerson({...hero,strike:-10,moving:false,face:Math.PI/2,dir:1})}
 else if(typeof z.model==='number')frame('high'+body[z.model],1,0,181)
 else{const [n,r]=artRows[z.model];frame(n,r,0,181)}
 c.restore();g=old
}
function attributePage(o){
 const bar=(name,n,total,col)=>`<div class="vitalRow"><span>${name}</span><div><i style="background:linear-gradient(0deg,#0007,transparent 65%,#fff3),${col};width:${Math.min(100,100*n/total)}%"></i><b>${Math.ceil(n)} / ${total}</b></div></div>`
 const pct=n=>(100*n).toFixed(1)+'%'
 const rows=[...o.stats.map((pair,i)=>[attrNames[i],pair.join(' – ')]),
 ['幸运',o.luck+(o.luck>=9?' · 运九':'')],['暴击',pct(o.crit)],['吸血',pct(o.drain)],['基础命中',pct(Math.min(1,o.accuracy))],
 ['平均'+attrNames[o.model],meanMain(o).toFixed(1)],['战力',o.power],['已损坏',o.gear.filter(e=>e&&!usable(e)).length+' 件']]
 if(o===hero)rows.push(['击败玩家',o.pkKills],['罪恶值',o.rep])
 return bar('生命',o.hp,o.max,'#a61712')+bar('魔法',o.mp??o.mpMax,o.mpMax,'#144595')+
 (o===hero?bar(o.lv===300?'历练':'经验',o.lv===300?Math.floor(ascent().merit):o.lv>=500?1:o.xp,o.lv===300?meritGoal:o.lv>=500?1:needXp(o.lv),'#146d2e'):'')+
 `<div class="attrRows">${rows.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`
}
function characterPanel(){
 const other=view==='inspect',o=other?bots[person]:hero
 showcase=o
 const e=o.gear[gearSlot]
 const draw=i=>cell(o.gear[i],'slot'+i,gearSlot===i,ico(baseIcon[i])+'<span class="vacant">'+slots[i]+'</span>','worn')
 const slots1=[9,3,0,1,5,4,6,10,2,11].map(draw).join('')
 const slots2=[7,8,12,13,14,15,16,17].map(draw).join('')
 const set=[['两件',o.two,'增伤'],['四件',o.four,'生命'],['六件',o.six,'暴击'],['八件',o.eight,'吸血']]
 const activeSet=set.filter(a=>a[1]>0).at(-1)
 const equip=e?`<div class="displayItem">${cell(e)}<span>${e.s===16&&e.ring==null?'灵戒':slots[gearSlot]}${e.realm>=4||titleOf(e,o.model).startsWith(tiers[e.t])?'':'　·　'+tiers[e.t]}</span></div>
 <div class="gearFacts">${gearLine(e,o.model)}${!other&&seals()[sealSlots.indexOf(gearSlot)]?'<div class="cyan">战印 · '+schoolsOfWar[seals()[sealSlots.indexOf(gearSlot)]-1].name+'</div>':''}</div>${!other&&e.relic?upgradeRelicButton(e):''}
 ${other?'':'<div class="actions">'+btn('takeoff','卸下')+'</div>'}`:
 `<div class="emptySlot">${ico(baseIcon[gearSlot])}<b>${slots[gearSlot]} · 尚未穿戴</b>${other?'':btn('bag','查看背包')}</div>`
 shell(o.name,`${jobs[o.model]}　${o.lv} 级　战力 ${o.power}　${other?'散人装备':'金币 '+hero.gold+'　玄晶 '+hero.frags}`,`
 <div class="charSect ${other?'':'withDivine'}">${other?'':divineColumn()}<div><div class="paper"><div class="centerpiece"><div class="subtitle">${!other&&sealCounts().some(n=>n>=2)?sealCounts().map((n,i)=>n>=2?schoolsOfWar[i].name+' '+n+'件':'').filter(Boolean).join(' · '):activeSet?tiers[activeSet[1]]+'套 · '+activeSet[0]:'◆　'+jobs[o.model]+'　◆'}</div>${portrait()}</div>${slots1}</div>
 <div class="charExtras">${slots2}</div></div>
 <div class="stats">
 <div class="pane scroll sheet">${detailPage?attributePage(o):equip+`<div class="setNotes">${set.map(([n,t,ability])=>`<span class="${t>0?'green':'gray'}">${t>0?tiers[t]:n} · ${ability}</span>`).join('')}</div>`}</div></div></div>
 ${other?'<div class="foot">'+btn('teamReturn','返回队伍')+btn('join',o.ally?'离开队伍':'邀请组队','primary',!o.hp)+'</div>':''}`)
}
function compareItem(e,a=gearAssessment(e)){
 const old=sheetValues(hero),diff=a.changes
 if(!diff.length)return '<small class="gray">穿戴后面板数值不变</small>'
 const delta=(n,unit='')=>`<b class="${n>0?'green':n<0?'red':'gray'}">${n>0?'+':n<0?'−':''}${Math.abs(n)}${unit}</b>`
 const rows=[]
 for(const {name,amount,unit} of diff){
  const key=name.slice(0,2),i=attrNames.indexOf(key)
  if(name==='幸运'){
   const current=Math.round(meanMain(hero)*10)
   rows.push([name,old[name],delta(amount)],['平均'+attrNames[job],current/10,delta((Math.round(a.mean*10)-current)/10)])
  }else if(i===-1)rows.push([name,old[name]+unit,delta(amount,unit)])
  else if(!rows.some(r=>r[0]===key)){
   const change=k=>diff.find(a=>a.name===key+k)?.amount??0
   rows.push([key,hero.stats[i].join('–'),delta(change('下限'))+'　'+delta(change('上限'))])
  }
 }
 return `<div class="compare"><div><span>属性</span><span>人物当前</span><span>变化值（下 / 上）</span></div>${rows.map(r=>'<div><span>'+r.join('</span><span>')+'</span></div>').join('')}</div>`
}
function equipmentPart(e){return e.s===16&&e.ring!=null?'特戒':partName(e.s)}
function gearCard(e,caption,worn=false){
 return `<section class="${worn?'currentEquipment':'selectedEquipment'}"><div class="gearCaption">${caption}</div>
 ${e?`<div class="wearIntro">${cell(e)}<div>${gearLine(e)}</div></div>`:'<div class="emptyEquip">尚未穿戴</div>'}</section>`
}
function gearVerdict(e,old,a){
 const power=a.power
 const worse=a.changes.some(d=>d.amount<0)
 const level=old?gearLevel(old)+' → '+gearLevel(e)+' 级':'空位 → '+gearLevel(e)+' 级'
 const tip=!usable(e)?'需修理':a.auto?'建议换上':worse||a.risk?'保留身上':'面板持平'
 return `<div class="verdict"><b class="${a.auto?'green':'gray'}">${tip}</b><span>${level}</span><strong class="${power>0?'green':power<0?'red':'gray'}">战力 ${power>0?'+':''}${power}</strong></div>`
}
function gearReview(e,store,a){
 const old=hero.gear[a.slot]
 const protection=store||matchesRecycleRules(e)?'':scrapProtection(e,a)||(e.origin!=null?'散人掉装':hero.rules.byLevel&&gearLevel(e)>=hero.lv-50?'未低于等级门槛':'同部位比较')
 const part=a.slot===16&&old?equipmentPart(old):slots[a.slot]
 return `<div class="scroll wearInfo">
  ${gearVerdict(e,old,a)}
  <div class="comparePair ${compareOpen?'paired':''}">
   ${gearCard(e,'选中 · '+equipmentPart(e))}
   ${compareOpen?gearCard(old,'身上 · '+part,true):''}
  </div>
  ${a.risk?'<div class="riskHint">'+a.risk+'</div>':''}
  ${compareItem(e,a)}
 </div>
 <small class="gray scrapInfo">${e.copper?'祭炼铜戒 · 升刀材料，禁止回收':store?'回收价　'+salvage(e)+' 金币':protection?'规则保留 · '+protection:'按规则可收　金币 +'+salvage(e)+'　玄晶 +'+scrapFrags(e)}</small>
 <div class="actions">${btn('putOn','穿戴','primary')+btn('transfer',store?'取回背包':'入库')+(store?'':btn('lock',e.lock?'解锁':'锁定')+(isUtility(e)?btn('goodsOre','武器升级'):btn('scrap','回收 '+salvage(e),'',e.lock||!!e.trialEdge)))}</div>`
}
let goodsIndex=0
function packGoodsPanel(){
 const list=bagGoods()
 const order=([key,,n])=>n?0:hero.pendingGoods[key]||storedStock(key)?1:2
 const tiles=list.map((row,k)=>({row,k})).sort((a,b)=>order(a.row)-order(b.row)).map(({row:[id,label,num,icon],k})=>
  `<button class="stockTile ${num?'':'depleted'}" id="goodsSlot${k}" aria-pressed="${k===goodsIndex}">${ico(icon)}<span>${label}</span><b>${num?'×'+num:hero.pendingGoods[id]?'待领':storedStock(id)?'存×'+storedStock(id):'×0'}</b></button>`).join('')
 shell('随身背包',`${cap-bagFree()} / ${cap}　金币 ${hero.gold}　　回城卷 ∞　　持有 ${list.filter(a=>a[2]).length} 种物品`,
 `
 <div class="divide bagBody goodsBody"><div class="stockGrid scroll ${list.length>16?'petGoods':''}">${tiles}</div>${stockDetail(list[goodsIndex])}</div>
 <div class="foot bagFoot"><small>${pendingStockTip()||'与装备共用 60 格　·　同类叠放　·　不参与回收'}</small></div>`)
}
function pendingStockTip(){
 if(stars().waiting)return '生肖待领 · 可直接佩戴'
 const keys=Object.keys(hero.pendingGoods)
 return keys.length?'待领 '+keys.length+' 种 · 腾格自动补入':''
}
function stockDetail([key,name,n,art]){
 const waiting=hero.pendingGoods[key],pending=key==='ore'?waiting?.length:waiting
 const iron=key==='ore'&&n?' 纯度从高到低　'+hero.smith.purities.slice().sort((a,b)=>b-a).slice(0,6).join('、')+(n>6?'…':'。'):''
 const cache=hero.journey.cache
 const [use,source,act,label]=companionStocks[key]?[beastBenefit(Number(key.slice(5)))+' · 三件同款可合成高一档。','灵兽谷、十二星宫、无极殿','beastBag','宝宝装备']:{
  pages:['研习已学招式。升到一、二、三级依次消耗 2、4、6 张。','闯天关、重复秘籍','skillbook','研习技能'],
  revive:['倒地时可消耗一张原地满状态复活。复生特戒生效时不耗卷。','首领掉落、全局商铺','shop','前往商铺'],
  oil:['祝福手中武器，有机会增加幸运，也可能无效或招来诅咒。','野外掉落、铁匠铺','goodsOil','祝福武器'],
  ore:['铁匠升刀时优先用高纯度黑铁。'+iron,'采矿、铁匠铺、闯天关','goodsOre','武器升级'],
  crystal:['强化装备、合成同款装备或升级武器时消耗。','回收装备、首领掉落','enhanceGear','强化装备'],
  soul:['合成装备时消耗。穿齐两件更高阶装备，还可用 3 枚提升一件地区专属。','闯天关、布弓守关','fusion','查看合成'],
  dust:['250 级起，消耗 3 粒星砂可任选一枚未点亮的生肖。','重复生肖、主线探险','openSigns','查看生肖'],
  token:['在江湖会馆兑换材料与补给。','会馆挑战','exchange','行令兑换'],
  ticket:['每次进入闯天关消耗一张，闯过五关可拿满封赏。','精英、首领、布弓守关','gateMenu','查看天关'],
  map:[cache?'已揭图，线索在'+zones[cache.id].name+' '+coords(cache.pos)+'。':'揭开一张藏宝图，根据坐标找到宝藏。','精英、首领、布弓守关','treasure','查看宝图'],
  pot0:['恢复 32% 生命。','补给商铺、打怪','usePack0','使用一瓶'],
  pot1:['恢复 45% 魔法。','补给商铺、打怪','usePack1','使用一瓶'],
  pot2:['在当前野外地图随机换位。自动寻路会从落点继续。','补给商铺、首领掉落','usePack2','随机传送'],
  pot3:['道士施符与召唤时消耗。','补给商铺','shop','前往商铺'],
  pot4:['道士施毒时消耗，使目标受到更多伤害。','补给商铺','shop','前往商铺'],
  pot5:['道士施毒时消耗，使目标持续损失生命。','补给商铺','shop','前往商铺']
 }[key]
 const locked=inYard()||act==='beastBag'&&hero.lv<400||runArea&&['gateMenu','treasure'].includes(act)||act.startsWith('usePack')&&!n
 const deposit=canDeposit(key)&&(n||pending||storedStock(key))?btn('stockTransfer'+stockKeys.indexOf(key),n||pending?'整叠寄存':'取回寄存 ×'+storedStock(key),'',!!runArea||!n&&!pending&&(!storedStock(key)||!bagFree())):''
 return `<div class="pane stockInfo">${storedStock(key)?'<small>寄存 '+storedStock(key)+' · 取回后可用</small>':''}<div>${ico(art)}<h3>${name}</h3><span>持有　<b>${n}</b>${pending?'　待领 '+pending:n?'　占 1 格':'　未占格'}</span></div>
 <p>${use}</p><small>来源　${source}</small><section class="actions">${deposit+btn(act,label,'primary',locked)}</section></div>`
}
function recyclePane(){
 const q=scrapTotals(clearSelection),last=[...clearSelection].pop()
 clearStamp=JSON.stringify([...clearSelection])
 return `<section class="pane reclaimBox">
 <h3>已选　<b>${q.count}</b> 件　<small>含极品 ${q.rare} 件</small></h3>
 <div class="pickSample">${last?cell(last)+'<div><b style="color:'+gearColor(last)+'">'+titleOf(last)+'</b><br>装备等级 '+gearLevel(last)+'</div>':'点左边的装备打勾，再点一次取消'}</div>
 <p>${ico(63)}金币 <b>+${q.gold}</b></p>
 <p>${ico(14)}玄晶 <b>+${q.frags}</b></p>
 <small>${[...clearSelection].some(e=>e.plus||e.edge||e.luck||e.origin!=null||e.style!=null)?'含特殊或已培养装备，确认后无法找回':'锁定装备、秘籍和物品不可选'}</small>
 <div class="actions">${btn('markOld','按规则选')+btn('clearNone','清空选择','',!q.count)}</div></section>`
}
function bagPanel(){
 const store=view==='store',rec=view==='clearance',pack=store?hero.store:hero.bag
 const goods=store?[]:bagGoods().filter(row=>row[2]>0),signs=store?[]:packedSigns(),used=pack.length+goods.length+signs.length
 selectedItem=clamp(selectedItem,0,Math.max(0,used-1))
 const offset=pack.length+goods.length,stock=goods[selectedItem-pack.length],sign=signs[selectedItem-offset]
 const e=pack[selectedItem],ratings=rec?[]:pack.map(e=>gearAssessment(e))
 const pending=pendingStockTip()||(hero.unclaimed.length?'待领 '+hero.unclaimed.length+' 件':'')
 const cells=Array.from({length:cap},(_,i)=>{
  const row=goods[i-pack.length],item=pack[i],on=!rec&&i===selectedItem
  if(i>=used)return cell()
  if(i>=offset)return `<button id="bagItem${i}" class="item bagSeal ${on?'selected':''}" ${rec?'disabled':''} data-sign="${signs[i-offset]}">${signMedal(signs[i-offset])}</button>`
  if(row){
   const [key,label,n,art]=row
   return `<button class="item bagStack ${on?'selected':''}" id="bagItem${i}" ${rec?'disabled':''} data-stock="${key}" aria-label="${label} ×${n}">${ico(art)}<b>×${n}</b></button>`
  }
  return cell(item,'bagItem'+i,rec?clearSelection.has(item):on,'',rec?'recycle':'bag',ratings[i])
 }).join('')
 const toggle=e&&e.book==null?(compareOpen?btn('foldCompare','仅看选中'):btn('showCompare','对比身上')):''
 const detail=rec?recyclePane():sign!=null?signDetail(sign):stock?stockDetail(stock):`<div class="pane detail gearDetail">${e?.book!=null?bookInfo(e,store):e?gearReview(e,store,ratings[selectedItem]):`<h3>${store?'仓库':'背包'}空空如也</h3><p class="desc">${store?'在背包中点入库即可保管':'去野外击败首领，捡取装备。'}</p>`}</div>`
 const foot=rec?btn('quickAuto','自动回收 · '+(hero.pref.recycle?'开':'关'),hero.pref.recycle?'enabled':'')+btn('recycleRules','回收规则')+'<small>确认后无法撤销</small>'+btn('clearTake','确认回收'+(clearSelection.size?' '+clearSelection.size+' 件':''),'primary main',!clearSelection.size):
  '<small>'+pending+'</small>'+toggle+(store?'':btn('bestGear','一键换装','primary',!pack.length))
 shell(rec?'批量回收':store?'随身仓库':'随身背包',`${used} / ${cap}　金币 ${hero.gold}　玄晶 ${hero.frags}　残卷 ${hero.pages}　复活卷轴 ${hero.reviveScrolls}`,`<div class="divide bagBody"><div id="pockets" class="itemgrid">${cells}</div>${detail}</div><div class="foot bagFoot">${foot}</div>`)
}
function singleScrap(){
 const e=hero.bag[selectedItem]
 if(canMark(e))startRecycle(e)
}
function goBack(closeAll=false){
 if($('arrival')){$('arrival').click();return}
 if(inYard()&&!view)return show('local')
 if(!hero&&chosenJob>=0){roles();return}
 if(onRiver()&&runArea.failed&&view==='local')return
 if(view==='marchResult'||view==='dead'||view==='gatePrize'||view==='festivalResult'||inOracle()&&runArea.done)return
 if(view==='tactics'&&inYard())return show('local')
 if(view==='smith'&&smithConfirm){smithConfirm=null;panel();return}
 if(view==='guard'){defense=null;show('adventures');return}
 if(!closeAll&&view){
  if(view==='fusion'&&committedPlan){committedPlan=null;panel();return}
  if(view==='rename'){settingsPage=5;return show('settings')}
  if(view==='clearance')return show('bag')
  if(view==='tierSources'){view='wardrobe';panel();return}
  const parent={gateMenu:'adventures',lodgeMenu:'adventures',treasure:'adventures',exchange:'festivals',inkPrize:'huntPrize',huntPrize:'huntBook',beastBag:'companions',career:'shop',manualSources:'skillbook'}[view]
  if(parent&&!runArea)return show(parent)
  if(previousPages.length)return returnPage()
 }
 if(view)closePanel()
 else if(hero)show('menu')
}
window.goBack=goBack
function onButton(id){
 let i=Number(id.match(/\d+$/)?.[0]||0)
 if(id==="trialQuit"&&depthArchive)return roles()
 if(id==='tilt3'||id==='center3'){
  Orbit.preset(id==='center3'?'home':Orbit.low?'high':'level')
  return
 }
 if(onTitleButton(id,i))return
 if(!hero)return
 if(view==='dead'&&!['backHome','revive'].includes(id))return
 if(id==='acceptPact'&&view==='pact'){if(!acceptPact())panel();return}
 if(view==='skillbook'&&(id==='toggleArt'||id==='manaFloor')){
  changeArt(learn,id==='manaFloor');panel();return
 }
 if(id==='goodsBag'){goodsIndex=Math.max(0,bagGoods().findIndex(row=>row[2]));return show('goodsBag')}
 if(id==='goodsOre'||id==='goodsOil')return openSmith(id==='goodsOre'?'edge':'oil')
 if(view==='goodsBag'||view==='bag'){
  if(id.startsWith('stockTransfer')){
   const key=stockKeys[i]
   if(transferStock(key)){
    goodsIndex=bagGoods().findIndex(a=>a[0]===key);show('goodsBag')
   }
   return
  }
  if(id.startsWith('goodsSlot')){
   const offset=document.querySelector('.stockGrid')?.scrollTop||0
   goodsIndex=i;panel()
   const grid=document.querySelector('.stockGrid');if(grid)grid.scrollTop=offset
   return
  }
  if(/^usePack[012]$/.test(id)){
   const before=hero.pots[i]
   drink(i)
   if(hero.pots[i]<before){persist();closePanel()}
   else if(i===0&&hero.hp>=hero.max||i===1&&hero.mp>=hero.mpMax)note(i?'魔法已满':'生命已满')
   return
  }
 }
 if(sectionButton(id)||marchButton(id,i)||roadButton(id,i)||handleLetter(id))return
 if(id==='career'&&view==='shop'){careerChoice=-1;return show('career')}
 if(id.startsWith('chooseCareer')&&view==='career'){careerChoice=i;return panel()}
 if(id==='careerConfirm')return changeCareer(careerChoice)
 if(id.startsWith('trailStart'))return beginTrail(i)
 if(id.startsWith('anvil')&&view==='trail'&&field.trail?.cooling)return navigate(field.trail.anvils[i],null,true)
 if((id==='trailToggle'||id==='trailAffix')&&(view==='passage'||view==='local'&&field.wild)&&trailMark()){
  toggleMark(id);panel();return
 }
 if(realmButton(id,i)||taleButton(id,i)||festivalButton(id,i)||practiceButton(id,i)||changeOption(id,i)||manualButton(id,hero.bag[selectedItem])||dressButton(id)||smithButton(id,i)||expeditionButton(id,i))return
 if(id.startsWith('learn')){learn=i;panel();return}
 if(id.startsWith('assign')){
  if(!hasSpell(learn)||isPassive(learn))return
  const old=hero.hot.indexOf(learn)
  if(old>=0)hero.hot[old]=hero.hot[i]
  hero.hot[i]=learn;hero.page=Math.floor(i/4);persist();hud();panel();return
 }
 if(id.startsWith('sword')){
  if(job||!swordOptions[i]||!hasSpell(swordOptions[i][0]))return
  hero.autoSword[i]=!hero.autoSword[i];persist();panel();return
 }
 if(id.startsWith('route')){const p=field.points[i];navigate(p,p);return}
 if(id==='go_chronicle')return taleButton('story',0)
 if(id==='go_smith')return smithButton('smith',0)
 if(id.startsWith('go_')){show(id.slice(3));return}
 if(id.startsWith('zone')){selectedMap=i;panel();return}
 if(id.startsWith('chapter')){
  const quests=['quest','huntBook','huntPrize','inkPrize'].includes(view)
  const prev=zones[selectedMap]
  groupTab=i
  const list=routes[i],z=list.find(z=>z===prev)||list.find(z=>z.id===zone.id)||
    list.reduce((a,b)=>Math.abs(b.lv-hero.lv)<Math.abs(a.lv-hero.lv)?b:a)
  selectedMap=z.id;show(quests?'quest':'map',z.id);return
 }
 if(id.startsWith('person')){person=i;panel();return}
 if(id.startsWith('slot')){detailPage=0;gearSlot=i;panel();return}
 if(id.startsWith('tier')){if(fancy>=4)fancy=0;lookIndex=-1;tier=i;panel();return}
 if(id.startsWith('bagItem')){selectedItem=i;panel();return}
 if(id.startsWith('pref')){
  const k=Object.keys(defaults)[i]
  if(!k)return
  hero.pref[k]=!hero.pref[k];persist();panel();return
 }
 if(id.startsWith('bless')){descend(i);return}
 if(id.startsWith('buy')){
  if(!nearShop())return
  const cost=prices[i]
  if(hero.gold<cost)return note('金币不足')
  if(!roomForPurchase('pot'+i))return
  hero.gold-=cost;grantStock('pot'+i,bundleSize[i]);persist();panel();return
 }
 if(/^sk\d/.test(id)){if(!ignoreSkillClick)request(hotkey(i));ignoreSkillClick=false;return}
 if(id.startsWith('pot')){drink(i);return}
 const b=bots[person],e=hero.bag[selectedItem]
 switch(id){
  case 'returnPage':returnPage();break
  case 'close':case 'cancel':goBack(true);break
  case 'more3':{
   const show=$('hud').classList.toggle('exposed')
   val('more3',show?'收起':'展开');$('more3').setAttribute('aria-expanded',show)
   break
  }
  case 'pin':menuPin=!$('topmenu').classList.contains('compact');break
  case 'mode':
   if(sanctuary())return note('越过安全区光幕才能开战')
   pk=!pk;if(!pk&&target?.bot)stopAttack()
   note(pk?'全体模式 · 选中玩家后点挂机可追击':'和平模式 · 仅攻击怪物');break
  case 'menu':case 'settings':case 'wardrobe':case 'shop':case 'quest':case 'chat':case 'skillbook':case 'bag':case 'store':case 'help':case 'inspect':case 'team':show(id);break
  case 'source':show('tierSources');break
  case 'nextMap':show(view,hero.active);break
  case 'track':if(inGround())return show('grounds')
   if(!zone.id){taleButton('story',0);break}show('quest');break
  case 'bounty':show('quest');break
  case 'hourEvent':if(hero.lv>=300&&$('hourEvent').textContent.includes('星潮'))marchButton('marchSlot',tideWindow().index);else show('eventDetail');break
  case 'minimap':show(hero.cleared?'bless':'local');break
  case 'map':show('local');break
  case 'gate':if(!zone.id)askPortal(selectedMap);else show('map');break
  case 'detour':hero.rules.detour=!hero.rules.detour;hero.path=null;persist();panel();break
  case 'cross':crossPassage();break
  case 'home':drink(3);break
  case 'backHome':travel(0);break
  case 'travel':requestTransfer(selectedMap);break
  case 'deeper':show('bless');break
  case 'hunt':if(field.wild&&wildLord())return navigate(point('hall'),point('hall'));closePanel();auto=false;lockOn(mobs.find(m=>m.boss&&m.hp));break
  case 'claim':claim(selectedMap);panel();break
  case 'char':case 'orb':show('gear');break
  case 'cancelAim':aim=-1;break
  case 'unselect':auto=false;stopAttack();break
  case 'swap':hero.page=1-hero.page;hud();persist();break
  case 'targetInfo':
   if(target?.bot)show('team',target.id)
   else if(target?.mob)request(-1)
   else if(target?.pet)onButton('holdPet')
   break
  case 'viewBot':if(target?.bot){person=target.id;show('inspect')}break
  case 'targetTeam':if(target?.bot)show('team',target.id);break
  case 'teamReturn':show('team',person);break
  case 'pickPlayer':case 'pickMob':{
   const all=(id==='pickPlayer'?bots.filter(a=>a.present):mobs).filter(m=>m.hp&&tiles(m,hero)<=12).sort((a,b)=>dist(a,hero)-dist(b,hero))
   if(!all.length)return note('附近没有目标')
   auto=false;lockOn(all[(all.indexOf(target)+1)%all.length],false);break
  }
  case 'enterSite':if(nearbySite())enterSite(nearbySite());else goal=null;break
  case 'grid':hero.grid=!hero.grid;persist();panel();break
  case 'holdPet':if(pet){pet.hold=!pet.hold;note(pet.hold?'召唤物原地休息':'召唤物恢复跟随');if(view)panel()}break
  case 'venomMode':hero.poisonMode=(hero.poisonMode+1)%3;persist();panel();break
  case 'study':study(learn);panel();break
  case 'useSkill':closePanel();request(learn);break
  case 'temper':openSmith('oil');break
  case 'join':join(b);panel();break
  case 'visit':if(!runArea&&!b.present&&b.hp)b.hunt.id?requestTransfer(b.hunt.id):travel(0);break
  case 'roam':
   hero.roaming=!hero.roaming
   if(!hero.roaming)for(const a of bots)if(!a.resident&&!a.present)enterHunter(a,0,0,20+a.id*7)
   persist();panel();break
  case 'duel':duel(b);break
  case 'auto':toggleAuto();break
  case 'strike':request(-1);break
  case 'foldCompare':case 'showCompare':compareOpen=id==='showCompare';panel();break
  case 'compareUpgrade':
   if(upgrade&&oldUpgrade===upgrade&&hero[offerPack]?.includes(upgrade))show(offerPack,hero[offerPack].indexOf(upgrade))
   break
  case 'bestGear':wearBest();panel();break
  case 'quickAuto':
   hero.pref.recycle=!hero.pref.recycle;persist();panel();break
  case 'role':roles();break
  case 'takeoff':
   if(!bagFree())return note('背包已满')
   if(hero.gear[gearSlot]){hero.bag.push(hero.gear[gearSlot]);hero.gear[gearSlot]=null;updateGearStats();nextUpgrade();persist();panel()}break
  case 'wear':
   if(upgrade&&oldUpgrade===upgrade&&better(upgrade))equip(upgrade)
   else nextUpgrade()
   refresh();break
  case 'skip':if(oldUpgrade===upgrade)skipUpgrade();refresh();break
  case 'putOn':equip(hero[view][selectedItem]);panel();break
  case 'scrap':singleScrap();break
  case 'lock':if(e){e.lock=!e.lock;persist();panel()}break
  case 'transfer':{
   const bag=view==='bag',src=bag?hero.bag:hero.store,dst=bag?hero.store:hero.bag
   if(bag?dst.length>=cap:!bagFree())return note('空间已满')
   if(src[selectedItem]){hero.freshLoot.delete(src[selectedItem]);dst.push(src.splice(selectedItem,1)[0])}
   nextUpgrade();persist();panel();break
  }
  case 'shrink':smallChat=hero.rules.fold=!smallChat;persist();$('middle').classList.toggle('fold',smallChat);val('shrink',smallChat?'▲':'▼');break
  case 'send':chat($('chatInput').value);closePanel();break
  case 'scrollBuy':if(buyReviveScroll())panel();break
  case 'revive':useReviveScroll();break
  case 'follow':follow=!follow;panel();break
  case 'fullscreen':
   if(document.fullscreenElement)document.exitFullscreen()
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>note('当前窗口无法再切换全屏'))
   else note('请使用系统全屏功能')
   break
 }
 if(hero)refresh()
}
// Store the contact in stage coordinates. Buttons sit above the canvas and
// keep their own pointer, including a simultaneous right-thumb skill press.
let joystick=null
function releaseJoystick(e){
 if(!e)Orbit.cancel()
 if(hero&&!e)hero.queuedStep=null
 const j=joystick
 if(!j||e&&e.pointerId!==j.id)return
 joystick=null;move={x:0,y:0}
 if(hero?.strideCast)stopAttack(false)
 if(canvas.hasPointerCapture(j.id))canvas.releasePointerCapture(j.id)
 $('joy')?.classList.remove('dragging')
 if($('knob'))$('knob').style.transform=''
}
function grabJoystick(e){
 const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/scale,y=(e.clientY-rect.top)/scale
 if(x>vw*.365||y<vh*.5||y>vh-30||e.button!==0)return false
 if(joystick)return true
 const el=$('joy')
 joystick={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,at:performance.now()}
 el.style.left=x+'px';el.style.top=y+'px';el.classList.remove('moving');el.classList.add('dragging')
 if(canvas.setPointerCapture)try{canvas.setPointerCapture(e.pointerId)}catch{}
 return true
}
canvas.onpointermove=e=>{
 if(Orbit.drag(e))return
 const j=joystick
 if(!j||j.id!==e.pointerId)return
 const x=(e.clientX-j.x)/scale,y=(e.clientY-j.y)/scale,length=Math.hypot(x,y)
 const k=Math.max(1,length/50)
 const active=length>=(move.dir==null?7:5)
 $('joy').classList.toggle('moving',active)
 $('knob').style.transform='translate('+x/k+'px,'+y/k+'px)'
 if(!active){move={x:0,y:0};if(hero.strideCast)stopAttack(false);return}
 if(!j.drag){j.drag=true;auto=false;goal=null;stopAttack(false);hero.path=null;hero.tryAt=0}
 const angle=Math.atan2(y,x)*4/Math.PI+2
 // Six degrees of hysteresis keep a resting thumb from alternating two headings.
 const dir=move.dir!=null&&Math.abs((angle-move.dir+12)%8-4)<.635?move.dir:(Math.round(angle)+8)%8
 const precise=length<(move.precise?33:27)
 $('joy').style.setProperty('--heading',(dir-2)*45+'deg')
 move={x:x/length,y:y/length,dir,precise,tried:move.tried}
}
canvas.onpointerup=e=>{
 if(Orbit.up(e))return
 const j=joystick
 if(!j||j.id!==e.pointerId)return
 // A separate short flick can end before the last step lands. Save only
 // that one input. Lifting after sustained movement never adds a step.
 if(j.drag&&move.dir!=null&&!move.tried&&hero?.hp&&!view&&!attacking&&hero.stun<=time&&hero.strike<=time-.18){
  if(hero.arrival>time)hero.queuedStep={dir:move.dir,precise:move.precise,until:hero.arrival+.09}
  else playerStep(0)
 }
 releaseJoystick(e)
 if(!j.drag&&performance.now()-j.at<360&&hero&&!view)tapWorld(e,true)
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(!Orbit.up(e,true))releaseJoystick(e)}
canvas.addEventListener('wheel',Orbit.wheel,{passive:false})
window.addEventListener('blur',()=>releaseJoystick())
document.addEventListener('visibilitychange',()=>releaseJoystick())
function canvasPoint(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.left)/scale+camX,y:(e.clientY-r.top)/scale+camY}
}
// Treat the canvas as a click target so Chromium does not redirect taps to nearby HUD buttons.
canvas.addEventListener('click',()=>{})
canvas.onpointerdown=e=>{
 if(!hero||view)return
 hero.queuedStep=null
 if(aim<0&&!Orbit.busy&&grabJoystick(e))return
 if(Oblique.active()){Orbit.down(e);return}
 tapWorld(e)
}
function tapWorld(e,thumb=false){
 if(Oblique.active())return Projected.tap(e,thumb)
 const p=canvasPoint(e)
 if(aim>=0){aimAt(p);refresh();return}
 const d=drops.find(d=>dist(p,d)<20||d.label&&Math.abs(d.label.x-p.x)<d.label.w/2&&Math.abs(d.label.y-p.y)<10)
 if(d){approachDrop(d);return}
 if(tapTrail(p))return
 if(field.shift&&tiles(p,field.shift.to)<=1)return navigate(field.shift.to,null,true)
 const sign=field.points.find(s=>s.lair==null&&!s.openAir&&s.type!=='sentry'&&!s.used&&!(s.type==='trail'&&field.trail.active)&&!['quarry','landmark','service'].includes(s.type)&&
  Math.abs(s.x-p.x)<s.name.length*8.5+7&&Math.abs(s.y-p.y-siteHeight(s))<13)
 if(sign)return navigate(sign,sign)
 const ring=field.points.find(s=>['portal','carnival'].includes(s.type)&&Math.abs(s.x-p.x)<56&&(Math.abs(s.y-p.y)<25||Math.abs(s.y-p.y-64)<16))
 if(ring)return navigate(ring,ring)
 if(!zone.id){
  const attendant=npcs.find(a=>Math.abs(a.x-p.x)<29&&p.y>=a.y-88&&p.y<=a.y+4)
  if(attendant)return navigate(attendant,field.points.find(s=>s.name===attendant.name))
 }
 const hit=[...mobs,...(zone.id?[]:npcs),...bots.filter(b=>b.present),...(pet?[pet]:[])].filter(o=>{
  const q=displayPos(o);if(o.resident)return o.hp&&Math.abs(p.x-q.x)<18&&p.y>=q.y-66&&p.y<=q.y+7
  // The glow around a humanoid boss extends into the tiles on its sides.
  // Leave those tiles tappable. Names and health bars have precise bounds below.
  const h=unitHeight(o),human=o.mob&&typeof o.model==='number'
  const half=human?clamp(h*.34,30,40):Math.max(o.boss?55:32,h*.37)
  return o.hp&&Math.abs(p.x-q.x)<half&&p.y>q.y-h-(human?4:39)&&p.y<q.y+12
 })
 const score=o=>{const q=displayPos(o);return Math.hypot(p.x-q.x,p.y-q.y+unitHeight(o)*.48)}
 hit.sort((a,b)=>score(a)-score(b))
 const title=camZone===terrainSeed&&labels.find(l=>l.o!==hero&&l.o.hp&&Math.abs(l.x-p.x)<l.textW/2&&Math.abs(l.textY-p.y)<7)
 const hp=camZone===terrainSeed&&healthBounds.find(b=>b.o!==hero&&b.o.hp&&Math.abs(b.x-p.x)<b.w/2&&Math.abs(b.y-8-p.y)<9)
 const a=hit[0]&&score(hit[0])<9?hit[0]:title?.o||hp?.o||hit[0]
 if(a?.npc){const s=field.points.find(s=>s.name===a.name);if(s)navigate(s,s);return}
 if(a)return interactWithUnit(a)
 const site=field.points.find(s=>s.lair==null&&!s.used&&!['quarry','landmark','service'].includes(s.type)&&Math.abs(s.x-p.x)<44&&p.y<=s.y+18&&p.y>=s.y-98)
 if(site)return navigate(site,site)
 if(Math.abs(p.x-hero.x)<17&&p.y<hero.y&&p.y>hero.y-72)return show('gear')
 if(thumb)return
 if(zone.id&&target&&tiles(hero,p)<=6){
  navigate(p,null,false,true);return
 }
 navigate(p)
}
function interactWithUnit(a){
 if(a?.npc){const s=field.points.find(s=>s.name===a.name);if(s)navigate(s,s);return}
 if(a){
  if(a===target){
   if(a.bot)show('team',a.id)
   else if(a.mob)request(-1)
   else if(a.pet)onButton('holdPet')
  }else{auto=false;lockOn(a,false);refresh()}
  return
 }
}
// Start on contact, including a second thumb while steering. Only a held
// press can chain between monsters. Never select another player on release.
let strikePointer=null
function endStrike(e){
 if(strikePointer===null||e?.pointerId!=null&&strikePointer!==e.pointerId)return
 strikePointer=null;held=false
}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('#strike')
 if(!b||b.disabled||!hero||view||e.button!==0||strikePointer!==null)return
 strikePointer=e.pointerId
 if(b.hasPointerCapture(e.pointerId)||e.isTrusted)b.setPointerCapture(e.pointerId)
 onButton('strike')
 held=!!(attacking&&target?.mob&&!auto)
})
for(const event of ['pointerup','pointercancel','lostpointercapture','visibilitychange'])document.addEventListener(event,endStrike)
for(const event of ['blur','resize'])window.addEventListener(event,endStrike)
// Mobile browsers can omit click for the second contact while steering.
// Dispatch its release once, only when it ends over the original HUD button.
let secondaryTap=null
document.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'||e.isPrimary||view||!hero)return
 const b=e.target.closest('#hud button')
 if(!b?.id||b.id==='strike'||b.disabled||document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==b)return
 secondaryTap={id:e.pointerId,at:performance.now(),button:b}
 if(b.id==='auto')releaseJoystick()
 onButton(b.dataset.do||b.id)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.id==='strike'&&e.detail>0)return
 if(secondaryTap&&secondaryTap.button===b&&e.pointerId===secondaryTap.id&&performance.now()-secondaryTap.at<700){secondaryTap=null;return}
 if(b&&!b.disabled&&b.id)onButton(b.dataset.do||b.id)
 else if(e.target===$('veil'))goBack()
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
 if($('arrival')){
  if(['Enter','Escape',' '].includes(e.key)){e.preventDefault();if(!e.repeat)$('arrival').click()}
  return
 }
 if(e.key==='Escape'){goBack();return}
 if(!hero&&e.key==='Enter'&&$('roleName')&&!e.isComposing){enterWorld();return}
 if(view==='rename'&&e.key==='Enter'&&!e.isComposing){onButton('saveName');return}
 if(view==='chat'&&e.key==='Enter'&&!e.isComposing){onButton('send');return}
 if(view||!hero)return
 hero.queuedStep=null
 const k=e.key.toLowerCase();keys[k]=true
 if(e.repeat)return
 if(/^f[1-8]$/.test(k)){e.preventDefault();request(hero.hot[Number(k[1])-1]);return}
 if(/^[1234]$/.test(k))request(hotkey(+k-1))
 const map={' ':'strike',q:'pot0',e:'pot1',b:'bag',c:'char',m:'minimap',r:'swap',z:'auto',t:'team',h:'home',enter:'chat'}
 if(map[k]){e.preventDefault();onButton(map[k])}
})
document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false})
window.addEventListener('blur',()=>{keys={};move={x:0,y:0};persist()})
document.addEventListener('visibilitychange',persist)
window.addEventListener('pagehide',persist)
window.addEventListener('resize',()=>{resize();layout()})
let last=0
function loop(now){
 const dt=clamp((now-last)/1000,0,.08)
 last=now;clock=now/1000
 if(!document.hidden){
  if(view==='guard'){updateDefense(dt);drawDefense()}
  else{update(dt);drawWorld()}
  if(now>uiAge){
   uiAge=now+120;refresh()
   if((view==='marchHub'||view==='adventures')&&Math.floor(Date.now()/60000)!==eventMinute)panel()
  }
 }
 requestAnimationFrame(loop)
}
resize()
loadArt().then(openCity).catch(err=>{$('arrival')?.remove();$('toast').hidden=false;val('toast',err.message);console.error(err)})
function hpage(){return hero.page?'二':'一'}
function skillsPanel(){
 const list=skillSets[job],s=list[learn],lv=hero.mastery[learn]
 const cost=2*(lv+1)
 const reserve=job?btn('manaFloor','高阶留蓝 '+manaFloor()+'%'):''
 const prefs=!job?swordSwitches((id,name,on,off)=>btn(id,(on?'✓ ':'')+name,on?'active':'',off)):
 job===2?btn('venomMode','手动施毒 · '+['交替','只用红毒','只用绿毒'][hero.poisonMode],'active')+'<small>符 '+hero.pots[3]+'　红毒 '+hero.pots[4]+'　绿毒 '+hero.pots[5]+'</small>':
 '<span class="cyan">火雨、灭天火留蓝 · 直线技能须对准</span>'
 const prevY=$('spellList')?.scrollTop||0
 const hot=hero.hot.indexOf(learn),known=hasSpell(learn)
 shell(jobs[job]+'技能',`已学 ${list.filter((_,i)=>hasSpell(i)).length}/${list.length} 门　　残卷 ${hero.pages}　　点选招式，再点快捷格换招`,`
 <div class="skillbook"><div class="skillList scroll" id="spellList">${list.map(([name],i)=>{
 const slot=hero.hot.indexOf(i),rank=hero.mastery[i]
 return `<button id="learn${i}" class="pick ${!hasSpell(i)?`locked`:``} ${learn===i?'on':''}">${spellIcon(i)}<span><b>${name}</b><small>${!hasSpell(i)?hero.bag.some(e=>e.origin===job&&e.book===i)?'◆ 可学习':'未学 · 需秘籍':(isPassive(i)?'被动':slot>=0?hero.hot.map((k,n)=>i===k?'F'+(n+1):'').filter(Boolean).join('/'):'主动')+'　'+rank+' / 3 重'}</small><i class="practice"><i style="width:${rank/3*100}%"></i></i></span></button>`
 }).join('')}</div>
 <div class="pane learnDetail"><div class="spellHead">${spellIcon(learn)}<div><h3>${s[0]}　<small>${!known?'未学习':lv?'第 '+lv+' 重':'初习'}${hot>=0?'　F'+(hot+1):''}</small></h3>
 <div class="small cyan">${isPassive(learn)?'被动 · 自动生效':'耗魔 '+s[3]+'　冷却 '+reuse(learn)+' 秒　'+(s[5]?s[5]+' 格':'自身')}</div></div></div>
 <p>${s[6]}${aimable(learn)?'<span class="gold"> 长按瞄准。</span>':''}</p><div class="actions">${!known?bookAction(learn):btn('study',lv>=3?'已圆满':'研习 · '+cost+' 卷','',lv>=3||hero.pages<cost||layer===6)+btn('useSkill','立即使用','primary',isPassive(learn))+(routeFor(learn)?btn('findVolume','秘籍产地'):'')}</div>
 <hr><small class="gold">快捷栏　上排第一页 · 下排第二页</small>
 <div class="hotlist">${hero.hot.map((k,i)=>`<button id="assign${i}" class="${learn===k?'picked':''} ${k<0||hasSpell(k)?'':'locked'}" ${!known||isPassive(learn)?'disabled':''}><em>F${i+1}</em>${spellIcon(k)}<small>${list[k]?.[0]||'普通攻击'}</small></button>`).join('')}</div></div></div>
 <div class="foot"><div class="actions">${prefs+reserve+(autoSpells[job].includes(learn)&&known?btn('toggleArt',list[learn][0]+' · 自动'+(enabledArt(learn)?'开':'关'),enabledArt(learn)?'active':''):'')}</div>${pet?.hp?btn('holdPet',pet.hold?'召唤物跟随':'召唤物休息'):''}</div>`)
 $('spellList').scrollTop=prevY
 const el=$('learn'+learn)
 if(el.offsetTop<prevY||el.offsetTop+el.offsetHeight>prevY+$('spellList').clientHeight)$('spellList').scrollTop=el.offsetTop-65
}
function localPanel(){
 if(!zone.id)return townMapPanel()
 if(inYard())return yardPanel()
 if(inOracle())return oracleBattle()
 if(inTale())return battleFile()
 if(inFair())return fairMap()
 if(runArea)return trialMapPanel()
 const elite=elites[zone.id],ring=rings[(zone.id-1)%6]
 const rich=trailSites[zone.id]&&!inGround()
 const lines=field.points.map((s,i)=>({s,i})).filter(({s},i,a)=>!s.used&&(!rich||s.type!=='trap')&&(s.type!=='ore'||i===a.findIndex(v=>v.s.type==='ore')))
 const order=s=>s.openAir?10:['sentry','vent'].includes(s.type)?5:rich?(s.shortcut?9:({trail:8,elite:7,hall:6,annex:5,letter:4}[s.type]||0)):Number(s.type==='letter')
 lines.sort((a,b)=>order(b.s)-order(a.s))
 const notes={sentry:'本轮对主将伤害 +25%',vent:'引入两格 · 冰封 3 秒，易伤 +60%',letter:'故人来信 · 星砂 ×3',trap:'3 至 4 格拆阵 · 三分钟重置',quarry:'追踪并开战',camp:'药品 · 符纸 · 毒粉',annex:'残卷 · '+ring+'特戒',hall:dropTierName(zone,calcTier(zone))+'装 · '+schools[job][(zone.id-1)%6],elite:'残卷 · '+ring+'特戒',out:inGround()?'回到地区入口':'回到外围岔口',ore:'采集黑铁，交刀升级武器',hole:'限时 · 残卷密集'}
 if(rich){
  const t=field.trail,left=trailLeft(),delay=bossDelay(zone.id)
  notes.annex=annexText()
  notes.elite=field.shortcut?'已击败 · 密道通往首领':annexText()
  notes.hall=(delay?'首领 '+delay+' 秒':'直闯正殿')+' · '+(markText()||relics[zone.id].name)
  if(t)notes.trail=t.active?trailHint(t):left?(t.cleared?'已得宝 · 寻路首领 ':'休整 · ')+left+' 秒':trailLoot(zone)+' · '+trailRules[t.kind][0]
 }
 if(field.wild){
  const left=bossDelay(zone.id)
  notes.hall=(left?'刷新 '+left+' 秒':'追击野王')+' · '+(markText()||dropTierName(zone,calcTier(zone))+'装')
 }else if(layer===1&&wildType(zone.id))notes.hall='通往首领巢边 · 同一只野王'
 shell(areaName(),`${coords(hero)}　·　${field.relief?routeHint(zone):'点道路寻路，点标记前往入口'}`,`
 <div class="divide"><canvas id="localmap" width="500" height="370"></canvas>
 <div class="routeList scroll fairRoutes">${zone.id===49&&!inGround()?btn('marchSlot4','照心台 · '+(hero.lv>=400?'已突破':'挑战沈砚舟'),'primary'):''}${nearCache()?cacheButton():''}${lines.map(({s,i})=>`<button id="route${i}"><b style="color:${siteInk[s.type]}">${s.name}</b><small>${coords(s)}</small><div>${notes[s.type]}</div></button>`).join('')}
 <p class="desc">${inGround()?groundProgress():layer===2?denTypes[field.profile]+' · 追击 '+denReach(zone)+' 格，虚线为界。'+(bossDelay(zone.id)?'首领将在 '+bossDelay(zone.id)+' 秒后刷新。':'小心首领蓄力。'):layer?('击败'+(layer===3?'地底尸王':elite)+'，首杀必出特戒。'):zone.id===1?'掘地尸兵在 '+coords(field.burrow)+' 附近出没。':lore[zone.id][0]}</p></div></div>
 <div class="foot">${btn('backHome','回城补给')}${field.wild&&trailMark()?trailButtons():''}${inGround()?btn('huntNow','更换练级场'):field.snares?.length?btn('detour',hero.rules.detour?'寻路 · 绕开阵眼':'寻路 · 直穿险阵',hero.rules.detour?'active':''):'<small>用摇杆接管，遇堵先清怪</small>'}${btn('gate','大陆传送','primary')}</div>`)
 const c=$('localmap')
 paintMap(c,true)
 c.onpointerdown=e=>{
  const r=c.getBoundingClientRect()
  const p={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}
  const x=p.x/W*c.width,y=p.y/H*c.height
  const pin=field.points.filter(s=>!s.used).map(o=>({o,d:Math.hypot(x-o.x/W*c.width,y-o.y/H*c.height)})).sort((a,b)=>a.d-b.d)[0]
  const label=c.sites.find(t=>Math.abs(t.x-x)<=t.w&&Math.abs(t.y-y)<10)?.o
  const s=pin?.d<7?pin.o:label||(pin?.d<17?pin.o:null)
  navigate(s||p,s)
 }
}
let ignoreSkillClick=false
function bindAim(){
 for(let i=0;i<4;i++){
  const b=$('sk'+i),k=hotkey(i)
  let timer
  b.onpointerdown=()=>{
   ignoreSkillClick=false
   if(!sanctuary()&&aimable(k)&&hasSpell(k))timer=setTimeout(()=>{
    if(view||!hero.hp)return
    ignoreSkillClick=true
    if(!canCast(k))return note('招式未就绪')
    auto=false;goal=null;stopAttack(false);aim=k;refresh()
   },380)
  }
  b.onpointerup=b.onpointercancel=b.onpointerleave=()=>clearTimeout(timer)
 }
}

let moreSources=false
function sourcePanel(){
 const ids=routeFor(learn),rank=manuals[job].indexOf(learn)
 if(!ids)return show('skillbook')
 const all=rankedAreas.filter(z=>ids.includes(z.id)),others=all.filter(z=>z.land!==1&&z.land!==2)
 function entry(z){
  const cd=bossDelay(z.id),locked=lockedLand(z)
  return `<button class="pick" id="folioMap${z.id}"><span><b>${z.name}</b> <small class="${hero.lv<z.lv?'gold':'green'}">${z.lv}级</small>
    <small>${elites[z.id]} / ${z.boss}</small></span>
    <span class="push ${locked?'gray':cd?'gold':'green'}">${locked||(cd?'首领 '+cd+' 秒':'查看地图')} ›</span></button>`
 }
 const book=`《${skillSets[job][learn][0]}》`
 const sources=moreSources?`<div class="scroll otherVolumes">${others.map(z=>entry(z)).join('')}</div>`:
  `<div class="bothHouses">${[1,2].map(k=>{
   const list=all.filter(z=>z.land===k)
   return `<section class="side${k}"><div class="houseTitle">${lands[k]} <small>${k===1?'偏掉衡装':'偏掉烬装'} · ${list.length} 处</small></div><div class="scroll">${list.map(entry).join('')}</div></section>`
  }).join('')}</div>`
 shell('秘籍产地',jobs[job]+'　'+book+'　·　两地均可打到同一本秘籍',`
 <div class="volumeRate"><span>${hasSpell(learn)?'已学会 · 再打有机会获得残卷':rank?'支路守将 18%　地图首领 36%':'首次击败任一支路守将或地图首领必出'}</span><b>${hasSpell(learn)?'已学':rank?'共用保底　'+(hero.manualMiss[learn]||0)+' / '+manualPity[rank]:'首杀必出'}</b></div>
 ${sources}
 <div class="foot">${btn('backToSpell','返回技能')}<small>点地图查看掉落，再从龙沙城蓝阵前往。</small>${others.length?btn('otherVolumes',moreSources?'天衡朝 / 烬海盟':'其他产地 · '+others.length):''}</div>`)
}

