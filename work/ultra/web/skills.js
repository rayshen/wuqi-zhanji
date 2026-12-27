'use strict'
// Name, icon, reuse time, MP, attack ratio, tile range (0 self, -1 passive), notes.
const skillSets=[
 [
 ['半月弯刀',25,.55,6,1.2,1,'面向目标横扫。正面全伤，其余前侧格六成。'],
 ['烈火剑法',24,7,22,3.8,0,'蓄力九秒，下一刀近身重击。蓄力时开始冷却。'],
 ['刺杀剑术',66,.52,3,1.4,2,'八方向直刺两格。第一格普通伤害，第二格穿防。'],
 ['野蛮冲撞',67,5,18,.85,4,'向前直冲，推开低于自身等级的目标。撞墙停止。'],
 ['基本剑术',36,0,0,0,-1,'被动提高近战命中。'],
 ['攻杀剑术',37,0,0,0,-1,'普通近战有概率打出加强一刀。'],
 ['狮子吼',60,9,26,0,0,'震慑三格内等级较低的普通怪物。'],
 ['开天斩',38,8,30,2.9,4,'沿八方向破开四格，近身一格最重。'],
 ['逐日剑法',77,10,36,2.5,5,'直取前方五格，远端额外增伤。']
 ],[
 ['雷电术',26,1.2,14,2.15,8,'引雷劈落，短暂打断普通目标。'],
 ['冰咆哮',28,4.2,26,2,7,'目标周围三格受伤并减速四秒。'],
 ['魔法盾',29,14,22,0,0,'十秒内减免一半直接伤害。'],
 ['火墙',68,3,24,.66,7,'在地面十字区域留火五秒，踏入持续受伤。'],
 ['火球术',24,.7,5,1.21,8,'快速发射小火球，耗魔低。'],
 ['抗拒火环',25,5,18,0,0,'以自身为中心，推开低等级目标。'],
 ['诱惑之光',14,9,29,0,6,'诱惑等级不高于自身的普通活物，暂代召唤位。'],
 ['地狱火',68,2,17,1.66,5,'向前喷火，连续烧过五格。'],
 ['瞬息移动',35,8,24,0,0,'在允许随机传送的区域瞬移。'],
 ['大火球',24,1.4,14,2.05,8,'单发重火球，击中产生火焰。'],
 ['爆裂火焰',68,2.5,21,1.82,7,'在目标周围两格引爆。'],
 ['疾光电影',26,2.2,24,2.25,8,'八方向直线雷光，贯穿沿途敌人。'],
 ['地狱雷光',66,2.8,27,1.95,0,'以自身为中心放电，打断近身小怪。'],
 ['圣言术',70,5,23,1.6,6,'只针对不死系，较低等级的普通亡灵有机会直接消灭。'],
 ['寒冰掌',28,3.4,21,1.76,7,'冻结并推开一个低等级目标。'],
 ['灭天火',24,5,32,3.1,8,'高伤单体火柱，另削减对手魔法。'],
 ['流星火雨',68,9,42,.89,7,'三轮落火轰击固定地面，覆盖三格。']
 ],[
 ['灵魂火符',30,1.1,10,2.05,8,'飞符单攻，每次用一张护身符。'],
 ['施毒术',31,1.1,9,0,7,'红毒易伤，绿毒持续掉血。可在下方切换用毒方式。'],
 ['治愈术',70,3,16,0,0,'治疗选中的队友或召唤物，未选友方时治疗自己。'],
 ['召唤神兽',69,9,30,0,0,'用一张符唤出喷火神兽，替换骷髅。'],
 ['精神力战法',48,0,0,0,-1,'被动提高持剑近战命中。'],
 ['召唤骷髅',60,6,16,0,0,'消耗一张符，召出近身作战的骷髅。'],
 ['隐身术',29,5,18,0,0,'用一张符隐身八秒，移步或出手即现形。'],
 ['集体隐身术',15,10,28,0,0,'用一张符使身边三格内的队友暂时隐身。'],
 ['幽灵盾',29,10,22,0,0,'用一张符提高附近同伴的魔御，持续半分钟。'],
 ['神圣战甲术',12,10,22,0,0,'用一张符提高附近同伴的物防，持续半分钟。'],
 ['心灵启示',14,3,8,0,8,'探知目标的生命、防御、魔御和类型，持续三十秒。'],
 ['困魔咒',67,9,20,0,6,'以符设阵，困住两格内较低等级小怪，受击即破。'],
 ['群体治愈术',70,7,32,0,0,'治疗四格内队友和召唤物。'],
 ['气功波',25,5,15,0,0,'推开周围等级低于自己的目标。'],
 ['噬血术',31,2.3,21,2,7,'单体道术，按实际伤害的 28% 回血。'],
 ['无极真气',30,18,30,0,0,'六秒内道术提高五成。']
 ]]
