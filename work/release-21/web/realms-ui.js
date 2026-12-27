'use strict'
let fancy=0,skyChoice=0,oracleChoice=0
function skyIcon(i){
 const [x,y,w,h]=skyCrops[i]
 return `<i class="ico skyIcon" style="background-size:${125400/w}% ${125400/h}%;background-position:${100*x/(1254-w)}% ${100*y/(1254-h)}%"></i>`
}
function tierRoutes(){
 return rankedAreas.filter(z=>fancy>=4||z.land<4).map(z=>gearOdds(z,tier,fancy)).filter(r=>r.boss||r.mob)
  .sort((a,b)=>b.boss-a.boss||b.mob-a.mob||a.z.lv-b.z.lv)
}
function wardrobeAreas(){
 return tierRoutes().map(r=>r.z)
}
function tierSources(){
 const list=tierRoutes(),percent=p=>p?Number((p*100).toFixed(3))+'%':'—'
 const name=fancy>=4?gearLevel(highModel(0,lookIndex))+' 级装备':(fancy?['','衡','烬','','墟','敕'][fancy]+' · ':'')+tiers[tier]
 const rows=list.map(({z,boss,mob})=>`<button id="gearMap${z.id}" class="pick oddsRow">
  <b>${z.name} <small class="${z.lv>hero.lv+12?'red':'green'}">${z.lv}级</small></b>
  <span>${lands[z.land]}</span><span>${z.boss}</span>
  <strong class="gold">${percent(boss)}</strong><span class="cyan">${percent(mob)}</span>
  <small>${lockedLand(z)?'未开放':bossDelay(z.id)?bossDelay(z.id)+' 秒':'查看地图 ›'}</small></button>`).join('')
 shell(name+'产地','共 '+list.length+' 处　·　按首领首件概率排列',`
 <div class="oddsRow oddsHeader"><span>地图 / 推荐等级</span><span>所属</span><span>地图首领</span><span>首领首件</span><span>小怪每只</span><span>路线</span></div>
 <div class="list scroll oddsRows">${rows}</div>
 <p class="desc">${fancy?'已计入所选套系。':'合计各套系。'}所有职业通用，不限部位。仅统计本尊第一件和野外普通小怪，其他掉落另算。</p>
 <div class="foot">${btn('backToLook','返回试穿')}<small class="gold">点地图查看首领与路线</small>${btn('openTopRoute','查看首选地图','primary')}</div>`)
}
function landHint(z){
 if(z.land===5&&lockedLand(z))return '破境 400 级 · 生肖须齐'
 if(lockedLand(z))return lockedLand(z)
 if(z.land===0)return '双系均掉 · 挑战层数越高，掉率越高'
 if(z.land===3)return '衡烬各半 · 回春 / 灵泉 / 惊涛'
 if(z.id===54)return '清蓝影 · 横移躲杖，出圈消霜印'
 if(z.id===48)return '横移避剑 · 破绽时反击'
 if(z.land>3)return '躲红区破招 · 硬扛减吸血'
 return (z.land===1?'衡 80%　烬 20%':'烬 80%　衡 20%')+' · '+tiers[z.t]
}
function travelTabs(questList){
 const hints=['','衡装 · 80 起','烬装 · 88 起','200 级','300–400','生肖 '+signsKnown()+'/12']
 const regions=continents.map((land,i)=>btn('chapter'+i,'<b>'+lands[land]+'</b><span>'+hints[land]+'</span>',(i===groupTab?'active ':'')+'zoneTab side'+land)).join('')
 const more=questList?btn('chapter'+landOrder.indexOf(0),'深渊悬赏',landOrder[groupTab]===0?'active':''):btn('openActivities','活动大厅','hallLink')
 const training=questList?'':btn('huntNow','<b>练级场</b><span>密集刷怪</span>','zoneTab trainTab')
 return '<div class="tabs mapTabs'+(training?' hasGrounds':'')+'">'+regions+training+more+btn('starChart',groupTab===4?'生肖图鉴':'生肖 '+signsKnown()+'/12')+'</div>'
}
function abyssGuide(){
 return `<div class="pane abyssNote"><h3>无尽深渊 · 逐层挑战</h3>
 <p>击败本层首领，选一种赐福继续深入。离开后赐福重置。</p>
 <p class="cyan">衡、烬两系装备都有机会掉落。</p>
 <p>最高纪录　${hero.best} 层</p>${btn('backToHall','返回活动大厅')}</div>`
}
function showLiveEvent(){
 const el=$('hourEvent')
 el.hidden=!!runArea||!!nearCache()
 if(el.hidden)return
 if(hero.lv>=300&&Math.floor(Date.now()/5000)%2){
  const t=tideWindow()
  return fill('hourEvent',ico(140)+'<span><b>'+marches[t.index].name+'　'+Math.ceil(t.left/60)+' 分</b><small>星潮 · '+(ascent().stamp>=t.stamp?'已领':'必出生肖')+'</small></span>')
 }
 const k=currentBanner(),[name,info,max,icon]=festivalsNow[k],n=600-Math.floor(Date.now()/1000)%600
 const duration=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 fill('hourEvent',ico(icon)+'<span><b>'+name+'　'+duration+'</b><small>'+(!k&&hero.lv>=300?'每次击杀 +100 金币':info)+'</small></span>')
}
function clockPanel(){
 const k=currentBanner()
 shell('两界行令','按本机时钟轮换 · 每十分钟一令',`<div class="pane">${festivalsNow.map(([name,text,ex,i],a)=>`<div class="caseRow"><div><b class="gold">${name}　${a===k?'◆ 生效中':a===(k+1)%3?'下一轮':''}</b><small>${text}　${ex}</small></div></div>`).join('')}<p>无尽深渊和五大陆野外生效。演武、剧情和限时挑战单独结算。</p></div>
 <div class="foot">${btn('marchHub','星潮 · 突破')+btn('adventures','活动大厅')+btn('huntNow','前往练级','primary')}</div>`,true)
}
function nextMissingSign(){
 const missing=animalNames.findIndex((_,i)=>!(stars().mask&(1<<i)))
 if(missing!==-1)skyChoice=missing
}
function starChart(){
 const s=stars(),k=skyChoice,has=i=>s.mask&(1<<i),name=i=>earthSigns[i]+animalNames[i]
 const list=rankedAreas.filter(z=>inSkyGroup(z,k))
 shell('十二生肖','250 级收集 · 突破 400 级并集齐后开放第五大陆',`<div class="starPane"><div class="starTable">
 ${animalNames.map((x,i)=>`<button class="starTile ${has(i)?'lit':''} ${k===i?'on':''}" id="signTile${i}"><strong>${x}</strong><small>${name(i)} · ${has(i)?'已点亮':'未得'}</small></button>`).join('')}</div>
 <div class="pane scroll"><h3>${name(k)}　${signsKnown()}/12</h3>
 <p class="desc">野外首领每区三种，12 次保底。300 级可打四方星宿，潮汐首胜必出。重复得 1 星砂，3 砂补一枚。</p>
 <small class="gold">已等 ${s.dry} 次　·　星砂 ${s.dust} 粒</small>
 <div class="starRoutes">${list.map(z=>btn('trail'+z.id,z.name+' '+Math.round(100*starOdds(z))+'%'+(lockedLand(z)?' 锁':''))).join('')}</div></div></div>
 <div class="foot">${(tale().chapter>=5?btn('riverIndex','鱼灯寻砂'):btn('sets','套装谱'))+btn('marchHub','星宿与突破')+btn('goSky','第五大陆')+btn('makeSign',has(k)?'已收集':hero.lv<250?'需要 250 级':'3 星砂换'+name(k),'primary',!!has(k)||hero.lv<250||s.dust<3)}</div>`)
}
function setsPanel(){
 const [,a,b,,c,d]=hero.families,[hp,mp,storm]=hero.tides
 const sets=[
 ['衡 · 天衡朝',a,[[3,'生命 +7%'],[6,'幸运 +1'],[9,'御阵 · 双防护体 2.4 秒']]],
 ['烬 · 烬海盟',b,[[3,'暴击 +4.5%'],[6,'吸血 +2.5%'],[9,'赤潮斩 · 追击三敌']]],
 ['回春',hp,[[1,'每五秒回血 2%'],[3,'提高到 6%']]],
 ['灵泉',mp,[[1,'每五秒回蓝 5%'],[3,'提高到 12%']]],
 ['惊涛',storm,[[1,'单体潮击'],[3,'五格内群攻六敌']]],
 ['墟 · 归墟天外',c,[[4,'生命 +14%'],[6,'墟空劫 · 追击五敌']]],
 ['敕 · 十二星宫',d,[[4,'暴击 +10.5%'],[6,'群星陨 · 两轮八敌']]]
 ]
 shell('两界套装谱','同系跨代计件 · 器物损坏时失效 · 追击每四秒最多一次',`<div class="setArchive scroll">
 ${sets.map(([title,k,items])=>`<div><b class="gold">${title}　${k} 件</b>${items.map(([n,desc])=>`<span class="${k>=n?'cyan':'gray'}">${k>=n?'◆':'◇'} ${n} 件　${desc}</span>`).join('')}</div>`).join('')}
 <div><b class="gold">两界流派</b><small>无旗社不问出身。战印、潮纹与阵营套装可以一起触发。追击只打怪物，不连锁。</small></div>
 <div class="familyTree">${lineageLv.map((r,k)=>`<section><b>${lands[k+1]}</b>${r.map((n,i)=>`<small>${n}　${tiers[i]}</small>`).join('')}</section>`).join('')}</div>
 </div><div class="foot">${btn('char','查看角色')+btn('tactics','战印谱')+btn('starChart','十二生肖')+btn('wardrobe','神装试穿','primary')}</div>`)
}
function realmPanel(n){
 const fn={huntBook,huntPrize,inkPrize,starChart,sets:setsPanel,oracles:oracleBook,oracleField:oracleBattle,grounds:groundPanel,tierSources}
 if(!fn[n])return false
 fn[n]();return true
}
function realmButton(id,i){
 if(huntBookAction(id,i))return true
 if(inOracle()&&['activity','story','map','gate','minimap','adventures'].includes(id)){show('oracleField');return true}
 if(id==='openStory')return taleButton('story',0)
 if(id==='openActivities'||id==='backToHall')show(runArea?'local':'adventures')
 else if(id==='abyssRoute')show('map',20)
 else if(id==='huntNow')show(runArea?'local':'grounds')
 else if(id.startsWith('trainSite')&&view==='grounds'&&groundNames[i]){selectedMap=i;panel()}
 else if(id==='trainPick'&&view==='grounds')show('grounds')
 else if(id==='groundBack'&&view==='grounds')show('map',selectedMap)
 else if((id==='groundGo'||id==='groundAuto')&&view==='grounds')enterGround(selectedMap,id==='groundAuto')
 else if(id==='backToLook'&&view==='tierSources'){view='wardrobe';panel()}
 else if(id==='openTopRoute'&&view==='tierSources')show('map',wardrobeAreas().find(z=>!lockedLand(z))?.id||wardrobeAreas()[0].id)
 else if(id.startsWith('gearMap')&&view==='tierSources')show('map',i)
 else if(id==='starChart'||id==='findSigns'){nextMissingSign();show('starChart')}
 else if(id==='sets')show(id)
 else if(id==='goSky')show('map',50)
 else if(id==='makeSign'&&view==='starChart'){if(buySign(skyChoice))nextMissingSign();panel()}
 else if(id.startsWith('signTile')){skyChoice=i;panel()}
 else if(id.startsWith('trail'))show('map',i)
 else if(id.startsWith('costume')){
  fancy=fancy===i?0:i;lookIndex=-1
  if(fancy>3)lookAtModel(fancy===4?3:7)
  panel()
 }
 else if(id.startsWith('highLook')&&view==='wardrobe'){lookAtModel(i);panel()}
 else if(id==='oracles'){if(!runArea)show('oracles');else show('local')}
 else if(id.startsWith('divine')){oracleChoice=i;panel()}
 else if(id==='enterOracle')startOracle(oracleChoice)
 else if(id==='returnOracle'){travel(0);show('oracles')}
 else if(id==='seekOracle'&&inOracle()){closePanel();auto=true;lockOn(runArea.boss)}
 else return false
 return true
}


