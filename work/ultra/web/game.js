'use strict'
const saveKey='longsha-ultra-1.0',cap=60
// A rehearsal operates on a throwaway roster, never on a persistent slot.
let depthArchive=null
function storeRoster(record){
 if(!depthArchive)localStorage.setItem(saveKey,JSON.stringify(record))
}
const careerPrice=100000,scrollPrice=50000,ringRecovery=30
let hero,saveSlot=0,job=0,bots=[],mobs=[],pet,zone=zones[0],drops=[],fx=[],events=[],hazards=[],logs=[]
let aim=-1,target,goal,auto,pk,attacking,cast,upgrade,held,cd,keys={},move={x:0,y:0},time=0,tickAt=0,saveAt=0,fullTip=0
let saveProblem=false,saves={},view=null,showcase=null
const defaults={potion:true,sound:true,beams:true,recycle:true,simple:false,clearFight:true}
try{
 saves=JSON.parse(localStorage.getItem(saveKey),(k,v)=>k==='role'||k==='pixel'||k==='pickup'?undefined:v)||{}
}catch{saveProblem=true}
function persist(){
 if(!hero||inYard())return
 claimStocks()
 const s={pendingGoods:{...hero.pendingGoods},career:job,schools:hero.schools,ringLeft:Math.max(0,hero.ringReady-time)}
 for(const k of ['gear','bag','store','gold','xp','lv','kills','quests','pots','pref','best','pkKills','active','depth','frags','bossAt','autoSword','page','hot','pages','mastery','poisonMode','ore','mined','eliteAt','firstRing','reviveScrolls','lettersRead','grid','journey','smith','name','wearStep','rep','roaming','seals','forgive','bar','rules','known','manualMiss'])s[k]=hero[k]
 s.bots=bots.map(b=>b.resident&&!b.gear?null:({grace:b.grace||0,gear:b.gear,ally:b.ally,missingUntil:b.missingUntil||0,gen:b.gen,lv:b.lv,hunt:b.hunt}))
 // Store hints alongside the matching inventory snapshot, never on the
 // item itself (PK, fusion and the practice arena all reuse item objects).
 s.hints=[hero.bag,hero.store].map(pack=>pack.map(e=>hero.skippedLoot.has(e)?'skip':hero.freshLoot.has(e)?'new':''))
 s.pending=hero.unclaimed.slice()
 s.landing=[]
 for(const d of drops){
  if(d.e.reviveScroll){if(!d.claimed)s.landing.push({e:d.e});continue}
  if(!secureDrop(d))continue
  if(!d.kept&&!d.requested&&time-d.t<dropDwell(d)&&lootInReach(d))s.landing.push({e:d.e,beam:!!d.beam,focus:d.focus,owner:d.owner})
  else if(bankableDrop(d))s.pending.push(d.e)
 }
 saves[saveSlot]=s
 try{storeRoster(saves);saveProblem=false}catch{saveProblem=true}
}
function unit(name,model,x,y,max=100){
 return {name,model,x,y,hp:max,max,face:Math.PI/2,dir:1,walk:0,moving:false,strike:-10,ready:0,hurt:0,slow:0,stun:0,shield:0,poison:0,dead:0,armor:0,cool:0}
}
const careerOf=slot=>jobs[saves[slot]?.career]?saves[slot].career:slot
function changeCareer(next){
 if(view!=='career'||!hero.hp||!sanctuary()||runArea||!Number.isInteger(next)||!jobs[next]||next===job||hero.gold<careerPrice)return false
 persist()
 if(saveProblem){note('存档失败，未扣金币');return false}
 const s=saves[saveSlot]
 const schools={...s.schools,[job]:{known:s.known,manualMiss:s.manualMiss,mastery:s.mastery,page:s.page,hot:s.hot}}
 // The save slot belongs to a character, never to the destination class.
 const record={...s,schools,career:next,gold:s.gold-careerPrice}
 for(const k of ['known','manualMiss','mastery','page','hot'])delete record[k]
 Object.assign(record,schools[next])
 delete schools[next]
 try{storeRoster({...saves,[saveSlot]:record})}
 catch{note('存档失败，未扣金币');return false}
 saves[saveSlot]=record;hero=null;start(saveSlot)
 cue('gear');effect('rise',hero,'#ffdd66',1,76);note('已转为'+jobs[job]+' · 金币 −'+careerPrice)
 return true
}
function start(slot){
 if(hero)persist()
 saveSlot=slot
 const j=careerOf(slot)
 drops=[]
 autoPlayer=null;runArea=null;defense=null;job=j;time=tickAt=saveAt=fullTip=0;logs=[];upgrade=pet=null
 const s=saves[slot]||{}
 hero=Object.assign(unit(heroNames[j],j,768,432),{
  gear:slots.map((_,i)=>i<2?item(i,0,0):null),bag:[],store:[],gold:1200,lv:80,xp:0,kills:0,
  quests:{},pots:[60,50,18,150,50,50],best:0,pkKills:0,active:1,depth:1,frags:0,bossAt:{},page:0,hot:[0,1,2,3,...skillSets[j].map((_,i)=>i).filter(i=>i>=4&&!isPassive(i)).slice(0,4)],pages:0,mastery:skillSets[j].map(()=>0),poisonMode:0,ore:0,mined:{},eliteAt:{},firstRing:{},ringReady:0,reviveScrolls:0,grid:true
 },s,{pref:{...defaults,...s.pref},autoSword:swordOptions.map((_,i)=>s.autoSword?.[i]??true)})
 // Characters already past a threshold get the unread letter once, too.
 hero.lettersRead??=0
 hero.riseNotice=unreadChapter()
 hero.ringReady=clamp(s.ringLeft??((s.rebirthAt||0)-Date.now())/1000,0,ringRecovery)
 if(!validPlayerName(hero.name))hero.name=heroNames[j]
 if(typeof selectedMap!=='undefined')selectedMap=hero.active
 chosenFair=0;fairDifficulty=0;settingsPage=0;changeSlot=0
 loadControls();initManuals(s);initSmith();hero.outlaw=0;hero.rep??=0;hero.roaming??=true;hero.seals??={}
 hero.journey={...newJourney(),...s.journey};initOath();initSky();initRiver();initMarch();initProgress();fieldStory()
 while(hero.hot.length<8)hero.hot.push(-1)
 statLine(hero)
 hero.pendingGoods={...s.pendingGoods}
 hero.unclaimed=(s.pending||[]).slice();hero.freshLoot=new WeakSet();hero.skippedLoot=new WeakSet()
 for(const [i,pack] of [hero.bag,hero.store].entries())pack.forEach((e,k)=>{
  const state=s.hints?.[i]?.[k]
  if(state==='new')hero.freshLoot.add(e)
  if(state==='skip')hero.skippedLoot.add(e)
 })
 // Old saves could hold 60 equipment pieces in addition to materials.
 // Preserve the overflow in storage or pending loot without selling it.
 const overflow=hero.bag.splice(gearCapacity()),moved=overflow.length
 if(overflow.length){
  hero.store.push(...overflow.splice(0,cap-hero.store.length))
  hero.unclaimed.unshift(...overflow)
 }
 claimStocks()
 for(const d of s.landing||[])if(!collect(d,true))hero.unclaimed.push(d.e)
 bots=players.map(([name,model,x,y],id)=>{
  const old=s.bots?.[id],gen=old?.gen??[1,2,3,6,5,4][id]
  const b=Object.assign(unit(name,model,x,y),{id,bot:true,gen,lv:80+gen*10,ally:!!old?.ally,gear:old?.gear??fullGear(gen),missingUntil:old?.missingUntil||0})
  b.grace=old?.grace||0;loadHunter(b,old);statLine(b);return b
 })
 for(let i=0;i<townPopulation;i++)bots.push(makeRegular(i,s.bots?.[i+players.length]))
 addChallengers(s.bots)
 cd=skillSets[j].map(()=>0);travel(0)
 if(saveProblem)note('存储不可用，进度可能丢失')
 else if(moved)note('物品已占背包格，'+moved+' 件装备已转仓或待领')
}
function log(str,c='#fff0c8'){logs.push([str,c]);if(logs.length>60)logs.shift()}
function delay(s,f){events.push({at:time+s,f})}
function effect(type,pos,color,life=.45,r=68,more={}){
 fx.push({type,x:pos.x,y:pos.y,color,t:time,life,r,...more})
}
function label(o,str,color='#fff4c2',strong=false){
 const good=str.startsWith('+'),lane=good?1:str.includes('毒')?2:0
 o.floatSeq=(o.floatSeq||0)+1
 effect('text',{x:o.x+(good?53:lane===2?-52:o===hero?-36:rand(23)-11),y:o.y-(o.boss?96:58)-(o.floatSeq%3)*14},color,.85,0,{str,strong})
}
function talk(b,str){
 b.say=str;b.until=time+3.5
 log(b.name+'：'+str,b.ally?'#55ebff':'#ffe481')
}
function quest(i=zone.id){return hero.quests[i]||(hero.quests[i]={small:0,big:0,claim:false,secret:0})}
const bountyXp=z=>Math.round(needXp(Math.min(299,z.lv))*.36)
function claim(i){
 const q=quest(i),z=zones[i]
 if(q.claim||q.small<5||!q.big)return
 q.claim=true
 hero.gold+=z.rank*350+650;grantStock('crystal',z.rank+2)
 if(hero.lv<300)grantXp(bountyXp(z))
 else if(z.lv>=246)winExpedition(z.land>=4?20:6)
 grantStock('pot0',15);grantStock('pot1',12)
 hero.active=rankedAreas.find(z=>!lockedLand(z)&&!quest(z.id).claim)?.id||20
 persist();note('悬赏已领 · 玄晶 ×'+(z.rank+2)+'  金币 +'+(z.rank*350+650))
}
function unreadChapter(){
 return hero.lv>=300&&!(hero.lettersRead&2)?300:hero.lv>=200&&!(hero.lettersRead&1)?200:0
}
function grantLevels(n){
 let amount=0
 for(let i=0;i<n&&hero.lv+i<300;i++)amount+=needXp(hero.lv+i)
 grantXp(amount)
}
function grantXp(x){
 if(levelBlocked(hero.lv))return
 hero.xp+=Math.floor(x)
 let old=hero.lv
 while(!levelBlocked(hero.lv)&&hero.xp>=needXp(hero.lv)){hero.xp-=needXp(hero.lv);hero.lv++}
 if(levelBlocked(hero.lv))hero.xp=0
 if(hero.lv!==old){
  if(!inYard()&&(old<200&&hero.lv>=200||old<300&&hero.lv===300)){
   hero.riseNotice=unreadChapter()
   log('【闻灯来信】'+(hero.lv>=300?'归墟天外 · 鲸骨里的钟声':'未知之地 · 逆流的鱼灯')+'，点主线拆信。','#ffdf8a')
  }
  for(const [lv,title] of [[450,'残烛夜渡'],[500,'天门逆命']])if(old<lv&&hero.lv>=lv){
   log('【天门后记】'+title+' · 活动 → 天外征途','#ffdf8a')
   note('达到 '+lv+' 级 · 天外征途新挑战「'+title+'」')
  }
  if(pet?.hp)pet.lv=hero.lv
  statLine(hero);heal(hero,hero.max*.23);hero.mp=hero.mpMax
  effect('rise',hero,'#ffe349',1,62);label({x:hero.x,y:hero.y-94},'升至 '+hero.lv+' 级','#ffe874',true)
 }
}
function keepIn(o){
 const p=freeSpot(o,o)
 o.x=p.x;o.y=p.y;return o
}
function place(o,x,y){
 Object.assign(o,{shield:0,poison:0,red:0,hide:0,stun:0,slow:0,hp:o.max,dead:0,walk:0,moving:false,ready:time,enemy:false,strike:-10,until:0,face:Math.PI/2,path:null,tryAt:0,blocked:0})
 return relocate(o,{x,y})
}
const boons=[
 ['破军','攻击提高 15%',24],['长生','生命上限提高 20%',32],['饮血','吸血增加 2 个百分点',16]
]
function descend(i){
 if(zone.id!==20||!hero.cleared||!boons[i])return
 hero.boons[i]++;hero.depth++;hero.bossAt[20]=0
 travel(20,2)
}
function travel(id,l=0,back='',activity=null){
 if(inYard()&&!activity?.yard)return leaveYard()
 if(l===groundLayer&&(!groundNames[id]||activity))return false
 if(id&&lockedLand(zones[id])){note(lockedLand(zones[id]));return false}
 for(const b of bots)closePact(b)
 stopDuel();hero.audioAt=0;runArea=activity;defense=null;hero.chillReady=hero.wound=0;hero.momentum=hero.strokeAt=hero.tideAt=hero.familyAt=0
 for(const d of drops)if(secureDrop(d)&&!collect(d,true)&&bankableDrop(d))hero.unclaimed.push(d.e)
 claimStocks()
 while(hero.unclaimed.length&&(bagFree()||hero.store.length<cap)){
  const e=hero.unclaimed.shift(),pack=bagFree()?hero.bag:hero.store
  hero.freshLoot.add(e);pack.push(e)
 }
 const hp=hero.hp,restore=!id||id===20&&hero.cleared
 hero.queuedStep=null;endDuelOrder();hero.scoutAt=0;zone=zones[id];aim=-1;target=goal=null;auto=pk=attacking=held=false;cast=-1;move={x:0,y:0};keys={}
 mobs=[];drops=[];events=[];fx=[];hazards=[]
 if(runArea||id!==20||!hero.boons){hero.depth=1;hero.boons=[0,0,0]}
 hero.cleared=false;statLine(hero);nextUpgrade()
 buildField(zone,l)
 const start=point(back)||field[back]||field.entry
 place(hero,start.x,start.y)
 if(restore){
  hero.mp=hero.mpMax
  for(const [i,min] of [8,5].entries())if(canStack('pot'+i))hero.pots[i]=Math.max(min,hero.pots[i])
 }
 else hero.hp=Math.min(hp,hero.max)
 hero.mp=hero.mp??hero.mpMax
 if(pet?.hp){const hp=pet.hp;pet.lv=hero.lv;place(pet,hero.x-104,hero.y-12);pet.hp=hp;pet.hold=false}
 stationHunters();refreshCompanions()
 if(id){
  populate();fieldNews(zone)
  if(!inYard()&&hero.lv+18<zone.lv)note('危险区域 · 推荐 '+zone.lv+' 级，回城卷可立即脱离')
  if(id===20&&!runArea)log('深渊第 '+hero.depth+' 层 · 击败修罗后继续深入。','#ff91fc')
 }else{
  townSetup()
  log('【龙沙城】左下按住拖动 · 过光幕可交战。','#66ff8a')
  log('【无旗社】'+storyNotice(),'#fcde9b')
  if(hero.journey.escrow)log('【天关】有未领封赏，打开活动 → 闯天关。','#ffca60')
  log('【悬赏】'+zones[hero.active].name+' · 点任务。','#ffd561')
 }
 field.inside=field.points.find(s=>isPassage(s)&&tiles(hero,s)<=1)
 closePanel();showGearChanges();hud();persist()
}
function bossDelay(id){return Math.max(0,Math.ceil(((hero.bossAt[id]||0)-Date.now())/1000))}
function spawn(i,x,y,boss=false,secret=false,summon=false,z=zone){
 const n=z.rank,depth=z.id===20&&!runArea?1+(hero.depth-1)*.18+Math.max(0,hero.depth-5)**2*.012:1
 const model=secret?'asura':boss?z.model:z.adds[i%z.adds.length]
 const p=(83+n*18+n**1.65*7)*depth
 const name=secret?'隐·赤瞳修罗':boss?z.boss:lore[z.id]?.[i%z.adds.length+1]||mobNames[model]
 const pressure=clamp((n-4)/14,0,1)
 const hp=Math.round(p*(boss?1.12+pressure*.82:1+pressure*.18)*(boss?secret?37+n*.55:14+n*.98:z.id===11||z.kind==='blade'?4.8:summon?1.1:2.35+Math.min(1.6,n*.10)+rand(60)/100))
 const m=Object.assign(unit(name,model,x,y,hp),{
  region:z.id,boss,secret,summon,index:i,mob:true,atk:Math.round((39+n*11+n*n*1.05)*(boss?1.52+.52*pressure:z.id===11||z.kind==='blade'?1.3:.7+.25*pressure)*depth),
  lv:frontLevel(z,boss),armor:boss?.12:.035,def:Math.ceil(p*(boss?.075:.035)),res:Math.ceil(p*(boss?.058:.025)),pattern:secret?['火雨','天雷','突袭']:z.pattern,
  cool:time+1,turn:0,awake:false,gen:secret?11:z.t
 })
 creatureTraits(m)
 if(boss&&(!runArea||layer===5))fortifyLord(m,z)
 relocate(m,m);m.home={x:m.x,y:m.y};mobs.push(m)
 return m
}
function spawnBoss(){
 if(field.wild)setNest()
 const m=fieldFoe(0,field.boss.x,field.boss.y,'boss')
 if(field.wild)m.wildLord=true
 return m
}
function summonPet(model='pet',name=model==='pet'?'火麒麟':'召唤骷髅',charm=false){
 if(pet)unclaim(pet)
 pet=Object.assign(unit(name,model,hero.x-98,hero.y-29),{pet:true,lv:hero.lv,hold:false,untilCharm:charm?time+90:0})
 pet.hp=pet.max=Math.round(hero.max*(charm?.64:model==='pet'?.85:.57))
 pet.atk=hero.atk*(model==='pet'?.62:.46)
 relocate(pet,pet);effect('rise',pet,'#ffb425',.65,46)
}
function join(b){
 if(inMarch()&&runArea.i>=4)return note('先离开挑战再调整队伍')
 if(inFair()&&fairMode()==='duel')return note('单挑期间无法组队')
 if(!b?.ally&&bots.filter(a=>a.ally).length>=6)return note('队伍已满，最多七人')
 if(!b||b.hp<=0||b.missingUntil>Date.now())return note('对方正在复活')
 const locked=teamLock(b);if(locked)return note(locked)
 prepareRegular(b)
 if(b.ally){b.ally=false;enterHunter(b,runArea||b.resident?0:zone.id,runArea||b.resident?0:layer,30);if(runArea||zone.id&&b.resident){unclaim(b);b.present=false}talk(b,'先散了，下次再刷。')}
 else{
  b.ally=true;b.enemy=false;b.poison=b.red=0;b.huntTarget=null
  if(!b.present)placeHunter(b)
  if(target===b)stopAttack()
  talk(b,pick(['进组了，跟你走。','来了，先打哪只？','拉稳，我帮你清怪。']))
 }
 refreshCompanions();persist()
}
function chat(str){
 str=str.trim().slice(0,48)
 if(!str)return
 log(hero.name+'：'+str,'#fff')
 const b=bots.find(b=>b.ally&&b.hp>0)||nearest(bots.filter(a=>a.present))
 if(!b)return
 let reply=pick(['我在。','组上一起打？','先看看背包还有没有空位。','别跑远，我在这边。'])
 if(/组|队|一起/.test(str))reply=b.ally?'已经在队里了。':'点我的名字，邀我进队。'
 else if(/boss|首领|在哪|怎么走|地图/i.test(str))reply=zone.id?zone.boss+(wildType(zone.id)?' 在野外，点小地图红标。':' 在红门里，点小地图找路。'):'找传送老兵，先去'+zones[hero.active].name+'。'
 else if(/装备|掉|爆|刀|武器/.test(str))reply=zone.id?'这里能出'+dropTierName(zone,calcTier(zone))+'，首杀记得捡。':'城里铸剑师可以强化装备。'
 else if(/你好|在吗|嗨|早|晚安/.test(str))reply='在呢，'+hero.name+'。'
 else if(/打架|单挑|pk/i.test(str))reply='到安全区外，过界就能打。'
 else if(/血|奶|药/.test(str))reply='留好红药，别硬吃首领的招。'
 delay(.7,()=>{if(b.hp>0)talk(b,reply)})
}
function grade(e,j){
 if(!e)return 0
 const ranges=itemStats(e,j)
 const score=([low,high])=>low*.45+high*.55
 return score(ranges[j])+score(ranges[3])*.62+score(ranges[4])*.38
}
function worthKeeping(e,a=gearAssessment(e)){
 if(e.book!=null)return true
 const old=hero.gear[a.slot]
 if(crossesSet(e,usable(old),true))return true
 return a.gain||!old||(highIndex(e)>=0||highIndex(old)>=0?gearLevel(e)>gearLevel(old):e.t>old.t)||grade(e,job)>grade(old,job)
}
function crossesSet(old,e,gain=false){
 if(!usable(old)||!old.house)return false
 return ['house','realm'].some(k=>{
  if(!old[k]||old[k]===e?.[k])return false
  const count=hero.gear.filter(a=>usable(a)?.[k]===old[k]).length
  return (k==='house'?[3,6,9]:[4,6]).includes(count+Number(gain))
 })
}
// Protect effects which cannot be priced by the character sheet.
function swapRisk(e,old){
 if(!old)return ''
 if(old.lock)return '身上装备已锁定'
 if(crossesSet(old,e))return '会拆散套装'
 if(old.trialEdge)return '身上武器待试刀'
 if(old.edge)return '身上武器已锻炼'
 if(old.relic)return '身上装备为地区专属'
 if(old.crown!=null||old.ring!=null&&e.ring!==old.ring)return '会替换特殊效果'
 if(old.tide!=null&&old.tide!==e.tide||old.soul!=null&&e.soul!==old.soul)return '会更换潮纹或器魂'
 if(old.realm>=4&&!(e.realm>=old.realm))return '会降低套系'
 return ''
}
// "gain" is deliberately broad for pickup and salvage protection.
// A recommendation ("auto") must independently pass the whole-loadout test.
function upgradeRisk(e,old,after,power,changes){
 const guard=swapRisk(e,old)
 if(guard)return guard
 if(power<=0)return power<0?'战力下降':'战力持平'
 if(!usable(old))return ''
 const [lo,hi]=hero.stats[job],[nextLo,nextHi]=after.stats[job]
 const falls=nextLo<lo||nextHi<hi
 const current=attackRating(hero),next=attackRating(after)
 if(next<current-1e-6)return '预计输出下降'
 if(after.luck<hero.luck&&(hero.luck===9||next<current*1.01))return '会损失幸运'
 if(falls&&nextLo<=lo&&nextHi<=hi&&gearLevel(e)<gearLevel(old))return attrNames[job]+'不及身上装备'
 if(falls&&hi+lo-nextLo-nextHi>(hi+lo)*.03)return attrNames[job]+'降幅过大'
 if(after.max<hero.max||[3,4].some(i=>after.stats[i][0]+after.stats[i][1]<hero.stats[i][0]+hero.stats[i][1]))return '气血或防御下降'
 if(after.drain<hero.drain-.005)return '吸血下降'
 if(changes.some(d=>d.amount<0)&&power<Math.max(8,hero.power*.003))return '提升太小，保留原装'
 return ''
}
function gearAssessment(e){
 if(!e||e.book!=null||e.reviveScroll)return {slot:e?.s,gain:false,auto:false,changes:[],power:0}
 const before=sheetValues(hero)
 let best
 // Paired slots can differ in sets, special effects and locks. Compare both
 // legal replacements and use the same slot for preview and equip.
 for(const slot of orderedSlots(hero,e)){
  const after=previewGear(e,slot),power=after.power-hero.power
  const changes=gearDifference(before,sheetValues(after))
  const gain=!e.copper&&!!usable(e)&&changes.some(d=>d.amount>0)
  const risk=gain?upgradeRisk(e,hero.gear[slot],after,power,changes):''
  const result={slot,gain,auto:gain&&!risk,risk,changes,power,mean:meanMain(after)}
  // Keep the first (free, weaker) hand for manual decisions. A gain
  // against a locked hand only counts for salvage protection.
  if(!best||result.auto&&(!best.auto||power>best.power))best=result
  else if(gain)best.gain=true
 }
 return best
}
const better=e=>gearAssessment(e).auto
// Read the resolved character sheet, so set thresholds, relics and stat
// caps count exactly once. HP lost to damage is never an equipment change.
function sheetValues(o){
 const pct=n=>Number((n*100).toFixed(1))
 const values={'气血上限':o.max}
 for(const i of new Set([o.model,0,1,2,3,4])){
  const [lo,hi]=o.stats[i]
  values[attrNames[i]+'下限']=lo
  values[attrNames[i]+'上限']=hi
 }
 return {...values,'幸运':o.luck,'暴击':pct(o.crit),'吸血':pct(o.drain),'命中':pct(Math.min(1,o.accuracy)),'战力':o.power}
}
function gearDifference(old,next){
 const changes=[]
 for(const [name,value] of Object.entries(next)){
  const amount=Number((value-old[name]).toFixed(1))
  if(amount)changes.push({name,amount,unit:['暴击','吸血','命中'].includes(name)?'%':''})
 }
 return changes
}
function previewGear(e,slot=eqSlot(hero,e)){
 const copy={...hero,gear:hero.gear.slice()}
 copy.gear[slot]={...e,s:slot}
 statLine(copy)
 return copy
}
function updateGearStats(old=sheetValues(hero)){
 statLine(hero)
 showGearChanges(gearDifference(old,sheetValues(hero)))
}
function equip(e){
 const pack=hero.bag.includes(e)?hero.bag:hero.store,i=pack.indexOf(e)
 if(i<0||e.book!=null)return
 const s=eqSlot(hero,e),old=hero.gear[s]
 // Swap in place, even when the newly collected piece overflowed to storage.
 if(old)pack[i]=old
 else pack.splice(i,1)
 hero.freshLoot.delete(e)
 e.s=s;hero.gear[s]=e
 updateGearStats();nextUpgrade()
 cue('gear');effect('rise',hero,shine[e.t],.8,45);persist()
}
// Small, strictly positive upgrades are available in the bag without
// interrupting combat. A missing or broken item always deserves a prompt.
function meritsOffer(e,a){
 return a.auto&&(!usable(hero.gear[a.slot])||a.power>=Math.max(3,hero.power*.001))
}
function nextUpgrade(incoming){
 const list=incoming?[incoming,upgrade]:hero.bag.concat(hero.store.filter(e=>hero.freshLoot.has(e)))
 let rank=0,score=-Infinity
 upgrade=null
 for(const e of list){
  if(!e||isUtility(e)||hero.skippedLoot.has(e))continue
  const a=gearAssessment(e)
  if(!meritsOffer(e,a))continue
  const priority=hero.freshLoot.has(e)?2:1
  const power=a.power
  if(priority&&(priority>rank||priority===rank&&power>score)){
   rank=priority;score=power;upgrade=e
  }
 }
}
function offerLoot(e){
 if(isUtility(e))return
 hero.freshLoot.add(e);nextUpgrade(e)
}
function skipUpgrade(){
 if(upgrade)hero.skippedLoot.add(upgrade)
 nextUpgrade();persist()
}
function wearBest(){
 const before=sheetValues(hero)
 let n=0,previous
 // Recheck set thresholds after each swap. Power strictly increases,
 // so the same two weapons cannot be recommended back and forth.
 do{
  previous=n
  for(const e of hero.bag.filter(e=>!isUtility(e)).sort((a,b)=>value(b)-value(a))){
   const result=gearAssessment(e)
   if(!result.auto)continue
   const s=result.slot,old=hero.gear[s]
   hero.bag.splice(hero.bag.indexOf(e),1)
   if(old)hero.bag.push(old)
   hero.freshLoot.delete(e);e.s=s;hero.gear[s]=e;n++
   statLine(hero)
  }
 }while(n>previous)
 if(!n)return note('没有可提升的装备')
 updateGearStats(before);nextUpgrade();persist()
 effect('rise',hero,'#ffc237',.84,52);cue('gear')
 log('已穿戴 '+n+' 件更强装备','#ffda78')
}
// Pickup, the bag and the rules preview must agree. A high roll by itself
// does not tell us whether this piece is useful to its current wearer.
function spareStyle(e){
 // Keep the best example of each weapon trait in each set. Even a weak
 // blade can add accuracy or luck, so compare like for like, including ties.
 const first=hero.bag.indexOf(e),v=value(e)
 return hero.bag.some((b,i)=>b!==e&&b.s===e.s&&b.style===e.style&&b.house===e.house&&b.realm===e.realm&&
  !b.relic&&b.soul==null&&b.tide==null&&b.crown==null&&usable(b)&&!b.trialEdge&&
  (value(b)>v||value(b)===v&&(first<0||i<first)))
}
// The backpack is one 60-cell grid. Equipment and books are unique, and
// each nonempty resource counter occupies exactly one cell. Never copy a
// stack into the equipment array, where a forge or recycler could take it.
const stockKinds={
 ...companionStocks,
 pages:['技能残卷',15,h=>h,'pages'],revive:['复活卷轴',21,h=>h,'reviveScrolls'],
 oil:['祝福油',139,h=>h.smith,'oil'],ore:['黑铁矿',121,h=>h,'ore'],
 crystal:['玄晶',14,h=>h,'frags'],soul:['魂石',137,h=>h.journey,'stones'],
 dust:['星砂',140,h=>h.journey.sky,'dust'],token:['会馆行令',129,h=>h.journey,'tokens'],
 ticket:['天关灵符',128,h=>h.journey,'tickets'],map:['藏宝图',130,h=>h.journey,'maps'],
 ...Object.fromEntries(supplies.map((name,i)=>['pot'+i,[name,supplyIcons[i],h=>h.pots,i]]))
}
const stockKeys=Object.keys(stockKinds)
function stockCount(key){
 const [,,owner,field]=stockKinds[key]
 return owner(hero)[field]||0
}
function bagGoods(){
 return stockKeys.filter(k=>!companionStocks[k]||hero.lv>=400||stockCount(k)).map(key=>[key,stockKinds[key][0],stockCount(key),stockKinds[key][1]])
}
const gearCapacity=()=>cap-packedSigns().length-stockKeys.reduce((n,key)=>n+Number(stockCount(key)>0),0)
const bagFree=()=>Math.max(0,gearCapacity()-hero.bag.length)
const canStack=key=>stockCount(key)>0||bagFree()>0
function creditStock(key,amount){
 if(key==='ore'){
  for(const purity of amount)hero.smith.purities.push(purity)
  hero.ore=hero.smith.purities.length
 }else{
  const [,,owner,field]=stockKinds[key]
  owner(hero)[field]=stockCount(key)+amount
 }
}
// Store rewards that cannot open a stack separately from usable quantities.
// Death can spend exactly one waiting scroll. No other waiting resource
// can be consumed before opening a cell, and ore keeps its purities.
const availableScrolls=()=>hero.reviveScrolls+(hero.pendingGoods.revive||0)
const canDeposit=key=>['pot3','pot4','pot5'].includes(key)||!!companionStocks[key]
const storedStock=key=>hero.journey.depot?.[key]||0
function transferStock(key){
 if(inYard()||runArea||!canDeposit(key)||!hero.hp)return false
 const depot=hero.journey.depot??={},n=stockCount(key)
 if(!n&&!hero.pendingGoods[key]){
  if(!depot[key]||!canStack(key))return false
  creditStock(key,depot[key]);delete depot[key]
 }else{
  const [,,owner,field]=stockKinds[key]
  depot[key]=(depot[key]||0)+n+(hero.pendingGoods[key]||0)
  owner(hero)[field]=0;delete hero.pendingGoods[key]
 }
 persist();cue('gear');return true
}
function grantStock(key,amount=1){
 if(key==='ore'?!amount.length:!amount)return true
 if(canStack(key)){creditStock(key,amount);return true}
 const pending=hero.pendingGoods
 if(!pending[key])log('背包已满 · '+stockKinds[key][0]+' 待领，腾格自动补入','#ffcd74')
 if(key==='ore')(pending.ore??=[]).push(...amount)
 else pending[key]=(pending[key]||0)+amount
 return false
}
function claimStocks(){
 if(stars().waiting)for(let i=0;i<12&&bagFree();i++){
  if(signWaiting(i))stars().waiting&=~(1<<i)
 }
 for(const key of Object.keys(hero.pendingGoods)){
  if(!stockKinds[key]||!canStack(key))continue
  creditStock(key,hero.pendingGoods[key])
  delete hero.pendingGoods[key]
  log('补领入包 · '+stockKinds[key][0],'#8bf58e')
 }
}
function roomForPurchase(key){
 if(key?canStack(key):bagFree()>0)return true
 note('背包已满 · 请先腾出一格')
 return false
}
const isUtility=e=>e.book!=null||e.copper||e.reviveScroll
function protectedGear(e,automatic=false){
 if(e.lock)return '已锁定'
 if(e.book!=null)return '秘籍'
 if(e.reviveScroll)return '复活卷轴'
 if(e.trialEdge)return '武器待试刀'
 if(e.relic)return '地区专属'
 if(e.ring!=null||e.crown!=null)return '特戒或王兵'
 if(e.soul!=null||e.tide!=null)return '器魂或潮纹'
 if(e.plus||e.luck||e.edge)return '强化、幸运或炼刀'
 if(e.copper)return '祭炼铜戒'
 if(highIndex(e)>=0&&madeBySmith(e))return '合成装备'
 if(e.realm&&e.t>=10&&(!automatic||gearLevel(e)>=390))return gearLevel(e)+' 级珍品'
 return ''
}
// Keep the best candidate per slot for a set breakpoint, including two
// copies for paired slots. Never resolve a tie by consuming every copy.
function spareSetPiece(e,old){
 if(e.realm||e.style!=null||!crossesSet(e,old,true))return false
 const slots=orderedSlots(hero,e)
 if(slots.some(i=>!usable(hero.gear[i])||e.t+2>hero.gear[i].t||grade(e,job)>=grade(hero.gear[i],job)))return false
 const first=hero.bag.indexOf(e),v=value(e)
 let better=0
 for(const [i,b] of hero.bag.entries()){
  if(b===e||!slots.includes(b.s)||b.house!==e.house||b.realm||b.style!=null||!usable(b)||protectedGear(b))continue
  if((value(b)>v||value(b)===v&&(first===-1||i<first))&&++better>=slots.length)return true
 }
 return false
}
// Check both matching hands, even when an equipped hand is locked.
const belowEquipped=e=>orderedSlots(hero,e).every(s=>usable(hero.gear[s])&&gearLevel(e)<gearLevel(hero.gear[s]))
function scrapProtection(e,a){
 const reason=protectedGear(e)
 if(reason)return reason
 if(!usable(e))return '待修理'
 if(hero.rules.reserve&&fuseBase(e))return '保留合成材料已开启'
 if(keepForFusion(e))return '留同款三合一'
 a??=gearAssessment(e)
 if(e.origin!=null){
  if(!belowEquipped(e))return '散人掉装 · 未低于同部位'
  if(a.gain||crossesSet(e,hero.gear[a.slot],true))return '散人掉装 · 属性或套装提升'
 }
 const old=hero.gear[a.slot]
 if(!usable(old))return '该部位未穿戴或已损坏'
 const level=gearLevel(e),wornLevel=gearLevel(old)
 if(e.style!=null&&(!hero.rules.scrapStyle||level>=wornLevel))return '特性武器'
 if(e.roll>=18){
  const mode=hero.rules.scrapRare
  if(!mode||level>wornLevel||mode===1&&level===wornLevel)return '极品保留规则'
 }
 if(!worthKeeping(e,a)||e.style!=null&&spareStyle(e)||spareSetPiece(e,old))return ''
 return crossesSet(e,old,true)?'可激活套装':a.auto?'有直接提升':a.gain?'部分属性有提升':'档次或基础属性更高'
}
const safeScrap=e=>!scrapProtection(e)
// Manual recommendations use the same criteria even with auto pickup
// recycling off. The final selection always belongs to the player.
const autoScrap=e=>hero.pref.recycle&&matchesRecycleRules(e)
const suggestedScrap=()=>scrapTotals(new Set(hero.bag.filter(matchesRecycleRules)))
function matchesRecycleRules(e){
 if(inYard()||isUtility(e)||protectedGear(e,true)||e.origin!=null)return false
 if(hero.rules.byLevel===false)return safeScrap(e)
 if(gearLevel(e)>=hero.lv-50||gearLevel(e)>=390||!usable(e)||e.style!=null&&!hero.rules.scrapStyle)return false
 if(hero.rules.reserve&&fuseBase(e)||keepForFusion(e)||!belowEquipped(e))return false
 const a=gearAssessment(e)
 if(a.auto||a.gain||crossesSet(e,hero.gear[a.slot],true))return false
 return !!hero.rules.scrapRare||e.roll<18
}
const scrapFrags=e=>e.t>=2?Math.ceil(combatTier(e)/3):0
function payScrap(e){hero.gold+=salvage(e);grantStock('crystal',scrapFrags(e))}
function scrapTotals(items){
 let gold=0,frags=0,rare=0
 for(const e of items){
  gold+=salvage(e);frags+=scrapFrags(e)
  if(e.roll>=18)rare++
 }
 return {items,count:items.size,rare,gold,frags}
}
function recyclePlan(assessments){
 return scrapTotals(new Set(hero.bag.filter((e,i)=>!scrapProtection(e,assessments?.[i]))))
}
// This opt-in list deliberately uses the item's displayed level, independent
// of the automatic filter. A locked item must be unlocked in the bag first.
const clearLevels=[100,150,200,250,300,340,380,400]
function clearList(limit){
 if(inYard()||!clearLevels.includes(limit))return []
 return hero.bag.flatMap((e,i)=>{
  if(isUtility(e)||gearLevel(e)>limit)return []
  const a=gearAssessment(e),blocked=!!(e.lock||e.trialEdge)
  const lower=belowEquipped(e)
  const ordinary=!protectedGear(e)&&e.style==null&&!keepForFusion(e)&&usable(e)&&lower&&!a.auto
  const protection=scrapProtection(e,a)
  const checked=!!ordinary&&!a.gain&&!protection
  return [{e,i,reason:protection||'可直接回收',blocked,ordinary,checked}]
 })
}
function clearByLevel(limit,chosen,stamp){
 if(inYard()||!chosen?.size||stamp!==JSON.stringify([...chosen]))return 0
 const available=new Set(clearList(limit).filter(row=>!row.blocked&&chosen.has(row.e)).map(row=>row.e))
 if(available.size!==chosen.size)return 0
 return redeemScrap(scrapTotals(available))
}
// One-tap protects these pieces. Level-based recycling can apply on pickup.
// Only offer inferior, unmodified pieces after both hands are checked.
function surplusItems(){
 return hero.bag.filter(e=>{
  if(e.t!==10||!(e.realm>=4)||madeBySmith(e)||e.style!=null||e.origin!=null||keepRare({e})||
     e.copper||!usable(e)||keepForFusion(e)||hero.rules.reserve&&fuseBase(e))return false
  if(!hero.rules.scrapRare&&e.roll>=18)return false
  if(!orderedSlots(hero,e).every(i=>{
   const worn=hero.gear[i]
   return usable(worn)&&gearLevel(worn)>gearLevel(e)&&worn.realm>=e.realm
  }))return false
  if(worthKeeping(e))return false
  // Preserve an alternate faction loadout. Its last copy is never surplus.
  return orderedSlots(hero,e).every(i=>hero.gear[i].house===e.house)||
   hero.bag.some((b,i)=>b!==e&&b.realm===e.realm&&b.house===e.house&&
    b.s===e.s&&b.t===e.t&&usable(b)&&(b.roll>e.roll||b.roll===e.roll&&i<hero.bag.indexOf(e)))
 })
}
function reclaimSurplus(chosen){
 if(inYard())return 0
 const take=new Set(surplusItems().filter(e=>chosen.has(e)))
 for(const e of take)payScrap(e)
 hero.bag=hero.bag.filter(e=>!take.has(e))
 nextUpgrade();persist()
 return take.size
}
function recycle(){
 return redeemScrap(recyclePlan())
}
function redeemScrap({items,count,rare,gold,frags}){
 if(!count||inYard()){note('没有可直接回收的装备 · 请手动勾选');return 0}
 hero.bag=hero.bag.filter(e=>!items.has(e))
 hero.gold+=gold;grantStock('crystal',frags)
 nextUpgrade();persist()
 const msg='回收 '+count+' 件'+(rare?'（含极品 '+rare+' 件）':'')+'　金币 +'+gold+'　玄晶 +'+frags
 note(msg);log(msg,'#ffdb82')
 return count
}
function forge(e){
 if(!e||e.plus>=9||e.trialEdge)return
 const c=forgeCost(e),n=Math.ceil((e.plus+1)/3)
 if(hero.gold<c||hero.frags<n)return note('材料不足，击杀首领或回收三代以上装备可得玄晶')
 hero.gold-=c;hero.frags-=n;e.plus++
 updateGearStats();nextUpgrade();persist();cue('gear');note(titleOf(e)+'  强化成功')
}
function dropAt(o,e,index,total,owner,focus=false){
 if(zone.id&&!owner&&!o.bot&&(!runArea||layer===5))imprint(e,runArea?zones[20]:zone,o)
 e.source??=owner||areaName()+' · '+o.name
 const a=(index-(total-1)/2)*Math.min(.88,TAU/total)+Math.PI/2,d=keepIn({x:o.x+Math.cos(a)*69,y:o.y+Math.sin(a)*57})
 const dim=!focus&&!owner&&e.origin==null&&autoScrap(e)
 drops.push({...d,e,t:time,owner,focus,dim,fell:square(o),beam:e.tide!=null||e.t>=2||e.roll>=18||owner||gearAssessment(e).gain})
}
function collect(d,quiet=false,manual=false){
 const e=d.e
 if(e.reviveScroll){
  if(d.claimed)return true
  d.claimed=true
  if(!grantStock('revive')){if(!quiet)note('背包已满 · 复活卷轴待领');return true}
  if(!quiet){label(hero,'复活卷轴 +1','#ffdf67',true);log('拾得复活卷轴 · 持有 '+hero.reviveScrolls+' 张','#ffdf67');cue('drop')}
  return true
 }
 // Show freshly won PK gear to the player first, including after reloading a drop.
 if(!manual&&!d.focus&&!d.requested&&!d.kept&&!d.exhibit&&!d.owner&&e.origin==null&&autoScrap(e)){
  payScrap(e)
  if(!quiet)log('回收 '+titleOf(e)+(e.roll>=18?'【极品】':'')+'　+'+salvage(e)+' 金币'+(scrapFrags(e)?'　+'+scrapFrags(e)+' 玄晶':''),'#e4c991')
  return true
 }
 if(!bagFree()){
  if(manual&&!d.exhibit)d.kept=true
  const bankable=bankableDrop(d)
  if(bankable&&hero.store.length<cap){hero.store.push(e);offerLoot(e);log(titleOf(e)+' 已自动入库',colors[e.t]);return true}
  if(auto&&bankable){auto=false;stopAttack()}
  if(time>=fullTip){note(bankable?'背包和仓库都满了 · 装备待领':'背包已满 · 请回收或存仓');fullTip=time+5}
  return false
 }
 hero.bag.push(e)
 offerLoot(e)
 if(!quiet){log((d.focus?'【定向】':'拾取 ')+titleOf(e)+(e.roll>=18?'【极品】':''),colors[e.t]);if(d.beam)cue('drop')}
 return true
}
function buyReviveScroll(){
 if(view!=='shop'||!hero.hp||inYard())return false
 if(hero.gold<scrollPrice){note('金币不足 · 还差 '+(scrollPrice-hero.gold));return false}
 if(!roomForPurchase('revive'))return false
 hero.gold-=scrollPrice;grantStock('revive')
 persist();cue('gear');note('购得复活卷轴 · 持有 '+hero.reviveScrolls+' 张')
 return true
}
function settleRevival(){
 // Death pauses the ground timer. Honor scrolls already within automatic reach.
 for(let i=drops.length-1;i>=0;i--){
  const d=drops[i]
  if(d.e.reviveScroll&&lootInReach(d)&&collect(d,true))drops.splice(i,1)
 }
}
function useReviveScroll(){
 if(view!=='dead'||hero.hp||!availableScrolls()||inYard())return false
 if(hero.reviveScrolls)hero.reviveScrolls--
 else if(!--hero.pendingGoods.revive)delete hero.pendingGoods.revive
 hero.hp=hero.max;hero.mp=hero.mpMax;hero.dead=0
 hero.stun=hero.poison=hero.red=hero.slow=hero.wound=0;hero.shield=time+6
 relocate(hero,hero);closePanel();persist();cue('gear')
 label(hero,'原地复活','#ffdf67',true);log('使用复活卷轴 · 剩余 '+availableScrolls()+' 张','#ffdf67')
 return true
}
function scrollDrop(m){
 if(!m.boss||m.summon||m.shade||m.tomb||m.trail||m.border||inYard()||inGround()||runArea?.repeat||winningHunter(m))return
 const chance=m.secret||m.lair===4?.20:m.lair!=null?.03:.10
 if(Math.random()>=chance)return
 // A scroll uses the ordinary ground delay before joining its stack.
 const p=keepIn({x:m.x,y:m.y-54})
 drops.push({...p,e:{reviveScroll:true,t:5},t:time,beam:true,fell:square(m)})
 log('【首领】'+m.name+' 掉落复活卷轴','#ffdf67')
}
function reward(m){
 altarKill(m)
 if(m.bannerPost){
  m.bannerPost.used=true
  quest().brokenFlags|=m.bannerPost.bit
  label(m,'断旗 · 主将易伤 +25%','#ffcf77',true)
  log('【断旗】'+m.name+'已倒下 · 本轮对主将伤害提高 25%','#ffcb78')
 }
 if(m.double&&m.shade)return defeatDoubleShade(m)
 if(inMarch())return marchKill(m)
 if(m.trail)return trailKill(m)
 if(m.boss)scrollDrop(m)
 if(inOracle())return oracleReward(m)
 if(inTale())return taleVictory(m)
 if(m.border){hero.gold+=15;grantXp(8);hero.kills++;if(Math.random()<.25)dropAt(m,item(rand(slots.length),Math.min(2,commonTier(zones[m.region]))),0,1);return}
 if(inFair())return festivalKill(m)
 if(runArea)return rewardTrial(m)
 if(m.tomb)return winCache(m)
 const winner=winningHunter(m)
 if(winner){if(m.summon){winner.hunt.kills++;return}hunterLoot(winner,zone,m.boss);label(m,'归属 · '+winner.name,'#f9dc81');return}
 if(inGround())return groundReward(m)
 oilDrop(m);rollManual(m)
 const z=zone,q=quest(),boss=m.boss,first=boss&&!q.big
 hero.kills++;specialLoot(m);annexLoot(m);wildReward(m);starReward(m);companionLoot(m)
 if(boss){
  const lastNest=field.boss
  if(m.secret)q.secret++
  else {q.big++;if(bossGround())fieldStory(z.id);hero.bossAt[z.id]=Date.now()+bossSeconds(z)*1000}
  if(m.wildLord){setNest();if(field.wild==='guards')resetPosts(z.id)}
  if(z.id===20&&!m.secret){
   hero.best=Math.max(hero.depth,hero.best);hero.cleared=true
   auto=false;hero.bossAt[20]=0
   delay(2.1,()=>{if(hero.hp>0&&hero.cleared)show('bless')})
  }
  grantStock('crystal',m.secret?8:3);grantStock('pot0',4);grantStock('pot1',3);grantStock('pot2')
  log('【首领】'+m.name+' 已伏诛，玄晶 +'+(m.secret?8:3),'#ffcc2e')
  if(!m.secret&&q.big%3===0&&z.id!==20){
   delay(1.3,()=>{spawn(0,lastNest.x,lastNest.y,true,true);note('三次斩将，隐藏首领赤瞳修罗现身！')})
  }
  if(z.id===20)note('第 '+hero.depth+' 层通关！点小地图继续深入')
 }else if(!m.summon)q.small++
 const bonus=currentBanner()
 hero.gold+=Math.floor((20+rand(18)+z.rank*9)*(boss?10:1))*(bonus===2?2:1)
 if(bonus===0&&hero.lv>=300&&!m.summon)hero.gold+=100
 if(bonus===1)grantStock('crystal',boss?5:m.elite?2:0)
 const rate=expRate(z,hero.lv)
 endgameEarnings(m,first)
 if(hero.lv<300)grantXp((46+z.rank*15)*(boss?first?110:82:m.summon?.2:z.kind==='hunt'?3.5:m.elite?8:2.6)*rate*(bonus===0?1.5:1))
 if(m.summon)return
 if(!boss&&Math.random()<.23)grantStock('pot'+rand(2))
 const n=boss?m.secret?6:z.id===20?5+Math.min(3,Math.floor(hero.depth/2)):5:(m.elite||fieldGearChance(z)===1||Math.random()<fieldGearChance(z)?1:0)
 for(let i=0;i<n;i++){
  const prize=pickGear(z,m,i,first)
  const focus=!i&&boss&&focusFirst(m,prize)
  dropAt(m,prize,i,n,null,focus)
 }
 if(boss){cue('drop');effect('rise',m,'#ffcb35',1,110);persist()}
}
