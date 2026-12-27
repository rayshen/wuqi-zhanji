'use strict'
const jobs=['战士','法师','道士'],tiers=['玄铁','赤血','星魂','火龙'],slots=['武器','衣甲','戒指','斗笠','勋章']
const names=[['斩马刀','破军刀','星陨','龙焰巨刃'],['青木杖','赤焰杖','星河权杖','龙息权杖'],['青锋剑','灵蛇剑','星魂剑','炎龙道剑']]
const colors=['#fff1ce','#78c3ff','#ef96ff','#ffd345']
const skillSets=[
 [['半月',25,2,12,1.45,'cleave',118],['烈火',24,4,20,3.2,'blast'],['护体',29,12,18,0,'shield']],
 [['雷电',26,1.8,13,2.1,'thunderstrike'],['冰咆哮',28,4,26,1.65,'freeze',135],['魔法盾',29,12,18,0,'shield']],
 [['灵符',30,1.6,10,2,'blast'],['施毒',31,4,14,1.4,'spark_green',95],['治疗',32,7,20,0,'heal']]
]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rand=n=>Math.floor(Math.random()*n),key='longsha-trial-1'
const W=1500,H=1110
let time=0,field=false,job=0,hero,bot,mobs=[],drops=[],fx=[],events=[],logs=[],target=null,goal=null,auto=false,pk=false,attacking=false,cast=-1,upgrade,saveProblem=false
let move={x:0,y:0},keys={},cd=[0,0,0],held=false,jobData={}
try{jobData=JSON.parse(localStorage.getItem(key))||{}}catch{saveProblem=true}
function persist(){
 if(!hero)return
 jobData[job]={gear:hero.gear,bag:hero.bag,gold:hero.gold,xp:hero.xp,kills:hero.kills,first:hero.first,botGear:bot.gear}
 try{localStorage.setItem(key,JSON.stringify(jobData))}catch{saveProblem=true}
}
function item(slot,tier,role=job){
 const n=slot?tiers[tier]+['','战衣','戒指','斗笠','勋章'][slot]:names[role][tier]
 return {slot,tier,n,icon:[role,3,7,10,11][slot],v:([8,5,4,3,4][slot])*(tier+1)+(tier?rand(4):0)}
}
function unit(name,x,y,hp,model){
 return {name,x,y,hp,max:hp,model,dir:6,ready:0,walk:0,strike:-1,def:0,hurt:0,poison:0}
}
function stats(){
 const g=hero.gear
 hero.lv=80+Math.min(220,Math.floor(hero.xp/100))
 hero.atk=[32,30,27][job]+g.reduce((n,e)=>n+(e&&e.slot!==1&&e.slot!==3?e.v:0),0)+hero.lv-80
 hero.max=[640,420,510][job]+((g[1]?.v||0)+(g[3]?.v||0))*12+5*(hero.lv-80)
 hero.hp=Math.min(hero.max,hero.hp)
}
function start(j){
 job=j
 const s=jobData[j]||{}
 hero=Object.assign(unit('无名',750,335,1,j),{gear:s.gear||[item(0,0),item(1,0),null,null,null],bag:s.bag||[],gold:s.gold||0,xp:s.xp||0,kills:s.kills||0,first:!!s.first,mp:180})
 bot=Object.assign(unit('清风客',880,340,490,2),{gear:s.botGear||[item(0,2,2),item(1,1),item(2,2),item(3,1),item(4,1)],ally:false})
 cd=[0,0,0];time=0;logs=[];upgrade=null
 stats();travel(false);persist()
}
function travel(out){
 field=out;target=goal=null;attacking=pk=auto=held=false;cast=-1;hero.x=750;hero.y=out?605:345
 bot.x=900;bot.y=hero.y+20;bot.enemy=false;bot.hp=bot.max;bot.poison=hero.poison=0;bot.charge=true;bot.ready=0;hero.strike=bot.strike=-1;hero.walk=bot.walk=0;hero.dir=bot.dir=7
 hero.hp=hero.max;hero.mp=180;hero.ready=0;hero.def=0
 mobs=[];drops=[];events=[];fx=[]
 if(out){
   for(let i=0;i<15;i++){
     const boss=i===14,ang=i*2.4,r=i<3?112+i*55:260+rand(150)
     const m=unit(boss?'骷髅统领':i%3?'骷髅刀手':'地穴小妖',boss?765:750+r*Math.cos(ang),boss?278:560+r*.81*Math.sin(ang),boss?1400:i%3?160:112,boss?'skeleton_mage':i%3?'skeleton':'goblin')
     m.boss=boss;m.home={x:m.x,y:m.y};mobs.push(m)
   }
   log('进入古墓，北侧红点是统领。','#ffc249')
 }else log('龙沙城安全区 · 点右上「传送」去古墓。','#76ff9d')
 if(bot.ally)log('清风客：跟着你走。','#84e9ff')
 hud();closePanel();persist()
}
function log(t,c='#ffe9be'){logs.push([t,c]);if(logs.length>30)logs.shift()}
function label(o,str,color){fx.push({x:o.x+(o===hero?-34:31),y:o.y-49,t:time,str,color,life:.72})}
function effect(o,type,dir=0){fx.push({x:o.x,y:o.y,t:time,type,dir,life:.45})}
function face(a,b){a.dir=(Math.round(Math.atan2(b.y-a.y,b.x-a.x)*4/Math.PI)+12)%8}
function step(a,b,s,dt){
 let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 if(d<2)return
 face(a,b);const f=Math.min(s*dt,d)/d
 a.x=clamp(a.x+dx*f,126,W-126);a.y=clamp(a.y+dy*f,field?218:245,H-134);a.walk=time+.08
}
function nearest(a,list){return list.filter(m=>m.hp>0).sort((u,v)=>dist(u,a)-dist(v,a))[0]}
function fightable(o){return field&&o&&o.hp>0&&(o!==bot||(pk&&!bot.ally))}
function aim(o){target=o;goal=null;attacking=false;cast=-1}
function attack(i=-1){
 const sk=skillSets[job][i]
 if(!field)return toast('安全区不能攻击，点「传送」出城')
 if(sk&&(time<cd[i]||hero.mp<sk[3]))return toast(time<cd[i]?'技能冷却中':'法力不足')
 if(i===2){use(i,hero);return}
 if(target===bot&&!fightable(bot))return toast(bot.ally?'队友不可攻击':'先把左上「和平」切换为「全体」')
 if(!fightable(target))aim(nearest(hero,mobs))
 if(!target)return toast('附近没有目标')
 attacking=true;goal=null;cast=i
}
function use(i,o){
 const a=hero,sk=skillSets[job][i]||['普攻',0,0,0,1,job===0?'cleave':'spark_orange']
 if(i>=0){if(a.mp<sk[3]||time<cd[i])return;a.mp-=sk[3];cd[i]=time+sk[2]}
 a.ready=time+.58;a.strike=time;a.action=job||i===2?'cast':'swing'
 if(i===2){
   if(job===2){for(let p of bot.ally?[hero,bot]:[hero]){if(p.hp>0){p.hp=Math.min(p.max,p.hp+230);effect(p,'heal');label(p,'+230','#66ff87')}}}
   else a.def=time+6
   return
 }
 face(a,o)
 if(o===bot&&!o.enemy){o.enemy=true;log('清风客：接招！','#ffad70')}
 cue(job?'cast':'hit');const spot={x:o.x,y:o.y},dir=a.dir
 const victims=[o,...(sk[6]?mobs.filter(m=>m!==o&&m.hp>0&&dist(m,spot)<sk[6]):[])]
 events.push({when:time+.16,fire:()=>{
  if(sk[5]==='cleave')effect(a,'cleave',dir)
  for(let v of victims){
   if(!fightable(v))continue
   if(sk[5]!=='cleave')effect(v,sk[5])
   if(sk[0]==='施毒'){v.poison=time+4;v.tick=time+.6}
   if(sk[0]==='冰咆哮')v.frost=time+2
   hit(v,Math.round(a.atk*sk[4])+rand(8))
  }
 }})
}
function hit(o,d){
 if(o.hp<=0)return
 if(o.def>time)d=Math.round(d*.45)
 o.hp=Math.max(0,o.hp-d);o.hurt=time+.09
 label(o,'-'+d,o===hero?'#ff5940':'#ffe577')
 if(o.hp)return
 o.dead=time;o.revive=time+(o.boss?26:14);o.poison=0
 if(target===o)aim(null)
 if(o===hero){auto=false;pk=false;bot.enemy=false;return}
 if(o===bot){
   if(o.enemy){
    let choices=bot.gear.filter(Boolean),g=choices[rand(choices.length)]
    if(g){bot.gear[g.slot]=null;drop(o,g);log('清风客掉落了「'+g.n+'」','#ffcc55')}
   }
   bot.enemy=false;pk=false;hud();persist();return
 }
 hero.gold+=o.boss?500:25;hero.xp+=o.boss?100:18;hero.kills++;stats()
 const rare=o.boss||!hero.first
 if(rare||Math.random()<.78)drop(o,item(!hero.first?0:rand(5),o.boss?3:rare?2:rand(100)<16?2:rand(2)))
 if(o.boss){drop({x:o.x-54,y:o.y+30},item(4,2));log('骷髅统领倒下了！','#ffcf59')}
 hero.first=true;persist()
}
function drop(o,g){if(g.tier>1)cue('drop');drops.push({x:o.x,y:o.y,g,t:time})}
function better(g){return g.v>(hero.gear[g.slot]?.v||0)}
function pick(d){
 if(hero.bag.length>=48){if(!d.full){toast('背包已满，请一键回收');d.full=true}return}
 drops.splice(drops.indexOf(d),1);hero.bag.push(d.g);log('拾取了 '+d.g.n,colors[d.g.tier])
 if(better(d.g)&&(!upgrade||upgrade.v<d.g.v)){upgrade=d.g;upgrade.until=time+10;hud()}
 persist()
}
function wear(g){
 let k=hero.bag.indexOf(g)
 if(k<0)return
 const old=hero.gear[g.slot]
 hero.gear[g.slot]=g;hero.bag.splice(k,1);if(old)hero.bag.push(old)
 cue('gear');log('已穿戴 '+g.n,colors[g.tier]);upgrade=null;stats();persist();hud()
}
function recycle(){
 let count=0,gold=0
 hero.bag=hero.bag.filter(g=>{
   if(g.lock||better(g)||g.tier>=2)return true
   count++;gold+=45*(g.tier+1);return false
 })
 hero.gold+=gold;toast(count?'回收 '+count+' 件，获得 '+gold+' 金币':'没有可回收的低阶装备')
 if(count)log('回收 '+count+' 件，金币 +'+gold)
 persist()
}
function update(dt){
 time+=dt
 let due=events.filter(e=>e.when<=time);events=events.filter(e=>e.when>time);for(let e of due)e.fire()
 fx=fx.filter(e=>time-e.t<e.life)
 if(upgrade&&time>=upgrade.until){upgrade=null;hud()}
 hero.mp=Math.min(180,hero.mp+dt*5)
 const dx=move.x+(keys.d?1:0)-(keys.a?1:0),dy=move.y+(keys.s?1:0)-(keys.w?1:0)
 if(dx||dy)step(hero,{x:hero.x+dx*100,y:hero.y+dy*100},195,dt)
 else if(goal){step(hero,goal,195,dt);if(dist(hero,goal)<3)goal=null}
 if(field&&(auto||held)&&!attacking&&(!target||target!==bot)&&mobs.some(m=>m.hp>0))attack()
 if(attacking&&fightable(target)){
   if(dist(hero,target)>(job?225:67)){if(!dx&&!dy)step(hero,target,195,dt)}
   else if(hero.ready<=time){
    let i=cast
    if(auto&&i<0)i=[1,0].find(k=>cd[k]<=time&&hero.mp>=skillSets[job][k][3])??-1
    use(i,target);cast=-1
   }
 }
 for(let d of [...drops])if(time-d.t>1.15&&(auto||dist(hero,d)<285))pick(d)
 for(let o of [...mobs,bot]){
  if(!o.hp){
    if(time>=o.revive){o.hp=o.max;Object.assign(o,o.home||{x:hero.x+95,y:hero.y});o.charge=true}
    continue
  }
  if(o.poison>time&&o.tick<=time){o.tick=time+.65;hit(o,16);if(!o.hp)continue}
  let foe=hero,speed=58,range=47,dmg=o.boss?50:13
  if(o===bot){
    range=178;speed=165;dmg=16+Math.round((bot.gear[0]?.v||0)/2)
    if(!o.enemy){
      if(!bot.ally)continue
      foe=target&&target!==bot&&attacking?target:nearest(bot,mobs)
      if(dist(hero,bot)>265||!foe||dist(foe,hero)>240){
        if(dist(hero,bot)>90)step(bot,hero,230,dt)
        continue
      }
      dmg=19
    }else if(o.hp<175&&o.charge){o.hp+=90;o.charge=false;effect(o,'heal')}
    if(o.enemy&&dist(o,hero)<85){step(o,{x:o.x*2-hero.x,y:o.y*2-hero.y},85,dt)}
  }else{
    if(bot.ally&&bot.hp&&dist(bot,o)<dist(hero,o))foe=bot
    if(dist(o,foe)>(o.boss?225:155)&&o.hp===o.max)continue
    if(o.frost>time)speed*=.25
  }
  if(dist(o,foe)>range)step(o,foe,speed,dt)
  else if(o.ready<=time){
    face(o,foe);o.strike=time;o.action=o===bot||o.boss?'cast':'swing';o.ready=time+(o===bot?.95:1.35)
    events.push({when:time+.21,fire:()=>{
      if(!o.hp||!foe.hp||(o===bot&&foe!==hero&&!bot.ally)||dist(o,foe)>range+45||o===bot&&foe===hero&&!bot.enemy)return
      effect(foe,o===bot?'spark_green':'spark_orange');hit(foe,dmg)
    }})
  }
 }
 if(!hero.hp)death()
}