function oracleBook(){
 const k=oracleChoice,t=oracles[k],s=stars(),won=s.won&(1<<k),cd=Math.ceil((s.omens[k]-Date.now())/1000)
 shell('五神密令','200 级可入 · 顺序任选 · 收齐五证得 3 星砂与 5 魂石',`<div class="oracleLayout"><div class="oracleList">
 ${oracles.map(([name,model,pat,title,item],i)=>`<button class="pick ${k===i?'on':''}" id="divine${i}">${ico([142,137,82,89,140][i])}<span>${name}<small>${s.won&(1<<i)?'◆ 已取证':'◇ '+title}</small></span></button>`).join('')}</div>
 <div class="pageText scroll"><h3>${t[3]}</h3><p>${t[4]}</p><p class="cyan">神像未破时本体不会低于 25% 生命。限时 125 秒。</p>
 <blockquote>${won?t[5]+' · '+t[6]:'守护水闸的五尊神像，底下都刻着天衡的官号，领的却是烬海的饷。打破神像，取回它封存的证物。'}</blockquote>
 <p class="gold">必带「${tides[k%3]}」的${slots[[4,5,7,8,3][k]]}与 2 魂石　${cd>0?'还需 '+cd+' 秒，当前可练习':'可得'}</p></div></div>
 <div class="foot">${btn('adventures','活动大厅')+btn('starChart','十二生肖')+btn('enterOracle',hero.lv<200?'200 级开启':'进殿破阵','primary',hero.lv<200)}</div>`)
}
function oracleBattle(){
 const r=runArea,t=oracles[r.k]
 shell(t[0],r.done?r.won?'取证成功':'未及破阵':'剩余 '+Math.ceil(r.until-time)+' 秒',
 `<div class="pane"><h3>${oracleHint()}</h3><p>${r.won?t[5]+' · '+t[6]:t[4]}</p>
 <p class="gold">${r.won?r.prize?r.prize+'　魂石 +2':'战利品冷却中':'破解神谕后击杀本体。'}</p>
 ${r.won&&r.first&&stars().won===31?'<p class="cyan">五证已齐 · 星砂 +3　魂石 +5，主线可读后记</p>':''}</div>
 <div class="foot">${btn('returnOracle','返回五神殿')+(r.done?'':btn('seekOracle','迎战本体','primary'))}</div>`,true)
}
function oracleArt(hint=false){
 const r=runArea
 if(r.broken||r.done||!r.marking&&r.k!==2)return
 if(hint){
  textAt(oracleHint(),camX+vw*.48,camY+65,'#fff191',21,true)
  return
 }
 const p=r.locked||r.point
 if(!p)return
 const far=r.locked||r.k===3&&r.stage,n=r.locked?2:r.k===3?r.stage?4:2:1
 const col=far?'#ff5f42':'#47ffe4'
 for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++){
  const a=atDir(p,[x,y])
  if(!openAt(tx(a),ty(a)))continue
  g.fillStyle=col+'48';g.fillRect(a.x-23,a.y-15,46,30)
 }
 rune(p.x,p.y,n*CW,col)
}


