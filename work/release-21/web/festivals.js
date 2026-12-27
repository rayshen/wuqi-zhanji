'use strict'
// Time, progress and live units belong to this run. Only a completed result
// commits the reward, fastest time, and the first-clear bonus to the save.
const contracts=[
 ['盐道护镖','escort',3,120,'护送镖师到东关。沿途两拨伏兵，离镖师五格以上他会停下。','纯铁'],
 ['乌金矿脉','mine',0,105,'采两脉可回营交差。继续挖到四脉拿双倍奖励，每次开采会惊动守矿人。','纯铁'],
 ['雾泽救人','rescue',2,110,'救出三名药农，到渡口等齐三人。药农会沿你的足迹赶来。','祝福油'],
 ['迷市寻珍','cache',4,100,'按罗盘找真箱，三档分别找 1／2／3 次。翻错惊动守墓人，绝境没有格数提示。','藏宝图'],
 ['星灯古塔','lantern',4,110,'按星谱点亮四盏灯。顺序每次不同，点错重来并唤来灯妖。','残卷'],
 ['雪山火种','fire',5,95,'从南寨把火种送到北塔。每 10 秒熄灭，途中须按顺序靠近两座火盆续火。','祝福油'],
 ['雷渡长桥','bridge',1,85,'顺次取三处雷印，再拿东岸文书。等落雷后再入桥，累计中雷 3／2／1 次失败。','灵符'],
 ['千面幻宫','mirror',7,95,'五个相貌相同的幻影，寻出星盘所指的真身。错杀两个幻影即败。','魂石'],
 ['双将冢','twins',1,125,'两名战将互为命魂。一将倒地后 14 秒内击倒另一将，否则亡者复生。','魂石'],
 ['赤沙斗场','siege',3,135,'清空三轮围攻。毒蛛、剑客和巨蛾依次入场，最后一轮有炎甲将军。','玄晶'],
 ['伏龙台','snare',6,120,'引守将踏进蓝色伏龙阵，阵中击破护盾。阵外每次只能打掉一点血。','玄晶'],
 ['断药试剑','duel',2,110,'选择一位擂主。禁药、无自然回血、禁组队，可用本职业召唤术。','残卷'],
 ['夺旗岭','flag',3,110,'夺北旗回南寨。夺旗后减速，宗师要击退 1 名护卫，绝境要击退 3 名。','灵符'],
 ['孤城守火','guard',6,100,'守护城门烽火。拦截三波攻城兵，漏掉五人则烽火熄灭。','魂石'],
 ['狼烟三堡','hill',0,115,'占领三处哨堡，站在旗下一格内读条。守军进入圈内会打断占领。','藏宝图'],
 ['幽泉封毒','plague',7,105,'封住三口毒井。每口未封的井每三秒造成 2% 生命流失，泉眼可压制毒雾。','祝福油']
]
const fairChapters=['江湖营生','机关谜阵','群妖试炼','城防争夺'],difficultyNames=['游侠','宗师','绝境']
let chosenFair=0,fairDifficulty=0
const inFair=()=>!!runArea?.contract
const fairMode=()=>runArea.contract[1]
const fairWinCount=()=>new Set(Object.keys(hero.journey.marks||{}).map(k=>k.split('-')[0])).size
const fairTitle=()=>[null,'游侠','镇关使','破阵将','十六境魁首'][Math.floor(fairWinCount()/4)]
const fairAt=i=>runArea.posts[i]
const fairRoute=()=>scoutFor(Math.max(80,hero.lv-8))
function beginFair(n,diff){
 if(runArea||!contracts[n]||![0,1,2].includes(diff))return
 const contract=contracts[n],z=fairRoute()
 const state={contract,n,diff,title:contract[0],until:time+contract[3]-diff*6,started:time,posts:[],progress:0,stage:0,
  casualties:0,order:[],followers:[],untilSpawn:time+2,hint:'',ticks:0,units:[],amount:1}
 travel(z.id,7,'',state)
}
function buildFair(){
 const r=runArea,mode=fairMode(),w=53,h=43
 W=w*CW;H=h*CH
 field={w,h,seed:6677+r.n,theme:r.contract[2],floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 const rect=(x,y,a,b)=>{
  for(let i=x-a;i<=x+a;i++)for(let j=y-b;j<=y+b;j++)if(i>=2&&i<w-2&&j>=2&&j<h-2)field.floor[pathKey(i,j)]=1
 }
 const island=(x,y,a,b)=>{
  for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)if(i*i/a/a+j*j/b/b<=1.07)rect(x+i,y+j,0,0)
 }
 const circular=['twins','duel','siege','snare','guard'].includes(mode)
 const cross=['escort','bridge'].includes(mode)
 if(circular){
  island(26,21,mode==='guard'?21:14,mode==='guard'?16:12)
  if(mode==='twins'){rect(16,21,8,3);rect(36,21,8,3)}
  if(mode==='guard'){rect(26,21,2,18);rect(26,21,23,2)}
  field.entry=cellAt(26,mode==='guard'?22:mode==='duel'?23:27)
 }else if(cross){
  island(6,21,4,6);island(46,21,4,6)
  rect(26,21,21,mode==='escort'?3:2)
  for(const x of [12,20,28,36])island(x,21,3,mode==='escort'?6:4)
  if(mode==='escort'){rect(26,12,12,2);rect(15,15,2,6);rect(37,15,2,6)}
  field.entry=cellAt(6,21)
 }else{
  field.entry=cellAt(26,36)
  for(const y of [7,21,35])for(const x of [8,26,44]){
   if(['lantern','mine','plague'].includes(mode))rect(x,y,5,4)
   else island(x,y,6,5)
  }
  for(const x of [8,26,44])rect(x,21,mode==='flag'?3:2,15)
  for(const y of [7,21,35])rect(26,y,18,2)
  if(['cache','mirror','hill'].includes(mode))rect(26,21,13,4)
  if(mode==='fire'){rect(17,27,9,1);rect(35,14,9,1)}
 }
}
function post(x,y,name,art=9){
 const a=addSite('objective',name,cellAt(x,y),art)
 a.order=runArea.posts.length;runArea.posts.push(a);return a
}
function adversary(x,y,model,name,power=1){
 const r=runArea,p=cellAt(x,y)
 const m=spawn(0,p.x,p.y,false,false,false,zone)
 m.model=model;m.name=name;m.trial=true;m.contestant=true;m.gen=Math.min(11,zone.t+r.diff)
 m.hp=m.max=Math.ceil(m.max*power*[.78,1.08,1.45][r.diff])
 m.atk=Math.ceil(m.atk*[.66,.88,1.12][r.diff])
 m.armor=.04;m.pattern=['震地','天雷'];r.units.push(m)
 return m
}
function fairNPC(s,name,j){
 const a=Object.assign(unit(name,j,s.x,s.y),{escort:true,ally:true,lv:hero.lv,gen:2})
 a.hp=a.max=hero.max;relocate(a,s);runArea.followers.push(a);return a
}
function spawnFair(){
 const r=runArea,mode=fairMode()
 switch(mode){
  case 'escort':post(46,21,'东关镖局',8);fairNPC(cellAt(7,21),'押镖老周',0);break
  case 'mine':
   for(const [i,[x,y]] of [[8,35],[44,35],[8,7],[44,7]].entries())post(x,y,'矿脉·'+'甲乙丙丁'[i],5)
   post(26,35,'回营交矿',8);break
  case 'rescue':
   for(const [x,y] of [[8,21],[26,7],[44,21]]){post(x,y,'被困药农',8);adversary(x+2,y,'snake','盘泽毒蟒')}
   post(26,35,'渡船',12);break
  case 'cache':
   for(const [x,y] of [[8,35],[8,7],[44,35],[44,7],[26,21]])post(x,y,'封缄木匣',8)
   r.real=rand(5);break
  case 'lantern':
   for(const [i,[x,y]] of [[8,35],[8,7],[44,7],[44,35]].entries())post(x,y,['青龙','白虎','朱雀','玄武'][i]+'灯',12)
   {const a=[0,1,2,3];while(a.length)r.order.push(a.splice(rand(a.length),1)[0])}
   break
  case 'fire':
   post(8,27,'西风火盆',12);post(44,14,'东风火盆',12);post(26,7,'北塔',9)
   r.heat=time+10;break
  case 'bridge':
   post(46,21,'东岸文书',12)
   r.bolts=[14,26,38].map((x,i)=>{
    post(x,21,'雷印·'+'甲乙丙'[i],10)
    return {x,at:time+2.2+rand(14)*.1,period:3.9-r.diff*.45}
   })
   break
  case 'mirror':
   r.real=rand(5)
   for(const [i,[x,y]] of [[8,35],[44,35],[8,7],[44,7],[26,21]].entries()){
    const a=adversary(x,y,'seer','千面法王',1.4);a.truth=i===r.real;a.mask=i
   }
   break
  case 'twins':spawnTwin(0);spawnTwin(1);break
  case 'siege':waveAttack();break
  case 'snare':post(26,21,'伏龙阵',12);r.dragon=adversary(26,14,'regent','炎龙守将',6);break
  case 'duel':
   for(const [i,x] of [18,26,34].entries())post(x,18,['试刀 · 战士','斗法 · 法师','问道 · 道士'][i],9)
   for(const b of bots){b.present=false;unclaim(b)}
   if(pet){unclaim(pet);pet=null}
   break
  case 'flag':post(26,7,'拔取战旗');post(26,36,'南寨',8);adversary(26,10,'bull','掌旗卫');break
  case 'guard':post(26,21,'城门烽火',12);break
  case 'hill':
   for(const [x,y] of [[8,21],[26,7],[44,21]]){post(x,y,'哨堡');adversary(x+1,y,'guard','扛旗守军',1.3)}
   break
  case 'plague':
   for(const [x,y] of [[8,21],[26,7],[44,21]]){post(x,y,'毒井',0);adversary(x+1,y,'spider','井下毒蛛')}
   post(26,21,'不染泉',12);r.spread=time+3;break
 }
 log('【'+r.title+'】'+r.contract[4],'#ffe197')
}
function spawnTwin(i){
 const a=adversary(i?30:22,20,i?'ice':'stone',i?'霜甲右将':'赤岩左将',2.45)
 a.twin=i
}
function waveAttack(){
 const r=runArea
 r.stage++
 for(let i=0;i<=r.stage;i++){
  const p=atDir(hero,dirs[(i*2+r.stage)%8],4)
  const a=adversary(tx(p),ty(p),['','spider',i%3,'moth'][r.stage],['','毒蛛','绝壁剑客','噬火巨蛾'][r.stage])
  a.awake=true
 }
 if(r.stage===3){const boss=adversary(26,20,'bull','炎甲将军',3.2);boss.boss=true;boss.pattern=['震地','落石']}
}
function fairWait(n,d){
 const j=hero.journey
 if(!j.marks?.[n+'-'+d])return 0
 return Math.max(0,Math.ceil(((j.fairPaid?.[n]||0)-Date.now())/1000))
}
function fairDone(win,msg){
 const r=runArea
 if(!inFair()||r.result)return
 const elapsed=Math.ceil(time-r.started)
 r.result={win,msg,elapsed};stopAttack();goal=null;auto=false
 if(win){
  const j=hero.journey,key=r.n+'-'+r.diff
  j.marks??={}
  const first=!j.marks[key],left=fairWait(r.n,r.diff)
  j.marks[key]=Math.min(j.marks[key]||Infinity,elapsed)
  if(left){
   r.result.loot='刷新最佳成绩用 · '+left+' 秒后恢复奖励'
   persist();show('festivalResult');return
  }
  j.fairPaid??={};j.fairPaid[r.n]=Date.now()+180000
  const n=(first?1+r.diff:1)*r.amount,credit=n+(first?2:0)
  grantStock('token',credit)
  const reward=r.contract[5]
  if(reward==='纯铁')grantStock('ore',Array(n).fill(18))
  else if(reward==='残卷')gainBook(2*n)
  else if(reward==='灵符')grantStock('ticket',n)
  else if(reward==='魂石')grantStock('soul',n)
  else if(reward==='藏宝图')grantStock('map',n)
  else if(reward==='祝福油')grantStock('oil',n)
  else grantStock('crystal',3*n)
  const coins=240*n+zone.rank*20
  hero.gold+=coins;grantXp((10+Math.min(20,zone.rank))*n)
  r.result.loot=reward+' ×'+(reward==='残卷'?2:reward==='玄晶'?3:1)*n+'　行令 +'+credit+'　金币 +'+coins
  cue('drop')
 }
 persist();show('festivalResult')
}
function usePost(s){
 const r=runArea,i=s.order
 if(!inFair()||r.result||s.used||s!==r.posts[i]||tiles(hero,s)>2)return
 const done=()=>{s.used=true;r.progress++;effect('rise',s,'#ffcd52')}
 switch(fairMode()){
  case 'mine':
   if(i===4){
    if(r.progress<2)return note('至少需要开采两脉')
    r.amount=r.progress===4?2:1;return fairDone(true,'矿车已封，运返铜炉')
   }
   done();adversary(tx(s)+1,ty(s),'stone','守矿石灵').awake=true;break
  case 'rescue':
   if(i===3)return note('带齐三名药农，在渡口等他们跟上')
   done();fairNPC(s,'药农'+(i+1),2);break
  case 'cache':
   if(i===r.real){
    if(++r.stage>r.diff)return fairDone(true,'找到雾市遗珍')
    r.posts.forEach(a=>a.used=false)
    r.real=(i+1+rand(4))%5;note('已得残片 · 罗盘重新指向');return
   }
   done();adversary(tx(s)+1,ty(s),'ghost','守墓幻影').awake=true;break
  case 'lantern':
   if(r.order[r.progress]===i)done()
   else{
    r.progress=0;r.posts.forEach(p=>p.used=false)
    adversary(tx(s),ty(s)+1,'moth','噬灯妖蛾').awake=true;note('灯序错了，星谱已重置')
   }
   if(r.progress===4)fairDone(true,'四灯同明')
   break
  case 'fire':
   if(i!==r.progress)return note('先找'+fairAt(r.progress).name)
   done();r.heat=time+10
   if(r.progress===3)fairDone(true,'北塔已重新点燃')
   break
  case 'bridge':
   if(i===0)return r.progress===3?fairDone(true,'文书到手'):note('沿途还缺雷印')
   if(i!==r.progress+1)return note('先取'+fairAt(r.progress+1).name)
   if(r.bolts[i-1].at-time<1.05)return note('雷电将至，落雷后再点雷印')
   done();note('雷印 '+r.progress+' / 3');break
  case 'duel':
   if(r.chosen)return
   r.chosen=true;r.posts.forEach(p=>p.used=true)
   r.champion=adversary(tx(s),ty(s),i,['金刀擂主','雷法擂主','灵符擂主'][i],4)
   r.champion.awake=true;lockOn(r.champion);auto=true;break
  case 'flag':
   if(i===0){
    done()
    for(const [x,y] of [[24,9],[27,14],[25,23],[27,32]])adversary(x,y,0,'夺旗卫士').awake=true
   }else if(r.progress){
    if(r.units.filter(a=>!a.hp).length<[0,1,3][r.diff])return note('先击退追兵')
    return fairDone(true,'战旗已送回南寨')
   }
   else note('先夺北岭的旗')
   break
  case 'plague':
   if(i===3)return note('守在泉眼两格内可躲过毒雾')
   done()
   if(r.progress===3)fairDone(true,'三口毒井已封')
   break
  case 'escort':return note('靠近镖师，等他走到东关')
  case 'snare':return note('让炎龙守将走进阵中再动手')
  case 'hill':return note('清掉守军，守在旗下一格内三秒')
  case 'guard':return note('拦住靠近烽火的敌军')
 }
}


