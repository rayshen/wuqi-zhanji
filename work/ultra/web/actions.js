'use strict'
function nearest(arr,from=hero,range=Infinity){
 let best=null
 for(const m of arr)if(m.hp>0){const d=dist(m,from);if(d<range){best=m;range=d}}
 return best
}
function livingTeam(){return [hero,...bots.filter(b=>b.ally&&b.present),pet].filter(b=>b?.hp>0)}
function duelTarget(b){
 return b?.bot&&b.hp&&b.present&&!(b.grace>Date.now())&&!b.ally&&(!b.rival||pactActive(b))&&pk&&b===target&&!runArea&&!protectedPair(hero,b)
}
function canHit(b){return !!(b?.hp&&!b.returning&&(b.mob?!protectedPair(hero,b):duelTarget(b)&&(attacking||hero.aimUntil>time)))}
// A ground spell may still hit a hostile target. It only gives a pet the
// order to fight if it actually connects, or the owner orders an attack.
function petDuel(b){return duelTarget(b)&&(hero.petOrder||attacking&&(cast<0||autoPlayer===b))}
function endDuelOrder(){hero.aimUntil=0;hero.petOrder=false}
function enemies(){return [...mobs,...bots].filter(canHit)}
function face(o,t){o.face=Math.atan2(t.y-o.y,t.x-o.x)}
function stunFor(o,seconds){o.stun=Math.max(o.stun||0,time+seconds)}
function heal(o,n,labelText=''){
 if(!o?.hp)return 0
 const delta=Math.min(o.max-o.hp,Math.round(n))
 o.hp+=delta
 if(delta>0&&labelText)label(o,'+'+delta+' '+labelText,'#67ff7e')
 return delta
}
function drink(i,manual=true){
 if(!hero.hp)return
 if(i===3){if(zone.id||!sanctuary()||tiles(hero,field.entry)>1)travel(0);else note('已在回城点');return}
 if(inFair()&&fairMode()==='duel'){if(manual)note('擂台禁药');return}
 if(hero.pots[i]<=0){if(manual)note('已用完，点商铺补给');return}
 const key='last'+i
 if(hero[key]>time){if(manual)note('稍后再用');return}
 if(i===0){
  if(hero.hp>=hero.max)return
  heal(hero,hero.max*.32,'金创药');effect('rise',hero,'#ff4431',.48,38)
 }else if(i===1){
  if(hero.mp>=hero.mpMax)return
  hero.mp=Math.min(hero.mpMax,hero.mp+Math.floor(hero.mpMax*.45));effect('rise',hero,'#4c9bff',.48,38)
 }else{
  if(!randomStep())return
 }
 hero[key]=time+(i===0?3.5:2);hero.pots[i]--
 if(!hero.pots[i])claimStocks()
}
function stopAttack(clear=true){hero.queuedStep=null;hero.strideCast=0;if(clear||autoPlayer)endDuelOrder();stopDuel();aim=-1;attacking=false;cast=-1;if(clear)target=null;held=false}
function lockOn(o,go=true){
 if(!o?.hp)return
 if(autoPlayer&&(!go||!auto||o!==autoPlayer))stopDuel()
 if(o!==target)endDuelOrder()
 if(o.bot)prepareRegular(o)
 if(o.bot)o.inspectUntil=time+3
 target=o;attacking=go;goal=null;cast=-1;hero.path=null;hero.blocked=0
}
function duel(b){beginDuel(b,false)}
function hurt(o,amount,src,pierce=false,crit=false,type='',attack){
 if(!o?.hp||o.returning||src?.returning||!src?.hp&&type!=='poison')return 0
 if(protectedPair(o,src))return 0
 if(inYard()){
  if(src===hero)vowHit(o,type)
  return trainingHit(o,src,type==='poison')
 }
 if((o.bot&&!o.present)||(src.bot&&!src.present))return 0
 if(o.mob&&(o.lostAt||tiles(src.spirit?src.owner:src.bot&&!src.ally?src:hero,o.home)>leash(o)))return 0
 const owned=src===hero||src===pet&&!!pet?.pet
 if(o.bot&&owned&&!(src===hero?canHit(o):petDuel(o)))return 0
 if(o.bot&&src===hero)hero.petOrder=true
 if(o.bot&&!o.ally&&!o.enemy&&!src.mob){
  if(!owned||!pk||target!==o)return 0
  hero.outlaw=time+20;o.enemy=true;talk(o,'还真动手？接招！')
 }
 if(o.bot&&o.ally&&owned||src.bot&&o===hero&&!src.enemy)return 0
 if(o.enemy&&o.rival&&owned)amount*=1-[0,0,.32,.58,.82][o.rival]
 if(src===hero&&o.boss)amount*=1+hero.bane
 if(o===hero&&src?.boss)amount*=1-hero.guardLord
 if(o.guardUntil>time)amount*=.30
 else if(o.exposed>time)amount*=1.55
 if(o.openStar>time)amount*=1.65
 if(o.wildLord){
  if(field.wild==='guards')amount*=1+.25*field.points.filter(s=>s.type==='sentry'&&s.used).length
  if(o.brittle>time)amount*=1.6
 }
 if(sealed(o)||o.king!=null&&inTale()&&runArea.units.some(m=>m.keeper&&m.hp))amount*=.35
 if(layer===4&&o.boss&&runArea.stage===3)amount*=1-.35*wardCount()
 const owner=src.mob&&o.bot&&!o.ally?o:o.mob&&src.bot&&!src.ally?src:hero
 const diff=zones[o.region||src.region||zone.id].lv-owner.lv,factor=clamp(1+(diff-12)/38,1,4)
 const magic=type==='magic'||type==='blood'||(!type&&(src===hero?job!==0:(src.bot&&src.model>0)||['ghost','seer','vamp',1,2].includes(src.model)))
 const toxic=type==='poison',ignore=pierce||toxic
 amount=relicDamage(o,src,amount,crit,toxic,magic)
 amount=altarDamage(o,src,amount,crit,magic,toxic)
 let block=0
 if(!ignore){
  const v=magic?o.res:o.def
  block=o.stats?rollStat(o,magic?4:3,false):v?Math.round(v*(.5+.5*Math.random())):0
  if((magic?o.resist:o.protect)>time)block+=Math.round(o.max*.032)
 }
 const red=!toxic&&o.red>time?1.20:1,shield=!toxic&&!pierce&&o.shield>time?.5:1
 let d=Math.max(1,Math.round((amount*(ignore?1:1-o.armor)*(o.mob?1/factor:src.mob?factor:1)-block)*shield*red))
 if(worn(o,16)?.ring===1&&o.mp>0){const cost=Math.min(o.mp,Math.floor(d*.3));o.mp-=cost;d-=cost}
 if(inFair()&&o===runArea.dragon&&!runArea.broken)d=1
 // Only explicit encounter stages can stop a lethal hit.
 if(o.boss){
  d=lordDamage(o,src,d)
  if(!d)return 0
 }
 if(o.oracle&&inOracle()&&!runArea.broken){
  d=Math.min(d,Math.max(0,o.hp-Math.floor(o.max*.25)))
  if(!d)return 0
 }
 if(onRiver()&&o.mob){d=riverDamage(o,d);if(!d)return 0}
 if(o.king!=null&&inTale()){
  const floor=!runArea.frenzy?.5:royalWard()?.10:0
  d=Math.min(d,Math.max(0,o.hp-Math.floor(o.max*floor)))
  if(!d){if(!(o.barrier>time)){o.barrier=time+1.1;label(o,runArea.units.some(a=>a.keeper&&a.hp)?'击破护卫':'躲过审判','#ffeb94',true)}return 0}
 }
 d=Math.min(d,o.hp);o.hp-=d;o.hurt=time+.12;o.lastDamage=time
 if(d>0)regionalHit(o,src,d,toxic,crit,type)
 if(!toxic&&d>0){
  if(o.gear)damageWear(o)
  if(src.gear&&type!=='seal')weaponContact(src,o,attack)
 }
 if(o.mob){o.awake=true;o.trap=0;recordDamage(o,src.owner||src,d)}
 if(o===hero||src===hero||!hero.pref.simple)label(o,(toxic?'毒 ':crit?'暴击 ':pierce?'刺 ':'')+'−'+d,toxic?'#a6ff3d':o===hero?'#ff5b4b':crit?'#ffbf14':src===hero?'#fffde4':'#d8e9ff',crit)
 if(src===hero&&!toxic&&type!=='seal'){
  vowHit(o,type);familyStrike(o,type)
  heal(hero,d*(hero.drain+(type==='blood'?.28:0))*(hero.wound>time?.2:1),'吸血')
  if(worn(hero,16)?.ring===0&&!o.boss&&tiles(o,hero)===1&&Math.random()<.1)stunFor(o,1)
 }
 if(!o.hp&&o===hero&&worn(o,16)?.ring===2&&hero.ringReady<=time+1e-8){
  hero.ringReady=time+ringRecovery
  hero.hp=Math.ceil(hero.max/2);hero.shield=time+3
  label(hero,'特戒复生','#ffe38a',true);log('复生特戒生效 · 冷却 30 秒，未用卷轴','#ffe38a');persist()
 }
 if(o.hp===0){
  unclaim(o);o.dead=time;o.respawn=time+(inGround()?groundRespawn:o.elite?55:26+rand(12))
  if(o===target){const chain=held&&o.mob;stopAttack();held=!!chain}
  if(o===hero){for(const b of bots)closePact(b);auto=false;goal=null;stopAttack();settleRevival();if(field.trail?.active)trailTick();persist();show('dead')}
  else if(o.bot){
   if(o.enemy&&owned){
    duelLoot(o)
    o.grace=Date.now()+138000;hero.pkKills++;hero.rep=Math.min(15,hero.rep+1);pk=false
   }else log(o.name+' 已倒下，稍后归队。','#ffc89c')
   o.enemy=false;o.missingUntil=Date.now()+18000
   for(const m of mobs)if(m.contributors)delete m.contributors[o.id]
   persist()
  }else if(o.mob)reward(o)
 }
 return d
}
function swing(o,t,kind='slash'){
 if(t)face(o,t)
 o.strike=time;o.attackKind=kind
 if(o.gear)return {weapon:worn(o,0),spent:false}
}
function impact(o,n,t,ignore=false,type='',attack){
 if(!t?.hp||!o.hp)return
 const c=Math.random()<o.crit
 const close=type==='melee'||!o.model&&tiles(t,o)===1
 const passive=job===1?0:.1+.012*hero.mastery[4]
 if(close&&Math.random()>o.accuracy+passive){label(t,'闪避','#c9c8bf');return}
 const v=rollStat(o,type==='melee'?0:o.model)
 return hurt(t,v*n*(c?1.82:1)*(o.focus>time&&job===2&&type!=='melee'?1.5:1),o,ignore,c,type,attack)
}
function applyPoison(o,src,red=false,power=0){
 if(red){o.red=time+13;label(o,'红毒','#ff5149');return}
 if(!(o.poison>time))o.poisonTick=time+2.5
 o.poison=time+12.6;o.poisoner=src;o.venom=power
 label(o,'绿毒','#98fb50')
}
function tickPoison(o){
 if(o?.hp&&o.poison>time&&o.poisonTick<=time){
  o.poisonTick+=2.5
  hurt(o,o.venom,o.poisoner,true,false,'poison')
 }
}
function fireBad(o,t,qty,color,kind='orb',r=8,then){
 const epoch=o.pursuit
 const life=clamp(dist(o,t)/690,.11,.42)
 effect(kind,o,color,life,r,{to:t})
 delay(life,()=>{
  if(!t.hp||!o.hp||epoch!==o.pursuit||o.returning||o.lostAt||!visibleLine(o,t))return
  effect('flash',t,color,.29,42)
  if(then)then();else hurt(t,qty,o)
 })
}
function request(i){
 aim=-1
 if(!hero.hp||hero.stun>time)return
 const skill=skillSets[job][i]
 if(skill&&!hasSpell(i)){show('skillbook');learn=i;panel();return}
 if(sanctuary()&&(!skill||skill[5]>0))return note('安全区内不能攻击')
 if(skill){
  if(isPassive(i))return note('被动剑术常驻生效')
  if(cd[i]>time)return note('技能冷却中')
  if(hero.mp<skill[3])return note('魔法不足，请用蓝药')
  if(!skill[5]){execute(i,target);return}
  if(!job&&i===3&&(!target||move.x||move.y)){
   const angle=move.x||move.y?Math.atan2(move.y,move.x):hero.face
   const dir=move.dir??(Math.round((angle||0)*4/Math.PI)+10)%8
   auto=false;goal=null;stopAttack(false)
   execute(3,atDir(hero,dirs[dir],4));return
  }
 }
 if(target?.bot&&!attacking){
  if(protectedPair(hero,target))return note('安全区内不能攻击')
  if(target.grace>Date.now())return note('对方复活保护中')
  if(!pk||target.ally||runArea)return show('team',target.id)
  if(askPact(target,false))return
  if(!job&&i===3&&target.lv>=hero.lv)return note('等级不足，无法推开这个目标')
  attacking=true
 }
 if(target?.pet)return note('请先选择敌方目标')
 if(!canHit(target))lockOn(nearest(mobs.filter(m=>!m.returning&&tiles(hero,m)<=11&&visibleLine(hero,m))))
 if(!canHit(target))return note('附近没有目标')
 if(!job&&i===3&&target.lv>=hero.lv)return note('等级不足，无法推开这个目标')
 cast=i;attacking=true;goal=null
 if(move.x||move.y)hero.strideCast=time+.85
}
function charge(){
 if(hero.fire>time||!canCast(1))return
 hero.fire=time+9;cd[1]=time+reuse(1);hero.mp-=skillSets[0][1][3]
 effect('charge',hero,'#ffd342',.48,52);label(hero,'烈火蓄势','#ffaf2b');cue('cast')
}
function swingLine(origin,d,n,f){
 for(let i=1;i<=n;i++){
  const p=atDir(origin,d,i)
  if(!visibleLine(origin,p))break
  const a=field.taken.get(keyOf(p))
  if(canHit(a))f(a,i)
 }
}
function inArc(h,t){
 const d=vector(h,t),a=dirs.findIndex(([x,y])=>x===d[0]&&y===d[1])
 // Front, adjacent flanks, and one more cell on the swinging side.
 return [0,-1,1,2].map(n=>dirs[(a+n+8)%8]).map(v=>atDir(h,v)).filter(u=>visibleLine(h,u))
}
function execute(i,t){
 const h=hero
 if(i>=0&&!hasSpell(i))return
 if(!job&&i===1)return charge()
 if(!job&&i===-1&&tiles(h,t)===1&&h.fire>time)i=1
 const k=reagent(i,t)
 const S=skillSets[job][i],flame=!job&&i===1
 if(S&&!flame){
  if(!canCast(i)||isPassive(i))return
  if(job===1&&i===8){if(randomStep()){cd[i]=time+reuse(i);h.mp-=S[3]}return}
  if(job===1&&i===6&&(!t?.mob||t.trial&&!inYard()||t.boss||t.elite||t.bannerPost||t.digger||isDeadType(t)||t.lv>h.lv||typeof t.model==='number')){
   note('只能诱惑等级不高于自己的普通活物');if(!auto)attacking=false;return
  }
  if(job===1&&i===13&&(!t?.mob||!isDeadType(t))){note('圣言只对不死系生效');if(!auto)attacking=false;return}
  if(k>=0){
   if(!h.pots[k]){if(!auto)note(supplies[k]+'已用完');if(S[5]&&!auto)attacking=false;return}
   h.pots[k]--
   if(!h.pots[k])claimStocks()
  }
  cd[i]=time+reuse(i);h.mp-=S[3]
 }
 if(flame)h.fire=0
 const rank=i<0?1:1+.1*h.mastery[i]
 const power=(S?S[4]:1)*rank
 const origin=square(h),ranged=job===1||job===2&&i>=0
 const self=S&&S[5]===0
 // A fired projectile or poison belongs to the selected duel even while
 // strafing. Cancelling, changing target or entering safety revokes it.
 if(!self&&t?.bot&&canHit(t)&&!(job===2&&(i===10||i===11))){
  const life=job===2&&i===1?13:job===1&&i===3?5.3:job===1&&i===16?1.75:.85
  h.aimUntil=Math.max(h.aimUntil||0,time+life)
 }
 const d=t?vector(origin,t):[0,1]
 if(!self)h.hide=0
 const attack=swing(h,self?null:t,flame?'fire':'swing')
 h.ready=time+(job?.65:.53)
 const ang=h.face,hue=shine[worn(h,0)?.t||0]
 const hit=(u,n=power,pierce=false,type='')=>{if(canHit(u)&&h.hp)impact(h,n,u,pierce,type,attack)}
 const near=(center,r)=>enemies().filter(m=>tiles(m,center)<=r&&visibleLine(center,m))
 const group=r=>livingTeam().filter(a=>tiles(a,h)<=r&&visibleLine(h,a))
 cue(S?'cast':'hit')
 if(S&&!hero.pref.simple&&!self&&(i>=7||flame||i===1||!job&&i===2)){
  const v=t?{x:t.x,y:t.y}:origin
  delay(.16,()=>effect('sigil',v,flame?'#ff6424':job===1?'#52bdff':job===2?'#77ffc9':hue,.56,flame?60:job===1?92:58,{ang,job}))
 }
 if(!S){
  const strike=!job&&Math.random()<.21+.035*h.mastery[5]
  if(strike)label(h,'攻杀','#f5cb65')
  delay(.16,()=>{
   if(!t?.hp)return
   if(!ranged){
    effect('arc',origin,hue,.25,76,{ang})
    if(tiles(h,t)===1&&visibleLine(h,t)){effect('flash',t,hue,.2,25);hit(t,strike?1.85:1,false,'melee')}
   }else fireBad(h,t,0,'#ff952d','orb',8,()=>hit(t))
  });return
 }
 if(!job){
  if(i===7||i===8)label(h,S[0],i===7?'#83e6ff':'#ffcb53',true)
  if(i===3){
   for(let k=0;k<4;k++){
    const p=atDir(h,d)
    if(sanctuary(p)||!stepOK(tx(h),ty(h),...d))break
    const a=occupied(p,h)
    if(a){
     if(!canHit(a)||a.lv>=h.lv||a.boss)break
     pushUnit(a,d,2);hit(a)
     if(!occupied(p,h))relocate(h,p,.12)
     break
    }
    relocate(h,p,.12)
   }
   if(tiles(origin,h)){h.oldX=origin.x;h.oldY=origin.y;h.arrival=time+.21}
   effect('line',origin,'#ff7539',.35,dist(origin,h)+50,{ang});return
  }
  if(i===6){
   for(const m of near(h,3))if(m.mob&&!m.boss&&m.lv<h.lv)stunFor(m,3*rank)
   effect('rise',h,'#ffd279',.58,126);return
  }
  const arc=i===0?inArc(h,t):null
  delay(.16,()=>{
   if(!h.hp)return
   if(arc){
    effect('arc',origin,'#ffda65',.32,89,{ang})
    for(const u of arc){
     const a=field.taken.get(keyOf(u))
     if(canHit(a))hit(a,power*(keyOf(u)===keyOf(arc[0])?1:.6))
    }
   }else if(flame){
    effect('arc',origin,'#ff5014',.4,98,{ang})
    swingLine(origin,d,1,a=>{effect('flare',a,'#ff5915',.55,84);hit(a)})
   }else{
    effect('line',origin,i===8?'#ffcb53':'#83e6ff',.35,dist(origin,atDir(origin,d,S[5]))+18,{ang})
    swingLine(origin,d,S[5],(a,k)=>{
     if(i===2)hit(a,k===2?power*(h.relicIds.has(11)?1.30:1):1,k===2,k===2?'stab':'')
     else hit(a,power*(i===7?(k===1?1:.73):k>=3?1.24*(h.relicIds.has(52)&&a.mob?1.24:1):1))
    })
   }
  });return
 }
 if(job===1){
  if(i===2){h.shield=time+10*rank;effect('rise',h,'#5fc2ff');return}
  if(i===5){for(const m of near(h,2))pushUnit(m,vector(h,m),3);effect('flare',h,'#ff8844',.44,120);return}
  if(i===6){
   if(!inYard()){unclaim(t);t.hp=0;t.dead=time;t.respawn=time+95}
   stopAttack()
   summonPet(t.model,'驯·'+t.name,true);return
  }
  if(i===12){
   effect('bolt',h,'#a5f5ff',.6,125)
   for(const m of near(h,3)){hit(m);if(!m.boss)stunFor(m,.6)}
   return
  }
  const p=square(t)
  delay(.16,()=>{
   if(!h.hp||[0,4,9,13,14,15].includes(i)&&!canHit(t))return
   switch(i){
    case 0:effect('bolt',t,'#a4eaff',.44,58);hit(t);if(!t.boss)stunFor(t,.42);break
    case 1:effect('ice',p,'#87f4ff',.87,150);for(const a of near(p,3)){a.slow=time+4;hit(a)}break
    case 3:{
     let touched=false
     const cells=[p,...[0,2,4,6].map(k=>atDir(p,dirs[k]))].filter(u=>visibleLine(p,u))
     for(const u of cells)effect('fire',u,'#ff641a',5,39)
     for(let n=0;n<8;n++)delay(n*.66,()=>cells.forEach(u=>{
      const a=field.taken.get(keyOf(u))
      if(canHit(a)&&!(a.fireTick>time)){a.fireTick=time+.55;hit(a,power*(h.relicIds.has(32)&&a.mob&&h.shield>time?1.18:1),false,touched?'burn':'');touched=true}
     }))
     break
    }
    case 4:case 9:fireBad(h,t,0,'#ff9630','orb',i===9?14:8,()=>{effect('flare',t,'#ffa32e',.31,38);hit(t)});break
    case 7:case 11:effect('line',origin,i===7?'#fa6c28':'#b5faff',.49,dist(origin,atDir(origin,d,S[5])),{ang});swingLine(origin,d,S[5],a=>hit(a));break
    case 10:effect('flare',p,'#ff7524',.54,92);for(const a of near(p,2))hit(a);break
    case 13:effect('bolt',t,'#fff8ac',.5,68);if(!t.boss&&!t.elite&&t.lv<h.lv&&Math.random()<.48)hurt(t,t.hp*5,h,true,false,'',attack);else hit(t);break
    case 14:effect('ice',t,'#98f7ff',.49,52);hit(t);t.slow=time+3;pushUnit(t,d,2);break
    case 15:effect('flare',t,'#fb4419',.62,100);hit(t,power*(t.mob&&h.relicIds.has(39)&&t.hp<t.max/2?1.25:1));t.mp=Math.max(0,(t.mp||0)-35);t.cool+=1.2;break
    case 16:for(let n=0;n<3;n++)delay(.62*n,()=>{
     for(let k=0;k<4;k++)effect('flare',atDir(p,dirs[k*2],2),'#ff792b',.58,72)
     for(const a of near(p,3))hit(a,power*(a.mob&&h.relicIds.has(51)&&a.fireTick>time?1.25:1))
    })
   }
  })
  return
 }
 switch(i){
  case 0:fireBad(h,t,0,'#ffdb3f','paper',12,()=>{effect('flare',t,'#ffa228',.43,45);hit(t)});break
  case 1:if(t.bot&&canHit(t))hero.petOrder=true;effect('venom',t,'#64ff47',.82,64);applyPoison(t,h,k===4,Math.round(rollStat(h)*.64*rank));break
  case 2:case 12:{
   const whom=t?.ally||t?.pet?t:h
   for(const a of i===2?[whom]:group(4)){
    heal(a,(rollStat(h)*.56+a.max*(i===2?.22:.17))*rank,'治愈');effect('rise',a,'#58ff89',.78,56)
   }
   break
  }
  case 3:case 5:summonPet(i===3?'pet':'guard');pet.atk*=rank;break
  case 6:case 7:case 8:case 9:{
   const key=i===8?'resist':i===9?'protect':'hide'
   for(const a of i===6?[h]:group(3)){a[key]=time+(i<=7?8:30)*rank;effect('rise',a,i<=7?'#9296de':'#ffdfa5',.65,64)}
   break
  }
  case 10:t.read=time+30;label(t,'心灵启示','#8adfff');if(!auto)attacking=false;break
  case 11:effect('rise',t,'#ffdc4c',.88,94);for(const a of near(t,2))if(a.mob&&!a.boss&&a.lv<h.lv)a.trap=time+7*rank;if(!auto)attacking=false;break
  case 13:for(const a of near(h,2))pushUnit(a,vector(h,a),3);effect('rise',h,'#88f4ff',.46,96);break
  case 14:effect('bolt',t,'#ff5454',.44,61);hit(t,power*(t.mob&&h.relicIds.has(53)&&t.poison>time?1.25:1),false,'blood');break
  case 15:h.focus=time+6*rank;effect('charge',h,'#ffe46b',.64,75);break
 }
}