function groundProgress(){
 const f=field.training
 return `<b>【练级】${areaName()}　击杀 ${f.kills}</b><br><small>本场经验 +${f.xp}　${hero.lv>=300?'此处不再加经验':bestGround()!==zone?'查看推荐':'每只 +'+groundExp(zone)}</small>`
}
function enterGround(id,fight){
 const z=zones[id]
 if(runArea||!groundNames[id]||lockedLand(z))return
 if(inGround()&&zone===z)closePanel()
 else if(!portalHere())return askPortal(id,true)
 else travel(id,groundLayer)
 if(fight){
  stopAttack();auto=true;pk=false
  note('已开启挂机 · '+areaName())
 }
}
function groundPanel(){
 const z=zones[selectedMap],best=bestGround(),here=inGround()&&zone===z,lock=lockedLand(z)
 const capped=hero.lv>=300,bonus=currentBanner()===0
 const rows=grounds().map(v=>{
  const level=lockedLand(v)||(!capped&&v===best?'推荐':hero.lv+12<v.lv?'危险':!capped&&hero.lv>v.lv+10?'经验衰减':v===zone&&inGround()?'当前':'')
  return `<button id="trainSite${v.id}" class="pick trainPick ${z===v?'on':''}"><b>${groundNames[v.id]}</b><small class="${v.lv>hero.lv+12?'red':'green'}">${v.lv}级</small><em>${lands[v.land]} · ${v.name}</em><small class="push ${v===best?'green':'gold'}">${level}</small></button>`
 }).join('')
 const info=capped?(hero.lv===300?'300 级瓶颈 · 活动 → 照心台突破':hero.lv>=500?'已达 500 级':'此处不再加经验 · 去十二星宫或天外征途'):jobs[job]+' '+hero.lv+' 级　·　距升级还需 '+(needXp(hero.lv)-hero.xp)+' 经验'+(bonus?'　·　当前有经验加成':'')
 const action=here?'返回场内':portalHere()?'入场':zone.id?'回城寻阵':'前往蓝阵'
 shell('练级场',info,`<div class="divide trainBody">
  <div class="list scroll trainList">${rows}</div>
  <div class="pane travelInfo"><canvas class="mapshot" id="mapshot" width="488" height="292"></canvas>
   <h3>${groundNames[z.id]}　<small class="small">${z.lv-1}级怪</small></h3>
   <p>${lore[z.id].slice(1).join('、')}</p>
   <div class="trainEarnings"><b>${capped?'新手练级已结束':'每只 +'+groundExp(z)+' 经验'}</b><span>基础 ×${groundRate(z)}</span></div>
   <p>${groundPopulation} 只群怪　·　${groundRespawn} 秒刷新</p>
   <p class="gold">小怪 ≤ ${tiers[commonTier(z)]}　·　无首领</p>
   <p class="desc">${!capped&&hero.lv>z.lv+10?'高出推荐等级，经验已衰减。':hero.lv+12<z.lv?'越级受伤增加，攻击降低。':'每只怪有 '+(groundGearChance*100)+'% 几率掉装备。'}</p>
  </div></div><div class="foot">${btn('groundBack','大陆传送')+btn('trainPick','推荐练级场')}
  <small>${lock?'需先开放对应大陆':here?'本场经验 +'+field.training.xp:portalHere()?'可直接入场或入场挂机':'走到龙沙城蓝阵，再确认入场'}</small>
  <div class="actions">${btn('groundGo',lock||action,here||portalHere()?'':'primary main',!!lock)}${!lock&&(here||portalHere())?btn('groundAuto',here?'继续挂机':'入场挂机','primary main'):''}</div></div>`)
 const list=document.querySelector('.trainList')
 const stride=list.children[1].offsetTop-list.firstElementChild.offsetTop
 list.scrollTop=Math.max(0,$('trainSite'+z.id).offsetTop-list.firstElementChild.offsetTop-stride*3)
 $('mapshot').getContext('2d').drawImage(...mapImage(z),0,0,488,292)
}

