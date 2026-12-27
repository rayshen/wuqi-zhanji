'use strict'

let autoPlayer=null
function stopDuel(){
 if(autoPlayer){autoPlayer=null;auto=false;pk=false;attacking=false;held=false;cast=-1}
}
// A named rival takes a stake only after an explicit confirmation. The
// cooldown is saved with the scout before combat, so quitting forfeits it.
let duelOffer=null
const stakeFor=b=>b.rival*12000
const pactActive=b=>b.pactUntil>time&&b.present&&b.hp
function teamLock(b){
 if(b?.enemy||bots.some(o=>o.present&&o.hp&&(o.enemy||pactActive(o))))return '交战中不能调整队伍'
 if(mobs.some(m=>m.hp&&m.boss&&m.contributors&&(m.contributors.party||m.contributors[b.id])))return '首领归属已开始结算 · 脱战后再组队'
 return ''
}
function askPact(b,follow){
 if(!b?.rival||pactActive(b))return false
 if(b.hunt.rest>Date.now()){stopAttack();auto=pk=false;note('约战休整 · 余 '+Math.ceil((b.hunt.rest-Date.now())/1000)+' 秒');return true}
 duelOffer={b,follow}
 stopAttack();auto=pk=false;show('pact');return true
}
function acceptPact(){
 const {b,follow}=duelOffer||{}
 if(view!=='pact'||!hero.hp||!b?.rival||!bots.includes(b)||!b.present||!b.hp||b.ally||b.enemy||runArea||protectedPair(hero,b)||b.grace>Date.now()||b.hunt.rest>Date.now()||hero.gold<stakeFor(b)||teamLock(b))return false
 hero.gold-=stakeFor(b);b.hunt.rest=Date.now()+300000;b.pactUntil=time+90;duelOffer=null
 persist();beginDuel(b,follow);return true
}
const duelCeiling=()=>ascent().vault?390:starLords()>=2?370:equippedForGate()>=8?330:299
const duelDrops=(b,ceiling)=>b.gear.filter(e=>e&&gearLevel(e)<=ceiling)
function pactPanel(){
 const b=duelOffer.b,n=stakeFor(b),why=teamLock(b),cap=duelCeiling(),count=duelDrops(b,cap).length
 const loot=count?'有三成机会从 '+count+' 件穿戴中掉落一件':'对方没有符合条件的穿戴可掉落'
 shell('江湖约战 · '+b.name,'切磋押注　·　持有 '+hero.gold+' 金币',
  '<div class="pane center"><h3>押 '+n+' 金币　·　限时 90 秒</h3><p>亲手或召唤物击败对方，连本返还 '+n*1.5+' 金币、魂石 ×'+b.rival+'。'+loot+'（上限 '+cap+' 级）。</p><p>倒地、离场、退出或超时失去押金。每人自立约起休整 5 分钟。</p></div><div class="foot">'+btn('team','暂不立约')+btn('acceptPact',why||(hero.gold<n?'金币不足':'立约开战'),'primary',!!why||hero.gold<n)+'</div>')
}
function closePact(b){
 if(!b.pactUntil)return
 b.pactUntil=0;b.enemy=false;b.red=b.poison=0
 if(target===b)stopAttack()
 log('【约战】'+b.name+' · 约战结束，押金已扣','#ffa474')
}
function duelLoot(b){
 const paid=b.rival&&b.pactUntil>time&&b.present
 if(paid){
  b.pactUntil=0;b.hunt.wins=(b.hunt.wins||0)+1
  hero.gold+=stakeFor(b)*1.5;grantStock('soul',b.rival)
  log('【约战胜】'+b.name+' · 返还 '+stakeFor(b)*1.5+' 金币，魂石 +'+b.rival,'#ffdf78')
 }
 // Free fights cannot supply frontier gear. Contracts only yield actual
 // worn pieces up to the tier already reached by this character.
 const pool=duelDrops(b,paid?duelCeiling():299)
 if(pool.length&&(!b.rival||paid&&Math.random()<.30)){
  const e=pick(pool)
  b.gear[b.gear.indexOf(e)]=null;e.origin=b.model;statLine(b)
  dropAt(b,e,0,1,b.name);log('【切磋】'+b.name+' 掉落了 '+titleOf(e),'#ff8b47');cue('drop')
 }else if(!b.rival)log('【切磋】散人身上没有 300 级以下的装备','#ffcd82')
}
function beginDuel(b,followTarget){
 if(protectedPair(hero,b)||runArea)return note('安全区或历练中不能攻击玩家')
 if(b.ally)return note('队友受保护，不能攻击')
 if(b.grace>Date.now())return note('对方复活保护中 · 余 '+Math.ceil((b.grace-Date.now())/1000)+' 秒')
 prepareRegular(b)
 if(!b.hp||!b.present)return note('目标不在附近')
 if(askPact(b,followTarget))return
 closePanel();stopDuel();pk=true;auto=followTarget
 autoPlayer=auto?b:null;lockOn(b)
 if(auto)note('锁人挂机 · '+b.name+'　摇杆或停止可取消')
}
function toggleAuto(){
 if(auto){
  if(goal?.site?.lair!=null){goal=null;hero.path=null}
  auto=false;stopAttack();note('已停止挂机');return
 }
 if(target?.bot)return beginDuel(target,true)
 if(hero.cleared){show('bless');return}
 if(sanctuary()){askPortal();return}
 const chosen=target
 if(goal?.site?.lair==null)goal=null
 stopAttack();auto=true;pk=false
 if(chosen?.mob&&chosen.hp&&!chosen.returning)lockOn(chosen,true)
 note('附近挂机 · 仅攻击怪物')
}


