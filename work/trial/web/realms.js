'use strict'
// Existing region numbers remain stable for old bounties, keys, and weapons.
const lands=['两界关','天衡朝','烬海盟','未知之地','归墟天外','十二星宫']
const westBank=new Set([1,3,5,6,7,8,9,26,27,11,29,12,30,14,33,16,17,18])
for(const z of zones.slice(1))z.land=z.id===20?0:westBank.has(z.id)?1:2
// Land, recommended level, gear tier, threat, surface, court, district, place, branch, warden, boss, model, inhabitants, rotation, artifact, local history.
const beyond=[
 [1,300,11,20,1,0,'vault','天衡上京','朱笔司','红衣执事','执国天师',1,[0,2,'regent'],'剑雨 天雷 震地','丹书铁券','户册在这里改写。|执金刀卫 白衣录事 护国神将'],
 [2,300,11,20,6,1,'blade','烬海王都','断锁台','赤羽刀首','黑帆大将',0,[0,1,2],'飞剑 火雨 狂斩','不臣之誓','奴隶们在断链上铸刀。|解枷狂刀 赤焰术师 海誓祭司'],
 [3,200,7,12,2,2,'hunt','倒悬雨林','空树根','驭蛾人','千翅雨后','moth',['spider','snake','moth'],'毒潭 召卫 毒牙','雨蝶翼','树根向天长，林中下着倒雨。|织雨蛛 苔鳞蛇 倒影巨蛾'],
 [3,212,7,13,5,2,'ice','沉舟湾','水底船楼','守夜舵手','吞舟玄龟','island',['ghost','ice','island'],'落冰 吐息 月蚀','沉舟骨笛','海退七里，船里仍有人摇桨。|溺水船工 寒礁石灵 负舟鼋'],
 [3,224,8,14,7,3,'jewel','白蜃城','无影铺','镜中商贾','幻镜夫人',1,['seer','ghost'],'天雷 月蚀 剑雨','蜃楼珠','镜中有一条白日关门的街。|装镜师 纸人'],
 [3,236,8,15,0,2,'iron','雷击古坑','悬铁索','白金矿监','震雷兽王','bull',['stone','bull'],'落石 天雷 暴怒','陨雷铸模','每一声雷都多出一截锁链。|鸣岩 铁角监工'],
 [3,248,9,16,4,4,'vault','无灯书院','听雨轩','抄籍先生','蒙目国师',2,[1,2,'regent'],'剑雨 血祭 天雷','鱼骨书签','所有学生，写的都是同一笔迹。|藏字先生 覆面生 神策兵'],
 [3,260,9,17,1,3,'blade','无姓渡','白沙洲','独臂渡工','断水刀客',0,[0,2],'飞剑 突袭 狂斩','无姓刀环','上船的人都把姓名留在岸上。|渡头侠客 荷灯剑客'],
 [3,276,10,18,3,3,'hunt','烂柯沙海','时砂流域','逆时老人','吞日沙龙','bone',['bone','scorpion','centi'],'吐息 毒牙 落石','流沙斗','一局棋下完，沙丘中又露出一座城。|枯龙 砂金蝎 蚀时虫'],
 [3,292,11,19,4,4,'vault','天漏神台','雨簿阁','掌雨使','九河天蛟','azure',['wolf','seer','azure'],'天雷 冰封 月蚀','天漏仪','这里存着七年间每一滴消失的雨。|听雷狼 记雨官 云中蛟'],
 [4,300,11,20,5,3,'ice','鲸坠海沟','沉骨崖','司渊者','骨海鲸灵','bone',['bone','ice','azure'],'落冰 吐息 召卫','鲸骨獠牙','第一口古井，原是巨鲸的眼睛。|啃骨龙 冷泉巨灵 苍髯蛟'],
 [4,300,11,20,7,4,'jewel','星移宫','候星楼','夜星祭司','倒转星君','seer',['ghost','seer','moth'],'月蚀 天雷 血祭','逆星盘','星盘每转一格，地上就少一口井。|无星鬼 浑仪官 追辰蛾'],
 [4,300,11,21,0,3,'iron','裂潮熔炉','龙骨机房','铸潮监','万钧炉王','stone',['bull','stone','red'],'落石 火雨 暴怒','停潮钉','铁轮上刻了两国的年号。|牛首工役 残炉巨像 地火螭'],
 [4,300,11,21,1,4,'blade','苍穹栈桥','断云廊','听风剑客','逐月人',0,[0,1,2],'飞剑 剑雨 突袭','步虚履','御史在这里截住抄错账的人。|飞云剑士 拘星术师 摘月道长'],
 [4,300,11,22,4,4,'vault','归墟之眼','井天交界','驭轮大匠','万象神机','asura',['black','regent','seer'],'暴怒 月蚀 天雷 震地','天枢心','转动一城的命，只需拧断一根销。|渊龙 机关巨卫 持钥人'],
 [5,300,11,21,2,5,'hunt','子夜星河','十二渡','点星神官','吞月天狼','wolf',['wolf','tiger','azure'],'冰封 突袭 暴怒','子夜魄','星河第一渡，只送旧年。|辰狼 刻漏虎 星河银蛟'],
 [5,300,11,22,3,5,'jewel','金乌神坛','衔日阶','司晨者','焚日金乌','moth',['red','moth','vamp'],'火雨 吐息 血祭','曦羽冠','黎明前，金乌把梦还给人间。|烛日螭 赤羽天蛾 饮光魔'],
 [5,300,11,22,1,5,'blade','斗宿禁军','折戟台','禁军郎将','天戟武神','regent',[0,2,'regent'],'狂斩 剑雨 震地','玄戈星','他们守护的圣旨上只有一个空印。|巡天将 侍印官 天戟神兵'],
 [5,300,11,23,6,5,'iron','太岁神炉','寅火井','守炉尊者','岁末烛龙','black',['stone','red','black'],'吐息 天雷 暴怒 火雨','劫火骨','旧王的金印被熔成了星砂。|岁石魔 赤鳞螭 无昼黑蛟'],
 [5,300,11,23,7,5,'vault','黄道天门','无字碑林','太初祭司','十年后的自己','asura',['regent','island','azure'],'月蚀 剑雨 血祭 狂斩','万象天命','碑文初读无字，转过身来才是你的名字。|天门巨卫 镇星神鼋 黄道圣蛟']
]
for(const [land,lv,t,rank,theme,court,kind,name,branch,warden,boss,model,adds,pat,unique,story] of beyond){
 const id=zones.length,s=[14,17,5,15,4][id%5],index=id%5,amount=rank*3
 zones.push({id,name,lv,t,rank,land,theme,court,kind,boss,model,adds,pattern:pat.split(' '),floor:'courts'})
 const [history,actors]=story.split('|')
 lore.push([history,...actors.split(' ')])
 annexes.push(branch);elites.push(warden)
 relics.push({s,index,amount,name:(land>=4?land===4?'墟·':'敕·':'')+unique,icon:baseIcon[s]})
 libraries[lv<220?2:3].push(id)
}
rankedAreas.push(...zones.slice(35))
rankedAreas.sort((a,b)=>a.lv-b.lv||a.id-b.id)
const continents=[1,2,3,4,5]
// The abyss retains its own bounty and region id but belongs to the activity hall.
const landOrder=[...continents,0],routes=landOrder.map(land=>rankedAreas.filter(z=>z.land===land))
const landTab=id=>landOrder.indexOf(zones[id].land)
const animalNames='鼠牛虎兔龙蛇马羊猴鸡狗猪'.split(''),earthSigns='子丑寅卯辰巳午未申酉戌亥'.split('')
const stars=()=>hero.journey.sky
const signsKnown=()=>animalNames.reduce((n,a,i)=>n+((stars().mask>>i)&1),0)
function initSky(){
 const j=hero.journey
 // Credit first clears from older saves only once. A claimed round is
 // explicitly 0 and must not be restored from the permanent kill records.
 j.bounties??=Object.fromEntries([4,5].map(land=>[land,bountyAreas(land).reduce((mask,z,i)=>hero.quests[z.id]?.big?mask|1<<i:mask,0)]))
 j.sky={mask:0,dust:0,dry:0,won:0,omens:[0,0,0,0,0],...j.sky}
 // Existing collections were already installed on the chart.
 j.sky.worn=(j.sky.worn??j.sky.mask)&j.sky.mask
 j.sky.waiting=(j.sky.waiting||0)&j.sky.mask&~j.sky.worn
}
function lockedLand(z){
 if(!z)return '此地不通'
 if(z.land===3&&hero.lv<200)return '满 200 级开放'
 if(z.land===4&&hero.lv<300)return '满 300 级开放'
 if(z.land===5&&hero.lv<400)return '先过照心台 · 突破 400 级'
 if(z.land===5&&signsKnown()<12)return '生肖 '+signsKnown()+'/12'
 return ''
}
// Use local monster identities, never the player's power or equipment.
// Only regular field spawns use this table. Story, event and training copies
// retain the balance of their own encounters, even on the same terrain.
const frontierMoves={
 45:['ice','落冰'],46:['seer','天雷'],47:['stone','震地'],48:[0,'飞剑'],49:['regent','狂斩'],
 50:['tiger','冰封'],51:['red','吐息'],52:['regent','剑雨'],53:['stone','落石'],54:['island','震地']
}
function fieldFoe(i,x,y,kind='mob'){
 const m=spawn(i,x,y,kind==='boss')
 const rules=frontierMoves[zone.id]
 if(runArea||!rules||layer>2)return m
 const [model,move]=rules,last=zone.land===5,blade=zone.kind==='blade',step=zone.rank-20
 const master=m.boss,guard=kind==='elite',heavy=m.model===model
 const ranged=['ghost','seer','vamp','azure','moth',1,2].includes(m.model)
 const moon=master&&zone.id===48
 const scale=master?(moon?1.95:zone.kind==='vault'?1.26:1.42):guard?1.92:heavy?2.68:ranged?1.76:2.16
 m.hp=m.max=Math.round(m.max*scale*(last?1.15:1))
 // Guard multipliers are applied by spawnElite after this base adjustment.
 m.atk=master?Math.round(m.atk*(moon?1.32:1.08)):
  943+step*48+(last?64:0)+(blade?74:0)+(heavy?68:ranged?-30:0)
 // The training district sends groups of six to eight, not pairs.
 if(!master&&!guard&&zone.kind==='hunt'){
  m.atk=Math.round(m.atk*.88)
  if(m.model==='azure')m.frostPack=true
 }
 const offset=(zone.id-45)%5,extra=(last?1.44:1)+.11*offset
 m.lv=frontLevel(zone,master)+(master?0:guard?12:(i%4+4)%4*3)
 m.hp=m.max=Math.round(m.max*(master?(last?1.40:1)+offset*.04:extra))
 m.atk=Math.round(m.atk*(master?(last?1.12:1):1+offset*.036+(last?.22:0)))
 if(master&&zone.id===54)bindDouble(m,true)
 if(master){m.frontier=true;m.moon=moon;m.schoolWard=zone.id%3}

 else if(guard||heavy){
  m.specialMove=move;m.pattern=[move]
 }
 return m
}
const lineageLv=[[80,90,100,120,140,160,180,200,220,240,260,300],[80,90,110,130,150,170,190,210,230,250,270,300]]
// t stays the 0..11 drop-table index. Gear above 300 has one visible scale
// across the two late continents. Only the two forge-only models need a new
// save field. Existing items keep their rolls, modifications and ownership.
const highGear=[
 // name, weapon for each school, base relative to 300, light
 ['潮生','鲸骨长锋','潮音灵杖','归潮木剑',1.04,'#77ddff'],
 ['寒渊','寒渊斩浪','玄冰星杖','霜华灵枢',1.08,'#92aeff'],
 ['龙骸','裂海双牙','星海浑仪','双鹤镇魂',1.12,'#2be8ff'],
 ['龙皇','龙皇断潮','沧溟天劫','玄武镇海',1.16,'#bc89ff'],
 ['夜星','天狼饮月','夜宿星杖','月下七星',1.20,'#ff9d9d'],
 ['曦照','金乌破晓','曜日焚心','赤霄引雷',1.24,'#ffb05a'],
 ['斗宿','北斗诛神','万象星陨','斗转乾坤',1.28,'#ff628c'],
 ['天相','烛龙斩天','凤啸九日','辰极问天',1.33,'#ffda56'],
 ['天罚','九霄天罚','赤霄灭世','天罡破劫',1.40,'#ff60f7'],
 ['无极','无极开天','太初焚界','鸿蒙问道',1.48,'#fff5bd']
].map(([name,warrior,mage,taoist,scale,color])=>({name,arms:[warrior,mage,taoist],scale,color}))
function highIndex(e){
 if(!e||e.t<8||!(e.realm===4||e.realm===5))return -1
 return (e.realm-4)*4+e.t-8+(e.realm===5&&e.t===11?(e.summit||0):0)
}
const highLevel=i=>310+10*i
const gearLevel=e=>highIndex(e)<0?lineageLv[e.house===2?1:0][e.t]:highLevel(highIndex(e))
const gearColor=e=>highGear[highIndex(e)]?.color||colors[e.t]
const combatTier=e=>highIndex(e)>=0?11:e.t
const tides=['回春','灵泉','惊涛']
const province=e=>e?.realm>3?e.realm===4?'墟':'敕':e?.house===1?'衡':e?.house===2?'烬':''
function highModel(s,i,house=1,roll=0){
 const e=item(s,Math.min(i<4?8+i:4+i,11),roll)
 e.realm=i<4?4:5;e.house=house
 if(i>7)e.summit=i-7
 return e
}
function gearName(e,j,base){
 if(e.realm>=4){
  const prefix=province(e)+'·',row=highGear[highIndex(e)]
  if(e.relic||e.crown!=null)return base
  if(!row)return prefix+base
  if(e.ring!=null)return prefix+row.name+rings[e.ring]+'特戒'
  if(!e.s)return prefix+row.arms[j]
  return prefix+row.name+(e.s===1?['战甲','法衣','神袍'][j]:partName(e.s))
 }
 if(!e.house)return base
 if(!e.s&&e.t===11&&e.crown==null)return e.house===1?['神皇·山河永镇','天敕·万星归阙','帝君·乾坤定命'][j]:['邪神·弑天屠龙','魔焰·焚尽九州','冥皇·百鬼开天'][j]
 return base
}
function imprint(e,z,m={},first=false){
 if(!z?.id||e.book!=null||e.house||e.crown!=null||e.origin!=null)return e
 const land=z.land
 e.house=land===1||land===2?Math.random()<.8?land:3-land:1+rand(2)
 if(land===3&&!e.relic&&e.ring==null&&Math.random()<(m.boss?first?.62:.18:m.elite?.22:.045))e.tide=rand(3)
 if(land>=4){
  e.realm=land
  if(!e.relic&&e.ring==null&&e.t>=10&&Math.random()<(land===5?.55:.32))e.tide=rand(3)
 }
 return e
}
function affix(e){
 if(!e?.house)return ''
 return (e.realm>=4?province(e)+'套 · ':'')+lands[e.house]+'套'+(e.tide==null?'':' · '+tides[e.tide])
}
// A round covers two different outer lords and the last lord, in any order.
// Only wildReward, after its authentic-boss checks, can add a kill.
const bountyAreas=land=>zones.filter(z=>z.land===land)
const bountyParts=slots.map((_,s)=>s).filter(s=>s!==10&&s!==11)
function bountyState(land){
 const mask=hero.journey.bounties[land]||0
 const outer=Math.min(2,[1,2,4,8].filter(bit=>mask&bit).length)
 const final=!!(mask&16),count=outer+Number(final)
 return {mask,outer,final,count,ready:count===3,all:mask===31}
}
function bountyKill(z){
 if(hero.lv<300||![4,5].includes(z.land)||lockedLand(z))return
 const land=z.land,bit=1<<bountyAreas(land).indexOf(z),q=bountyState(land)
 if(q.mask&bit)return
 hero.journey.bounties[land]=q.mask|bit
 const next=bountyState(land)
 const msg=lands[land]+' · '+(next.all?'五王全破，可自选'+engravingName(land):'三王悬赏 '+next.count+'/3　'+(next.ready?'去铁匠铺自选装备':next.outer===2?'再击败'+bountyAreas(land)[4].boss:'已记下'+z.boss))
 log(msg,'#ffd766');note(msg)
}
const bountyGear=(land,s,house)=>highModel(s,land===4?3:7,house,20)
const engravingName=land=>land===4?'武器潮纹':'兵器特性'
const engravingTraits=land=>land===4?tides:traits
const engravingKey=land=>land===4?'tide':'style'
function engravingBlock(land){
 const w=hero.gear[0]
 if(!bountyState(land).all)return '需打齐五王'
 if(!w||highIndex(w)<0||w.relic||w.crown!=null)return '需穿 310 级以上普通武器'
 if(w.lock)return '请先解锁手中武器'
 if(w.trialEdge)return '请先试刀'
 if(!usable(w))return '请先修理'
 return ''
}
function claimBounty(land,s,house,ink=-1){
 if(![4,5].includes(land)||!bountyParts.includes(s)||![1,2].includes(house))return
 if(hero.lv<300||lockedLand(bountyAreas(land)[4])||!bountyState(land).ready||runArea||inYard()||!bagFree())return
 if(ink!==-1){
  if(!Number.isInteger(ink)||!engravingTraits(land)[ink]||engravingBlock(land))return
  const key=engravingKey(land),w=hero.gear[0]
  if(w[key]===ink)return
  const old=sheetValues(hero)
  w[key]=ink;updateGearStats(old)
  log(titleOf(w)+'　'+engravingTraits(land)[ink],'#95f4f2')
 }
 const e=bountyGear(land,s,house)
 e.source=lands[land]+' · 三王悬赏'
 hero.journey.bounties[land]=0
 hero.bag.push(e);offerLoot(e);grantStock('soul',2)
 log('【三王悬赏】'+titleOf(e)+'　魂石 +2',gearColor(e))
 persist();cue('drop')
 return e
}
function starReward(m){
 if(!bossGround()||!m.boss||m.summon||m.secret||m.name!==zone.boss||runArea||m.tomb||hero.lv<250||zone.lv<246)return
 const a=stars()
 if(a.mask===4095)return
 if(++a.dry<12&&Math.random()>starOdds(zone))return
 a.dry=0
 giveSign(zone.id%4*3+rand(3))
}
const signName=i=>earthSigns[i]+animalNames[i]
const signWorn=i=>!!(stars().worn&(1<<i))
const signWaiting=i=>!!(stars().waiting&(1<<i))
function packedSigns(){
 const a=stars()
 return animalNames.flatMap((_,i)=>a.mask&~(a.worn|a.waiting)&(1<<i)?[i]:[])
}
function collectSign(i){
 const a=stars(),bit=1<<i
 if(!bagFree())a.waiting|=bit
 a.mask|=bit
}
function toggleSign(i){
 const a=stars(),bit=1<<i
 if(!animalNames[i]||!(a.mask&bit)||inYard()||runArea||!hero.hp)return false
 if(signWorn(i)&&!bagFree()){note('请先腾出一格背包');return false}
 a.waiting&=~bit
 a.worn^=bit
 claimStocks();cue('gear');persist()
 return true
}
function giveSign(i){
 const a=stars(),dup=a.mask&(1<<i)
 if(dup)grantStock('dust')
 else collectSign(i)
 const msg='生肖 · '+signName(i)+(dup?' 重复化为星砂 ×1':(signWaiting(i)?' 背包已满，生肖页待领':' 已入包')+'　'+signsKnown()+'/12')
 note(msg);log(msg,'#ffdf75');label(hero,msg,'#ffda56',true)
 if(signsKnown()===12)log('生肖齐聚 · 突破 400 级可入星宫','#ffcd89')
}
const starOdds=z=>z.land===4?.20:z.land===3?.16:.12
const inSkyGroup=(z,i)=>z.lv>=246&&z.land!==5&&z.id%4===Math.floor(i/3)
function buySign(i){
 const a=stars()
 if(hero.lv<250||a.dust<3||a.mask&(1<<i)||!animalNames[i])return false
 a.dust-=3;collectSign(i);cue('gear');persist();return true
}
const festivalsNow=[['剿匪令','怪物经验 +50%','满级每次击杀额外得 100 金币',35],['神工令','首领玄晶 +5','支路守将也多掉 2 玄晶',62],['开仓令','击杀金币翻倍','普通小怪、守将、首领都生效',63]]
const currentBanner=()=>Math.floor(Date.now()/600000)%3


