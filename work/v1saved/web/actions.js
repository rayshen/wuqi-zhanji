'use strict'
function nearest(arr,from=hero,range=Infinity){
 let best=null
 for(const m of arr)if(m.hp>0){const d=dist(m,from);if(d<range){best=m;range=d}}
 return best
}
function livingTeam(){return [hero,...bots.filter(b=>b.ally),pet].filter(b=>b?.hp>0)}
function canHit(b){return !!(b?.hp&&(b.mob||b.bot&&!b.ally&&zone.id&&(b.enemy||pk&&b===target)))}
function enemies(){return [...mobs,...bots].filter(canHit)}
function face(o,t){o.face=Math.atan2(t.y-o.y,t.x-o.x)}
function walk(o,t,dt,speed,stop=2){
 if(o.stun>time||o.strike>time-.24)return
 const d=dist(o,t);if(d<=stop)return
 face(o,t)
 const s=Math.min(d-stop,speed*dt*(o.slow>time?.45:1))
 o.x+=Math.cos(o.face)*s;o.y+=Math.sin(o.face)*s
 o.walk+=s;o.moving=s>.05;keepIn(o)
}
function heal(o,n){if(o?.hp>0)o.hp=Math.min(o.max,o.hp+Math.round(n))}
function drink(i,manual=true){
 if(!hero.hp)return
 if(i===3){if(zone.id)travel(0);else note('已在龙沙城');return}
 if(hero.pots[i]<=0){if(manual)note('已用完，点商铺补给');return}
 const key='last'+i
 if(hero[key]>time){if(manual)note('稍后再用');return}
 if(i===0){
  if(hero.hp>=hero.max)return
  heal(hero,hero.max*.32);effect('rise',hero,'#ff4431',.48,38)
 }else if(i===1){
  if(hero.mp>=hero.mpMax)return
  hero.mp=Math.min(hero.mpMax,hero.mp+Math.floor(hero.mpMax*.45));effect('rise',hero,'#4c9bff',.48,38)
 }else{
  if(!zone.id)return note('安全区内无法使用随机卷')
  stopAttack();auto=false;goal=null
  effect('rise',hero,'#ba76ff');hero.x=245+rand(1010);hero.y=303+rand(470);effect('rise',hero,'#ba76ff')
 }
 hero[key]=time+(i===0?3.5:2);hero.pots[i]--
}
function stopAttack(){attacking=false;cast=-1;target=null;held=false}
function lockOn(o,go=true){
 if(!o?.hp)return
 target=o;attacking=go;goal=null;cast=-1
}
function duel(b){
 if(!zone.id)return note('城内禁止切磋，请先传送至野外')
 if(b.ally)return note('队友受保护，不能攻击')
 if(b.hp<=0)return note('对方尚未复活')
 closePanel();auto=false;pk=true;lockOn(b)
}
function hurt(o,amount,src,pierce=false,crit=false){
 if(!o?.hp||!src?.hp)return 0
 if(o.bot&&!o.ally&&!o.enemy){
  if(src!==hero||!pk||!zone.id||target!==o)return 0
  o.enemy=true;talk(o,'还真动手？接招！')
 }
 if(o.bot&&o.ally&&src===hero||src.bot&&o===hero&&!src.enemy)return 0
 const diff=zone.lv-hero.lv,factor=clamp(1+(diff-12)/38,1,4)
 const d=Math.max(1,Math.round(amount*(pierce?1:1-o.armor)*(o.shield>time?.5:1)*(o.poison>time?1.20:1)*(o.mob?1/factor:src.mob?factor:1)))
 o.hp=Math.max(0,o.hp-d);o.hurt=time+.12;o.lastDamage=time
 if(o.mob)o.awake=true
 if(o===hero||src===hero||!hero.pref.simple)label(o,(crit?'暴击 ':'')+(o===hero?'−':'')+d,o===hero?'#ff5b4b':crit?'#ffbf14':src===hero?'#fffde4':'#d8e9ff',crit)
 if(src===hero)heal(hero,d*hero.drain)
 if(o.hp===0){
  o.dead=time;o.respawn=time+10+rand(6)
  if(o===target)stopAttack()
  if(o===hero){auto=false;stopAttack();persist();show('dead')}
  else if(o.bot){
   if(o.enemy){
    const pool=o.gear.filter(Boolean)
    if(pool.length){
     const e=pick(pool)
     o.gear[o.gear.indexOf(e)]=null;e.origin=o.model
     dropAt(o,e,0,1,o.name)
     log('【切磋】'+o.name+' 掉落了 '+titleOf(e,o.model),'#ff8b47');cue('drop')
    }
    hero.pkKills++;pk=false
   }else log(o.name+' 已倒下，稍后归队。','#ffc89c')
   o.enemy=false;o.missingUntil=Date.now()+18000;persist()
  }else if(o.mob)reward(o)
 }
 return d
}
function swing(o,t,kind='slash'){
 if(t)face(o,t)
 o.strike=time;o.attackKind=kind
}
function impact(o,n,t,ignore=false){
 if(!t?.hp||!o.hp)return
 const c=Math.random()<o.crit
 hurt(t,o.atk*n*(.93+Math.random()*.14)*(c?1.82:1),o,ignore,c)
}
function fireBad(o,t,qty,color,kind='orb',r=8,then){
 const life=clamp(dist(o,t)/690,.11,.42)
 effect(kind,o,color,life,r,{to:t})
 delay(life,()=>{
  if(!t.hp||!o.hp)return
  effect('flash',t,color,.29,42)
  if(then)then();else hurt(t,qty,o)
 })
}
function request(i){
 if(!hero.hp)return
 const skill=skillSets[job][i]
 if(!zone.id&&(!skill||skill[5]))return note('安全区内不能攻击')
 if(i>=0){
  if(cd[i]>time)return note('技能冷却中')
  if(hero.mp<skill[3])return note('魔法不足，请用蓝药')
  if(!skill[5]){execute(i,null);return}
 }
 if(!canHit(target))lockOn(nearest(mobs))
 if(!canHit(target))return note('附近没有目标')
 cast=i;attacking=true;goal=null
}
function execute(i,t){
 const h=hero,S=skillSets[job][i]
 if(S&&(cd[i]>time||h.mp<S[3]))return
 if(S){cd[i]=time+S[2];h.mp-=S[3]}
 const power=S?S[4]:1,k=job*4+i
 swing(h,t,k===1?'fire':'swing')
 h.ready=time+(S?.62:job?.7:.55)
 const ang=h.face,origin={x:h.x,y:h.y}
 const hit=(u,n=power,pierce=false)=>{if(canHit(u)&&h.hp)impact(h,n,u,pierce)}
 const near=(center,r)=>enemies().filter(m=>dist(m,center)<r)
 const hpcolor=shine[h.gear[0]?.t||0]
 cue(S?'cast':'hit')
 if(!S){
  delay(.18,()=>{
   if(!t?.hp)return
   if(job===0){
    effect('arc',origin,hpcolor,.25,83,{ang})
    if(dist(h,t)<114){effect('flash',t,hpcolor,.2,25);hit(t)}
   }else fireBad(h,t,0,job===1?'#ff952d':'#ffdf44',job===1?'orb':'paper',8,()=>hit(t))
  });return
 }
 if(k===3){
  h.x=t.x-Math.cos(ang)*32;h.y=t.y-Math.sin(ang)*32;keepIn(h)
  effect('line',origin,'#ff7539',.4,dist(origin,h)+60,{ang})
  if(!t.boss){t.x+=Math.cos(ang)*52;t.y+=Math.sin(ang)*52;keepIn(t);t.stun=time+1.35}
  hit(t);return
 }
 if(k===6){h.shield=time+10;effect('rise',h,'#5fc2ff');return}
 if(k===10){
  for(const a of livingTeam()){heal(a,a.max*.3);effect('rise',a,'#58ff89',.78,56);label(a,'+'+Math.floor(a.max*.3),'#75ff8d')}
  return
 }
 if(k===11){summonPet();return}
 if(k===1)effect('charge',h,'#ffd342',.32,52)
 delay(k===1?.31:.18,()=>{
  if(!h.hp||!t)return
  if(k===0||k===2){
   effect(k===0?'arc':'line',origin,k===0?'#ffd35b':'#83e6ff',.4,k===0?132:224,{ang})
   for(const m of near(origin,k===0?141:228)){
    const dx=m.x-origin.x,dy=m.y-origin.y,projection=dx*Math.cos(ang)+dy*Math.sin(ang)
    if(m!==t&&(projection<0||k===2&&Math.abs(dx*Math.sin(ang)-dy*Math.cos(ang))>40))continue
    hit(m,power,k===2);effect('flash',m,hpcolor,.23,30)
   }
  }else if(k===1){
   effect('arc',h,'#ff4414',.4,117,{ang});effect('flare',t,'#ff5415',.58,81)
   hit(t);for(let a=1;a<=3;a++)delay(a*.66,()=>{if(t.hp){hit(t,.32);effect('flash',t,'#ff6723')}})
  }else if(k===4){
   effect('bolt',t,'#a4eaff',.44,58);hit(t)
   if(!t.boss)t.stun=time+.42
  }else if(k===5){
   effect('ice',t,'#87f4ff',.87,156)
   for(const a of near(t,158)){a.slow=time+4;hit(a)}
  }else if(k===7){
   const p={x:t.x,y:t.y}
   effect('fire',p,'#ff641a',5,119)
   for(let a=0;a<8;a++)delay(a*.66,()=>near(p,122).forEach(m=>hit(m)))
  }else if(k===8){
   fireBad(h,t,0,'#ffdb3f','paper',12,()=>{
    effect('flare',t,'#ffa228',.43,55)
    hit(t);for(const a of near(t,93))if(a!==t)hit(a,.7)
   })
  }else if(k===9){
   effect('venom',t,'#64ff47',.82,132)
   for(const a of near(t,133)){
    a.poison=time+5;hit(a)
    for(let n=1;n<=5;n++)delay(n*.95,()=>{if(a.hp)hit(a,.46)})
   }
  }
 })
}
function playerStep(dt){
 const x=move.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)
 const y=move.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)
 const h=hero
 if(h.stun>time)return
 if(x||y){
  auto=false;goal=null;stopAttack()
  walk(h,{x:h.x+x*220,y:h.y+y*220},dt,247)
  return
 }
 if(goal){
  walk(h,goal,dt,247)
  if(dist(h,goal)<6){const run=goal.run;goal=null;if(run)run()}
  return
 }
 if(!target?.hp){target=null;if(auto||held)lockOn(nearest(mobs))}
 if(target?.bot&&(!pk||target.ally)){stopAttack();return}
 if(auto&&h.ready<=time){
  if(job===2&&cd[3]<=time&&!pet?.hp&&h.mp>=30){execute(3);return}
  if(job===2&&cd[2]<=time&&h.hp<h.max*.62&&h.mp>=25){execute(2);return}
  if(job===1&&target&&cd[2]<=time&&h.mp>=22){execute(2);return}
 }
 if(!target||!attacking)return
 const d=dist(h,target)
 if(cast<0&&auto){
  const list=job===0?(d>165?[3,2]:[1,0,2]):job===1?[3,1,0]:[1,0]
  cast=list.find(i=>cd[i]<=time&&h.mp>=skillSets[job][i][3])??-1
 }
 const range=cast<0?(job===0?75:245):skillSets[job][cast][5]
 if(d>range+(target.boss?12:0)){walk(h,target,dt,248,range-6);return}
 if(h.ready<=time){
  if(cast!==-1&&h.mp<skillSets[job][cast][3])cast=-1
  execute(cast,target);cast=-1
 }
}
