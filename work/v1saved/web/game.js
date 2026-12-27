'use strict'
const saveKey='longsha-1.0',cap=60
let hero,job=0,bots=[],mobs=[],pet,zone=zones[0],drops=[],fx=[],events=[],hazards=[],logs=[]
let target,goal,auto,pk,attacking,cast,upgrade,held,cd,keys={},move={x:0,y:0},time=0,tickAt=0,saveAt=0,fullTip=0
let saveProblem=false,saves={},view=null,showcase=null
const defaults={pickup:true,potion:true,sound:true,beams:true,recycle:false,simple:false}
try{
 saves=JSON.parse(localStorage.getItem(saveKey))||{}
 if(!Object.keys(saves).length){
  const old=JSON.parse(localStorage.getItem('longsha-trial-1'))||{}
  for(let j=0;j<3;j++)if(old[j]?.gear){
   const s=old[j],convert=e=>e?{...item(e.slot,[0,1,4,7][e.tier],5),lock:!!e.lock}:null
   const g=slots.map((_,s)=>convert(old[j].gear[s]))
   saves[j]={gear:g,bag:s.bag.map(convert).filter(Boolean),gold:s.gold||0,kills:s.kills||0,lv:80+Math.min(220,Math.floor((s.xp||0)/100))}
  }
 }
}catch{saveProblem=true}
function persist(){
 if(!hero)return
 const s={}
 for(const k of ['gear','bag','store','gold','xp','lv','kills','quests','pots','pref','best','pkKills','active','depth','frags','bossAt'])s[k]=hero[k]
 s.bots=bots.map(b=>({gear:b.gear,ally:b.ally,missingUntil:b.missingUntil||0,gen:b.gen}))
 s.pending=drops.filter(d=>d.beam).map(d=>d.e)
 saves[job]=s
 try{localStorage.setItem(saveKey,JSON.stringify(saves));saveProblem=false}catch{saveProblem=true}
}
function unit(name,model,x,y,max=100){
 return {name,model,x,y,hp:max,max,face:Math.PI/2,dir:1,walk:0,moving:false,strike:-10,ready:0,hurt:0,slow:0,stun:0,shield:0,poison:0,dead:0,armor:0,cool:0}
}
function start(j){
 if(hero)persist()
 drops=[]
 job=j;time=tickAt=saveAt=fullTip=0;logs=[];upgrade=pet=null
 const s=saves[j]||{}
 hero=Object.assign(unit(heroNames[j],j,768,432),{
  gear:slots.map((_,i)=>i<2?item(i,0,0):null),bag:[],store:[],gold:1200,lv:80,xp:0,kills:0,
  quests:{},pots:[60,50,18],best:0,pkKills:0,active:1,depth:1,frags:0,bossAt:{}
 },s,{pref:{...defaults,...s.pref}})
 statLine(hero)
 for(const e of s.pending||[]){
  if(hero.bag.length<cap)hero.bag.push(e)
  else if(hero.store.length<cap)hero.store.push(e)
 }
 nextUpgrade()
 bots=players.map(([name,model,x,y],id)=>{
  const old=s.bots?.[id],gen=old?.gen??[1,2,3,6,5,4][id]
  const b=Object.assign(unit(name,model,x,y),{id,bot:true,gen,lv:80+gen*10,ally:!!old?.ally,gear:old?.gear??fullGear(gen),missingUntil:old?.missingUntil})
  statLine(b);return b
 })
 cd=[0,0,0,0];travel(0)
 if(saveProblem)note('存储不可用，进度可能丢失')
}
function log(str,c='#fff0c8'){logs.push([str,c]);if(logs.length>60)logs.shift()}
function delay(s,f){events.push({at:time+s,f})}
function effect(type,pos,color,life=.45,r=68,more={}){
 fx.push({type,x:pos.x,y:pos.y,color,t:time,life,r,...more})
}
function label(o,str,color='#fff4c2',strong=false){
 effect('text',{x:o.x+(o===hero?-27:rand(36)-12),y:o.y-(o.boss?96:60)},color,.85,0,{str,strong})
}
function talk(b,str){
 b.say=str;b.until=time+3.5
 log(b.name+'：'+str,b.ally?'#55ebff':'#ffe481')
}
function quest(i=zone.id){return hero.quests[i]||(hero.quests[i]={small:0,big:0,claim:false,secret:0})}
function claim(i){
 const q=quest(i),z=zones[i]
 if(q.claim||q.small<5||!q.big)return
 q.claim=true
 hero.gold+=i*350+650;hero.frags+=i+2
 grantXp(needXp(hero.lv)*2);hero.pots[0]+=15;hero.pots[1]+=12
 hero.active=zones.find(z=>z.id&&!quest(z.id).claim)?.id||20
 persist();note('悬赏已领 · 双倍等级经验  玄晶 ×'+(i+2)+'  金币 +'+(i*350+650))
}
function grantXp(x){
 if(hero.lv>=300)return
 hero.xp+=Math.floor(x)
 let old=hero.lv
 while(hero.lv<300&&hero.xp>=needXp(hero.lv)){hero.xp-=needXp(hero.lv);hero.lv++}
 if(hero.lv>=300)hero.xp=0
 if(hero.lv!==old){
  statLine(hero);heal(hero,hero.max*.23);hero.mp=hero.mpMax
  effect('rise',hero,'#ffe349',1,62);label(hero,'升至 '+hero.lv+' 级','#ffe874',true)
 }
}
function keepIn(o){
 o.x=clamp(o.x,130,W-130);o.y=clamp(o.y,zone.id?213:253,858);return o
}
function place(o,x,y){
 Object.assign(o,{x,y,shield:0,poison:0,stun:0,slow:0,hp:o.max,dead:0,walk:0,moving:false,ready:time,enemy:false,strike:-10,until:0,face:Math.PI/2})
 return keepIn(o)
}
const boons=[
 ['破军','攻击提高 15%',24],['长生','生命上限提高 20%',32],['饮血','吸血增加 2 个百分点',16]
]
function descend(i){
 if(zone.id!==20||!hero.cleared||!boons[i])return
 hero.boons[i]++;hero.depth++;hero.bossAt[20]=0
 travel(20)
}
function travel(id){
 for(const d of drops)if(!collect(d,true)&&d.beam&&hero.store.length<cap)hero.store.push(d.e)
 zone=zones[id];target=goal=null;auto=pk=attacking=held=false;cast=-1;move={x:0,y:0};keys={}
 mobs=[];drops=[];events=[];fx=[];hazards=[]
 if(id!==20||!hero.boons){hero.depth=1;hero.boons=[0,0,0]}
 hero.cleared=false;statLine(hero)
 place(hero,770,id?568:438)
 if(!id||id===20){hero.mp=hero.mpMax;hero.pots[0]=Math.max(8,hero.pots[0]);hero.pots[1]=Math.max(5,hero.pots[1])}
 hero.mp=hero.mp??hero.mpMax
 if(pet&&pet.hp>0)place(pet,hero.x-50,hero.y+30)
 
 bots.forEach((b,i)=>{
  const gen=clamp(Math.floor((hero.lv-80)/21)+[1,2,3,6,5,4][i],1,11)
  if(gen>b.gen){
   b.gear=b.gear.map((e,s)=>e?item(s,gen,8):null);b.gen=gen
  }
  b.lv=Math.min(300,Math.max(80+b.gen*10,hero.lv));statLine(b)
  const a=i*2.4
  b.present=!id||b.ally||i===0||i===1+(id%5)
  if(id)place(b,b.ally?hero.x+Math.cos(a)*81:i?1172:428,b.ally?hero.y+Math.sin(a)*78:i?487:393)
  else place(b,players[i][2],players[i][3])
  if(b.missingUntil>Date.now()){b.hp=0;b.dead=time}
  b.home={x:b.x,y:b.y};b.dest=null;b.wander=time+2+i*.55;b.cool=time
 })
 if(id){
  const n=id===11?5:id===17?8:id===20?12:15
  for(let i=0;i<n;i++){
   const a=i*2.399+1,r=i<3?128+i*55:264+(i%4)*73
   spawn(i,hero.x+r*Math.cos(a),hero.y+r*Math.sin(a)*.55)
  }
  if(!bossDelay(id))spawnBoss()
  log(zone.boss+' 在北面，避开红圈。','#ffd354')
  if(hero.lv+18<zone.lv)note('危险区域 · 推荐 '+zone.lv+' 级，回城卷可立即脱离')
  if(id===20)log('深渊第 '+hero.depth+' 层 · 击败修罗后继续深入。','#ff91fc')
 }else{
  log('【龙沙城】安全区  点击传送老兵出城。','#66ff8a')
  log('【悬赏】'+zones[hero.active].name+' · 点击左侧任务追踪。','#ffd561')
 }
 closePanel();hud();persist()
}
function bossDelay(id){return Math.max(0,Math.ceil(((hero.bossAt[id]||0)-Date.now())/1000))}
function spawn(i,x,y,boss=false,secret=false,summon=false){
 const z=zone,n=z.id,depth=n===20?1+(hero.depth-1)*.18+Math.max(0,hero.depth-5)**2*.012:1
 const model=secret?'asura':boss?z.model:z.adds[i%z.adds.length]
 const p=(83+n*18+n**1.65*7)*depth
 const name=secret?'隐·赤瞳修罗':boss?z.boss:mobNames[model]
 const hp=Math.round(p*(boss?secret?37+n*.55:14+n*.98:n===11?4.8:summon?1.1:2.35+Math.min(1.6,n*.10)+rand(60)/100))
 const m=Object.assign(unit(name,model,x,y,hp),{
  boss,secret,summon,index:i,mob:true,atk:Math.round((39+n*11+n*n*1.05)*(boss?1.52:n===11?1.3:.7)*depth),
  lv:z.lv,armor:boss?.12:.035,pattern:secret?['火雨','天雷','突袭']:z.pattern,
  cool:time+1,turn:0,awake:false,gen:secret?11:z.t
 })
 keepIn(m);m.home={x:m.x,y:m.y};mobs.push(m)
 return m
}
function spawnBoss(){return spawn(0,770,327,true)}
function summonPet(){
 if(!pet||pet.hp<=0)pet=Object.assign(unit('火麒麟','pet',hero.x-45,hero.y+25),{pet:true})
 pet.max=hero.max*.85;pet.hp=pet.max;pet.atk=hero.atk*.62
 effect('rise',pet,'#ffb425',.65,46)
}
function join(b){
 if(!b||b.hp<=0)return note('对方正在复活')
 if(b.ally){b.ally=false;talk(b,'先散了，下次再刷。')}
 else{
  b.ally=true;b.enemy=false;b.poison=0
  if(target===b)stopAttack()
  talk(b,pick(['进组了，跟你走。','来了，先打哪只？','拉稳，我帮你清怪。']))
 }
 persist()
}
function chat(str){
 str=str.trim().slice(0,48)
 if(!str)return
 log(hero.name+'：'+str,'#fff')
 const b=bots.find(b=>b.ally&&b.hp>0)||nearest(bots.filter(a=>a.present))
 if(!b)return
 let reply=pick(['我在。','组上一起打？','先看看背包还有没有空位。','别跑远，我在这边。'])
 if(/组|队|一起/.test(str))reply=b.ally?'已经在队里了。':'点我的名字，邀我进队。'
 else if(/boss|首领|在哪|怎么走|地图/i.test(str))reply=zone.id?zone.boss+' 在北边，点小地图可以找。':'点传送老兵，先去'+zones[hero.active].name+'。'
 else if(/装备|掉|爆|刀|武器/.test(str))reply=zone.id?'这里能出'+tiers[calcTier(zone)]+'，首杀记得捡。':'城里铸剑师可以强化装备。'
 else if(/你好|在吗|嗨|早|晚安/.test(str))reply='在呢，'+hero.name+'。'
 else if(/打架|单挑|pk/i.test(str))reply='出城再切磋，城里是安全区。'
 else if(/血|奶|药/.test(str))reply='留好红药，别硬吃首领的招。'
 delay(.7,()=>{if(b.hp>0)talk(b,reply)})
}
function better(e){return value(e)>value(hero.gear[eqSlot(hero,e)])}
function equip(e){
 const i=hero.bag.indexOf(e)
 if(i<0)return
 const s=eqSlot(hero,e),old=hero.gear[s]
 hero.bag.splice(i,1);if(old)hero.bag.push(old)
 e.s=s;hero.gear[s]=e
 statLine(hero);if(upgrade===e||upgrade&&!better(upgrade))nextUpgrade()
 cue('gear');effect('rise',hero,shine[e.t],.8,45);persist()
}
function nextUpgrade(){upgrade=hero.bag.filter(better).sort((a,b)=>value(b)-value(a))[0]||null}
function wearBest(){
 let n=0
 for(const e of hero.bag.slice().sort((a,b)=>value(b)-value(a)))if(better(e)){
  const s=eqSlot(hero,e),old=hero.gear[s]
  hero.bag.splice(hero.bag.indexOf(e),1)
  if(old)hero.bag.push(old)
  e.s=s;hero.gear[s]=e;n++
 }
 statLine(hero);nextUpgrade();persist()
 if(n){effect('rise',hero,'#ffc237',.84,52);cue('gear')}
 note(n?'已穿戴 '+n+' 件更强装备':'没有可提升的装备')
}
function safeScrap(e){return !e.lock&&!e.plus&&e.roll<18&&!better(e)}
function payScrap(e){hero.gold+=salvage(e);if(e.t>=2)hero.frags+=Math.ceil(e.t/3)}
function recycle(){
 const count=hero.bag.length,gold=hero.gold,f=hero.frags
 hero.bag=hero.bag.filter(e=>{if(!safeScrap(e))return true;payScrap(e);return false})
 note(count===hero.bag.length?'没有可回收的普通旧装':'回收 '+(count-hero.bag.length)+' 件  金币 +'+(hero.gold-gold)+'  玄晶 +'+(hero.frags-f))
 persist()
}
function forge(e){
 if(!e||e.plus>=9)return
 const c=forgeCost(e),n=Math.ceil((e.plus+1)/3)
 if(hero.gold<c||hero.frags<n)return note('材料不足，击杀首领或回收三代以上装备可得玄晶')
 hero.gold-=c;hero.frags-=n;e.plus++
 statLine(hero);nextUpgrade();persist();cue('gear');note(titleOf(e)+'  强化成功')
}
function dropAt(o,e,index,total,owner){
 const a=(index-(total-1)/2)*Math.min(.88,TAU/total)+Math.PI/2,d=keepIn({x:o.x+Math.cos(a)*69,y:o.y+Math.sin(a)*57})
 drops.push({...d,e,t:time,owner,beam:e.t>=2||e.roll>=18||owner||better(e)})
}
function collect(d,quiet=false){
 const e=d.e
 if(hero.pref.recycle&&safeScrap(e)){payScrap(e);return true}
 if(hero.bag.length>=cap){
  if(d.beam&&hero.store.length<cap){hero.store.push(e);log(titleOf(e)+' 已自动入库',colors[e.t]);return true}
  if(auto&&d.beam){auto=false;stopAttack()}
  if(time>fullTip){note('背包已满，请先回收或整理仓库');fullTip=time+5}
  return false
 }
 hero.bag.push(e)
 if(better(e)&&(!upgrade||value(upgrade)<value(e)))upgrade=e
 if(!quiet){log('拾取 '+titleOf(e)+(e.roll>=18?'【极品】':''),colors[e.t]);if(d.beam)cue('drop')}
 return true
}
function reward(m){
 const z=zone,q=quest(),boss=m.boss,first=boss&&!q.big
 hero.kills++
 if(boss){
  if(m.secret)q.secret++
  else {q.big++;hero.bossAt[z.id]=Date.now()+(22+z.id)*1000}
  if(z.id===20&&!m.secret){
   hero.best=Math.max(hero.depth,hero.best);hero.cleared=true
   auto=false;hero.bossAt[20]=0
   delay(2.1,()=>{if(hero.hp>0&&hero.cleared)show('bless')})
  }
  hero.frags+=m.secret?8:3;hero.pots[0]+=4;hero.pots[1]+=3;hero.pots[2]++
  log('【首领】'+m.name+' 已伏诛，玄晶 +'+(m.secret?8:3),'#ffcc2e')
  if(!m.secret&&q.big%3===0&&z.id!==20){
   delay(1.3,()=>{spawn(0,806,299,true,true);note('三次斩将，隐藏首领赤瞳修罗现身！')})
  }
  if(z.id===20)note('第 '+hero.depth+' 层通关！点小地图继续深入')
 }else if(!m.summon)q.small++
 hero.gold+=Math.floor((20+rand(18)+z.id*9)*(boss?10:1))
 const rate=clamp(1-(hero.lv-z.lv-10)/39,.04,1)/(1+Math.max(0,z.id-1)*.35)
 grantXp((46+z.id*16)*(boss?first?10:6:m.summon?.2:1)*rate)
 if(m.summon)return
 if(!boss&&Math.random()<.23)hero.pots[rand(2)]++
 const n=boss?m.secret?6:z.id===20?5+Math.min(3,Math.floor(hero.depth/2)):5:(z.id===11||Math.random()<.34?1:0)
 for(let i=0;i<n;i++){
  let t=z.t-rand(boss?2:3),s=rand(slots.length),roll=rand(14)
  if(!i&&boss){
   t=calcTier(z)+(m.secret||!first&&Math.random()<.15?1:0)
   if(first)s=z.id%2?0:1
   roll=first||m.secret?18+rand(8):10+rand(10)
  }else if(Math.random()<(boss?.11:.015)){t=z.t;roll=18+rand(8)}
  if(z.id===11&&!boss)s=pick([0,1,2,4,6,11])
  dropAt(m,item(s,t,roll),i,n)
 }
 if(boss){cue('drop');effect('rise',m,'#ffcb35',1,110);persist()}
}