function familyStats(o,g){
 const counts=o.families=Array(6).fill(0),effects=o.tides=[0,0,0]
 for(const e of g)if(e){
  if(e.house)counts[e.house]++
  if(e.realm)counts[e.realm]++
  if(e.tide!=null)effects[e.tide]++
 }
 if(counts[1]>=3)o.max=Math.ceil(o.max*1.07)
 if(counts[1]>=6)o.luck=Math.min(9,o.luck+1)
 if(counts[2]>=3)o.crit+=.045
 if(counts[2]>=6)o.drain+=.025
 if(counts[4]>=4)o.max=Math.ceil(o.max*1.14)
 if(counts[5]>=4)o.crit+=.105
}
function tideHeal(){
 const h=hero,[red,blue]=h.tides
 if((!red&&!blue)||h.tideAt>time)return
 h.tideAt=time+5
 if(red)heal(h,h.max*(red>=3?.06:.02),'回春')
 const gain=Math.min(h.mpMax-h.mp,Math.round(h.mpMax*(blue>=3?.12:.05)))
 if(blue&&gain>0){h.mp+=gain;label(h,'+'+gain+' 灵泉','#84dcff')}
}
function familyStrike(o,type){
 const h=hero
 if(!o.mob||type==='burn'||h.familyAt>time||inTale()&&runArea.won)return
 const [,a,b,,c,d]=h.families,q=h.tides[2]
 if(!q&&a<9&&b<9&&c<6&&d<6)return
 h.familyAt=time+4
 if(a>=9){h.protect=h.resist=Math.max(time+2.4,h.protect||0,h.resist||0);label(h,'御阵','#ffe8a1',true)}
 const area=runArea,p=square(o),n=rollStat(h),reach=q>=3?5:3
 const burst=(name,color,amount,count,wait)=>{
  delay(wait,()=>{
   if(!h.hp||area!==runArea||area?.won)return
   label(h,name,color,true)
   effect('blast',p,color,.51,45*reach)
   const victims=mobs.filter(m=>canHit(m)&&!m.lostAt&&tiles(p,m)<=reach&&visibleLine(h,m)&&visibleLine(p,m)).sort((a,b)=>tiles(a,p)-tiles(b,p))
   for(const m of victims.slice(0,count)){
    effect('bolt',m,color,.46,39)
    hurt(m,n*amount,h,true,false,'seal')
   }
  })
 }
 if(q)burst(q>=3?'惊涛覆海':'潮击','#74eaff',q>=3?1.35:.54,q>=3?6:1,.2)
 if(b>=9)burst('赤潮斩','#ff5e27',1.15,3,.45)
 if(c>=6)burst('墟空劫','#85a5ff',1.36,5,.68)
 if(d>=6)for(let i=0;i<2;i++)burst('群星陨','#ffe560',1.46,8,.77+i*.5)
}


