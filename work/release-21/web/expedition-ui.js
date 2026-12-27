'use strict'
let bookZone=1
const stampCount=k=>[1,2,4,8].filter(v=>(v&k)!==0).length
const storyArt=i=>`<div class="storyArt" style="background-position:${i%2*100}% ${i>1?100:0}%"></div>`
const trophyCount=()=>Object.keys(hero.journey.album).length
function updateActivityHud(){
 const r=runArea,c=nearCache(),el=$('activity')
 el.hidden=!r&&!c&&!field.trail||!!target?.bot&&!inYard()
 if(el.hidden)return
 if(!r&&field.trail&&(!c||field.trail.active))return fill('activity',trailHud(field.trail))
 if(inMarch())fill('activity',`<b>${r.title} · ${r.timed?Math.max(0,Math.ceil(145-time+r.started))+' 秒':marches[r.i].lv+' 级'}</b><br>${marchHint()}　›`)
 else if(inOracle())fill('activity',`<b>${r.title} · ${Math.max(0,Math.ceil(r.until-time))} 秒</b><br>${oracleHint()}　›`)
 else if(inTale())fill('activity',`<b>案情 · ${r.title}</b><br>${taleHint()}　›`)
 else if(inFair())fill('activity',`<b>${r.title} · ${Math.ceil(r.until-time)} 秒</b><br>${fairHint()}　›`)
 else if(inYard())fill('activity',`<b>万象演武　·　命中 ${r.hits} 次</b><br>全员不死　−1　换场 ›`)
 else if(layer===4)fill('activity',`<b>天关　${r.stage} / 5　${Math.max(0,Math.ceil(r.until-time))} 秒</b><br>余敌 ${mobs.filter(m=>m.hp).length}　·　${r.stage>2?gateTactics[r.stage-1]:'点击查看战况'}`)
 else if(layer===5)fill('activity',`<b>${r.title} · 在场 ${mobs.filter(m=>m.hp&&m.boss).length} 只</b><br>四印 ${stampCount(houseMarks())}/4 · ${lodgeLive(4)?'兽王现身':'点图寻王'} ›`)
 else fill('activity',`<b>${c.dug?'守宝人':'宝藏'}　${coords(c.pos)}</b><br>◆ ${c.dug?'追击守宝人':cacheDirection(c)}　·　点这里`)
}
function upgradeRelicButton(e){
 const limit=setTier(hero.gear,2),n=hero.journey.stones
 return btn('raiseRelic',e.t===11?'专属已满阶':limit<=e.t?'需穿两件更高阶装备':'升至'+tiers[e.t+1]+' · 魂石 '+n+'/3','primary',n<3||limit<=e.t||e.t===11)
}
function cacheButton(){
 const c=nearCache()
 return `<button id="goCache"><b style="color:#75ffff">×　${c.dug?'守宝人':'宝藏'}</b><small>${coords(c.pos)}</small><div>点此前往 · 靠近后点右上挖宝</div></button>`
}
function adventureHub(){
 eventMinute=Math.floor(Date.now()/60000)
 const j=hero.journey
 const rank=expeditionRank(),band=rank===2?'350–360':'310–320'
 const cards=[
  ['gateMenu','闯天关','持符闯五关',rank?'三关领胚，五关带潮纹':'见好就收，或再闯一关',j.escrow?'封赏待领':'灵符 '+j.tickets,128],
  ['lodgeMenu','BOSS 之家','每场 24 王 · 单独刷新',rank?'修罗狱 · 北坛必得潮纹':'西有地刺，东有毒蛟','四座猎场',129],
  ['guard','布弓守关','双路守四波',rank?'双倍魂石 · 全歼追潮纹':'布弓、升阶、击鼓迎敌','最佳拦截 '+j.bestGuard,131],
  ['treasure','寻龙探宝','按坐标掘宝',rank?'守宝人六成出潮纹胚':'开宝箱，或迎战守宝人',j.cache?'已有线索':'藏宝图 '+j.maps,130]
 ]
 shell('活动大厅 · 两界关',(rank?expeditionTier()+'档 · '+band+' 级胚　':'')+'灵符 '+j.tickets+'　藏宝图 '+j.maps+'　魂石 '+j.stones,
 `<div class="stories">${cards.map(([id,name,subtitle,info,stock,icon],i)=>`<button id="${id}" class="story">
 ${storyArt(i)}<strong>${name}</strong><b>${subtitle}</b><small>${info}</small><span>${ico(icon)} ${stock}</span></button>`).join('')}</div>
 <div class="hallRoutes tideRows">${marches.slice(0,4).map((c,i)=>`<button class="pick ${tideWindow().index===i?'on':''}" id="marchSlot${i}">${ico([140,126,137,25][i])}<span><b>${c.name}</b><small>${tideWindow().index===i?'星潮中 · 必出生肖':tideHours(i)}</small></span></button>`).join('')}</div>
 <div class="hallRoutes">${[['festivals','会馆十六境','护镖 · 夺旗',140],['oracles','五神密令','200 级开启',139],['abyssRoute','无尽深渊','逐层挑战 · 295 级',130],['yard','万象演武','试穿 · 对练',134]].map(([id,title,hint,icon])=>`<button class="pick" id="${id}">${ico(icon)}<span><b>${title}</b><small>${hint}</small></span></button>`).join('')}</div>
 <div class="foot">${btn('gate','大陆传送')}${btn('marchHub',hero.lv>=400?'天外征途':'照心台 · 升400','primary')+btn('companions','宝宝','',hero.lv<400)+btn('marchSlot5','灵兽谷')}${btn('oldBook','专属图鉴　'+trophyCount()+'/'+rankedAreas.length,'primary')}</div>`)
}
function relicBook(){
 const id=bookZone,j=hero.journey,r=relics[id],z=zones[id],miss=j.miss[id]||0,cd=bossDelay(id)
 const here=!runArea&&zone.id===id,inside=here&&layer===2
 shell('首领图鉴',`专属 ${trophyCount()} / ${rankedAreas.length}　·　此地首领专属掉率 ${Math.round(relicChance(z)*100)}%　·　${mercy(z)} 次保底`,
 `<div class="divide"><div class="relicGrid scroll">${relics.slice(1).map(({name},i)=>`<button class="${i+1===id?'on':''}" id="book${i+1}">${ico(relics[i+1].icon??108+i)}${j.album[i+1]?'<em>◆</em>':''}<span>${name}</span></button>`).join('')}</div>
 <div class="pane center relicView">${ico(r.icon??107+id)}
 <h3>${r.name}</h3><small class="gold">${slots[r.s]}　·　${dropTierName(z,calcTier(z))}</small>
 <p class="green">${relicText(r)}</p><hr><p>${z.name}　${z.lv} 级</p>
 <b class="gold">${z.boss}</b><p class="small">${cd?cd+' 秒后刷新':wildType(id)?'野外 · 追踪红标':'首领在殿内'}　·　掉落 ${j.album[id]||0} 次</p>
 <div class="pity">${Array.from({length:mercy(z)},(_,i)=>i+1).map(n=>`<i class="${n<=miss?'on':''}"></i>`).join('')}</div>
 <small>最迟再击杀 ${mercy(z)-miss} 次必出</small></div></div>
 <div class="foot">${btn('adventures','活动大厅')}<small>仅限本尊　·　影兽和隐藏首领不掉专属</small>
 ${runArea?btn('backHome','离开历练'):btn('seekBoss',inside?'查看殿内':here&&!layer?wildType(id)?'追击野王':'寻路首领殿':'前往'+z.name,'primary')}</div>`)
 const tab=$('book'+id);if(tab)tab.parentElement.scrollTop=Math.max(0,Math.floor((id-1)/5)-2)*89
}
function gateMenu(){
 const j=hero.journey,id=eligibleZone(),z=zones[id]
 shell('闯天关',`推荐 ${z.lv} 级　·　最佳 ${j.bestGate} 关　·　灵符 ${j.tickets} 张`,
 `<div class="splitStory"><div>${storyArt(0)}<h3>一符走五关</h3><p>过关可收箱离场，或押一阶继续。${expeditionRank()?'过三关有高阶胚，五关带潮纹。':''}后两关留意脚下，及时躲开红格。</p></div>
 <div class="pane">${gates.map(([name,,mon,count,,sec],i)=>{
  const p=gatePrize(i+1)
  return `<div class="waveLine"><b>${i+1}　${name}</b><span>${mon} ×${count}</span><small>${sec} 秒</small><div>残卷 ×${p.pages}　玄晶 ×${p.frags}${p.stones?'　魂石 ×'+p.stones:''}${p.gear?'　极品 ×'+p.gear:''}</div></div>`
 }).join('')}</div></div>
 <div class="foot">${btn('adventures','返回')}<small>精英与首领掉灵符　·　按入场等级匹配难度</small>${j.escrow?btn('gatePrize','领取上次封赏','primary'):btn('enterGate','入关 · 灵符 ×1','primary main',!j.tickets)}</div>`)
}
function gateSummary(){
 const r=layer===4?runArea:null,v=hero.journey.escrow,again=r?.cleared&&r.stage<5
 const title=r?.failed?hero.hp?'时限已到':'败退天关':r?.cleared?'第 '+r.stage+' 关告捷':'天关封赏'
 if(!v)return shell(title,'本次未保住宝箱',`<p>下一次可在清关后直接收下当关奖励。</p><div class="foot">${btn('backHome','返回龙沙城','primary')}</div>`,true)
 const p=gatePrize(v.stage),z=zones[v.id]
 shell(title,'领取任一封赏即结束本次闯关',
 `<div class="center rewardBox">${ico(132)}<h3>${v.stage} 阶宝箱</h3>
 <p>玄晶 ×${p.frags}${p.stones?'　魂石 ×'+p.stones:''}${p.gear?'　'+(v.rank?(v.rank===2?'星宫':'归墟')+'胚 ×1'+(v.stage===5?'（潮纹）＋极品 ×1':''):tiers[Math.min(9,z.t)]+'极品 ×'+p.gear):''}</p>
 <div class="prizeChoices">${['残卷 ×'+p.pages*2,'残卷 ×'+p.pages+'　黑铁 ×'+p.pages*2,'残卷 ×'+p.pages+(hero.lv===300?'　历练 +'+v.stage*3:'　经验 +'+v.stage*(hero.lv>=400?645:600))].map((s,i)=>btn('prize'+i,ico([142,141,140][i])+s,'',i===2&&hero.lv>=300)).join('')}</div></div>
 ${again?`<div class="foot"><span>下关 · ${gates[r.stage][0]}　${gateTactics[r.stage]}<br><small class="gold">失败或离开，${v.stage===1?'失去本阶宝箱':'仅保留 '+(v.stage-1)+' 阶宝箱'}</small></span>${btn('nextGate','继续闯关','primary main')}</div>`:''}`)
}
function lodgeMenu(){
 const j=hero.journey
 shell('BOSS 之家','四座猎场　·　各有 24 位首领，分散驻守',
 `<div class="splitStory"><div>${storyArt(1)}<h3>一地一王</h3><p>西行遇血棘母巢，东行见沉渊毒蛟。<br>四角集印，另开北坛兽王。</p><p class="gold">${expeditionRank()?'修罗狱升为'+expeditionTier()+'档，北坛必掉潮纹胚。':'留意等级跨度，先点同级首领。'}<br>巡猎会挑战全场，包括高等级首领。</p></div>
 <div class="pane">${lodges.map(([name,ids],i)=>`<button id="house${i}" class="waveLine huntLine"><b>${name}</b><span class="${zones[ids[0]].lv>hero.lv+12?'red':zones[ids[3]].lv+3>hero.lv?'gold':'green'}">${zones[ids[0]].lv+3} – ${zones[ids[3]].lv+3} 级</span><small>印记 ${stampCount(j.tracks[i])} / 4　›</small><div>${ids.map(n=>zones[n].boss).join('　')}</div></button>`).join('')}</div></div>
 <div class="foot">${btn('adventures','返回')}<small>各自 50–90 秒重生　·　影兽不掉地区专属，北坛兽王另计</small>${btn('oldBook','专属图鉴')}</div>`)
}
function treasureMenu(){
 const j=hero.journey,c=j.cache
 shell('寻龙探宝',`藏宝图 ${j.maps} 张　·　已寻宝 ${j.finds} 次`,`<div class="splitStory"><div>${storyArt(3)}</div>
 <div class="pane treasureText"><h3>${c?zones[c.id].name+'　'+coords(c.pos):'藏宝图上有一行小字…'}</h3>
 <p>${c?c.dug?'守宝人尚未伏诛。':'宝藏尚未挖出。':'揭图会传送到与你等级相近的地区。'}</p>
 <p>按右上的方位提示找路，或点小地图查看青色 ×。进入两格内，点「挖宝」。</p>
 <p>挖出守宝人时，击败他才可取宝。回城和下线都会保留线索。</p>
 <p class="gold">宝藏内有三件装备、魂石、黑铁和技能残卷。</p>
 <p class="desc">击败精英、镇阁兽王或完成布弓守关，可得藏宝图。</p></div></div>
 <div class="foot">${btn('adventures','返回')}${c?btn('revisit','继续寻宝','primary main'):btn('uncover','揭图 · 藏宝图 ×1','primary main',!j.maps)}</div>`)
}
function lodgeList(){
 const sites=field.points.slice().sort((a,b)=>{
  const rank=s=>!lodgeLive(s.lair)?4:s.lair===4?0:s.root?1:s.lair<4?2:3
  return rank(a)-rank(b)||tiles(hero,a)-tiles(hero,b)
 })
 return `<div class="routeList scroll lairList">${sites.map(s=>{
  const i=s.lair,m=lodgeLive(i),left=houseLeft(i)
  const status=!m?left?left+' 秒重生':i===4&&houseMarks()!==15?'待集四印':occupied(s)?'请让开巢穴':'等待重生':i===4?'兽王 · 魂石 ×4':i<4?houseLabel[i]+(houseMarks()&(1<<i)?' · 已得印':' · 可取印'):s.root==='spines'?'地刺 · 防具':s.root?'毒息 · 首饰':tiers[Math.min(9,zones[s.region].t)]+'及以下'
  return `<button id="route${i}"><small>${m?m.lv+'级':''}</small><b class="${!m?'gray':s.root?'green':i<5?'gold':''}">${lodgeIndex(i)}　${s.name}</b><div><small>${coords(s)}</small>${status}</div></button>`
 }).join('')}</div>`
}
function trialMapPanel(){
 const r=runArea,gate=layer===4
 const info=gate?`<div class="pane"><h3>第 ${r.stage} 关</h3><p>剩余 ${Math.ceil(r.until-time)} 秒</p><p>余敌 ${mobs.filter(m=>m.hp).length} 个</p>
 <p class="green">${gateTactics[r.stage-1]}</p><p>清场后可以继续挑战，或立即结算。</p><p class="gold">中途回城按闯关失败结算，保留 ${hero.journey.escrow?.stage||0} 阶。</p>${btn('cancel','继续战斗','primary')}</div>`:
 lodgeList()
 shell(areaName(),gate?'清除全场敌人':'点编号寻路　·　绿色驻守　金色四印　红色游猎　灰色未刷新',`<div class="divide"><canvas id="localmap" width="500" height="370"></canvas>${info}</div>
 <div class="foot">${btn('backHome',gate?'放弃本关并回城':'回城补给')}${gate?'':btn('lodgeMenu','切换猎场')}</div>`)
 const c=$('localmap')
 paintMap(c,true)
 if(!gate)c.onpointerdown=e=>{
  const rect=c.getBoundingClientRect()
  const x=(e.clientX-rect.left)/rect.width*c.width,y=(e.clientY-rect.top)/rect.height*c.height
  const distance=s=>Math.hypot(x-s.x/W*c.width,y-s.y/H*c.height)
  const site=field.points.slice().sort((a,b)=>distance(a)-distance(b))[0]
  if(distance(site)<=24)navigate(site,site)
  else navigate({x:x/c.width*W,y:y/c.height*H})
 }
}
function guardPanel(){
 shell('布弓守关','选弓后点空位　·　点击已布弓位升级或移防　·　关闭即撤军',
 `<div class="guardBoard"><canvas id="battlement" width="1120" height="704"></canvas>
 <div><div id="guardStats"></div>${bows.map((b,i)=>btn('bow'+i,ico(134+i)+b.name+'　'+b.cost+'<small>'+b.desc+'</small>')).join('')}
 <div id="guardSlot"></div><div class="actions guardOps">${btn('raiseBow','升级')+btn('redeploy','移防')+btn('sellBow','撤下')}</div>
 <div class="actions">${btn('fast','一倍速')+btn('drum','擂鼓')}</div></div></div>
 <div class="foot"><span id="battleHint"></span>${btn('sendWave','发令','primary main')}</div>`)
 const c=$('battlement')
 c.onpointerdown=e=>{
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*560/r.width,y=(e.clientY-r.top)*352/r.height
  const i=bowSpots.findIndex(([u,v])=>Math.hypot(x-u,y-v)<32)
  if(i>=0)buildBow(i)
  else{defense.selected=-1;defense.moving=false}
 }
 drawDefense()
}
function guardFloor(){
 const c=document.createElement('canvas');c.width=1120;c.height=704
 const old=g;g=c.getContext('2d');g.scale(2,2)
 const img=images.tilesA,a=img.width/2
 g.drawImage(img,6,a+6,a-12,a-12,0,0,560,352)
 g.fillStyle='#1815094d';g.fillRect(0,0,560,352)
 g.lineJoin=g.lineCap='round'
 for(const [n,col] of [[36,'#29190777'],[29,'#795931'],[23,'#ae8a55'],[16,'#b79b69']]){
  for(const {path} of trails){
   g.lineWidth=n;g.strokeStyle=col;g.beginPath()
   for(const p of path)g.lineTo(p.x,p.y)
   g.stroke()
  }
 }
 for(const [x,y,i,w] of [[35,194,8,69],[116,235,2,60],[223,350,1,100],[290,33,5,72],[432,72,1,96],[511,105,5,89],[394,342,8,100],[539,349,1,83],[236,53,8,60]])prop('wild',i,x,y,w)
 g.globalAlpha=.23;g.drawImage(img,8,8,a-16,a-16,0,0,560,352);g.globalAlpha=1
 prop('sites',2,526,199,82,93)
 textAt('关城',526,108,'#ffea93',16,true)
 for(let y of [31,321])textAt('来敌  ›',35,y,'#ffae85',15,true)
 g=old;return c
}
function drawDefense(){
 const d=defense,c=$('battlement')
 if(!c||!d)return
 const sel=d.bows[d.selected],id=d.wave-(d.running||d.done?1:0),wave=waves[id]
 fill('guardStats',`<b class="gold">第 ${id+1} 波　${wave[0]}</b><br>军饷 ${d.cash}　漏敌 <b class="red">${d.lost} / 6</b><br>拦截 ${d.kills}　余敌 ${d.running?d.remaining+d.units.length:d.done?0:wave[1]}`)
 for(let i=0;i<3;i++)$('bow'+i).classList.toggle('active',i===d.choice)
 const fee=sel?sel.level*25+10:0
 val('guardSlot',d.moving?'点另一空位 · 保留弓阶':sel?bows[sel.id].name+' '+sel.level+' 阶　撤下返 '+Math.floor(sel.spent*.8):'选定空位布弓')
 val('raiseBow',sel?.level===3?'满阶':sel?'升级 '+fee:'升级')
 $('raiseBow').disabled=!sel||d.done||sel.level===3||d.cash<fee||!!d.moving
 $('sellBow').disabled=!sel||d.done||!!d.moving
 $('redeploy').disabled=!sel||d.done||d.cash<10
 val('redeploy',d.moving?'取消':'移防10')
 val('fast',d.speed===1?'一倍速':'二倍速')
 $('drum').disabled=!d.running||!d.drum
 val('drum',d.boost>d.clock?'振奋 '+Math.ceil(d.boost-d.clock):'擂鼓')
 const bonus=d.lost?1:2
 val('sendWave',d.done?'再守一轮':d.running?'交战中':'发令 · 第 '+(id+1)+' 波')
 $('sendWave').disabled=d.running||!d.done&&!d.bows.some(Boolean)
 val('battleHint',d.done?d.won?'已得灵符 ×'+bonus+'　魂石 ×'+(d.rank?bonus*2:bonus)+'　藏宝图 ×1　残卷 ×3':'失守 · 优先照顾汇合处，魔将漏过计三人':wave[6]+'　·　'+(d.running?'每波擂鼓一次，四秒加速':'守完四波得灵符，零漏敌时灵符翻倍'))
 const old=g;g=c.getContext('2d');g.setTransform(2,0,0,2,0,0)
 d.floor??=guardFloor()
 g.drawImage(d.floor,0,0,560,352)
 if(sel){
  const [x,y]=bowSpots[d.selected],b=bows[sel.id],r=b.range+6*(sel.level-1)
  ellipse(x,y,r,r,b.color+'19',b.color+'ac',1.2)
 }
 for(const a of d.units){
  if(!a.hp)continue
  const [sheet,row]=artRows[a.kind],h=a.boss?67:39
  ellipse(a.x,a.y,16,6,'#100a07ad')
  g.save();g.translate(a.x,a.y);frame(sheet,row,1+Math.floor(a.dist/10)%2,h);g.restore()
  line(a.x-14,a.y-h-5,a.x+14,a.y-h-5,'#281708',6)
  line(a.x-13,a.y-h-5,a.x-13+26*a.hp/a.max,a.y-h-5,a.slow>d.clock?'#8cffff':'#fe4320',3)
 }
 for(const [i,[x,y]] of bowSpots.entries()){
  const b=d.bows[i],col=b?bows[b.id].color:'#f0d799'
  ellipse(x,y,24,24,'#201505ce','#241607',4)
  ellipse(x,y,23,23,null,col,2)
  if(!b){textAt('＋',x,y,'#ffe5a5',25,true);continue}
  g.save();g.globalCompositeOperation='screen';iconDraw(134+b.id,x,y,39);g.restore()
  textAt('◆'.repeat(b.level),x,y+21,col,12,true)
 }
 for(const s of d.shots){line(s.x,s.y,s.u,s.v-15,s.color,2);glow(s.u,s.v-15,23,s.color)}
 if(d.done){
  g.fillStyle='#100602b0';g.fillRect(0,125,560,90)
  textAt(d.won?d.lost?'守关成功':'全歼来敌':'关城失守',280,154,'#ffcf5e',27,true)
  textAt('本次拦截 '+d.kills+'　·　最佳 '+hero.journey.bestGuard,280,191,'#fff9cd',16)
 }
 g=old
}
function expeditionPanel(n){
 const fn={adventures:adventureHub,codex:relicBook,gateMenu,gatePrize:gateSummary,lodgeMenu,treasure:treasureMenu,guard:guardPanel}[n]
 if(!fn)return false
 fn();return true
}
function expeditionButton(id,i){
 if(/^book\d+$/.test(id)){bookZone=i;panel();return true}
 if(/^bow\d+$/.test(id)){defense.choice=i;defense.selected=-1;defense.moving=false;return true}
 if(/^house\d+$/.test(id)){startLodge(i);return true}
 if(/^prize\d+$/.test(id)){takePrize(i);return true}
 switch(id){
  case 'adventures':show(runArea?'local':'adventures');break
  case 'gateMenu':case 'gatePrize':case 'lodgeMenu':case 'treasure':show(id);break
  case 'lord':bookZone=zone.id||hero.active;show('artifact');break
  case 'raiseRelic':advanceRelic();panel();break
  case 'seekBoss':
   if(zone.id!==bookZone||layer&&layer!==2){askPortal(bookZone)}
   else if(layer===2){
    const m=mobs.find(m=>m.hp&&m.boss&&!m.secret)
    if(m){closePanel();navigate(m,null,false);note('前往 '+m.name)}
    else show('local')
   }
   else navigate(point('hall'),point('hall'))
   break
  case 'guard':if(runArea)note('请先退出当前历练');else openDefense();break
  case 'raiseBow':changeBow();break
  case 'sellBow':changeBow(true);break
  case 'redeploy':defense.moving=!defense.moving;break
  case 'fast':defense.speed=3-defense.speed;break
  case 'drum':beatDrum();break
  case 'sendWave':if(defense.done)openDefense();else startWave();break
  case 'nextGate':startGate(true);break
  case 'enterGate':startGate();break
  case 'uncover':uncoverMap();break
  case 'revisit':revisitMap();break
  case 'activity':if(runArea)show('local');else if(field.trail&&(!nearCache()||field.trail.active))pathToTrail();else excavate();break
  case 'goCache':if(nearCache())navigate(nearCache().pos);break
  default:return false
 }
 return true
}
