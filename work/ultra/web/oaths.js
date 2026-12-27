'use strict'
// War seals belong to equipment positions. Unequipped or broken pieces give no credit.
const sealSlots=[1,3,4,7,8,9,12,13]
const schoolsOfWar=[
 {name:'天衡',color:'#ffe187',power:'天门斩',desc:['第四击借战士剑气，沿目标方向穿阵','三道剑气并行，破防并震退普通怪物','剑气折返，再斩一次，回蓝 8%']},
 {name:'烬海',color:'#ff985c',power:'流星火雨',desc:['第四击借法师陨火，砸向目标脚下','三轮流星火雨，每轮覆盖目标周围两格','余烬重燃两次，减速并灼伤原地敌人']},
 {name:'无旗',color:'#7df6ee',power:'万家灯火',desc:['第四击借道士灵符，点红毒并回复生命','符火再传两名敌人，治疗附近队友','灯阵护体，五秒内物防与魔御提高']}
]
const resonances=['战士 · 天门斩命中，烈火回气 1.5 秒','法师 · 陨火击中火墙上的目标，伤害 +45%','道士 · 灯火点燃已有绿毒，追加一次毒伤']
const inTale=()=>!!runArea?.tale
function initOath(){
 const j=hero.journey
 j.oath={chapter:0,choices:[],kings:[0,0],dates:[0,0],slots:Array(8).fill(0),...j.oath}
}
const tale=()=>hero.journey.oath
const seals=()=>inYard()?runArea.trialSeals:tale().slots
const sealOpen=i=>inYard()||tale().chapter>=[2,3,1][i]||ascent().entered&&roadPath().chapter>=[2,3,1][i]
const crownNames=[['帝诏·万里封疆','帝诏·定海天衡','帝诏·诛邪敕令'],['魔王·天街血雨','魔王·红莲劫世','魔王·百鬼归潮']]
const crownTrait=e=>e?.crown===1?'断枷 · 战印满势时再落一道魔雷':e?.crown===0?'守城 · 战印满势时恢复 5% 生命':''
function sealCounts(){
 const counts=[0,0,0],slots=seals()
 for(const [i,s] of sealSlots.entries())if(slots[i]&&worn(hero,s))counts[slots[i]-1]++
 return counts
}
function setSeals(i,pos){
 if(!sealOpen(i)||!inYard()&&zone.id)return
 if(pos==null)seals().fill(i+1)
 else if(sealSlots[pos]!=null)seals()[pos]=seals()[pos]===i+1?0:i+1
 hero.momentum=0;persist()
}
function vowHit(v,type){
 if(!v.mob||type==='poison'||type==='burn'||type==='seal'||hero.strokeAt>time||inTale()&&runArea.won)return
 if(!hero.journey?.oath||!seals())return
 const count=sealCounts()
 if(!count.some(n=>n>=2))return
 // One charge per swing even on a wide arc or a persistent wall.
 hero.strokeAt=time+.48
 hero.momentum=(hero.momentum||0)+1
 if(hero.momentum<4)return
 hero.momentum=0
 const from=square(hero),p=square(v),ang=Math.atan2(p.y-from.y,p.x-from.x)
 const base=rollStat(hero),blade=worn(hero,0),r=runArea
 const active=()=>hero.hp&&runArea===r&&(!inTale()||!r.won)
 const foes=()=>mobs.filter(m=>m.hp&&canHit(m)&&!m.lostAt&&(!inYard()||m.arena===r.round)&&visibleLine(hero,m))
 const hit=(m,n)=>hurt(m,base*n,hero,true,false,'seal')
 function pulse(dt,fn){delay(dt,()=>{if(active())fn()})}
 for(let i=0;i<3;i++){
  const k=count[i]
  if(k<2)continue
  const {color,power}=schoolsOfWar[i]
  const name=i===1&&k<4?'陨火':power
  pulse(.08+i*.16,()=>{label(hero,name,color,true);cue('gear')})
  if(i===0){
   const x=Math.cos(ang),y=Math.sin(ang),length=Math.max(268,dist(p,from)+32)
   const slice=back=>{
    const origin=back?{x:from.x+length*x,y:from.y+length*y}:from
    for(const lane of k<4?[0]:[-1,0,1])effect('line',{x:origin.x-lane*43*y,y:origin.y+lane*43*x},color,.42,length,{ang:ang+(back?Math.PI:0)})
    for(const m of foes()){
     const a=m.x-from.x,b=m.y-from.y
     if(a*x+b*y<0||a*x+b*y>length||Math.abs(a*y-b*x)>(k>=4?69:24))continue
     if(!back&&job===0&&m===v)cd[1]=Math.max(time,cd[1]-1.5)
     hit(m,k>=4?1.35:.9)
     if(!back&&k>=4&&m.hp&&!m.boss&&!m.elite&&!m.trial)stepTo(m,vector(from,m),242)
    }
   }
   pulse(.12,()=>slice(false))
   if(k>=6)pulse(.56,()=>{slice(true);hero.mp=Math.min(hero.mpMax,Math.floor(hero.mp+hero.mpMax*.08))})
  }else if(i===1){
   for(let j=0;j<(k>=6?5:k>=4?3:1);j++){
    pulse(.09+j*.38,()=>{
     const a=atDir(p,dirs[(3*j+1)%8],j&&j<3?1:0)
     if(j<3)effect('meteor',a,color,.32,90)
     else effect('fire',p,'#ff6217',.5,88)
    })
    pulse(.4+j*.38,()=>{
     effect('blast',p,'#ff5e1d',.46,j>=3?57:101)
     for(const m of foes())if(tiles(m,p)<=(k<4?1:2)&&visibleLine(p,m)){
      hit(m,(k<4?.9:j<3?.62:.37)*(job===1&&m.fireTick>time?1.45:1))
      if(j>=3&&!m.boss)m.slow=time+1.6
     }
    })
   }
  }else{
   pulse(.16,()=>{
    let prev=from
    const available=foes().filter(m=>tiles(m,p)<=4).sort((a,b)=>tiles(a,p)-tiles(b,p))
    for(const m of available.slice(0,k>=4?3:1)){
     effect('paper',prev,color,.26,11,{to:square(m)});prev=square(m)
     m.red=Math.max(m.red||0,time+3.8);hit(m,.68)
     if(job===2&&m.hp&&m.poison>time&&m.poisoner===hero)hurt(m,m.venom,hero,true,false,'poison')
    }
    for(const b of k>=4?livingTeam():[hero])if(tiles(b,hero)<=6){
     if(!inYard())heal(b,b.max*(k>=4?.059:.034),'灯火')
     effect('rise',b,color,.5,54)
     if(k>=6){b.protect=Math.max(b.protect||0,time+5);b.resist=Math.max(b.resist||0,time+5)}
    }
   })
  }
 }
 if(blade?.crown===0&&!inYard())heal(hero,hero.max*.05,'守城')
 if(blade?.crown===1)pulse(.23,()=>{
  const m=foes().filter(o=>tiles(o,p)<=3).sort((a,b)=>tiles(a,p)-tiles(b,p))[0]
  if(m){effect('bolt',m,'#ff538a',.32,46);hit(m,.85)}
 })
}
