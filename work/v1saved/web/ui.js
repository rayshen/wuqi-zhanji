'use strict'
let menuPin=null
let msgTimer,uiAge=0,selectedMap=1,selectedItem=0,person=0,gearSlot=0,tier=11,oldUpgrade,smallChat=false,follow=true,groupTab=0
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ico=id=>`<i class="ico ${id>35?'r':''}" style="background-position:${id%6*20}% ${Math.floor(id%36/6)*20}%"></i>`
const metal=(id,cls='abs')=>`<i class="hdw ${cls}" style="background-position:${id%3*50}% ${Math.floor(id/3)*50}%"></i>`
const btn=(id,t,c='',off=false)=>`<button id="${id}" class="btn ${c}" ${off?'disabled':''}>${t}</button>`
const logsHtml=(n=60)=>logs.slice(-n).map(([t,c])=>`<div style="color:${c}">${safe(t)}</div>`).join('')
const val=(id,s)=>{const el=$(id);if(el&&el.textContent!==String(s))el.textContent=s}
const fill=(id,s)=>{const el=$(id);if(el&&el.__last!==s){el.innerHTML=s;el.__last=s}}
function note(s){
 clearTimeout(msgTimer);$('toast').hidden=false;val('toast',s)
 msgTimer=setTimeout(()=>$('toast').hidden=true,2250)
}
function roles(){
 persist();hero=null;view=showcase=null;$('veil').hidden=true;$('toast').hidden=true
 $('hud').innerHTML=`<section class="choices">${jobs.map((name,j)=>`<button id="job${j}" class="choose"><span class="title">${name}</span><div>${['近战 · 爆发','远攻 · 群法','召唤 · 治愈'][j]}</div><small>${saves[j]?heroNames[j]+'　'+saves[j].lv+' 级':'初入江湖　80 级'}</small></button>`).join('')}</section><div class="choiceTip">选择职业　·　踏入龙沙城</div>`
 layout()
}
function layout(){
 for(const b of document.querySelectorAll('.choose'))b.style.width=clamp(vw*.24,242,315)+'px'
}
function hud(){
 oldUpgrade=null
 const med=(id,ic,t,cls='medal')=>`<button id="${id}" class="${cls}">${ico(ic)}${metal(0)}<span>${t}</span></button>`
 $('hud').innerHTML=`
 <div id="danger" hidden></div>
 <div class="topbar">${ico(63)}<b id="money"></b>${ico(14)}<b id="gem"></b><span class="push green" id="peace"></span><span id="localtime"></span></div>
 <div class="rail"><button id="mode">和平</button><button id="menu">界面</button><button id="quest">任务</button><button id="skillbook">技能</button></div>
 <button id="track"></button>
 <div id="topmenu" class="topmenu"><button class="miniBtn" id="pin" aria-label="折叠功能栏">›</button>${med('wardrobe',65,'神装')+med('bounty',61,'悬赏')+med('forge',62,'强化')+med('rec',23,'回收')+med('shop',22,'商铺')+med('lord',60,'首领')+med('gate',35,'传送')}</div>
 <div class="mapbox"><div class="maptabs"><button class="miniBtn" id="map">地图</button><button class="miniBtn" id="home">回城</button><button class="miniBtn" id="settings">设置</button></div>
 <button id="minimap"><canvas id="mini" width="244" height="212"></canvas><span id="mapname">${zone.name}</span><span id="loc"></span></button></div>
 <div id="targetbar" hidden></div>
 <div id="joy"><div id="knob"></div></div>
 <div class="bottom"><span id="where"></span><span class="push gold">等级</span><span id="level"></span><span class="gold">经验</span><div id="xpBox"><div id="xp"></div><span id="xpText"></span></div></div>
 <button id="orb"><div id="fluid"><i id="hp"></i><i id="mp" class="blue"></i></div>${metal(1)}</button>
 <div id="vitals"></div>
 <div class="middle ${smallChat?'fold':''}" id="middle"><div class="quickbar">
 ${['金创药','魔法药','随机卷','回城卷'].map((n,i)=>`<button title="${n}" id="pot${i}" class="quickBtn">${ico(18+i)}${metal(2)}<span id="cnt${i}"></span></button>`).join('')}</div>
 <button id="chat"></button><button id="shrink" class="miniBtn">${smallChat?'▲':'▼'}</button></div>
 <div class="battle"><div class="skills">${[2,3,0,1].map(i=>`<button class="skill" id="sk${i}">${ico(skillSets[job][i][1])}${metal(0)}<span>${skillSets[job][i][0]}</span><i class="cd" id="cd${i}"></i></button>`).join('')}</div>
 ${med('team',34,'组队','round')+med('auto',60,'挂机','round')+med('bag',64,'背包','round')+med('char',65,'角色','round')}
 <button id="strike" aria-label="普通攻击">${metal(3)}</button>
 <button id="pickPlayer">${metal(4)}<span style="position:relative">玩家</span></button>
 <button id="pickMob">${metal(4)}<span style="position:relative">怪物</span></button>
 </div><div id="upgrade" hidden></div>`
 bindJoy();refresh()
}
function refresh(){
 if(!hero)return
 const h=hero
 $('hp').style.height=h.hp/h.max*100+'%';$('mp').style.height=h.mp/h.mpMax*100+'%'
 $('danger').hidden=h.hp>h.max*.24
 val('vitals',Math.round(h.hp)+'/'+h.max+'　'+Math.round(h.mp)+'/'+h.mpMax)
 val('level',h.lv+'级');val('money',h.gold);val('gem',h.frags)
 const xp=h.lv===300?100:h.xp/needXp(h.lv)*100
 $('xp').style.width=xp+'%';val('xpText',h.lv===300?'已达 300 级':h.xp+'/'+needXp(h.lv)+'  ('+xp.toFixed(1)+'%)')
 val('localtime',new Date().toTimeString().slice(0,5))
 val('mode',pk?'全体':'和平');$('mode').classList.toggle('hot',pk)
 val('peace',saveProblem?'存档失败':zone.id?zone.id===20?'深渊 第'+hero.depth+'层':'野外':'安全区')
 const coords=Math.round(h.x/6)+':'+Math.round(h.y/6);val('loc',coords);val('where',zone.name+'  '+coords)
 $('auto').classList.toggle('active',auto);$('auto').querySelector('span').textContent=auto?'停止':'挂机'
 for(let i=0;i<4;i++){
  val('cd'+i,cd[i]>time?(cd[i]-time).toFixed(1):'')
  val('cnt'+i,i===3?'∞':h.pots[i])
 }
 fill('chat',logsHtml(3)+'<div class="ch"><b>附近</b><i></i><b>发送</b></div>')
 const z=zones[zone.id||hero.active],q=quest(z.id),done=q.small>=5&&q.big
 $('track').hidden=!follow
 fill('track',`<b>【悬赏】${z.name}　</b><br><small>${q.claim?'已完成 · 首领击杀 '+q.big:done?'完成悬赏，点击领奖':'清剿 '+Math.min(q.small,5)+'/5　'+z.boss+' '+Math.min(q.big,1)+'/1'}</small>`)
 const collapse=menuPin??!!target?.boss
 $('topmenu').classList.toggle('compact',collapse);val('pin',collapse?'‹':'›')
 $('targetbar').hidden=!target?.hp
 if(target)fill('targetbar',`${target.name}　${Math.ceil(target.hp)} / ${target.max}<i style="width:${target.hp/target.max*100}%"></i>`)
 if(oldUpgrade!==upgrade){
  oldUpgrade=upgrade
  $('upgrade').hidden=!upgrade
  if(upgrade)fill('upgrade',`<button class="close" id="skip">×</button>${cell(upgrade)}<b style="color:${colors[upgrade.t]}">${titleOf(upgrade)}</b><small class="green">${statName(upgrade)} ↑ ${value(upgrade)-value(h.gear[eqSlot(h,upgrade)])}</small>${btn('wear','立即穿戴','primary')}`)
 }
 minimap()
}
function closePanel(){view=showcase=null;$('veil').hidden=true;keys={};move={x:0,y:0};$('panel').innerHTML=''}
function show(n,opt){
 if(!hero)return
 if(!hero.hp&&n!=='dead')return
 if(view!==n&&['bag','store'].includes(n))selectedItem=0
 if(view!==n&&n==='team')person=Math.max(0,bots.indexOf(nearest(bots.filter(a=>a.present))))
 if(['map','quest'].includes(n)){
  selectedMap=opt||zone.id||hero.active
  groupTab=ranges.findIndex(([l,r])=>selectedMap>=l&&selectedMap<=r)
 }
 if(n==='team'&&opt!==undefined)person=opt
 if(n==='wardrobe')tier=11
 view=n;showcase=null;keys={};held=false;move={x:0,y:0}
 $('veil').hidden=false
 panel()
}
function shell(title,info,s,slim=false){
 s=s.replace(/<button id="(\w+)"/g,(all,id)=>$('hud').querySelector('#'+id)?'<button data-do="'+id+'" id="panel_'+id+'"':all)
 $('panel').className=slim?'slim':''
 $('panel').innerHTML=`<header>${metal(8,'')}${title}<small>${info}</small></header>${view==='dead'?'':'<button class="close" id="close">×</button>'}${s}`
}
function statName(e,j=job){return isAttack[e.s]?['攻击','魔法','道术'][j]:'防御'}
function cell(e,id='',on=false,empty='',inBag=false){
 return `<${id?'button':'span'} ${id?'id="'+id+'"':''} class="item ${on?'selected':''} ${e?.roll>=18?'hot':''}" ${e?'style="--t:'+colors[e.t]+'"':''}>${e?ico(iconOf(e,showcase?.model??job))+(e.plus?'<em>+'+e.plus+'</em>':'')+(e.lock?'<small>锁</small>':e.roll>=18?'<small>极</small>':'')+(inBag&&better(e)?'<i>↑</i>':''):empty}</${id?'button':'span'}>`
}
function gearLine(e,j=job){
 return e?`<b style="color:${colors[e.t]}">${titleOf(e,j)}</b><div class="small">${tiers[e.t]} · ${slots[e.s]}　${statName(e,j)} +${value(e)}</div><div class="small gold">${e.roll>=18?'极品':''}附加属性 +${e.roll}%</div>`:'此处尚未装备'
}
function portrait(){return '<canvas id="portrait" width="640" height="520"></canvas>'}
function panel(){
 if(!view)return
 const h=hero
 if(view==='map'||view==='quest')return mapsPanel()
 if(view==='gear'||view==='forge'||view==='inspect')return characterPanel()
 if(['bag','store'].includes(view))return bagPanel()
 if(view==='wardrobe'){
  const o={...unit('试穿',job,0,0),lv:h.lv,gear:fullGear(tier)}
  statLine(o);showcase=o
  shell('神装图鉴','仅试穿，不会替换身上装备',`<div class="wardrobe"><div class="pane center">${portrait()}<div style="color:${colors[tier]}">${titleOf(o.gear[0])}　${titleOf(o.gear[1])}</div></div>
  <div><h3>${jobs[job]} · 第 ${tier+1} 代</h3><div class="tierList">${tiers.map((v,i)=>btn('tier'+i,v,tier===i?'active':'')).join('')}</div><hr>
  <p>满套参考战力　<b class="gold">${o.power}</b></p><p class="desc">同代及以上装备累计件数。两件增伤，四件增血，六件暴击，八件吸血。</p><p class="cyan">主要产地　${zones.filter(z=>z.id&&[z.t,calcTier(z)].includes(tier)).map(z=>z.name).join('、')||'前期各地'}</p></div></div>
  <div class="foot">${btn('char','查看自身')}${btn('source','前往产地','primary')}</div>`)
  return
 }
 if(view==='team'){
  const b=bots[person]
  shell('附近玩家','离线江湖 · 队友自动跟随，切磋需在野外进行',`<div class="divide"><div class="list">${bots.map((a,i)=>!a.present?'':`<button class="pick ${i===person?'on':''}" id="person${i}">${ico(iconOf(a.gear[0]||item(0,a.gen),a.model))}<b>${a.name}</b><small>${a.lv}级 · ${jobs[a.model]}</small><small class="push ${a.enemy?'red':'cyan'}">${!a.hp?'复活中':a.ally?'同队':a.enemy?'交战中':'散人'}</small></button>`).join('')}</div>
  <div class="pane detail"><h3>${b.name}</h3><div>战力 ${b.power}　生命 ${Math.ceil(b.hp)}</div>
  <p class="desc">${b.ally?'跟随你攻击怪物，队友之间无法互相伤害。':'主动邀请即可组队。切磋时，对方挨打后才会还手。'}</p>
  ${btn('inspect','查看装备')+btn('join',b.ally?'离开队伍':'邀请组队','primary',!b.hp)+btn('duel','发起切磋','',!b.hp||b.ally)}</div></div>
  <div class="foot"><span>队伍　${1+bots.filter(a=>a.ally).length} / 7 人</span>${btn('chat','附近聊天')}</div>`)
  return
 }
 if(view==='chat'){
  shell('附近聊天','本地角色使用预设对话，不联网',`<div class="pane scroll" id="chatText">${logsHtml()}</div><div class="foot"><input id="chatInput" autocomplete="off" placeholder="说点什么…" maxlength="48">${btn('send','发送','primary')}</div>`,true)
  $('chatText').scrollTop=9999;return
 }
 if(view==='shop'){
  shell('随身商铺','金币 '+h.gold,`${['金创药','魔法药','随机传送卷'].map((s,i)=>`<div class="shopRow">${ico(i+18)}<div>${s} ×10<br><small class="gray">${['回复 32% 生命','回复 45% 魔法','野外随机换位'][i]}　剩余 ${h.pots[i]}</small></div><div class="push">${btn('buy'+i,[160,130,240][i]+' 金币','primary')}</div></div>`).join('')}<div class="foot"><span class="small">回城卷可无限使用。</span>${btn('bag','我的背包')}</div>`,true);return
 }
 if(view==='skillbook'){
  shell(jobs[job]+'技能','数字键 1 至 4 也能施放',`${skillSets[job].map(([n,ic,c,mp,p,r,d],i)=>`<div class="skillRow">${ico(ic)}<div><b class="gold">${i+1}　${n}</b>　<span class="cyan">耗魔 ${mp} · 冷却 ${c} 秒</span><br>${d}</div></div><hr>`).join('')}<p class="desc">点地面或拖摇杆移动，点怪物追击。挂机会自动用技能，手动走位随时接管。</p>`,true);return
 }
 if(view==='settings'){
  shell('游戏设置',saveProblem?'本机存档写入失败':'自动保存在本机',`${Object.keys(defaults).map((k,i)=>`<div class="opt">${['自动拾取','自动喝药','战斗音效','掉落光柱','拾取时回收普通旧装','精简战斗特效'][i]}${btn('pref'+i,h.pref[k]?'已开启':'已关闭',h.pref[k]?'active':'')}</div>`).join('')}
  <div class="opt">显示悬赏追踪${btn('follow',follow?'已开启':'已关闭',follow?'active':'')}</div>
  <div class="foot">${btn('role','切换角色')+btn('fullscreen','全屏')+btn('help','玩法说明')}</div>`,true);return
 }
 if(view==='menu'){
  const pages=[['gear',65,'角色'],['bag',64,'背包'],['skillbook',26,'技能'],['map',35,'传送'],['quest',61,'悬赏'],['team',34,'组队'],['store',22,'仓库'],['shop',63,'商铺'],['forge',62,'强化'],['wardrobe',3,'试穿'],['settings',17,'设置'],['help',15,'说明']]
  shell('江湖界面','龙沙旧梦 · 单机版 1.0',`<div class="options">${pages.map(([id,i,t])=>btn('go_'+id,ico(i)+t)).join('')}</div><div class="foot">${btn('role','切换角色')}<small>击杀 ${h.kills}　切磋胜 ${h.pkKills}　深渊最高 ${h.best} 层</small></div>`,true);return
 }
 if(view==='help'){
  shell('江湖指南','无转生 · 300 级封顶',`<div class="pane"><p><b class="gold">出城</b>　传送至废弃矿井，点右侧挂机或点怪攻击。小地图能锁定首领，首杀保底极品。首领每击败三次，会在原地唤醒隐藏修罗，深渊除外。</p><p><b class="gold">战斗</b>　首领红圈及长条是蓄力范围，走出即可闪避。越级太多会被压制。点回城卷可脱险。</p><p><b class="gold">换装</b>　点击光柱可拾取。回收保护更强、极品、锁定或强化过的装备。多余极品可在背包单件回收。</p><p><b class="gold">组队</b>　点玩家查看装备、邀请入队或野外切磋。切磋击败对手会使其掉一件身上装备。你阵亡可免费回城。</p><p><b class="gold">存档</b>　三职业独立保存，面板打开时暂停战斗。卸载会清除本机存档。</p></div>`,true);return
 }
 if(view==='bless'){
  shell('深渊赐福','第 '+h.depth+' 层已通关 · 最高纪录 '+h.best+' 层',
   '<p>选择一道赐福，恢复状态并挑战下一层。赐福逐层叠加，离开深渊后重置。</p>'+
   boons.map(([n,d,ic],i)=>'<div class="shopRow">'+ico(ic)+'<div><b class="gold">'+n+' · '+h.boons[i]+' 重</b><p>'+d+'</p></div><div class="push">'+btn('bless'+i,'选取并深入','primary')+'</div></div>').join('')+
   '<div class="foot">'+btn('backHome','带战利品回城')+'<small>每两层增加一件掉落，最多增加三件</small></div>',true)
  return
 }
 if(view==='dead'){
  shell('力竭倒地',zone.name,`<div class="center"><p>胜败乃兵家常事。装备与背包已保留。</p><p class="desc">回城休养，或消耗 300 金币原地复活。</p></div><div class="foot">${btn('backHome','回城复活','primary')+btn('revive','原地复活','',h.gold<300)}</div>`,true)
 }
}
function mapsPanel(){
 const isQ=view==='quest',z=zones[selectedMap],q=quest(z.id),[a,b]=ranges[groupTab]
 const list=zones.slice(a,b+1)
 let source=zones.find(s=>s.id&&s.id===hero.active)
 const tabs=chapters.map((v,i)=>btn('chapter'+i,v,groupTab===i?'active':'')).join('')
 const members=list.map(v=>{
  const s=quest(v.id),r=bossDelay(v.id)
  return `<button id="zone${v.id}" class="pick ${z===v?'on':''}"><b>${v.name}</b><small class="${v.lv>hero.lv+12?'red':'green'}">${v.lv}级</small><em>${v.boss}</em><small class="push ${isQ&&s.claim?'gray':'gold'}">${isQ?s.claim?'已领取':s.small>=5&&s.big?'可领取':Math.min(s.small,5)+'/5　'+Math.min(s.big,1)+'/1':r?r+' 秒':'可挑战'}</small></button>`
 }).join('')
 const deeper=zone.id===20&&z.id===20&&hero.cleared
 const boss=zone.id===z.id&&mobs.find(m=>m.boss&&m.hp)
 shell(isQ?'悬赏令':'传送老兵',isQ?'已领 '+zones.filter(v=>v.id&&quest(v.id).claim).length+' / 20　·　清剿五只小怪与一名首领':'三大陆 · 各地均可直达',`
 <div class="tabs">${tabs}<small>当前　${zone.name}</small></div>
 <div class="divide"><div class="list">${members}</div>
 <div class="pane"><canvas class="mapshot" id="mapshot" width="488" height="292"></canvas>
 <h3>${z.boss}　<small class="small">${q.big} 次</small></h3>
 ${isQ?`<p>清剿 ${Math.min(5,q.small)}/5　首领 ${Math.min(1,q.big)}/1</p><p class="gold">金币 +${z.id*350+650}　玄晶 +${z.id+2}</p><p class="desc">另赠经验、红药及蓝药</p>`:
 `<p class="small">${z.pattern.join(' · ')}</p><p style="color:${colors[calcTier(z)]}">主掉　${tiers[z.t]}${z.id===9?' / 火龙':''} 装备</p><p class="desc">${z.id===20?'连续挑战 · 最高 '+hero.best+' 层':z.id===11?'人形剑客稀少，必掉一件装备':'推荐 '+z.lv+' 级　首杀保底极品'}</p>`}</div></div>
 <div class="foot">${btn('nextMap','追踪悬赏')}<small>${source.name}　${quest(source.id).claim?'已完成':'进行中'}</small><div class="push actions">${isQ?btn('claim',q.claim?'已领取':'领取赏金','',q.claim||!q.big||q.small<5):btn('backHome','龙沙城')}${btn(deeper?'deeper':boss?'hunt':'travel',deeper?'深入下一层':boss?'追击首领':zone.id===z.id?'返回战场':'立即传送','primary main')}</div></div>`)
 const c=$('mapshot').getContext('2d')
 c.drawImage(...mapImage(z),0,0,488,292)
 const old=g;g=c;c.save();c.translate(244,246)
 ellipse(0,0,89,18,'#120c0777');rune(0,0,92,'#ff9423')
 if(typeof z.model==='number')frame('high'+body[z.model],1,0,181)
 else{const [n,r]=artRows[z.model];frame(n,r,0,181)}
 c.restore();g=old
}
function characterPanel(){
 const other=view==='inspect',forging=view==='forge',o=other?bots[person]:hero
 showcase=o
 const e=o.gear[gearSlot]
 const draw=i=>cell(o.gear[i],'slot'+i,gearSlot===i,slots[i])
 const slots1=[0,1,9,3,5,4,6,10,2,11].map(draw).join('')
 const slots2=[7,8,12,13,14,15,16,17].map(draw).join('')
 const stats=[['生命上限',o.max],['攻击 · '+jobs[o.model],o.atk],['防御减伤',(o.armor*100).toFixed(1)+'%'],['暴击 / 吸血',(o.crit*100).toFixed(1)+'% / '+(o.drain*100).toFixed(1)+'%']]
 shell(forging?'铸剑师':o.name,`${o.lv} 级　${jobs[o.model]}　战力 ${o.power}　${other?'附近玩家':'金币 '+hero.gold+'　玄晶 '+hero.frags}`,`
 <div class="charSect"><div><div class="paper"><div class="centerpiece">${portrait()}<div class="subtitle">${o.eight>0?tiers[o.eight]+'套 · 八件':o.six>0?tiers[o.six]+'套 · 六件':o.four>0?tiers[o.four]+'套 · 四件':o.two>0?tiers[o.two]+'套 · 两件':'初入江湖'}</div></div>${slots1}</div>
 <div class="charExtras">${slots2}</div></div>
 <div class="pane stats"><div class="center">${gearLine(e,o.model)}</div><hr>
 ${stats.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}<hr>
 ${forging?e?`<p>每次强化 +7%　最高 +9</p><p class="gold">${e.plus===9?'已达上限':'金币 '+forgeCost(e)+' · 玄晶 '+Math.ceil((e.plus+1)/3)}</p><div class="actions">${btn('strengthen','强化 · 必成','primary',e.plus===9)}</div>`:'请点选一件已穿戴装备':
 `<p class="desc">两件增伤，四件增血，六件暴击，八件吸血。勋章提升暴击，特戒附带吸血。</p>${e&&!other?'<div class="actions">'+btn('takeoff','卸下')+btn('forge','强化')+'</div>':''}`}</div></div>
 <div class="foot">${other?btn('teamReturn','返回队伍')+btn('join',o.ally?'离开队伍':'邀请组队','primary',!o.hp):btn('wardrobe','神装试穿')+btn('bag','打开背包','primary')}</div>`)
}
function bagPanel(){
 const store=view==='store',pack=store?hero.store:hero.bag
 selectedItem=clamp(selectedItem,0,Math.max(0,pack.length-1))
 const e=pack[selectedItem],compare=e?value(e)-value(hero.gear[eqSlot(hero,e)]):0
 const cells=Array.from({length:cap},(_,i)=>cell(pack[i],pack[i]?'bagItem'+i:'',i===selectedItem&&!!e,'',true)).join('')
 shell(store?'随身仓库':'随身背包',`${pack.length} / ${cap}　金币 ${hero.gold}　玄晶 ${hero.frags}`,`<div class="tabs">${btn('bag','背包',store?'':'active')+btn('store','仓库',store?'active':'')+(store?'':btn('bestGear','一键换装'))}<small>绿色箭头表示可提升属性</small></div>
 <div class="divide"><div class="itemgrid">${cells}</div>
 <div class="pane detail">${e?`${cell(e)}${gearLine(e)}
 <div class="${compare>0?'green':'gray'}">对比身上　${statName(e)} ${compare>=0?'+':''}${compare}</div>
 <div class="desc">回收价　${salvage(e)} 金币</div>
 <div class="actions">${store?btn('transfer','取回背包','primary'):btn('putOn','穿戴','primary')+btn('transfer','入库')+btn('lock',e.lock?'解锁':'锁定')}</div>
 ${store?'':btn('scrap','单件回收','',e.lock)}`:`<h3>${store?'仓库':'背包'}空空如也</h3><p class="desc">${store?'在背包中点入库即可保管':'去野外击败首领，捡取装备。'}</p>${btn('map','传送打宝','primary')}`}</div></div>
 <div class="foot">${btn('char','角色属性')}<small>批量保留更强、锁定、强化及极品装备</small>${store?btn('bag','返回背包'):btn('rec','一键回收','primary')}</div>`)
}
function singleScrap(){
 const e=hero.bag[selectedItem];if(!e||e.lock)return
 if(!safeScrap(e)&&view!=='confirm'){
  view='confirm';shell('确认回收','该操作不可撤销',`<p class="center">确定要回收 <b style="color:${colors[e.t]}">${titleOf(e)}</b> 吗？</p><div class="foot">${btn('cancel','取消')+btn('scrap','确认回收','primary')}</div>`,true)
  return
 }
 payScrap(e);hero.bag.splice(selectedItem,1);nextUpgrade();persist();view='bag';panel()
}
function toggleAuto(){
 if(hero.cleared){show('bless');return}
 if(!zone.id){show('map');return}
 auto=!auto;goal=null;stopAttack();if(auto)pk=false
 note(auto?'自动寻怪 · 移动可接管':'已停止挂机')
}
function goBack(){
 if(view==='dead')return
 if(view==='confirm'){view='bag';panel();return}
 if(view)closePanel()
 else if(hero)show('menu')
}
window.goBack=goBack
function onButton(id){
 let i=Number(id.match(/\d+$/)?.[0]||0)
 if(id.startsWith('job')){start(i);return}
 if(!hero)return
 if(id.startsWith('go_')){show(id.slice(3));return}
 if(id.startsWith('zone')){selectedMap=i;panel();return}
 if(id.startsWith('chapter')){groupTab=i;selectedMap=ranges[i][0];panel();return}
 if(id.startsWith('person')){person=i;panel();return}
 if(id.startsWith('slot')){gearSlot=i;panel();return}
 if(id.startsWith('tier')){tier=i;panel();return}
 if(id.startsWith('bagItem')){selectedItem=i;panel();return}
 if(id.startsWith('pref')){
  const k=Object.keys(defaults)[i]
  hero.pref[k]=!hero.pref[k];persist();panel();return
 }
 if(id.startsWith('bless')){descend(i);return}
 if(id.startsWith('buy')){
  const cost=[160,130,240][i]
  if(hero.gold<cost)return note('金币不足')
  hero.gold-=cost;hero.pots[i]+=10;persist();panel();return
 }
 if(/^sk\d/.test(id)){request(i);return}
 if(id.startsWith('pot')){drink(i);return}
 const b=bots[person],e=hero.bag[selectedItem]
 switch(id){
  case 'close':case 'cancel':goBack();break
  case 'pin':menuPin=!$('topmenu').classList.contains('compact');break
  case 'mode':
   if(!zone.id)return note('城内为安全区')
   pk=!pk;if(!pk&&target?.bot)stopAttack()
   note(pk?'全体模式 · 点玩家后选择切磋':'和平模式 · 仅攻击怪物');break
  case 'menu':case 'settings':case 'wardrobe':case 'shop':case 'quest':case 'chat':case 'skillbook':case 'bag':case 'store':case 'forge':case 'help':case 'inspect':case 'team':show(id);break
  case 'source':show('map',zones.find(z=>z.id&&(z.t===tier||calcTier(z)===tier))?.id||1);break
  case 'nextMap':show(view,hero.active);break
  case 'track':case 'bounty':show('quest');break
  case 'map':case 'gate':case 'lord':case 'minimap':show('map');break
  case 'home':drink(3);break
  case 'backHome':travel(0);break
  case 'travel':if(zone.id!==selectedMap)travel(selectedMap);else closePanel();break
  case 'deeper':show('bless');break
  case 'hunt':closePanel();auto=false;lockOn(mobs.find(m=>m.boss&&m.hp));break
  case 'claim':claim(selectedMap);panel();break
  case 'char':case 'orb':show('gear');break
  case 'pickPlayer':case 'teamReturn':show('team',id==='teamReturn'?person:undefined);break
  case 'pickMob':{
   const all=mobs.filter(m=>m.hp).sort((a,b)=>dist(a,hero)-dist(b,hero))
   if(!all.length)return note('附近没有怪物')
   lockOn(all[(all.indexOf(target)+1)%all.length]);break
  }
  case 'join':join(b);panel();break
  case 'duel':duel(b);break
  case 'auto':toggleAuto();break
  case 'strike':request(-1);break
  case 'bestGear':wearBest();panel();break
  case 'rec':recycle();if(view)panel();break
  case 'role':roles();break
  case 'strengthen':forge(hero.gear[gearSlot]);panel();break
  case 'takeoff':
   if(hero.bag.length>=cap)return note('背包已满')
   if(hero.gear[gearSlot]){hero.bag.push(hero.gear[gearSlot]);hero.gear[gearSlot]=null;statLine(hero);nextUpgrade();persist();panel()}break
  case 'wear':if(upgrade)equip(upgrade);break
  case 'skip':upgrade=null;break
  case 'putOn':equip(e);panel();break
  case 'scrap':singleScrap();break
  case 'lock':if(e){e.lock=!e.lock;persist();panel()}break
  case 'transfer':{
   const bag=view==='bag',src=bag?hero.bag:hero.store,dst=bag?hero.store:hero.bag
   if(dst.length>=cap)return note('空间已满')
   if(src[selectedItem])dst.push(src.splice(selectedItem,1)[0])
   nextUpgrade();persist();panel();break
  }
  case 'shrink':smallChat=!smallChat;$('middle').classList.toggle('fold',smallChat);val('shrink',smallChat?'▲':'▼');break
  case 'send':chat($('chatInput').value);closePanel();break
  case 'revive':if(hero.gold>=300){hero.gold-=300;hero.hp=hero.max;hero.mp=hero.mpMax;hero.stun=hero.poison=hero.slow=0;hero.shield=time+6;closePanel();persist()}break
  case 'follow':follow=!follow;panel();break
  case 'fullscreen':
   if(document.fullscreenElement)document.exitFullscreen()
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>note('当前窗口无法再切换全屏'))
   else note('请使用系统全屏功能')
   break
 }
 if(hero)refresh()
}
function bindJoy(){
 const el=$('joy')
 let pointer=null
 const drag=e=>{
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/scale,y=(e.clientY-r.top-r.height/2)/scale
  const k=Math.max(1,Math.hypot(x,y)/52)
  $('knob').style.transform='translate('+x/k+'px,'+y/k+'px)'
  move=Math.hypot(x,y)<7?{x:0,y:0}:{x:x/52/k,y:y/52/k}
 }
 el.onpointerdown=e=>{pointer=e.pointerId;el.setPointerCapture(pointer);drag(e)}
 el.onpointermove=e=>{if(e.pointerId===pointer)drag(e)}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(e.pointerId===pointer){pointer=null;move={x:0,y:0};$('knob').style.transform=''}
 }
}
function canvasPoint(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.left)/scale+camX,y:(e.clientY-r.top)/scale+camY}
}
canvas.onpointerdown=e=>{
 if(!hero||view)return
 const p=canvasPoint(e)
 const d=drops.find(d=>dist(p,d)<20||d.label&&Math.abs(d.label.x-p.x)<d.label.w/2&&Math.abs(d.label.y-p.y)<10)
 if(d){if(collect(d))drops.splice(drops.indexOf(d),1);return}
 const hit=[...(zone.id?mobs:npcs),...bots.filter(b=>b.present)].filter(o=>o.hp&&Math.abs(p.x-o.x)<(o.boss?55:32)&&p.y>o.y-unitHeight(o)-25&&p.y<o.y+12)
 hit.sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y+40)-Math.hypot(p.x-b.x,p.y-b.y+40))
 const a=hit[0]
 if(a?.npc){show(a.act);return}
 if(a?.bot){
  if(pk&&zone.id&&!a.ally)duel(a)
  else show('team',a.id)
  return
 }
 if(a?.mob){lockOn(a);return}
 if(Math.abs(p.x-hero.x)<17&&p.y<hero.y&&p.y>hero.y-72)return show('gear')
 auto=false;stopAttack();goal=keepIn(p)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b&&!b.disabled&&b.id)onButton(b.dataset.do||b.id)
 else if(e.target===$('veil'))goBack()
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){goBack();return}
 if(view==='chat'&&e.key==='Enter'){onButton('send');return}
 if(view||!hero)return
 const k=e.key.toLowerCase();keys[k]=true
 if(e.repeat)return
 if(/^[1234]$/.test(k))request(+k-1)
 const map={' ':'strike',q:'pot0',e:'pot1',b:'bag',c:'char',m:'map',z:'auto',t:'team',h:'home',enter:'chat'}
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
  update(dt);drawWorld()
  if(now>uiAge){uiAge=now+120;refresh()}
 }
 requestAnimationFrame(loop)
}
resize()
loadArt().then(()=>{roles();requestAnimationFrame(loop)}).catch(err=>{val('toast',err.message);console.error(err)})
