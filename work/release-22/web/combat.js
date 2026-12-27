// One geometry check for the live hit and the warning shown under the player.
function insideWarning(p,b){
 if(p.root==='spines')return p.cells.some(a=>tiles(a,b)===0)
 if(p.root==='venom')return tiles(p.source,b)<=p.range&&Math.cos(Math.atan2(ty(b)-ty(p.source),tx(b)-tx(p.source))-p.angle)>=Math.cos(p.spread)
 if(!p.line)return dist(b,p)<=p.r
 const x=b.x-p.x,y=b.y-p.y,u=x*Math.cos(p.ang)+y*Math.sin(p.ang)
 return u>=0&&u<=p.len&&Math.abs(x*Math.sin(p.ang)-y*Math.cos(p.ang))<=p.width
}
const pointBlankSkill=name=>['震地','狂斩','月蚀','血祭'].includes(name)
const aimedSkill=name=>['吐息','毒牙','飞剑','突袭'].includes(name)
// A marked strike is avoidable. Only its intended target can give the
// opening, and one volley cannot stack several wounds on the same player.
function resolveWarning(m,v,hit){
 if(!hero.hp||tiles(hero,m.home)>leash(m)||!m.frontier&&!m.specialMove)return
 if(hit){
  hero.wound=Math.max(hero.wound||0,time+(m.moon?5.8:m.frontier?3.4:2.5))
  label(hero,'断脉 · 吸血减弱','#ff9966',true)
 }else if(v===hero){
  m.openUntil=time+4;m.exposed=time+2.2;m.stun=Math.max(m.stun,time+1.1)
  label(m,'落空 · 破绽','#72ffcb',true)
 }
}
// Boss skills have a fixed telegraph. A player can move out before impact.
function bossCast(m,v){
 const epoch=m.pursuit
 const name=m.pattern[m.turn++%m.pattern.length]
 m.cool=time+(m.hp<m.max*.4?3.7:5.2);m.ready=time+1.28;m.busy=time+.98
 m.swingTime=.53;swing(m,v);if(!m.moon)label(m,name,'#ffdb6d',true)
 if(name==='召卫'){
  for(let i=0;i<2;i++){
   const a=spawn(i,m.x+(i?88:-88),m.y+60,false,false,true,zones[m.region]);a.awake=true;a.master=m;effect('rise',a,'#c875ff',.55,45)
  }
  return
 }
 if(name==='暴怒'){
  m.rage=time+5;effect('rise',m,'#fa3023',.9,106);return
 }
 const line=aimedSkill(name),self=pointBlankSkill(name)
 const multiple=['火雨','剑雨','落石','落冰','天雷'].includes(name)
 let color='#ff4523',type='flare'
 if(['冰封','落冰'].includes(name)){color='#53daff';type='ice'}
 if(['毒潭','毒牙'].includes(name)){color='#70ee42';type='venom'}
 if(['天雷','剑雨','月蚀'].includes(name)){color='#cc7aff';type='bolt'}
 const center=self||line?m:v,r=self?(m.specialMove?101:181):multiple?74:107
 const rings=multiple&&!m.specialMove?4:1
 let struck=false
 if(m.moon){
  m.cool=time+(m.hp<m.max*.4?3.2:4.1);m.guardUntil=time+1.2
  label(m,line?name+' · 横移避剑':'架势 · 避开剑雨','#ffdd82',true)
 }else if(m.specialMove){
  m.cool=time+(m.elite?4.7:7.5)
  field.nextWarning=time+1.25
 }
 m.casting={t:time,life:m.moon?1.2:1.04,color}
 const ang=Math.atan2(v.y-m.y,v.x-m.x)
 for(let i=0;i<rings;i++){
  const a=ang+i*TAU/3,d=i?149:0,life=(m.moon?1.2:1.04)+i*.14
  const p={x:center.x+Math.cos(a)*d,y:center.y+Math.sin(a)*d,r,line,ang,len:410,width:m.moon?43:58,color,name,t:time,life,source:m}
  hazards.push(p)
  delay(life,()=>{
   if(!m.hp||!hero.hp||epoch!==m.pursuit||m.returning||m.lostAt)return
   if(line){
    effect('line',p,color,.54,p.len,{ang,heavy:true})
    if(name==='突袭')for(let k=0;k<5&&tiles(m,v)>1;k++)if(!stepTo(m,vector(m,v),225))break
   }else effect(type,p,color,.62,r)
   if(!hero.pref.simple)effect('shatter',line?{x:p.x+Math.cos(ang)*200,y:p.y+Math.sin(ang)*200}:p,color,.48,line?59:r,{ice:type==='ice'})
   for(const b of prey(m)){
    if(!insideWarning(p,b))continue
    if(!visibleLine(m,b))continue
    const bonus=m.moon?(hero.wound>time&&b===hero?1.88:1.46):m.frontier?1.22:1
    const dmg=hurt(b,m.atk*(multiple?1.38:1.88)*bonus,m,false,false,line||self?'physical':'magic')
    if(b===hero&&dmg>0)struck=true
    if(name==='血祭')heal(m,dmg*.9)
    if(type==='ice'&&!b.relicIds?.has(10))b.slow=time+3
    if(type==='venom')applyPoison(b,m,false,m.atk*.24)
    if(name==='震地'||name==='突袭')stunFor(b,.55)
   }
   if(i===rings-1)resolveWarning(m,v,struck)
  })
 }
}
// Both warnings lock to the ground. Resolve against occupied cells at impact.
function rootCast(m,v){
 const thorn=m.root==='spines',epoch=m.pursuit,fast=m.hp<m.max*.4
 const life=thorn?.94:1.12,color=thorn?'#ff4836':'#aef943'
 const p={...square(m),source:m,root:m.root,t:time,life,color}
 if(thorn){
  p.cells=[square(v),...dirs.filter((_,i)=>fast||!(i%2)).map(d=>atDir(v,d))]
   .filter(a=>tiles(m,a)<=leash(m)&&visibleLine(m,a))
 }else{
  p.angle=Math.atan2(ty(v)-ty(m),tx(v)-tx(m))
  p.spread=fast?.59:.42
  p.range=leash(m)
 }
 hazards.push(p)
 m.swingTime=life;m.busy=time+life;m.cool=time+life+(fast?1.12:1.85)
 swing(m,v)
 effect('text',{x:m.x,y:m.y-monsterSize(m)-72},thorn?'#ffba75':'#c5ff67',life,0,{str:thorn?'血棘穿地':'碧瘴吐息',strong:true})
 delay(life,()=>{
  if(!m.hp||!hero.hp||m.returning||m.lostAt||m.pursuit!==epoch)return
  if(thorn)effect('spines',m,color,.61,62,{cells:p.cells})
  else effect('breath',m,color,.54,0,{cone:p})
  for(const b of prey(m)){
   if(tiles(m,b)>leash(m)||!visibleLine(m,b))continue
   if(!insideWarning(p,b))continue
   const damage=hurt(b,m.atk*(thorn?2.15:1.6),m,false,false,thorn?'physical':'magic')
   if(damage&&b===hero&&m.trail&&field.trail?.active)field.trail.perfect=false
   if(!thorn&&damage&&b.hp)applyPoison(b,m,false,Math.round(m.atk*.2))
  }
 })
}
function mobStep(m,dt){
 if(!m.hp||m.returning||m.lostAt||m.stun>time||m.busy>time||m.trap>time||m.arrival>time)return
 if(inYard()&&(m.arena!==runArea.round||!m.awake&&m!==target))return
 if(m.double){
  if(m.future&&!m.covered&&m.phase<2&&m.hp<=splitFloor(m))return doubleSplit(m)
  if(doubleCast(m))return
 }
 else if(m.image){echoCast(m);if(m===runArea.boss&&m.covered)return}
 if(m.runner){walk(m,fairAt(0),dt,49,1);return}
 if(!m.awake&&tiles(hero,m)>17&&!bots.some(b=>hunting(b)&&tiles(b,m)<=8))return
 const radius=leash(m)
 const v=nearest(prey(m).filter(a=>!(a.hide>time)&&tiles(a,m.home)<=radius),m)
 const d=v?tiles(m,v):Infinity
 const los=v&&visibleLine(m,v)
 if(!m.awake&&los&&d<=(m.boss?(m.model==='seer'||m.model==='azure'?8:m.model==='guard'?5:6):m.elite?7:zone.id===11?6:4))m.awake=true
 if(!m.awake||d>radius)return
 if(m.root){
  if(!los)return
  if(m.roseAt==null){
   m.roseAt=time;m.cool=time+.78;face(m,v)
   effect('rise',m,m.root==='spines'?'#ff5733':'#a4f545',.65,91)
  }else if(m.cool<=time)rootCast(m,v)
  return
 }
 if(m.chorus===2&&m.broken&&time>=(m.decreeAt||0)&&los&&tiles(m,hero)<11){
  m.decreeAt=time+5.4;m.busy=time+1.55;m.casting={t:time,life:1.52,color:'#ffbe54'}
  const mark=square(hero)
  label(m,'天罚 · 离开刻印','#ffd589',true)
  castZone(m,{...mark,r:117,life:1.52,color:'#ffd174',name:'天罚',fx:'blast'},()=>{
   hero.wound=time+5.6
   hurt(hero,hero.max*.46,m,true,false,'magic')
  })
  return
 }
 if(m.boss&&!m.image&&los&&m.cool<time&&d<=9){
  if(m.frontier){
   const next=m.pattern[m.turn%m.pattern.length]
   const reach=pointBlankSkill(next)?181:aimedSkill(next)?410:Infinity
   // Summons still tank basic attacks. A reachable owner must be able
   // to dodge a marked strike even if their summon survives the fight.
   if(v===pet&&hero.hp&&!(hero.hide>time)&&!sanctuary(hero)&&tiles(hero,m.home)<=radius&&
      tiles(m,hero)<=9&&dist(m,hero)<=reach&&visibleLine(m,hero))return bossCast(m,hero)
   if(dist(m,v)>reach){walk(m,v,dt,125,1);return}
  }
  bossCast(m,v);return
 }
 if(m.specialMove&&los&&m.cool<time&&m.ready<=time&&!(field.nextWarning>time)&&d<=(pointBlankSkill(m.specialMove)?2:5)){
  bossCast(m,v);return
 }
 const ranged=[1,2,'ghost','seer','vamp','azure','moth'].includes(m.model)
 if(d>(ranged?5:1)||!los){if(inYard()&&m!==target)return;walk(m,v,dt,m.boss?125:105,ranged?5:1);return}
 if(m.ready>time)return
 m.swingTime=m.boss?.32:monsterSize(m)>103?.29:.19
 m.ready=time+(m.rage>time?.75:m.boss?1.24:1.5);swing(m,v)
 if(m.ironGuard){m.busy=time+1;if(v===hero)m.recover=m.busy;label(m,'收剑','#ffd488')}
 const epoch=m.pursuit
 let n=m.atk*(m.rage>time?1.28:1)
 delay(m.swingTime,()=>{
  if(!m.hp||!v.hp||m.stun>time||m.trap>time||protectedPair(m,v)||m.returning||m.lostAt||epoch!==m.pursuit||!visibleLine(m,v))return
  if(ranged)beastHit(m,v,n)
  else if(tiles(m,v)===1){
   effect('arc',m,m.model==='ice'?'#9df1ff':'#f07b45',.25,clamp(monsterSize(m)*.74,56,116),{ang:m.face})
   effect('flash',v,'#ffc679',.25,m.boss?53:35)
   if(m.model==='island'||m.model==='stone')effect('rise',v,'#f5b45a',.33,65)
   hurt(v,n,m)
   if(m.boss&&m.model==='red'&&v.mp&&!v.relicIds?.has(9)){
    const drain=Math.min(v.mp,Math.ceil(v.mpMax*.055));v.mp-=drain;label(v,'法力 −'+drain,'#76caff')
   }
   if(['spider','snake','scorpion'].includes(m.model)&&Math.random()<.26)applyPoison(v,m,false,Math.round(m.atk*.18))
  }
 })
}
function fighter(b,dt){
 if(!b.hp||b.stun>time||b.arrival>time||b.hold)return
 const solo=hunting(b)
 if(!solo&&!b.pet&&!b.ally&&!b.enemy){
  if(b.resident||!zone.id)return cityWalker(b)
  if(b.wander<time){
   b.wander=time+3+rand(6);b.dest=freeSpot(atDir(b.home,[rand(5)-2,rand(3)-1]),b)
  }
  if(b.dest&&tiles(b,b.dest))walk(b,b.dest,dt,80)
  return
 }
 const duelPet=b===pet&&petDuel(target)
 const v=solo?hunterTarget(b):b.enemy?hero:duelPet?target:target?.mob&&canHit(target)&&attacking?target:nearest(mobs.filter(a=>a.awake&&!a.lostAt&&canHit(a)&&tiles(a,hero)<=4&&visibleLine(hero,a)))
 if(solo&&!v)return
 if(!solo&&!b.enemy&&tiles(b,hero)>14){relocate(b,atDir(hero,[-2,0]));return}
 if(!v?.hp){
  if(tiles(b,hero)>3)walk(b,hero,dt,255,3)
  return
 }
 const d=tiles(b,v),ranged=b.pet?b.model==='pet':b.model!==0
 if(b.enemy&&d>12){b.enemy=false;talk(b,'这次先放过你。');if(target===b)stopAttack();return}
 if(b.enemy&&ranged&&d<=1&&b.ready>time){
  stepTo(b,vector(v,b),145);return
 }
 const reach=ranged?(b.pet?3:6):1
 if(d>reach||!visibleLine(b,v)){walk(b,v,dt,205,reach);return}
 if(b.ready>time)return
 b.hide=0;b.ready=time+(b.enemy?.93-(b.rival||0)*.06:1.18)
 const attack=swing(b,v)
 const specialty=!b.pet&&b.cool<time&&b.mp>=15
 if(specialty){
  b.mp-=15;b.cool=time+6
  if(b.model===1)b.shield=time+2.5
  if(b.model===2){const a=b.enemy||solo?b:hero;heal(a,a.max*.14,'治愈');effect('rise',a,'#6aff82',.66,36)}
 }
 const base=solo?rollStat(b)*.88:b.enemy?rollStat(b)*(.92+(b.rival||0)*.12):b.pet?b.atk:Math.min(hero.atk*1.15,rollStat(b))*.56/partyScale()
 const n=base*(specialty?1.65:1)
 const strike=()=>hurt(v,n,b,false,false,'',attack)
 delay(.2,()=>{
  if(b.pet&&(b!==pet||b.hold||v.bot&&!petDuel(v)))return
  if(!b.hp||!v.hp||b.stun>time||protectedPair(b,v)||b.bot&&(!b.present||(!b.ally&&!b.enemy&&!solo)||solo&&!hunting(b))||!visibleLine(b,v))return
  if(ranged){
   if(b.pet){effect('flare',v,'#ff7b27',.43,48);strike()}
   else if(specialty&&b.model===1){effect('bolt',v,'#a2caff',.4,66);strike()}
   else fireBad(b,v,n,b.model===2?'#ffeb60':'#ea85ff',b.model===2?'paper':'orb',8,strike)
  }else if(tiles(b,v)===1){
   effect('arc',b,'#ffad36',.34,84,{ang:b.face})
   if(strike()&&specialty&&b.model===0&&!v.boss)stunFor(v,.32)
  }
 })
}
function update(dt){
 if(inMarch()&&runArea.done)return
 if(!hero||!hero.hp||view||inOracle()&&runArea.done)return
 if(onRiver()&&runArea.failed)return
 if(inTale()&&runArea.won){
  if(drops.length)tickDrops()
  if(!runArea.reported&&(runArea.linger+=dt)>.9){runArea.reported=true;show('local')}
  return
 }
 time+=dt
 if(!inYard())hunterTick(dt)
 else{hero.mp=hero.mpMax;hero.pots.fill(999)}
 for(const a of [hero,...mobs,...bots,pet])if(a){
  a.moving=a.arrival>time
  if(a.mob)refreshPursuit(a,dt)
  tickPoison(a)
  if(!hero.hp||inTale()&&runArea.won)return
 }
 if(pet?.untilCharm&&pet.untilCharm<time){unclaim(pet);pet=null}
 for(let i=events.length-1;i>=0;i--)if(events[i]?.at<=time){
  const e=events.splice(i,1)[0];e.f()
  if(!hero.hp||view||inTale()&&runArea.won||inMarch()&&runArea.done)return
 }
 const seed=terrainSeed
 playerStep(dt)
 if(field.trail?.active)trailTick()
 if(inTale()&&runArea.won)return
 manageBoundary()
 if(seed===terrainSeed&&!view){roadTick();fieldBattle()}
 if(seed!==terrainSeed||view)return
 for(const b of bots){
  if(!b.present)continue
  if(!b.hp&&b.missingUntil<=Date.now()){
   b.missingUntil=0
   if(!b.gear?.some(Boolean))b.gear=fullGear(b.gen)
   statLine(b);place(b,b.home.x,b.home.y)
  }
  if(b.ally&&b.lv>=400&&b.hp&&b.arrival<=time&&b.stun<=time&&hazards.length&&dodgeAlly(b))continue
  fighter(b,dt)
 }
 if(pet)fighter(pet,dt)
 if(hero.lv>=400&&companions.length)companionStep()
 if(!hero.cleared)for(const m of mobs)mobStep(m,dt)

 if(inMarch()){marchTick();if(view||runArea.done)return}
 else if(inOracle()){oracleTick();if(view)return}
 else if(inTale()){if(onRiver())riverTick(dt);else kingTick();if(runArea.won||view||!hero.hp)return}
 else if(inFair()){fairTick(dt);if(view)return}
 else if(runArea){updateTrial();if(view)return}
 if(tickAt<=time){
  tickAt=time+.5
  if(!inYard())tideHeal()
  if(!inYard()&&(!inFair()||fairMode()!=='duel'))heal(hero,hero.max*(time-(hero.lastDamage||0)>5?.038:.003))
  hero.mp=Math.min(hero.mpMax,hero.mp+6)
  if(hero.pref.potion&&(!inFair()||fairMode()!=='duel')){
   if(hero.hp<hero.max*hero.rules.hp/100)drink(0,false)
   if(hero.mp<hero.mpMax*hero.rules.mp/100)drink(1,false)
  }
  for(const b of bots)if(b.present&&b.hp&&!b.enemy&&b.gear){if(!inYard())heal(b,b.max*.012);b.mp=Math.min(b.mpMax,(b.mp||0)+6)}
  for(const m of mobs.filter(m=>!m.hp&&m.respawn<=time)){
   mobs.splice(mobs.indexOf(m),1)
   if(m.border)borderRaider(m.home)
   else if(!runArea&&!hero.cleared&&!m.boss&&!m.summon&&!m.elite&&!m.bannerPost){const a=fieldFoe(m.index,m.home.x,m.home.y);if(m.digger){a.name=m.name;a.digger=true}}
  }
  field.points=field.points.filter(s=>!s.expires||s.expires>time)
  if(layer===5)refreshLodge()
  if(field.elite&&!(hero.eliteAt[zone.id+'-'+layer]>Date.now())&&!mobs.some(m=>m.hp&&m.elite))spawnElite()
  if(bossGround()&&!hero.cleared&&!bossDelay(zone.id)&&!mobs.some(m=>m.hp&&m.boss&&!m.secret))spawnBoss()
  if(time>=saveAt){saveAt=time+3;persist()}
 }
 tickDrops()
 fx=fx.filter(f=>time<f.t+f.life);hazards=hazards.filter(p=>time<p.t+p.life&&p.source.hp)
}