// The left column answers “what comes next”, the right links to real hunts.
// No accepted-quest state: any qualifying kill records progress.
let huntLand=4,huntPart=0,huntHouse=1,lookIndex=-1,huntInk=-1
const bountyLabel=()=>[4,5].some(l=>bountyState(l).ready)?'悬赏可领':'满级打宝'
function openHuntBook(land){
 huntInk=-1;huntPart=0;huntHouse=hero.gear[0]?.house||1
 huntLand=land||([4,5].find(l=>bountyState(l).ready)||
  (zone.land>=4?zone.land:hero.gear[0]?.realm===5||bountyState(5).count&&!bountyState(4).count?5:4))
 show('huntBook')
}
function huntBook(){
 const land=huntLand,areas=bountyAreas(land),q=bountyState(land),s=huntPart
 const prize=bountyGear(land,s,huntHouse),high=gearLevel(prize),worn=hero.gear[s]
 const indices=land===4?[0,1,2,3]:[4,5,6,7,8,9]
 const table=indices.map(i=>{
  const e=highModel(s,i),type=i>7?'无极殿 / 合成':i%4===3?'越阶 / 悬赏':i%4===2?'首领首件':i%4===1?'小怪 / 守将':'小怪'
  return `<button class="modelRow ${highIndex(worn)===i&&!worn.relic&&worn.ring==null?'here':''}" id="tryModel${i}">
   ${ico(iconOf(e))}<strong>${gearLevel(e)}</strong><b style="color:${gearColor(e)}">${titleOf(e)}</b><span>${statRange(e)}</span><small>${type}</small></button>`
 }).join('')
 const bosses=areas.map((z,i)=>{
  const done=q.mask&1<<i,final=i===4
  return `<button class="huntRow ${final?'chief':''}" id="huntMap${z.id}">
   <span class="${done?'green':final?'gold':'gray'}">${done?'✓ 已斩':final?'必打':q.outer===2?'加赏':'任选'}</span>
   <b>${z.boss}</b><span>${z.name}</span><strong>›</strong></button>`
 }).join('')
 const rounds=stampCount(hero.journey.ascent.cycled[land]||0)+Number(!!(ascent().cycled[land]&16))
 const status=hero.lv<300?'300 级开启悬赏':lockedLand(areas[0])|| (q.ready?'可领装备和 2 魂石':'前四任选两位，末位必打')
 const tab=l=>btn('huntLand'+l,lands[l]+'　'+bountyState(l).count+'/3',l===land?'active':'')
 shell('满级打宝','照心台突破 400　·　神装出自无极殿　·　同款三件合下一款',`
 <div class="tabs">${tab(4)+tab(5)+btn('huntPartMenu','换部位 · '+partName(s))}<small>身上　${worn?gearLevel(worn)+' 级 '+titleOf(worn):'未穿戴'}</small></div>
 <div class="huntBook">
  <section><div class="huntTitle">装备图谱　<small>基础${statName(prize)}　·　点行试穿整套</small></div>
   ${table}
   ${land===4?'<div class="huntHint">300 级同款可合 310。<br>400 级且生肖齐，340 可合 350。<br>跨大陆后由墟套变为敕套。</div>':''}
  </section>
  <section><div class="huntTitle">三王悬赏　<small>${status}</small></div>
   ${bosses}<div class="huntPrize">${ico(iconOf(prize))}<div><strong>${high} 级 · 自选部位和阵营</strong><br><small>另得 2 魂石　·　领取后可再打</small></div></div>
  </section>
 </div>
 <div class="foot">${btn('fusion','装备合成')+btn('starChart','十二生肖')}<small>${q.ready?q.all?'五王齐，领取时可改'+engravingName(land):'再打完其余首领，可改'+engravingName(land):land===(hero.lv===300?4:5)&&hero.lv<500?'五域巡猎 '+rounds+'/5 · '+(land===4?'历练 +36':'经验 +7740'):'打本尊自动计入，五王全破可改'+engravingName(land)}</small>${btn('huntPartMenuBottom',q.ready?'选择奖励':'查看奖励','primary main')}</div>`)
}
function huntPrize(){
 const e=bountyGear(huntLand,huntPart,huntHouse),q=bountyState(huntLand)
 const block=hero.lv<300?'需人物 300 级':lockedLand(bountyAreas(huntLand)[4])||(!q.ready?'进度 '+q.count+'/3':runArea||inYard()?'离开副本领取':!bagFree()?'背包已满':'')
 const parts=bountyParts.map(s=>`<button class="btn ${s===huntPart?'active':''}" id="pickPrize${s}">${ico(iconOf(bountyGear(huntLand,s,huntHouse)))}${partName(s)}</button>`).join('')
 shell('三王悬赏',lands[huntLand]+'　·　每轮自选一件，另得 2 魂石',`<div class="huntChoice">
 <div><div class="prizeParts">${parts}</div><div class="actions">${[1,2].map(h=>btn('pickSide'+h,lands[h]+'套',h===huntHouse?'active':'')).join('')}</div></div>
 <div class="pane center">${ico(iconOf(e))}<div>${gearLine(e)}</div><p class="desc">可作同款合成材料</p></div></div>
 <div class="foot">${btn('huntBack','查看所选部位图谱')}${q.all?btn('chooseInk',huntInk===-1?'五王加赏 · 选'+engravingName(huntLand):'将改为 '+engravingTraits(huntLand)[huntInk].split(' · ')[0],'forgeLink'):'<small>领奖重置本轮 · 打齐五王可改'+engravingName(huntLand)+'</small>'}${btn('takePrize',block||(huntInk===-1?'领取':'改刻并领')+partName(huntPart),'primary main',!!block)}</div>`)
}
function huntBookAction(id,i){
 if(id==='huntBook')openHuntBook(view==='map'?zones[selectedMap]?.land>=4?zones[selectedMap].land:0:view==='wardrobe'&&fancy>=4?fancy:0)
 else if(view==='huntBook'&&id.startsWith('huntLand')){huntLand=i;huntInk=-1;panel()}
 else if(view==='huntBook'&&id.startsWith('huntMap'))show('map',i)
 else if(view==='huntBook'&&id.startsWith('tryModel'))show('wardrobe',i)
 else if(view==='huntBook'&&id.startsWith('huntPartMenu'))show('huntPrize')
 else if(view==='huntPrize'&&id==='huntBack')show('huntBook')
 else if(view==='huntPrize'&&id.startsWith('pickPrize')){huntPart=i;panel()}
 else if(view==='huntPrize'&&id.startsWith('pickSide')){huntHouse=i;panel()}
 else if(view==='huntPrize'&&id==='chooseInk')show('inkPrize')
 else if(view==='inkPrize'&&id.startsWith('addInk')){huntInk=i;show('huntPrize')}
 else if(view==='inkPrize'&&id==='noInk'){huntInk=-1;show('huntPrize')}
 else if(view==='huntPrize'&&id==='takePrize'){
  const e=claimBounty(huntLand,huntPart,huntHouse,huntInk)
  if(e){show('bag',hero.bag.indexOf(e));note(saveProblem?'存档失败，暂勿退出。请腾出空间，关面板后自动重试':titleOf(e)+' 已入包 · 魂石 +2')}
  else panel()
 }else return false
 return true
}
function lookAtModel(i){
 lookIndex=i
 const e=highModel(0,i)
 tier=e.t;fancy=e.realm
}