const skillBase=[6,14,13],isPassive=i=>skillSets[job][i][5]<0
const hotkey=i=>hero.hot[i+4*hero.page]
const canCast=i=>hasSpell(i)&&cd[i]<=time&&hero.mp>=skillSets[job][i][3]
function gainBook(n=1){
 if(grantStock('pages',n))log('拾得残卷 ×'+n+'，可在技能栏研习。','#74faff')
}
function study(i){
 if(!hasSpell(i))return
 const level=hero.mastery[i],cost=(level+1)*2
 if(level>=3||hero.pages<cost)return
 hero.pages-=cost;hero.mastery[i]++;persist()
}
function lineSkill(i){return job===0?[2,3,7,8].includes(i):job===1&&[7,11].includes(i)}
function isDeadType(o){return ['guard','lord','ghost','bone','vamp'].includes(o.model)}
function poisonColor(a){
 if(auto){if(!hero.pots[4])return 2;if(!hero.pots[5])return 1}
 const mode=auto?0:hero.poisonMode
 if(mode)return mode
 return (a.red||0)<=time?1:(a.poison||0)<=time?2:a.red<a.poison?1:2
}
function reagent(i,t){
 if(job!==2)return -1
 return i===1?poisonColor(t)+3:[0,3,5,6,7,8,9,11].includes(i)?3:-1
}
const supplies=['金创药','魔法药','随机传送卷','护身符','红毒粉','绿毒粉']
const supplyIcons=[18,19,20,30,24,31]
const bundleSize=[10,10,10,100,30,30],prices=[160,130,240,140,120,120]
// The first three preference slots also occur in earlier character saves.
// One preference per career, independent of the four on-screen buttons.
const autoSpells=[[],[2,3,1,15,16],[1,2,3,5,8,9,14,15]]
const artKey=i=>job+'-'+i
const enabledArt=i=>hero.journey.arts?.[artKey(i)]!==false
const manaFloor=()=>hero.journey.manaFloor?.[job]??15
function readyArt(i){
 if(!canCast(i)||!enabledArt(i))return false
 const cost=skillSets[job][i][3]
 return !(job===1?[15,16]:[8,9,14,15]).includes(i)||hero.mp-cost>=hero.mpMax*manaFloor()/100
}
function changeArt(i,threshold=false){
 if(!job||!threshold&&(!autoSpells[job].includes(i)||!hasSpell(i)))return
 if(threshold)(hero.journey.manaFloor??={})[job]=(manaFloor()+15)%60
 else (hero.journey.arts??={})[artKey(i)]=!enabledArt(i)
 persist()
}
const swordOptions=[[1,'烈火'],[0,'半月'],[2,'隔位刺杀'],[7,'开天斩'],[8,'逐日']]
function swordSwitches(draw){
 return swordOptions.map(([spell,name],i)=>{
  const known=hasSpell(spell)
  return draw('sword'+i,known?'自动'+name:name+' · 待学',known&&hero.autoSword[i],!known)
 }).join('')
}

function reuse(i){
 const set=hero.relicIds
 const cut=job===0?i===1&&set.has(28)?1:i===7&&set.has(42)?2:0:
  job===1?i===16&&set.has(37)?1.5:0:i===15&&set.has(41)?3:0
 return +Math.max(0,skillSets[job][i][2]*(1-hero.mastery[i]*.05)-cut).toFixed(2)
}
function aimable(i){return job===1&&[1,3,10,16].includes(i)||!job&&[0,2,3,7,8].includes(i)}
function aimAt(p){
 const a=aim,S=skillSets[job][a],u=square(p)
 if(a<0||!aimable(a))return
 if(!canCast(a)||hero.stun>time)return note('招式未就绪')
 if(!visibleLine(hero,u))return note('地形阻挡了施法')
 if(!job){
  if(!tiles(hero,u))return note('请指定出刀方向')
  const angle=Math.round(Math.atan2(ty(u)-ty(hero),tx(u)-tx(hero))*4/Math.PI)
  Object.assign(u,atDir(hero,dirs[(angle+10)%8],S[5]))
 }else if(tiles(hero,u)>S[5])return note('距离太远，最多 '+S[5]+' 格')
 if(sanctuary())return note('安全区内不能攻击')
 aim=-1;auto=false;goal=null;stopAttack(false)
 if(target?.bot&&pk&&!runArea&&!target.ally&&!protectedPair(hero,target))hero.aimUntil=Math.max(hero.aimUntil||0,time+5.3)
 execute(a,u)
}