function steer(direction,precise,dt=0){
 const d=dirs[typeof Orbit==='undefined'?direction:Orbit.direction(direction)]
 face(hero,atDir(hero,d))
 return stepTo(hero,d,precise?172:252,dt,true)
}
function swordAttack(h,t,d,los,moving=false){
 if(!los)return -1
 const [fire,moon,stab,sky,sun]=h.autoSword
 const pierce=stab&&canCast(2)&&second(h,t)
 // Aimed attacks already have a cast. For basic attacks only use a line
 // skill on an open ray, so the left thumb never gets pulled into a chase.
 const line=d>0&&aligned(h,t)
 const skyReady=sky&&line&&d<=skillSets[0][7][5]&&canCast(7)
 const sunReady=sun&&line&&d<=skillSets[0][8][5]&&canCast(8)
 const finisher=sunReady&&(d>=3||!skyReady)?8:skyReady?7:-1
 if(moving&&d!==1&&!pierce&&finisher<0)return -1
 const reserve=d===1?0:finisher>=0?skillSets[0][finisher][3]:pierce?skillSets[0][2][3]:0
 if(fire&&d<=3&&canCast(1)&&h.mp>=skillSets[0][1][3]+reserve)charge()
 if(d===1&&h.fire>time)return -1
 if(finisher>=0)return finisher
 if(pierce)return 2
 if(moon&&canCast(0)&&d===1&&!(h.fire>time)&&inArc(h,t).filter(p=>canHit(field.taken.get(keyOf(p)))).length>=2)return 0
 return -1
}
function playerStep(dt){
 const x=move.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)
 const y=move.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)
 const h=hero
 if(h.stun>time||h.arrival>time)return
 const queued=h.queuedStep
 h.queuedStep=null
 if(queued&&!x&&!y&&queued.until>=time&&!attacking&&!goal&&!auto&&h.strike<=time-.18){
  if(inFair())runArea.follow=false
  steer(queued.dir,queued.precise)
  return
 }
 if(x||y){
  if(inFair())runArea.follow=false
  // Keep the left thumb in control. A right-thumb attack may wait one
  // swing for reach or cooldown, but must never pull the player into a chase.
  if(attacking&&h.strideCast>time&&canHit(target)){
   const d=tiles(h,target),los=visibleLine(h,target)
   const strike=h.ready<=time&&cast<0&&!job?swordAttack(h,target,d,los,true):cast
   const range=strike<0?(job===1?7:1):skillSets[job][strike][5]
   if(h.ready<=time&&d<=range&&los&&(!lineSkill(strike)||aligned(h,target))){
    execute(strike,target);stopAttack(false)
    return
   }
  }else if(attacking||held||auto||h.strideCast)stopAttack(false)
  auto=false;goal=null;h.path=null
  const a=Math.round(Math.atan2(y,x)*4/Math.PI)
  const d=move.dir!=null&&x===move.x&&y===move.y?move.dir:(a+10)%8
  if(h.strike<=time-.18){
   move.tried=true
   steer(d,move.precise,dt)
  }
  return
 }
 if(inFair()&&runArea.follow&&!goal&&!attacking){
  const a=runArea.followers[0]
  if(a&&tiles(hero,a)>2)walk(hero,a,dt,230,2)
 }
 if(goal){
  if(tiles(h,goal)<=goal.reach&&visibleLine(h,goal)){
   const {site,quarry}=goal;goal=null
   if(site)enterSite(site)
   else if(quarry?.hp&&tiles(h,quarry)<=13){lockOn(quarry);auto=true}
  }else walk(h,goal,dt,258,goal.reach)
  return
 }
 if(target&&(!target.hp||target.bot&&(!target.present||target.ally&&autoPlayer)||target.returning||tiles(h,target)>14&&!inTale()&&!(inFair()&&target.contestant)&&!(layer===2&&target.boss)))stopAttack()
 if(auto&&onRiver()&&runArea.c.mode==='guard'&&(!target||!target.runner)){
  const runner=closestRunner()
  if(runner)lockOn(runner)
 }
 if(auto&&onRiver()&&runArea.boss?.covered&&(!target||target===runArea.boss))lockOn(nearest(livingImages()))
 if(field.trail?.active&&trailAuto())return
 if(!target&&(auto||held))lockOn(nearest(mobs.filter(m=>(!inYard()||m.arena===runArea.round)&&canHit(m)&&!m.lostAt&&tiles(h,m.home)<=leash(m)&&tiles(m,h)<=9&&visibleLine(h,m))))
 if(!target&&auto&&layer===5&&h.rules.patrol&&h.ready<=time&&!(h.scoutAt>time)){
  const b=patrolLodge()
  if(b){
   const site=field.points[b.lair]
   goal={...square(site),site,reach:9};h.path=null
  }
  h.scoutAt=time+.8
 }
 if(target||!auto)h.scoutAt=0
 else if(h.rules.patrol&&zone.id&&!runArea&&!hero.cleared&&!autoPlayer&&h.ready<=time){
  if(!h.scoutAt)h.scoutAt=time+1.3
  if(time>=h.scoutAt){
   h.scoutAt=time+1
   const list=mobs.filter(m=>canHit(m)&&!m.lostAt&&tiles(h,m)<=48).sort((a,b)=>dist(a,h)-dist(b,h))
   let path=null
   for(const m of list.slice(0,8)){
    const q=route(h,m,1)
    if(q?.length&&q.length<=60&&(!path||q.length<path.length))path=q
   }
   if(path){const p=path[Math.max(0,path.length-6)];goal={...p,reach:0};h.path=null;h.scoutAt=time+.8}
  }
 }
 if(auto&&h.ready<=time){
  if(job===2){
   if(h.hp<h.max*.62&&readyArt(2)){execute(2);return}
   if(!pet?.hp&&h.pots[3]){
    const summon=hasSpell(3)&&enabledArt(3)?3:5
    if(readyArt(summon)){execute(summon);return}
   }
   if(target&&attacking&&h.pots[3]&&tiles(h,target)<=8){
    if(!(h.protect>time)&&readyArt(9)){execute(9);return}
    if(!(h.resist>time)&&readyArt(8)){execute(8);return}
   }
   if(target&&attacking&&tiles(h,target)<=7&&visibleLine(h,target)&&readyArt(15)){execute(15);return}
  }
  if(job===1&&target&&readyArt(2)&&!(h.shield>time)){execute(2);return}
 }
 if(!canHit(target)||!attacking||h.ready>time)return
 const d=tiles(h,target),los=visibleLine(h,target)
 if(cast<0&&job===0)cast=swordAttack(h,target,d,los)
 if(cast<0&&job&&auto){
  const list=job===1?[3,16,15,1,0,4]:[1,14,0]
  cast=list.find(i=>{
   if(!readyArt(i))return false
   if(job===2&&i===1&&(!h.pots[4]||target.red>time)&&(!h.pots[5]||target.poison>time))return false
   const k=reagent(i,target)
   return k<0||h.pots[k]
  })??-1
  // Wait out a short paper-charm cooldown instead of running into melee
  // between two ranged attacks. Manual attacks still use the selected skill.
  if(job===2&&cast<0&&hasSpell(0)&&cd[0]>time&&h.pots[3]&&h.mp>=skillSets[job][0][3]&&
    d<=skillSets[job][0][5]&&los)return
 }
 const range=cast<0?(job===1?7:1):skillSets[job][cast][5],straight=lineSkill(cast)
 if(d>range||!los||straight&&!aligned(h,target)){
  walk(h,target,dt,248,range,straight);return
 }
 if(h.ready<=time){
  const once=job!==0&&cast>=0&&!auto&&!held
  if(cast>=0&&!canCast(cast)){
   if(once)return stopAttack(false)
   cast=-1
  }
  execute(cast,target);cast=-1
  if(once)stopAttack(false)
 }
}