function inkPrize(){
 const w=hero.gear[0],land=huntLand,key=engravingKey(land),block=engravingBlock(land)
 const names=engravingTraits(land)
 const notes=['五秒回血 2% · 三件回 6%','五秒回蓝 5% · 三件回 12%','单体潮击 · 三件群攻六敌']
 const list=names.map((n,i)=>{
  const [name,desc]=n.split(' · '),active=w?.[key]===i
  return `<button class="btn ${active?'active':''}" id="addInk${i}" ${block||active?'disabled':''}>${name}${active?' · 当前':''}<small>${desc||notes[i]}</small>
   ${w&&land===5?'<small>'+statName(w)+' '+statRange({...w,style:i})+'</small>':''}</button>`
 }).join('')
 shell('五王加赏','本轮可免费改刻一次 · 只改手里这把武器',`
 <div class="huntChoice"><div><h3>自选${engravingName(land)}</h3>
 <div class="inkList">${list}</div>
 <p class="desc">选择后回到领奖页，点「改刻并领」才生效。原有${engravingName(land)}会被覆盖，强化、幸运和器魂保留。</p></div>
 <div class="pane center">${w?ico(iconOf(w)):''}<div>${gearLine(w)}</div></div></div>
 <div class="foot">${btn('noInk','不改刻，返回领奖')}<small class="gold">${block||'可提前卸下旧武器，换上要改刻的新武器再来。'}</small></div>`)
}