function festivalKill(m){
 const r=runArea,mode=fairMode()
 if(!m.contestant||r.result)return
 hero.kills++
 if(mode==='twins'){
  if(!r.units.some(a=>a.hp))return fairDone(true,'双将同归尘土')
  r.deadTwin=m.twin;r.revive=time+14
 }else if(mode==='mirror'){
  if(m.truth)return fairDone(true,'法王真身已破')
  if(++r.casualties>=2)return fairDone(false,'第二具幻影碎裂，法王逃脱')
 }else if(mode==='snare'||mode==='duel')fairDone(true,'击败'+m.name)
}
function fairTick(dt){
 const r=runArea,mode=fairMode(),a=r.followers[0]
 if(r.result||!hero.hp)return
 if(time>=r.until)return fairDone(false,'时限已过')
 if(mode==='flag'&&r.progress)hero.slow=time+.5
 if(mode==='escort'){
  const near=tiles(a,hero)<=5
  const danger=r.units.some(m=>m.hp&&tiles(m,a)<=5)
  if(near&&!danger&&tiles(a,fairAt(0))>1)walk(a,fairAt(0),dt,119,1)
  a.moving=a.arrival>time
  if(tiles(a,fairAt(0))<=1&&near)return fairDone(true,'镖师已安全进关')
  if(tx(a)>=[14,31,99][r.stage]){
   r.stage++;const p=tx(a)
   for(let i=0;i<2;i++)adversary(p+2,21+(i?-2:2),i,'劫镖山贼').awake=true
   note('前方劫镖，清开道路！')
  }
  if(danger){a.hp=Math.max(0,a.hp-dt*a.max*.022);if(!a.hp)return fairDone(false,'镖师伤重倒下')}
  r.hint=danger?'护镖 · 击退伏兵':near?'护镖 · 跟随镖师':'靠近镖师 '+coords(a)
 }else if(mode==='rescue'){
  r.followers.forEach((f,i)=>{
   const next=r.followers[i-1]||hero
   if(tiles(f,next)>1)walk(f,next,dt,230,1)
   f.moving=f.arrival>time
  })
  if(r.progress===3&&tiles(hero,fairAt(3))<=2&&r.followers.every(f=>tiles(f,fairAt(3))<=5))return fairDone(true,'三人登船')
 }else if(mode==='fire'&&time>=r.heat)fairDone(false,'火种熄灭')
 else if(mode==='bridge'){
  for(const b of r.bolts)if(time>=b.at){
   b.at=time+b.period
   const p=cellAt(b.x,21);effect('bolt',p,'#9ddaff',.43,125)
   if(Math.abs(tx(hero)-b.x)<=1){
    label(hero,'雷击 '+(++r.casualties)+'/'+(3-r.diff),'#ffbb59')
    if(r.casualties>=3-r.diff)return fairDone(false,'雷击过多')
   }
  }
 }else if(mode==='twins'&&r.revive&&time>=r.revive){
  spawnTwin(r.deadTwin);r.revive=0;note('另一名战将未死，命魂复燃')
 }else if(mode==='siege'&&!r.units.some(m=>m.hp)){
  if(r.stage===3)fairDone(true,'三轮围攻已破')
  else waveAttack()
 }else if(mode==='snare'&&!r.broken&&tiles(r.dragon,fairAt(0))<=2){
  r.broken=true;effect('rise',r.dragon,'#55f5ff');note('伏龙阵生效 · 破盾')
 }else if(mode==='guard'){
  if(r.stage<3&&time>=r.untilSpawn){
   r.stage++;r.untilSpawn=time+11
   for(let i=0;i<4;i++){
    const p=atDir(fairAt(0),dirs[i*2],i%2?17:14)
    const m=adversary(tx(p),ty(p),r.stage===3?'bull':'guard','攻城兵',.62)
    m.runner=true;m.awake=true
   }
  }
  for(const m of r.units)if(m.hp&&tiles(m,fairAt(0))<=1){
   r.casualties++;m.hp=0;unclaim(m);m.dead=time
   effect('flare',m,'#fc5227');label(hero,'失守 '+r.casualties+'/5','#ff7260')
  }
  if(r.casualties>=5)fairDone(false,'烽火已灭')
  else if(r.stage===3&&!r.units.some(m=>m.hp))fairDone(true,'烽火未熄')
 }else if(mode==='hill'){
  const s=r.posts.find(p=>!p.used&&tiles(hero,p)<=1)
  if(s&&!r.units.some(m=>m.hp&&tiles(s,m)<=2)){
   r.ticks+=dt
   if(r.ticks>=3){
    s.used=true;r.ticks=0;r.progress++
    effect('rise',s,'#ffdb88');note('哨堡已占 · '+r.progress+' / 3')
    if(r.progress===3)fairDone(true,'三堡升旗')
   }
  }else r.ticks=0
 }else if(mode==='plague'&&time>=r.spread){
  r.spread=time+3
  if(tiles(hero,fairAt(3))>2)hurt(hero,hero.max*.02*(3-r.progress),{hp:1,mob:true,model:'spider',armor:0,x:hero.x,y:hero.y},true,false,'poison')
 }
}
function drawFair(){
 if(!inFair())return
 const r=runArea
 if(fairMode()==='bridge'){
  for(const {x,at} of r.bolts){
   const p=cellAt(x,21),remaining=at-time
   g.fillStyle=remaining<.42?'#ff240b88':remaining<1.4?'#ffd02855':'#66ddee32';g.fillRect(p.x-CW*1.5,p.y-CH*2.5,3*CW,5*CH)
   textAt('落雷 '+remaining.toFixed(1),p.x,p.y+51,'#fff399',16,true)
  }
 }
 if(fairMode()==='snare')rune(fairAt(0).x,fairAt(0).y,103,r.broken?'#ffe761':'#59cbff')
 if(fairMode()==='hill'&&r.ticks>0)textAt('占领 '+Math.round(100*r.ticks/3)+'%',hero.x,hero.y+32,'#fff966',17,true)
 if(fairMode()==='flag'&&r.progress)textAt('战旗',hero.x,hero.y-145,'#ff604b',18,true)
 if(fairMode()==='escort')rune(r.followers[0].x,r.followers[0].y,47,'#77ffa2')
}
function fairHint(){
 const r=runArea,mode=fairMode(),k=r.progress
 switch(mode){
  case 'escort':return r.hint||'靠近镖师'
  case 'mine':return '矿脉 '+k+'/4 · '+(k>=2?'可交矿':'至少两脉')
  case 'rescue':return '药农 '+k+'/3 · '+(k===3?'去渡口':'进林救人')
  case 'cache':{const p=fairAt(r.real);return '罗盘 '+r.stage+'/'+(r.diff+1)+' · '+(tiles(p,hero)<3?'就在附近':(tx(p)===tx(hero)?'':p.x>hero.x?'东':'西')+(ty(p)===ty(hero)?'':p.y>hero.y?'南':'北')+(r.diff===2?'':' '+tiles(hero,p)+' 格'))}
  case 'lantern':return '点灯 '+k+'/4 · '+(fairAt(r.order[k])?.name||'已点亮')
  case 'fire':return (fairAt(k)?.name||'已送达')+' · 火种 '+Math.max(0,Math.ceil(r.heat-time))+' 秒'
  case 'bridge':return '中雷 '+r.casualties+'/'+(3-r.diff)+' · '+(k===3?'取文书':'取'+fairAt(k+1).name)
  case 'mirror':return '真身在 '+coords(r.units[r.real].home)+' · 错杀 '+r.casualties
  case 'twins':return r.revive?'复生倒计时 '+Math.max(0,Math.ceil(r.revive-time))+' 秒':'两将须在 14 秒内同亡'
  case 'siege':return '第 '+r.stage+' 波　余 '+r.units.filter(m=>m.hp).length+' 人'
  case 'snare':return r.broken?'破盾 · 击杀守将':'引守将到蓝阵'
  case 'duel':return r.chosen?'禁药 · 击败擂主':'点旗选择对手'
  case 'flag':return k?'击退 '+r.units.filter(a=>!a.hp).length+'/'+[0,1,3][r.diff]+' · 回南寨':'北岭夺旗'
  case 'guard':return '第 '+r.stage+' 波 · 漏敌 '+r.casualties+'/5'
  case 'hill':return '守住哨堡三秒 '+k+'/3'
  case 'plague':return '封井 '+k+'/3 · 泉眼避毒'
 }
}
function fairList(){
 const j=hero.journey,k=chosenFair,d=fairDifficulty,c=contracts[k],group=k>>2
 const rows=contracts.slice(group*4,group*4+4).map(([name,,theme,sec,,reward],i)=>{
  const n=group*4+i,t=j.marks?.[n+'-'+d]
  return `<button class="pick ${k===n?'on':''}" id="fair${n}">${ico([139,137,130,128,129,142,134,132,86,81,94,73,95,131,11,140][n])}<b>${name}</b><small>${reward}</small><small class="push ${t?'green':'gold'}">${t?t+' 秒':'未通关'}</small></button>`
 }).join('')
 shell('江湖会馆',`十六境　${fairWinCount()}/16　　行令 ${j.tokens||0}　　${fairTitle()||'每通四境得新称号'}`,`
 <div class="tabs">${fairChapters.map((n,i)=>btn('festTab'+i,n,i===group?'active':'')).join('')}<small>${btn('exchange','行令兑换')}</small></div>
 <div class="fairCols"><div class="fairList">${rows}</div>
 <div class="pane center"><h3>${c[0]}　${c[3]-6*d} 秒</h3><div class="small gold">敌方基准　${fairRoute().lv-1} 级</div>
 <p class="fairStory">${c[4]}</p><hr><p class="green">${fairWait(k,d)?'再战仅计成绩 · '+fairWait(k,d)+' 秒后恢复':c[5]+'　·　行令 ×'+(j.marks?.[k+'-'+d]?1:d+3)}</p>
 <div class="actions">${difficultyNames.map((s,i)=>btn('diff'+i,s,i===d?'active':'')).join('')}</div>
 <p class="desc">每档首通有赏。重复通关每境三分钟领一次。</p></div></div>
 <div class="foot">${btn('adventures','活动大厅')+btn('yard','万象演武')+btn('startFair',nearCarnival()?'入场挑战':'寻路会馆','primary main')}</div>`)
}
function fairMap(){
 const r=runArea,mode=fairMode()
 const progress=r.posts.map((a,i)=>a.used?'':`<button id="post${i}"><b>${a.name}</b><small>${coords(a)}</small></button>`).join('')
 const foes=r.units.map((m,i)=>!m.hp?'':`<button id="rival${i}"><b>${m.name}</b><small>${coords(m.home)}</small></button>`).join('')
 shell(r.title,'剩余 '+Math.ceil(r.until-time)+' 秒　·　'+fairHint(),`<div class="divide"><canvas id="localmap" width="500" height="365"></canvas>
 <div class="routeList scroll fairRoutes"><p class="desc">${r.contract[4]}</p>
 ${mode==='escort'?btn('followEscort','跟随镖师','primary'):''}${progress}${foes}</div></div>
 <div class="foot">${btn('backHome','放弃回城')}<small>点右侧前往目标，点地图走位。</small>${btn('cancel','继续挑战','primary')}</div>`)
 const c=$('localmap');paintMap(c,true)
 c.onpointerdown=e=>{
  const b=c.getBoundingClientRect()
  const p={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}
  const s=r.posts.find(s=>!s.used&&tiles(s,p)<=1)
  navigate(s||p,s)
 }
}
function fairRewardPanel(){
 const r=runArea,a=r.result
 shell(r.title,a.win?'挑战完成':'未能通关',`<div class="pane center"><h3>${a.msg}</h3><p>用时 ${a.elapsed} 秒　·　${difficultyNames[r.diff]}</p>
 <p class="green">${a.loot||'未获得行令，可回城补给再挑战。'}</p></div><div class="foot">${btn('backHome','返回主城')+btn('retryFair','再来一次','primary')}</div>`,true)
}
const exchanges=[['黑铁 · 纯度 18 ×3',3,137],['祝福油 ×3',4,139],['魂石 ×3',6,131],['玄晶 ×15',10,142]]
function exchangePanel(){
 shell('会馆行令','持有 '+(hero.journey.tokens||0)+' 枚',`<div class="pane">${exchanges.map(([name,n,art],i)=>`<div class="shopRow">${ico(art)}${name}<div class="push">${btn('trade'+i,n+' 枚兑换','primary',(hero.journey.tokens||0)<n)}</div></div>`).join('')}</div>
 <div class="foot">${btn('festivals','回到会馆')}</div>`,true)
}
const nearCarnival=()=>!zone.id&&tiles(hero,point('carnival'))<=1
function festivalButton(id,i){
 if(id==='festivals'){if(!runArea)show('festivals');else show('local')}
 else if(id.startsWith('festTab')){chosenFair=4*i;panel()}
 else if(/^fair\d+$/.test(id)){chosenFair=i;panel()}
 else if(id.startsWith('diff')){fairDifficulty=i;panel()}
 else if(id==='startFair'){
  if(nearCarnival())beginFair(chosenFair,fairDifficulty)
  else{if(zone.id)travel(0);field.wantsFair=true;navigate(point('carnival'),point('carnival'))}
 }else if(id==='exchange')show('exchange')
 else if(id.startsWith('trade')&&view==='exchange'&&exchanges[i]){
  const j=hero.journey,n=exchanges[i][1]
  if(!(j.tokens>=n))return true
  const key=['ore','oil','soul','crystal'][i]
  if(j.tokens>n&&!roomForPurchase(key))return true
  j.tokens-=n
  grantStock(key,[[18,18,18],3,3,15][i])
  persist();cue('gear');panel()
 }else if(!inFair())return false
 else if(id.startsWith('post'))navigate(fairAt(i),fairAt(i))
 else if(id.startsWith('rival')){closePanel();stopAttack();lockOn(runArea.units[i]);auto=true}
 else if(id==='followEscort'){closePanel();stopAttack();auto=false;runArea.follow=true}
 else if(id==='retryFair'){const {n,diff}=runArea;travel(0);beginFair(n,diff)}
 else return false
 return true
}

