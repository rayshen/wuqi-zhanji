'use strict'
// Keep the admission level separate from the monsters and the item table.
// A 300 adventurer must be able to face a 400 opponent without a 4x level penalty.
const frontLevel=(z,boss=false)=>z.land>=4?(z.land===4?300:400)+20*((z.id-45)%5)+(boss?20:0):z.lv+(boss?3:-1)
const inMarch=()=>!!runArea?.march
function fortifyLord(m,z){
 const n=z.rank
 const scale=z.land===5?1.86:z.land===4?(z.id===48?1.44:1.90):(z.land===3?1.30:1)*(1.72+33/Math.pow(n+2,1.33))
 m.hp=m.max=Math.round(m.max*scale)
 if(z.land===3)m.atk=Math.round(m.atk*1.12)
}
function resistSchool(m){
 return m.wardStart==null||m.openUntil>time?-1:(m.schoolWard+Math.floor((time-m.wardStart)/7))%3
}
function lordDamage(m,src,d){
 // Damage is paid in full after actual encounter mechanics. Never scale HP to the attacker.
 if(m.covered&&m.double)return 0
 if(m.chorus&&!chorusHit(m,src))return 0
 if(m.schoolWard!=null){
  m.wardStart??=time
  const type=src.spirit?breeds[src.breed][2]:src.pet?2:src.model
  if(resistSchool(m)===type){
   d*=.42
   if(!(m.lastResist>time)){label(m,'抵御'+jobs[type]+' · 换系破招','#cdb1ff');m.lastResist=time+2}
  }else if(m.lastSchool!=null&&m.lastSchool!==type&&time-m.lastHit<=2.5&&!(m.openUntil>time)){
   m.openUntil=time+4;label(m,'合击破防','#87ffde')
  }
  m.lastSchool=type;m.lastHit=time
 }
 if(inMarch()&&runArea.i===0)d*=1-.28*runArea.wells.filter(p=>!p.lit).length
 if(m.exposed>time)d*=1.10
 d=Math.max(1,Math.round(d))
 if(m.double&&!m.shade&&m.phase<2)d=Math.min(d,Math.max(0,m.hp-splitFloor(m)))
 return d
}
const marches=[
 ['月井回廊',45,320,'汐蛇王','snake','毒牙 毒潭 震地','踩亮西、东两口井，井水每秒恢复气血。未点亮的井替蛇王分担伤害。','子鼠 · 丑牛 · 寅虎'],
 ['断烽关',47,340,'赤甲总兵',0,'飞剑 突袭 火雨','守关两拨，扫清弩手和甲士，避开总兵突袭。','卯兔 · 辰龙 · 巳蛇'],
 ['双星古渡',46,360,'渡河使','seer','月蚀 冰封 剑雨','两星相连，留在最后的使者会狂暴，先把两边都压到残血。','午马 · 未羊 · 申猴'],
 ['葬雷峰',48,380,'驭雷天将','regent','天雷 狂斩 落石','雷印不断追踪。看见脚下紫圈后移步，踏空的雷击会让天将短暂破防。','酉鸡 · 戌狗 · 亥猪'],
 ['照心台',49,400,'断誓者·沈砚舟',1,'','无旗旧友沈砚舟另立白烛堂，拿流民祭阵。独行破阵，先杀蓝影，横移躲寒冰杖，出圈避晕。连中叠霜印，躲一次全消。','破境凭证 · 直升 400'],
 ['灵兽谷',45,425,'吞灵兽','tiger','突袭 冰封 震地','带一只宝宝出战。它会咬碎灵甲，每次命中为你打开四秒破绽。','宝宝装备 · 云纹 / 玄星'],
 ['无极殿',54,500,'无极殿主','asura','剑雨 狂斩 天雷 突袭','二人二宠。两位主人和各自宝宝须在八秒内命中本尊。破阵后轮换战法道抗性，破阵本场有效。','首胜必出 400 装 · 解锁锻造'],
 ['残烛夜渡',49,470,'白烛残念',1,'','独行携宠。寒冰杖和震地交替，雷印追身。先打蓝影，破阵后再贴近。','450 开启 · 390 装、首胜太初灵牙'],
 ['天门逆命',54,500,'王座上的我',0,'','两人两宠。每次碎镜后重新合击，八秒内四方命中。避开反击和引雷，再齐攻真身。','500 开启 · 400 装、太初宠装']
].map(([name,id,lv,boss,model,pat,tactic,loot],i)=>({i,name,id,lv,boss,model,pattern:pat.split(' '),tactic,loot}))
const tideRules=['月至井心 · 踩亮两井','夜袭关城 · 拦下第三拨','双星争渡 · 末将狂暴加速','九霄连雷 · 双雷追身']
function tideWindow(ms=Date.now()){
 const min=typeof Date==='function'?new Date(ms).getMinutes():Math.floor(ms/60000)%60
 return {index:Math.floor(min/15),stamp:Math.floor(ms/900000),left:900-Math.floor(ms/1000)%900}
}
const tideHours=i=>'每小时 '+String(i*15).padStart(2,'0')+'–'+(i*15+14)+' 分'
const equippedForGate=(level=300)=>hero.gear.filter(e=>usable(e)&&gearLevel(e)>=level).length
const starLords=()=>[50,51,52,53,54].filter(id=>id===54?ascent().future:roadKills(id)).length
const challengeParty=()=>bots.filter(b=>b.ally&&b.lv>=400&&b.hp&&b.missingUntil<=Date.now())
function marchLock(i,timed=false){
 if(runArea)return '先离开当前历练'
 if(!marches[i]||hero.lv<300)return '人物 300 级开启'
 if(i===4&&hero.lv>=400)return '已经突破'
 if(i===4&&equippedForGate()<8)return '穿 8 件装等 300 以上 · '+equippedForGate()+'/8'
 if(i===4&&ascent().merit<meritGoal)return '历练还缺 '+Math.ceil(meritGoal-ascent().merit)
 if(i>4&&!hasBond())return hero.lv<400?'先过照心台':'请领养宝宝'
 if(i>6){
  if(hero.lv<(i===7?450:500))return (i===7?450:500)+' 级开启'
  if(!ascent().future)return '先击败黄道天门本尊'
  if(i===8&&(!ascent().vault||!ascent().wins[7]))return '先通无极殿和残烛夜渡'
 }
 if(i===6||i===8){
  if(signsKnown()<12)return '还缺 '+(12-signsKnown())+' 枚生肖'
  if(!ascent().vault&&starLords()<2)return '击败两位不同星宫本尊 '+starLords()+'/2'
  if(!ascent().vault&&equippedForGate(350)<8)return '穿 8 件装等 ≥ 350 · '+equippedForGate(350)+'/8'
  if(!challengeParty().length)return '邀请一位 400 级散人'
 }
 if(timed){
  const t=tideWindow()
  if(t.index!==i)return '潮汐未开 · '+tideHours(i)
  if(t.stamp<=ascent().stamp)return '本轮已领'
 }
 return ''
}
function enterMarch(i,timed=false){
 const reason=marchLock(i,timed)
 if(reason){note(reason);return false}
 const data=marches[i]
 travel(data.id,11,'',{march:true,i,title:data.name,units:[],started:time,timed,partner:i===6||i===8?challengeParty()[0].id:null,stamp:tideWindow().stamp,wave:0,wells:[],next:time+4})
 note(data.tactic);return true
}
function buildMarch(){
 const r=runArea,i=r.i,w=53,h=43
 field={w,h,seed:3091+i*31,theme:[5,6,7,1,4,2,3][i],floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 W=w*CW;H=h*CH
 const box=(x,y,a,b,round=false)=>{
  for(let dx=-a;dx<=a;dx++)for(let dy=-b;dy<=b;dy++)if(!round||dx*dx/(a*a)+dy*dy/(b*b)<=1.06)field.floor[pathKey(x+dx,y+dy)]=1
 }
 if(!i){
  box(26,21,7,11,true);box(26,21,18,3)
  for(const x of [14,38]){box(x,21,6,8,true);r.wells.push(cellAt(x,21))}
 }else if(i===1){
  box(26,21,5,16);box(26,18,17,5);box(26,29,12,6)
  for(const x of [10,42])box(x,18,5,8,true)
 }else if(i===2){
  box(26,21,16,3);box(26,26,6,5)
  for(const x of [16,36])box(x,20,8,12,true)
 }else if(i===3){
  for(let y=-14;y<=14;y++)box(26,21+y,19-Math.abs(y),0)
  for(const x of [18,34])box(x,21,3,12)
 }else{
  box(26,21,i===4?15:18,i===6?16:13,true)
  if(i===5)for(const x of [11,41])box(x,20,6,4)
  if(i===6){box(26,21,22,3);box(26,21,5,18)}
 }
 field.entry=cellAt(26,26);field.boss=cellAt(26,19)
}
function marchEnemy(p,model,name,hp,atk,boss=false){
 const r=runArea,c=marches[r.i],m=spawn(0,p.x,p.y,boss)
 Object.assign(m,{model,name,lv:c.lv-(boss?0:10),hp,max:hp,atk,awake:true,trial:true,armor:boss?.12:.04,
  pattern:c.pattern,frontier:boss,cool:time+2,contestant:typeof model==='number'})
 if(boss&&r.i!==4)m.schoolWard=r.i%3
 r.units.push(m);return m
}
function spawnMarch(){
 const r=runArea,c=marches[r.i],i=r.i
 if(i===1&&r.wave<(r.timed?3:2)){
  r.wave++
  for(const [k,x] of [23,26,29].entries())marchEnemy(cellAt(x,19),k===1?1:0,k===1?'伏弩手':'关前甲士',9500+r.wave*1750,920+r.wave*46)
  return
 }
 const hp=[215000,355000,189000,465000,455000,515000,925000,630000,1100000][i]
 const m=r.boss=marchEnemy(field.boss,c.model,c.boss,Math.round(hp*(r.timed?1.18:1)),[1330,1440,1150,1560,1520,1710,2150,1840,2280][i],true)
 if(i===2){
  relocate(m,cellAt(21,20));m.name='西渡使'
  const other=marchEnemy(cellAt(31,20),'ghost','东渡使',m.max,m.atk,true)
  other.pattern=['飞剑','天雷','突袭'];other.cool+=2.4
 }
 if(i===4){
  bindDouble(m,false)
  talk(m,'救十户，弃一户。总得有人替他们选。')
 }
 if(i>=7){
  bindDouble(m,i===8);m.lv=c.lv;m.name=c.boss
  if(i===8)m.reseal=true
 }
 if([5,6,8].includes(i)){m.chorus=i===5?1:2;m.voices=new Map()}

}
function chorusReady(m){
 if(m.chorus===2&&m.broken)return true
 const team=bondedTeam().filter(a=>tiles(a.owner,m)<=12)
 const live=a=>m.voices.get(a)>time
 if(!team.some(a=>a.owner===hero&&live(a)&&(m.chorus===1||live(hero))))return false
 return m.chorus===1||team.some(a=>a.owner!==hero&&live(a)&&live(a.owner))
}
function chorusHit(m,src){
 m.voices.set(src,time+(m.chorus===1?4:8))
 const open=chorusReady(m)
 if(open!==!!m.broken){m.broken=open;if(open)m.decreeAt=time+3;if(typeof uiAge!=='undefined')uiAge=0;label(m,open?'阵破 · 出手':'灵甲 · 待合击',open?'#74ffce':'#ffbe73',true)}
 // The first contact wakes it and orders followers to strike, but cannot
 // drain the boss through a missing roster.
 if(!open){m.awake=true;return false}
 return true
}

function bindDouble(m,future){
 m.image=true;m.double=true;m.future=future;m.model=future?job:1;m.contestant=true
 m.look=future?hero.gear.map(e=>e&&{...e}):slots.map((_,s)=>highModel(s,3,2,12))
 m.lv=future?500:400;m.phase=m.spell=0;m.cool=Infinity;m.nextCast=time+2
 m.images=[];m.epoch=0
}
const splitFloor=m=>Math.floor(m.max*(m.future?[.60,.30]:[.68,.32])[m.phase])
const shadesAlive=(m=runArea?.boss)=>m.images.filter(a=>a.hp)
function doubleSplit(m){
 m.phase++;m.covered=true;m.busy=time+1.2
 hazards=hazards.filter(p=>p.source!==m);m.epoch=(m.epoch||0)+1
 for(let k=0;k<=m.phase;k++){
  const p=freeSpot(atDir(hero,[[-3,-1],[3,-1],[0,3]][k]))
  const a=spawn(0,p.x,p.y,false,false,true)
  const hp=m.future?21900:11800
  Object.assign(a,{model:m.model,name:'残影·'+['贪','惧','执'][k],look:m.look,hp,max:hp,
   master:m,elite:true,awake:true,contestant:true,image:true,double:true,shade:true,lv:m.lv,
   atk:m.future?1090:822,nextCast:time+1.6+k*.7,cool:Infinity})
  m.images.push(a)
  effect('rise',a,'#69e0ff',.64,72)
 }
 label(m,'裂镜 · 先破蓝影','#91e8ff',true)
 if(auto)lockOn(nearest(shadesAlive(m)))
}
function repel(b,from){
 const d=vector(from,b)
 let p=square(b),n=0
 for(;n<3;n++){
  const q=atDir(p,d)
  if(from.future&&tiles(q,from.home)>=leash(from)||!stepOK(tx(p),ty(p),...d)||occupied(q))break
  p=q
 }
 if(n){b.path=null;b.queuedStep=null;relocate(b,p,.1*n)}
 b.slow=time+1.6
 label(b,'寒冰击退','#a8ecff',true)
}
function castZone(m,p,land){
 const epoch=m.epoch
 Object.assign(p,{t:time,source:m})
 hazards.push(p)
 delay(p.life,()=>{
  if(!m.hp||!hero.hp||m.epoch!==epoch||runArea?.done)return
  const hit=insideWarning(p,hero)
  if(p.line)effect('line',p,p.color,.5,p.len,{ang:p.ang,heavy:true})
  else effect(p.fx||'blast',p,p.color,.53,p.r)
  effect('shatter',p,p.color,.58,p.line?45:p.r,{ice:!!p.line})
  if(hit&&visibleLine(m,hero))land()
  else{m.frost=0;m.openUntil=time+4;m.exposed=time+2.5;m.stun=Math.max(m.stun,time+1);label(m,'落空 · 反击','#80ffbd',true)}
 })
}
function doubleCast(m){
 if(m.shade){echoCast(m);return false}
 if(!m.awake)return false
 if(m.covered){
  if(auto&&target===m)lockOn(nearest(shadesAlive(m)))
  return true
 }
 if(m.nextCast>time||hero.hide>time||!visibleLine(m,hero)||tiles(m,hero)>10)return false
 const ice=m.spell++%2===0
 if(!ice){
  const d=dirs[(dirs.findIndex(a=>a[0]===vector(hero,m)[0]&&a[1]===vector(hero,m)[1])+4)%8]
  // The mirror stops driving a melee player out of its own arena.
  const flank=m.future&&tiles(hero,m.home)>4?vector(hero,m.home):d
  let p=freeSpot(atDir(hero,flank,2),m)
  if(m.future&&tiles(p,m.home)>=leash(m))p=freeSpot(m.home,m)
  effect('rise',m,'#7df6ff',.46,67)
  effect('blink',m,'#8dcaff',.42,60,{to:p})
  relocate(m,p);m.path=null;effect('blast',m,'#7bd7ff',.46,62)
 }
 swing(m,hero,ice?'slash':'fire')
 const life=ice?1.25:1.42
 m.busy=time+life;m.ready=m.busy+.58;m.nextCast=time+(m.phase===2?3.95:4.85)
 m.swingTime=life*.8;m.casting={t:time,life,color:ice?'#60daff':'#ffc062'}
 const name=ice?'寒冰杖 · 横移':'瞬身震 · 出圈'
 label(m,name,'#ffed9f',true)
 castZone(m,{...square(m),r:139,life,line:ice,len:Math.max(540,dist(m,hero)+86),width:51,ang:m.face,color:m.casting.color,name},()=>{
  // A missed dodge is recoverable. Consecutive misses bind the player
  // and cut lifesteal. Evading either shape removes the frost.
  m.frost=Math.min(3,(m.frost||0)+1)
  hero.wound=time+5.4
  hurt(hero,m.atk*(ice?1.8:2.1)+hero.max*[0,.05,.28,.70][m.frost],m,false,false,ice?'magic':'physical')
  if(hero.hp)label(hero,'霜印 '+m.frost+' · 躲招可消','#ffb987',true)
  if(!hero.hp)return
  if(ice){effect('ice',hero,'#a8edff',.7,76);repel(hero,m)}
  else{stunFor(hero,1.35);label(hero,'击晕','#ffdb6e',true)}
 })
 return true
}
function marchTick(){
 const r=runArea,m=r.boss
 if(r.done||!hero.hp)return
 if(r.timed&&time-r.started>=145)return finishMarch(false)
 if(r.i===0){
  for(const p of r.wells)if(!p.lit&&tiles(hero,p)<=1){
   p.lit=true;effect('rise',p,'#62ffce',1,72);label(hero,'月井已亮','#79ffd9')
  }
  if(time>=r.next){r.next=time+1;heal(hero,hero.max*.019*r.wells.filter(p=>p.lit).length)}
 }
 if((r.i===3||r.i>=7&&!m.covered)&&time>=r.next){
  r.next=time+(r.i>=7?7.5:r.timed?3.6:5.8)
  const p=square(hero)
  for(let j=0;j<=(r.timed?1:0);j++){
   const a=j?atDir(p,vector(hero,m),3):p
   castZone(m,{...a,r:96,life:1.25+j*.24,color:'#bf8aff',name:'引雷',fx:'bolt'},()=>hurt(hero,hero.max*.22,m,true,false,'magic'))
  }
 }
 if(m?.double&&m.phase<2&&!m.covered&&m.hp<=splitFloor(m))doubleSplit(m)
 if(m?.double&&m.covered&&auto&&!target?.shade)lockOn(nearest(shadesAlive()))
}
function defeatDoubleShade(m){
 const a=m.master
 effect('blast',m,'#60ffef',.53,60)
 const next=nearest(shadesAlive(a))
 if(!next){
  if(a.reseal){
   a.voices.clear();a.broken=false
   label(a,'镜阵重封 · 两人两宠再合击','#baffea',true)
  }
  a.covered=false;a.stun=time+2.5;a.exposed=time+3;a.nextCast=time+3
  if(a.future){
   const j=a.model,color=['#ff813c','#9a8aff','#9ae75e'][j],name=['回锋 · 退开','星落 · 散开','蚀骨 · 避毒'][j]
   label(a,name,color,true)
   castZone(a,{...square(j?hero:a),r:[162,118,134][j],life:1.56,name,color,fx:['blast','bolt','venom'][j]},()=>{
    hurt(hero,a.atk*[2.1,1.9,1.6][j],a,false,false,j?'magic':'physical')
    if(hero.hp&&j===2){hero.wound=time+5;label(hero,'蚀骨 · 断脉',color)}
   })
  }else label(a,'影碎 · 反击','#ffe267',true)
 }
 if(auto)lockOn(next||a)
}
function marchKill(m){
 const r=runArea
 if(r.done||!r.units.includes(m))return
 const other=r.units.find(a=>a.hp)
 if(other){
  if(r.i===2){
   other.rage=Infinity;other.atk=Math.round(other.atk*(r.timed?1.32:1.12));r.boss=other
   label(other,'孤星 · 狂怒','#ffb274',true)
  }
  if(auto)lockOn(other)
  return
 }
 if(r.i===1&&!m.boss){spawnMarch();return}
 if(r.i===0&&r.timed&&!r.wells.every(a=>a.lit))return finishMarch(false)
 finishMarch(true)
}
function finishMarch(won){
 const r=runArea,i=r.i,a=ascent()
 if(!inMarch()||r.done)return
 r.done=true;r.won=won;r.elapsed=Math.ceil(time-r.started)
 auto=false;stopAttack();events=[];hazards=[];goal=null
 r.pay='没有消耗门票，可重新挑战。'
 if(won){
  a.wins[i]=(a.wins[i]||0)+1
  if(i<4){
   if(r.timed)a.stamp=Math.max(a.stamp??-1,r.stamp)
   winExpedition(r.timed?22:14)
   const k=i*3+rand(3),hit=r.timed||Math.random()<.35
   if(hit){
    r.pay=stars().mask&(1<<k)?'重复生肖 · 星砂 ×1':signName(k)+(bagFree()?' · 已入包':' · 生肖页待领')
    giveSign(k)
   }else{grantStock('dust');r.pay='星砂 ×1'}
   if(r.timed){grantStock('soul',2);r.pay+='　魂石 ×2'}
  }else if(i===4){
   a.proof=true;fieldStory();hero.lv=400;hero.xp=0;statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax
   r.pay='破境凭证已生效 · 300 → 400 级'
   if(pet?.hp)pet.lv=400
  }else if(i===5){
   winExpedition(18);r.pay=giveBeastGear(1)+'、'+giveBeastGear(0)
  }else if(i>=7){
   a.bests??={};a.bests[i]=Math.min(r.elapsed,a.bests[i]||Infinity)
   const first=a.wins[i]===1
   winExpedition(42)
   const t=i===8||a.vault&&a.wins[i]%4===0?9:8
   const e=highModel(rand(slots.length),t,1+rand(2),22+rand(7))
   e.source=r.title;e.lock=true
   if(!collect({e,beam:true},true,true))hero.unclaimed.push(e)
   r.pay=titleOf(e)+' · '+gearLevel(e)+' 级'
   if(i===8||first)r.pay+='　'+giveBeastGear(2,i===7?0:rand(3))
   if(first){
    grantStock('soul',12)
    r.pay+='　魂石 ×12'
    log(i===7?'【残烛】渡口最后一盏白烛下，压着三十七封没能寄出的家书。':'【逆命】你折断了王座。十年后的城门边，多了一口无需凭籍的井。','#ffea97')
   }
  }else{
   const rare=!a.vault||rand(4)===0||a.wins[6]%4===0
   a.vault=true;winExpedition(35)
   const e=highModel(rand(slots.length),rare?9:8,1+rand(2),18+rand(8))
   e.source='无极殿 · 无极殿主';e.lock=true
   if(!collect({e,beam:true},true,true))hero.unclaimed.push(e)
   r.pay=titleOf(e)+' · 装等 '+gearLevel(e)+'　'+giveBeastGear(2)
  }
  log('【'+r.title+'】'+r.pay,'#ffe395');cue('drop')
 }
 persist();show('marchResult')
}
function marchHint(){
 const r=runArea,m=r.boss
 if(r.done)return r.pay
 if(r.i===0)return '月井 '+r.wells.filter(p=>p.lit).length+'/2　距中心左右各 12 格'
 if(!m)return '清除守军 · 第 '+r.wave+' 拨'
 if(m.double&&m.frost&&!m.covered)return '霜印 '+m.frost+'/3 · 横移躲杖，出圈避晕'
 if(m.double&&(m.covered||!m.chorus||m.broken))return m.covered?'本体免伤 · 蓝影剩 '+shadesAlive().length+' 具':hazards.find(a=>a.source===m)?.name||'白烛阵 '+(m.phase+1)+'/3　留意起手'
 if(m.chorus&&!chorusReady(m)){
  const team=bondedTeam(),hits=team.filter(a=>m.voices.get(a)>time).length
  return m.chorus===1?'灵甲未破 · 等宝宝命中':'待命中 · '+['你','宝宝','队友','队宠'].filter((_,i)=>!team.some(a=>(a.owner===hero)===(i<2)&&m.voices.get(i%2?a:a.owner)>time)).join(' ')
 }
 return resistSchool(m)>=0?'抵御'+jobs[resistSchool(m)]+' · 异职接力破防':'破绽 · 集火 '+m.name
}