// An explorer keeps their hunt and actual gear in the character save. In a loaded
// field they use the normal movement, threat, collision and damage rules.
function loadHunter(b,old){
 b.hunt={id:0,layer:0,wait:24+b.id*7,kills:0,bosses:0,find:'',...old?.hunt}
 b.lv=old?.lv||Math.max(b.lv,Math.min(300,hero.lv-9+b.id*4))
}
const hunting=b=>b.bot&&b.present&&!b.ally&&!b.enemy&&b.hp>0&&hero.roaming&&zone.id&&zone.id!==20&&!runArea
function enterHunter(b,id,l,wait){
 Object.assign(b.hunt,{id,layer:l,wait})
 b.huntTarget=null
}
function placeHunter(b){
 const i=b.id
 b.present=b.ally&&(!inMarch()||runArea.i<4||b.id===runArea.partner)||!runArea&&b.hunt.id===zone.id&&(b.hunt.layer===layer||field.wild&&b.hunt.layer===2)
 if(!b.present){b.poison=b.red=0;b.enemy=false;b.hp=b.missingUntil>Date.now()?0:b.max;return}
 const pos=!zone.id?townCell(...(mainScouts[i]||[4+i%3,-6])):b.ally?atDir(hero,[[-3,-2],[3,-2],[-4,1],[4,1],[-2,3],[2,3]][i%6]):
 atDir(field.wild&&b.hunt.layer===2?field.flank:layer===2?field.entry:hero,[[5,-1],[-6,2],[3,-4],[5,3],[-5,-2],[-4,4]][i%6])
 place(b,pos.x,pos.y)
 if(b.missingUntil>Date.now()){b.hp=0;b.dead=time;unclaim(b)}
 b.mp=b.mpMax;b.home=square(b);b.dest=null;b.huntTarget=null;b.wander=time+2+i%6*.55;b.cool=time
}
// Keep the original save indices of the town residents. Rivals arrive at 300.
const challengers=[['梧桐客',2,1,'游侠'],['横江月',0,2,'刀客'],['青灯照雪',1,3,'宗师'],['一骑过关',0,4,'绝顶']]
function rivalTier(r){
 const late=hero.lv>=400&&signsKnown()===12
 return late?[0,3,5,6,ascent().vault?8:7][r]:[0,0,1,2,3][r]
}
function outfitRival(r){
 return slots.map((_,s)=>{
  const e=highModel(s,rivalTier(r),s%2+1,10+3*r)
  if(r>=3)e.plus=r===4?5:3
  if(!s)e.luck=[0,0,3,5,7][r]
  return e
 })
}
function addChallengers(saved){
 if(hero.lv<300||bots.length>players.length+townPopulation)return
 for(const [name,model,rival,rank] of challengers){
  const id=bots.length,old=saved?.[id],lv=old?.lv||Math.min(400,hero.lv)
  const b=Object.assign(unit(name,model,0,0),{id,lv,gen:11,bot:true,rival,rank,ally:!!old?.ally,gear:old?.gear||outfitRival(rival),missingUntil:old?.missingUntil||0,grace:old?.grace||0})
  b.hunt={id:0,layer:0,wait:20+rival*8,kills:0,bosses:0,find:'',...old?.hunt}
  statLine(b);bots.push(b)
 }
}
function stationHunters(){
 addChallengers()
 // One wandering scout takes the same road out of town. The others choose their own routes.
 const candidates=bots.filter(b=>!b.resident&&!b.ally&&b.missingUntil<=Date.now()&&(!b.hunt.id||!b.hunt.layer))
 const match=b=>Math.abs(hero.power*.93-b.power)
 const pool=zone.lv<300?candidates.filter(b=>!b.rival):candidates
 const scout=(pool.length?pool:candidates).sort((a,b)=>match(a)-match(b))[0]
 if(scout&&zone.id&&zone.id!==20&&!runArea&&layer===0&&(!hero.roaming||!bots.some(b=>!b.ally&&b.hunt.id===zone.id&&!b.hunt.layer))){
  enterHunter(scout,zone.id,0,55)
 }
 for(const b of bots){
  if(b.resident&&!b.ally){b.present=false;b.enemy=false;continue}
  if(!zone.id&&(!hero.roaming||b.ally))enterHunter(b,0,0,24+(b.id%10)*7)
  if(b.rival&&b.gear.some(e=>e&&highIndex(e)<rivalTier(b.rival))){
   const next=outfitRival(b.rival)
   b.gear=b.gear.map((e,s)=>e&&highIndex(e)<rivalTier(b.rival)?next[s]:e)
  }
  if(hero.lv>=400&&!b.resident&&!b.rival&&b.lv<400){
   // A scout upgrades once at the breakthrough, never on every scene load.
   b.gear=b.gear.map((e,s)=>!e||gearLevel(e)<340?highModel(s,3,1+s%2,11):e)
   b.gen=11
  }
  if(!b.resident)b.lv=hero.lv>=400?400:Math.min(300,Math.max(b.lv,hero.lv-9+b.id*4))
  statLine(b);placeHunter(b)
 }
}
function nextHunt(b){
 const h=b.hunt
 if(b.present){unclaim(b);if(target===b)stopAttack()}
 for(const m of mobs)if(m.contributors)delete m.contributors[b.id]
 if(!h.id){
  const areas=rankedAreas.filter(z=>!lockedLand(z)&&z.id!==20&&z.lv<=b.lv+3&&z.lv>=Math.min(300,b.lv)-46&&!bossDelay(z.id))
  const z=areas.length?pick(areas):zones[1]
  enterHunter(b,z.id,0,42+rand(22))
 }else if(!h.layer&&!bossDelay(h.id)&&zones[h.id].lv<=b.lv+8)enterHunter(b,h.id,2,48+rand(22))
 else{
  enterHunter(b,0,0,15+rand(16))
  for(const e of b.gear)if(e)e.dur=itemMax(e)*100
  statLine(b)
 }
 placeHunter(b);if(hero.lv>=400)refreshCompanions()
}
function hunterLoot(b,z,boss){
 const h=b.hunt
 h.kills++
 if(boss){
  if(wildType(z.id)==='roam'){
   const q=quest(z.id);q.rivals=(q.rivals||0)+1
   if(z.id===zone.id&&field.wild)setNest()
  }
  if(wildType(z.id)==='guards')resetPosts(z.id)
  h.bosses++;h.wait=7;hero.bossAt[z.id]=Date.now()+bossSeconds(z)*1000
  log('【江湖】'+b.name+' 在'+z.name+'击败了'+z.boss,'#d3bc93')
 }
 if(b.lv<300&&(boss||h.kills%6===0))b.lv=Math.min(300,b.lv+1)
 if(boss||Math.random()<.29){
  const e=pickGear(z,{boss},0,false),s=eqSlot(b,e)
  if(value(e)>value(worn(b,s))){
   e.s=s;e.source=z.name+' · '+(boss?z.boss:'散人打宝');b.gear[s]=e
   h.find=titleOf(e,b.model)
  }
 }
 statLine(b)
 if(boss)persist()
}
function hunterTick(dt){
 if(hero.rep>0){
  hero.forgive=(hero.forgive||0)+dt
  if(hero.forgive>=300){hero.forgive=0;hero.rep--}
 }
 for(const b of bots){
  if(b.pactUntil&&(!b.hp||time>=b.pactUntil))closePact(b)
  if(b.resident)continue
  if(!b.present&&!b.hp&&!(b.missingUntil>Date.now())){b.hp=b.max;b.missingUntil=0}
  if(!hero.roaming||b.ally||b.enemy||pactActive(b)||!zone.id&&b.present&&b.id===5||target===b&&(time<b.inspectUntil||attacking)||b.missingUntil>Date.now())continue
  const h=b.hunt,z=zones[h.id]
  const prev=h.wait
  h.wait-=dt
  if(b.present&&h.id){
   if(h.wait<=0&&(!b.huntTarget?.hp||h.wait< -18))nextHunt(b)
   continue
  }
  // Coarse combat for unloaded regions. Never resolve or despawn a loaded boss remotely.
  if(h.id&&!h.layer&&Math.floor(prev/10)!==Math.floor(h.wait/10)&&h.wait>0)hunterLoot(b,z,false)
  if(h.wait>0)continue
  if(h.layer===2&&h.id!==54&&!bossDelay(h.id)&&h.id!==zone.id&&h.id!==hero.active&&b.lv+2>=z.lv&&b.atk>z.rank*29&&Math.random()<.43){
   hunterLoot(b,z,true)
  }
  nextHunt(b)
 }
}
function prey(m){
 if(m.guardPlate&&!field.trail?.broken)return [hero]
 if(inFair()&&m===runArea.dragon&&!runArea.broken)return [hero]
 const party=!sanctuary(hero)&&tiles(hero,m.home)<=leash(m)?livingTeam().filter(a=>!sanctuary(a)):[]
 if(!zone.id||!hero.roaming||runArea||m.digger||m.elite||m.secret||m.tomb||zone.id===20)return party
 for(const b of bots)if(hunting(b))party.push(b)
 return party
}
function hunterTarget(b){
 if(target===b&&!b.enemy&&(time<b.inspectUntil||attacking))return null
 const ready=m=>m?.hp&&!m.returning&&!m.lostAt&&!m.elite&&!m.secret&&!m.digger&&!m.tomb
 if(ready(b.huntTarget)&&b.blocked<4)return b.huntTarget
 const skipped=b.huntTarget
 b.blocked=0
 const choices=mobs.filter(m=>ready(m)&&m!==skipped)
 b.huntTarget=nearest(choices.filter(m=>m.awake&&tiles(m,b)<=3),b)||choices.find(m=>m.boss)||nearest(choices,b)
 return b.huntTarget
}
function recordDamage(m,src,d){
 const key=src.bot&&!src.ally?src.id:'party'
 const table=m.contributors??={}
 table[key]=(table[key]||0)+d
}
function winningHunter(m){
 const table=m.contributors
 if(!table||m.elite||m.digger||m.secret||m.tomb||runArea||zone.id===20)return
 let best,points=table.party||0
 for(const b of bots)if(b.present&&b.hp&&!b.ally&&table[b.id]>points){best=b;points=table[b.id]}
 return best
}
function huntersPanel(){
 const b=prepareRegular(bots[person]),h=b.hunt
 const visible=bots.filter(a=>!a.resident||a.ally||a===b||a.present&&tiles(a,hero)<=9)
 visible.sort((a,c)=>Number(c===b)-Number(a===b)||Number(c.ally)-Number(a.ally)||Number(!!c.rival)-Number(!!a.rival)||Number(a.resident)-Number(c.resident)||dist(a,hero)-dist(c,hero))
 const where=a=>a.ally?'随队':a.present?'在附近':zones[a.hunt.id].name+(a.hunt.layer?wildType(a.hunt.id)?'·野巢':'·殿':'')
 shell('江湖散人','本机模拟 · 野外点选角色后点追击，按累计伤害判定怪物归属',`<div class="divide"><div class="list scroll">${visible.map(a=>`<button class="pick ${a.id===person?'on':''}" id="person${a.id}">${ico(iconOf(a.gear?.[0]||item(0,a.gen,0),a.model))}<b>${a.name}</b><small>${a.lv}级 · ${jobs[a.model]}${a.lv>=400?' · '+breeds[bondOf(a)][0]:''}</small><small class="push ${a.enemy?'red':'cyan'}">${!a.hp?'复活中':a.enemy?'交战中':where(a)}</small></button>`).join('')}</div>
 <div class="pane center"><h3>${b.name}${b.rank?' · '+b.rank:''}</h3><div class="gold">战力 ${b.power}　生命 ${Math.ceil(b.hp)}${b.lv>=400?`<br>携带宝宝 · ${breeds[bondOf(b)][0]}`:''}</div>
 <p>${where(b)}　杀怪 ${h.kills}　首领 ${h.bosses}</p>
 <p class="desc">${b.rival?'押 '+stakeFor(b)+' 金币 · '+(b.hunt.wins||0)+' 胜 · 减伤 '+[0,0,32,58,82][b.rival]+'% · ':''}${h.find?'最近换装　'+h.find:b.ally?'同队受保护，自动跟随战斗。':'只反击。普通切磋只掉 300 级以下穿戴。'}</p>
 <div class="actions">${btn('inspect','查看装备')+btn('join',inFair()&&fairMode()==='duel'?'单挑禁组':b.ally?'离开队伍':'邀请组队','primary',!b.hp||inFair()&&fairMode()==='duel')}</div>
 <p>${b.present?btn('duel',b.rival?'立约切磋':'发起切磋','',!b.hp||b.ally||protectedPair(hero,b)||!!runArea):btn('visit','前往同一地区','',!b.hp||!!runArea||b.resident)}</p></div></div>
 <div class="foot"><span>队伍　${1+bots.filter(a=>a.ally).length} / 7 人</span>${btn('roam',hero.roaming?'散人打宝 · 开':'散人打宝 · 关',hero.roaming?'active':'')+btn('chat','附近聊天')}</div>`)
}