const oracles=[
 ['秤神·顾千钧','island','天雷 震地','两端过秤','按顺序站入左青阵、右青阵。每次要等倒数归零。','空仓单','第一年大旱之前，两国已经预付了七年的运水钱。'],
 ['雷神·祝逢春','azure','吐息 冰封','借雷开锁','站到青色锁眼，引雷锁定。红圈出现后立刻走出两格。','引雷针','打雷那晚，雷针指的不是天空。旧闸里埋着两国一同校过时的火药。'],
 ['镜神·乌照','seer','剑雨 血祭','镜中无字','半途出现三面人镜，只有逆字镜藏着真身。击碎它，错杀会令本体回血。','反字铜镜','把帝诏和井契对着镜子拼起来，背面是一张分银的账。'],
 ['潮神·沉舟','bone','震地 月蚀','一涨一退','落潮先贴身两格以内，涨潮再退到五格以外。等水纹消退再动。','渔人的缆绳','绳结上的鱼是第三十七户的暗记。每一结都留了一个能让人逃出去的活扣。'],
 ['默神·纪无言','asura','狂斩 火雨','熄火听声','封刀倒数结束时，需停手停步满两秒。关挂机，离开火墙，技能落完再等。','无名回执','受银人名下压着一张开闸凭条。你母亲领走了两边的钱，把地下那条活路买了下来。']
]
const inOracle=()=>!!runArea?.oracle
function startOracle(k){
 if(hero.lv<200||runArea||!oracles[k])return
 const z=scoutFor(hero.lv-8)
 travel(z.id,9,'',{oracle:true,n:3,k,title:oracles[k][0],stage:0,units:[],diff:0,until:time+125,next:time+3,quiet:time})
 note(oracles[k][3]+' · 右上查看破法')
}
function oracleSpawn(){
 const r=runArea,[name,model,pattern]=oracles[r.k]
 const m=r.boss=spawn(0,field.boss.x,field.boss.y,true)
 Object.assign(m,{model,name,trial:true,awake:true,pattern:pattern.split(' '),atk:Math.ceil(m.atk*.73),oracle:true})
 m.max=m.hp=Math.ceil(m.max*.82)
}
function oracleHint(){
 const r=runArea,k=r.k
 if(r.done)return r.won?'已破神像 · 查看证物':'挑战结束 · 点此回城'
 if(r.broken)return '神像已破 · 击杀本体'
 if(k===2)return r.mirrors?'点杀「逆字镜」':'镜面将现'
 const text=k===0?r.stage?'入右阵':'入左阵':k===1?r.locked?'离开红圈':'站进青圈引雷':k===3?r.stage?'退至五格外':'贴身两格内':'收刀停步两秒'
 return text+' · '+(r.marking?Math.max(0,r.next-time).toFixed(1)+' 秒':'等待神谕')
}
function oracleTick(){
 const r=runArea,k=r.k,m=r.boss
 if(r.done)return
 if(time>r.until){finishOracle(false);return}
 if(r.broken)return
 if(k===4&&(auto||attacking||hero.moving||goal))r.quiet=time
 if(time<r.next)return
 if(k===2){
  if(!r.mirrors)r.mirrors=[-4,0,4].map((dx,i)=>{
   const a=adversary(tx(hero)+dx,ty(hero)-3,i,i===1?'逆字镜':'正字镜',.9)
   a.mirror=i+1;a.elite=true;a.awake=true;return a
  })
  return
 }
 if(!r.marking){
  r.marking=true
  if(k===0)r.point=cellAt(r.stage?26:20,23)
  if(k===1)r.point=square(hero)
  if(k===3){r.point=square(m);m.stun=time+4.3}
  if(k===4)r.quiet=time
  r.next=time+(k===4?5:3.9)
  label(m,oracles[k][3],'#fff69c',true)
  return
 }
 if(k===1&&!r.locked){
  r.locked=square(hero);r.next=time+2.55
  label(hero,'走开！','#ff895b',true)
  return
 }
 const success=k===0?tiles(hero,r.point)<=1:k===1?tiles(r.locked,r.point)<=1&&tiles(hero,r.locked)>2:k===3?r.stage?tiles(hero,r.point)>=5:tiles(hero,r.point)<=2:time-r.quiet>=2
 effect('bolt',r.locked||r.point||hero,success?'#42ffd0':'#ff4316',.55,92)
 if(success){
  r.stage++
  if(r.stage>=([0,3].includes(k)?2:1))breakOracle()
  else label(hero,'第一重已过','#86ffb7',true)
 }else{
  label(hero,'神谕未解','#ff765b',true)
  hurt(hero,hero.max*.19,m,true,false,'magic')
 }
 r.locked=r.marking=r.point=null;r.next=time+1.5
}
function breakOracle(){
 const r=runArea
 r.broken=true;r.boss.stun=time+2.6
 label(r.boss,'神像破碎','#ffe888',true)
 effect('rise',r.boss,'#ffd458',.8,140)
}
function oracleReward(m){
 const r=runArea
 if(r.done)return
 if(m===r.boss)return finishOracle(true)
 if(m.mirror===2)breakOracle()
 else if(m.mirror&&!r.broken){heal(r.boss,r.boss.max*.16,'返魂');label(hero,'误破正字镜','#ff8261')}
}
function finishOracle(won){
 const r=runArea,k=r.k,s=stars()
 r.done=true;r.won=won
 stopAttack();auto=false;goal=null;hazards=[];events=[]
 if(won){
  r.first=!(s.won&(1<<k))
  s.won|=1<<k
  if(!(s.omens[k]>Date.now())){
   s.omens[k]=Date.now()+180000
   grantStock('soul',2)
   const e=imprint(item([4,5,7,8,3][k],Math.min(11,zone.t),20+rand(6)),zones[37])
   e.tide=k%3;e.lock=true
   dropAt(r.boss,e,0,1);tickDrops(true);r.prize=titleOf(e)+' · '+tides[e.tide]
  }
  if(r.first&&s.won===31){grantStock('dust',3);grantStock('soul',5)}
  cue('gear');persist()
 }
 show('oracleField')
}