// The first manual teaches a signature spell. Further volumes unlock advanced moves.
const manuals=[[1,6,7,8],[1,14,15,16],[3,13,14,15]]
const libraries=[[1,2,3,4],[5,6,7,8,21,22,23,24],[9,10,11,12,13,25,26,27,28,29,30,31],[14,15,16,17,18,19,20,32,33,34]]
const manualPity=[1,3,4,5]
const hasSpell=i=>!!skillSets[job]?.[i]&&(!manuals[job].includes(i)||!!hero.known[i])
const manualFor=id=>manuals[job][libraries.findIndex(l=>l.includes(id))]
const routeFor=i=>libraries[manuals[job].indexOf(i)]
function initManuals(s){
 hero.known={...s.known};hero.manualMiss={...s.manualMiss}
}
function volumeOf(i,z=zone){
 return {...item(15,Math.min(10,3+2*manuals[job].indexOf(i)),0),book:i,origin:job,lock:true,source:z.name+' · '+z.boss}
}
function rollManual(m){
 if(runArea||m.tomb||m.summon||m.secret||(!m.boss&&!m.elite)||m.region!==zone.id)return
 const i=manualFor(zone.id)
 if(i==null)return
 const rank=manuals[job].indexOf(i),p=hero.manualMiss
 if(hasSpell(i)){
  if(Math.random()<.12)gainBook(2)
  return
 }
 if([...hero.bag,...hero.store,...hero.unclaimed].some(e=>e.origin===job&&e.book===i)||drops.some(d=>d.e.origin===job&&d.e.book===i))return
 p[i]=(p[i]||0)+1
 if(p[i]<manualPity[rank]&&Math.random()>=(m.boss?.36:.18))return
 p[i]=0
 const e=volumeOf(i)
 e.source=areaName()+' · '+m.name
 dropAt(m,e,0,1)
 note('秘籍现世 · '+titleOf(e));log('【秘籍】拾取后点背包学'+skillSets[job][i][0],'#ffce57')
}
function readVolume(e){
 if(e?.book==null||e.origin!==job||!hero.bag.includes(e)||layer===6)return
 const i=e.book
 hero.bag.splice(hero.bag.indexOf(e),1)
 if(hasSpell(i))gainBook(2)
 else{
  hero.known[i]=true
  const enabled=!job&&swordOptions.some(([spell],k)=>spell===i&&hero.autoSword[k])
  const message='习得 '+skillSets[job][i][0]+(enabled?' · 自动出招已开启':'')
  label(hero,message,'#ffc847',true);log(message,'#ffc847')
 }
 cue('gear');persist();hud();show('skillbook');learn=i;panel()
}
function bookInfo(e,store){
 return `${spellIcon(e.book,e.origin)}<h3>${titleOf(e)}</h3><span class="gold">${jobs[e.origin]} · 技能书</span><p>${skillSets[e.origin][e.book][6]}</p><small class="gray">${safe(e.source)}</small><div class="actions">${store?btn('transfer','取回背包','primary'):btn('readBook',e.origin!==job?'限'+jobs[e.origin]:hasSpell(e.book)?'拆为残卷':'学习','primary',layer===6||e.origin!==job)+btn('transfer','入库')}</div>`
}
function bookAction(i){
 const n=manuals[job].indexOf(i)
 const pending=hero.unclaimed.some(e=>e.origin===job&&e.book===i),ground=drops.some(d=>d.e.origin===job&&d.e.book===i)
 if(pending||ground)return `<div class="bookNeed"><small class="gold">${pending?'秘籍待领 · 需背包空位':'技能书在地上'}</small>${btn(pending?'claimVolume':'pickVolume',pending?'补领秘籍':'走过去捡','primary')}</div>`
 const own=hero.bag.some(e=>e.origin===job&&e.book===i),stored=hero.store.some(e=>e.origin===job&&e.book===i)
 return `<div class="bookNeed"><small class="gold">${own?'背包中已有秘籍':stored?'已存入仓库':'天衡朝、烬海盟均掉　'+(hero.manualMiss[i]||0)+'/'+manualPity[n]+' 必出'}</small>${btn(own?'learnVolume':stored?'findStored':'findVolume',own?'学习秘籍':stored?'仓库取书':'查看产地','primary',layer===6)}</div>`
}
function manualButton(id,e){
 if(id==='claimVolume'){
  if(!bagFree()){show('bag');note('请先腾出一个空位，再来补领秘籍');return true}
  const k=hero.unclaimed.findIndex(item=>item.origin===job&&item.book===learn)
  if(k>=0){hero.bag.push(hero.unclaimed.splice(k,1)[0]);persist();panel()}
 }else if(id==='pickVolume'){
  const d=drops.find(a=>a.e.origin===job&&a.e.book===learn)
  if(d){closePanel();approachDrop(d)}
 }else if(id==='bookcase'){show('skillbook');learn=manuals[job].find(i=>!hasSpell(i))??manuals[job][0];panel()}
 else if(id==='findVolume')show('manualSources')
 else if(id==='otherVolumes'){moreSources=!moreSources;panel()}
 else if(id==='backToSpell'){const spell=learn;show('skillbook');learn=spell;panel()}
 else if(id.startsWith('folioMap')){
  const k=Number(id.slice(8))
  if(routeFor(learn)?.includes(k))show('map',k)
 }else if(id==='findStored'){show('store');selectedItem=hero.store.findIndex(e=>e.origin===job&&e.book===learn);panel()}
 else if(id==='learnVolume')readVolume(hero.bag.find(e=>e.origin===job&&e.book===learn))
 else if(id==='readBook')readVolume(e)
 else return false
 return true
}

