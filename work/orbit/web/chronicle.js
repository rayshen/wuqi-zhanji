'use strict'
// Longming 307. The two investigations may be revisited to recover a missing witness or record.
const thrones=[
 {name:'明宸帝·裴衡',court:'天衡朝',title:'白日金阙',art:0,skill:'画地为牢',line:'那年挤死了七百人。我发一户一签，第二年，城门口连鞋都没掉过一只。你拿什么替我开门？'},
 {name:'魔王·谢烬',court:'烬海盟',title:'赤潮王帐',art:2,skill:'焚尽旧约',line:'我给每个奴隶发过一把刀。如今有人拿它收水钱，你又要我给他们铸一副新锁？'}
]
const cases=[
 {name:'东门的空碗',place:'长明关',enemy:'封籍使·严奉',people:'开牢救人',paper:'取封门诏',witness:'录事顾砚',deed:'朱批封门诏',unit:'白甲巡卒',theme:1,
  text:'东门每晚舍粥。守门卒把自己的半碗递出墙缝，又用枪背把接碗的人推了回去。录事顾砚偷偷抄下三十七个被除掉的户名，明早就要问斩。',
  loss:'先开牢，顾砚就能领人从水道走。先拿朱批，朝廷便无法再说封门是守将自作主张。第一处一动，另一处会被转移。',
  news:['顾砚从袖里摸出一截红绳。三十六个结。最后一截上居然缠着烬海水师的蓝线。','诏书的末尾还有半行朱批。“东闸不得启。每逢初七，放黑帆过关。”']},
 {name:'自由的水价',place:'断锁渡',enemy:'井主·乌烈',people:'护送船娘',paper:'取卖井契',witness:'船娘十七',deed:'火漆卖井契',unit:'赤潮刀手',theme:3,
  text:'谢烬斩断过渡头的奴链。每逢那一天，船娘十七都给他的旗敬一碗酒。今天旗底下多了一杆秤。没钱买水的人，要把明年夏天卖给井主。',
  loss:'渡口起火了。先救十七，她能指出通往王帐的暗渠。先拿水契，井主背后分账的人就藏不住了。',
  news:['十七把旧船推下沙滩。初七的黑帆上装着官粮，回来时船吃水更深了。十七说，回程压舱的是银子。','契上有谢烬的掌印。旁边一行小字写着“每月初七，黑帆入关，见朱批免验”。']},
 {name:'第三声钟',place:'沉灯井',enemy:'灭口人·双面客',people:'鸣钟示众',paper:'割断钟绳',witness:'民钟',deed:'暗渠',unit:'无面死士',theme:4,
  text:'闻灯把你带回旧水闸。她曾是守军医官。封门那夜，她敲了三声钟，把三十七户引到地下。你是最后一户托她带走的孩子。如今井下传来三下敲击。封死七年的铁门，有人从里面推开了。',
  loss:'“第一声是叫他们逃。第二声是催他们快走。第三声，是我听见你在哭。”再鸣钟，两军会看见活证。割断绳，地底人可以继续隐姓度日。',
  news:['第三声钟传到了两岸。三十七户推着水车出来。最后一个人把一卷油布扔在你脚下。两位王的印，压在同一张契上。','你把钟绳分成三十七段。地下的三十七户悄悄传出一卷油布。两位王的印，压在同一张契上。']}
]
const chapterNames=['卷首 · 缺页','壹 · 东门的空碗','贰 · 自由的水价','叁 · 第三声钟','肆 · 两座王庭','拾遗 · 逆流','尾声 · 井边']
const endings=[
 ['开闸人','井锁被熔成了三十七把钥匙。第一场旱灾，城内排了半条街的队。顾砚写下新规矩，头一行是“来者先饮，再问姓名”。'],
 ['摆渡人','你凿通了从井底到渡口的暗渠。两岸不再有人拿水收税。沙船也能逆水进城，闻灯又得在码头守夜。她笑着骂你给她添了份苦差。'],
 ['无旗长明','顾砚念契，十七举灯，三十七户轮流守闸。审到最后，闻灯也走上证席。你给她留了一盏灯，和给那两位王留下的一模一样。']
]
function trueEnding(s=tale()){return [0,1].every(i=>s.choices[i]===3)}
function chooseVerdict(i){
 const s=tale()
 if(runArea||endings[s.ending]||!ascent().future||![0,1,2].includes(i)||i===2&&!trueEnding(s))return
 s.ending=i;if(s.chapter===5&&!riverNext())s.chapter=6
 grantStock('soul',3);persist();cue('gear')
}
const inquiryLevel=[80,110,150,200,200]
function beginTale(n,hard=false){
 const s=tale()
 if(!hero.hp||runArea||hero.lv<inquiryLevel[n]||n<0||n>4||!Number.isInteger(n)||n<3&&s.chapter<n+1||n>=3&&s.chapter<4)return false
 if(hard&&(n<3||!s.kings[n-3]))return false
 const z=scoutFor(Math.max(80,hero.lv-(hard?0:10)))
 const r={tale:true,n,hard,title:n<3?cases[n].place:thrones[n-3].title,choice:-1,units:[],unitsDown:0,diff:0}
 travel(z.id,8,'',r)
 note(n<3?'两处线索只能先取其一 · 点右上案情寻路':n===3?'金敕将落 · 进青阵避刑':'红圈锁住旧位 · 离开火场')
 return true
}
function taleField(){
 if(onRiver())return riverField()
 const n=runArea.n,w=47,h=43
 field={w,h,theme:n<3?cases[n].theme:n===3?1:6,seed:6179+n,floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 W=w*CW;H=h*CH
 const dig=(x,y,a,b)=>{
  for(let i=x-a;i<=x+a;i++)for(let j=y-b;j<=y+b;j++)field.floor[pathKey(i,j)]=1
 }
 if(n<3){
  dig(23,29,14,4);dig(23,15,13,5);dig(23,21,2,6)
  for(const x of [11,35])dig(x,22,3,n===1?12:8)
  if(n===2)dig(23,17,3,11)
  field.entry=cellAt(23,30)
  for(let i=0;i<2;i++){
   const s=addSite('clue',i?cases[n].paper:cases[n].people,cellAt(i?35:11,21),i?8:0)
   s.path=i
  }
 }else{
  for(let y=-17;y<=17;y++)for(let x=-19;x<=19;x++){
   const ok=n===3?Math.abs(x)+Math.abs(y)<=27:x*x+y*y<=17*17
   if(ok)dig(23+x,21+y,0,0)
  }
  if(n===3)for(const x of [14,32])for(const y of [13,29])field.floor[pathKey(x,y)]=0
  field.entry=cellAt(23,29)
 }
 field.boss=cellAt(23,n<3?14:20)
}
function taleSpawn(){
 if(onRiver())return riverSpawn()
 const r=runArea,i=r.n
 if(i<3){
  for(const x of [11,35])for(const y of [24,26]){
   const m=adversary(x,y,(i+y)%3,cases[i].unit,.93)
   m.elite=true
  }
  return
 }
 summonKing(i-3)
}
function takeClue(s){
 const r=runArea
 if(!inTale()||r.n>=3||r.choice>=0||s.used)return
 const watch=r.units.find(a=>a.hp&&Math.abs(tx(a.home)-tx(s))<=4)
 if(watch){closePanel();auto=true;lockOn(watch);note('先击退这一侧的巡守');return}
 r.choice=s.path
 for(const a of field.points)a.used=true
 const c=cases[r.n]
 const m=r.boss=adversary(23,14,[0,1,2][r.n],c.enemy,4.6)
 m.boss=true;m.gen=9;m.lv=zone.lv+3;m.pattern=[['飞剑','震地'],['火雨','突袭'],['毒潭','天雷']][r.n]
 note('线索到手 · 北殿有人要灭口')
 log(c.news[s.path],'#f5d988')
}
function summonKing(i){
 const r=runArea,t=thrones[i],s=tale(),e=s.choices[i]||0
 const m=adversary(23,20,i?0:1,t.name,1)
 const second=!s.kings[i]&&!!s.kings[1-i]
 m.king=i;m.boss=true;m.lv=zone.lv+(r.hard?12:5);m.gen=11
 m.pattern=i?['突袭','火雨','狂斩','暴怒']:['天雷','飞剑','震地','剑雨']
 m.hp=m.max=Math.round(m.max*(r.hard?22:12)*(e&2?.83:1)*(second?1.13:1))
 m.atk=Math.round(m.atk*(r.hard?2.22:1.64))
 m.armor=.13;m.cool=time+2;r.boss=m;r.nextTrial=0;r.second=second
 log('【'+t.name+'】'+t.line,i?'#ffae89':'#ffda91')
}
function royalWard(){
 const r=runArea
 return (r.hard||r.river)&&(!r.broken||r.units.some(a=>a.keeper&&a.hp))
}
function kingTick(){
 const r=runArea,m=r.boss
 if(!m?.hp||m.king==null||!m.awake||r.won)return
 const i=m.king,s=tale(),t=thrones[i]
 if(!r.frenzy&&m.hp<=m.max*.5){
  r.frenzy=true;r.judgment=null;m.rage=time+5;m.cool=time+1.8
  m.pattern=i?['突袭','血祭','火雨']:['剑雨','震地','天雷']
  effect('rise',m,i?'#ff2727':'#ffe777',.9,163)
  label(m,i?'斩断王锁':'天命加身','#fff5a3',true)
  for(const x of [19,27]){
   const a=adversary(x,21,i?1:0,i?'掌火使':'执印官',r.hard?1.85:1.05)
   a.awake=true;a.keeper=true
  }
  r.nextTrial=time+.7
 }
 if(!r.nextTrial)r.nextTrial=time+2
 if(r.judgment){
  const a=r.judgment
  if(time<a.until)return
  r.judgment=null
  const safe=i?tiles(hero,a)>2:tiles(hero,a)<=1
  effect(i?'blast':'bolt',a,i?'#ff4b1a':'#ffdb71',.53,102)
  if(safe){
   if(r.frenzy)r.broken=true
   if(s.choices[2]&1)heal(hero,hero.max*.05,'民钟')
   label(hero,i?'踏出火海':'免刑','#91fdeb',true);m.stun=time+1.65
   hurt(m,m.max*.07,hero,true,false,'seal')
  }else{
   const pct=(r.hard?.38:.23)*(s.choices[i]&1?.66:1)
   hurt(hero,hero.max*pct,m,true,false,'magic')
   label(hero,t.skill,'#ff7a51',true)
  }
  return
 }
 if(time<r.nextTrial)return
 r.nextTrial=time+(r.frenzy?5.8:7.6)
 let p=square(hero)
 if(!i)for(const d of [[-1,0],[1,0],...dirs]){
  const q=atDir(hero,d,3)
  if(openAt(tx(q),ty(q))&&visibleLine(hero,q)){p=q;break}
 }
 r.judgment={...p,until:time+(r.hard?1.95:2.65)+(s.choices[2]&2?.5:0)}
 label(m,t.skill,i?'#ff8554':'#fff6a0',true)
}
function taleVictory(m){
 if(onRiver())return riverKill(m)
 const r=runArea
 if(r.won)return
 if(r.boss!==m){
  if(r.n<3&&r.choice<0&&!r.units.some(a=>a.hp&&tiles(m.home,a.home)<6)){
   auto=false;stopAttack();note(tx(m.home)<23?'西路已清 · 点右上案情取线索':'东路已清 · 点右上案情取线索')
  }
  return
 }
 const s=tale(),n=r.n,j=hero.journey
 r.won=true;r.linger=0;r.judgment=null;stopAttack();auto=false;goal=null;events=[];hazards=[]
 for(const a of mobs)if(a.hp){unclaim(a);a.hp=0;a.dead=time-1}
 for(const a of livingTeam())a.poison=a.red=0
 if(n<3){
  const c=cases[n],prior=s.choices[n]||0
  s.choices[n]=prior|(1<<r.choice)
  if(s.chapter===n+1)s.chapter++
  r.gained=prior!==s.choices[n]
  if(r.gained){grantStock('crystal',6);grantStock('soul');gainBook(2)}
  r.report=c.news[r.choice]
  if(!prior&&hero.lv<300){grantXp(1200);r.bonus=1200}
 }else{
  const i=n-3
  s.kings[i]++
  if(s.kings[0]&&s.kings[1]&&s.chapter===4)s.chapter=5
  r.report=i?'谢烬负伤弃刀，割断缆绳。十七从他翻倒的船里捞起一本用油纸裹着的水账。':'裴衡摘下冠冕，问城楼下的人：“若今夜再来一场大水，谁先关闸？”守军让出一条路，护送他退入暗河。'
  r.report+=(i?' 账上列着七场“攻城”，每场都写了官兵应当让出的井数。':' 金座暗格里有一封亲笔信。“谢兄，今年再断三日水，北街就肯交人了。”')
  if(!(s.choices[i]&1))r.report=i?'王帐的铁门终于打开。你扶十七走出了水牢。'+r.report:r.report+' 宫门落下前，顾砚和最后一批囚徒一起走出了牢门。'
  if(s.chapter===5&&!voyage().step)r.report+=' 两王都还活着。他们逃往同一处地方。十七指了指天上，雨正倒着落。'
  if(!(s.dates[i]>Date.now())){
   s.dates[i]=Date.now()+180000
   const t=clamp(zone.t+(r.hard?1:0),1,11)
   const e={...item(0,t,21+rand(6)),crown:i,lock:true,source:thrones[i].name}
   dropAt(m,e,0,1);r.prize=titleOf(e);grantStock('soul',r.hard?3:1)
   grantStock('crystal',r.hard?18:9)
  }
 }
 cue('drop');persist();note('胜 · 点右上案情查看后续')
}
function setDefaultMarks(k){
 const a=seals()
 for(let n=0;n<8;n++)if(!a[n])a[n]=k
}
function taleHint(){
 if(onRiver())return riverHint()
 const r=runArea
 if(r.won)return '查阅后续 · 带战利品回城'
 if(r.n<3&&r.choice<0){
  const p=field.points.find(p=>!r.units.some(a=>a.hp&&Math.abs(tx(a.home)-tx(p))<=4))
  return p?(p.path?'东':'西')+'路已清 · 点此'+p.name:'选一路击退守卫，再取线索'
 }
 if(r.n>=3)return kingHint()
 return '北殿灭口人 · 点此追击'
}
function kingHint(){
 const r=runArea,i=r.boss.king
 if(r.judgment)return i?'离开脚下红格':'进青格躲避敕令'
 if(r.units.some(m=>m.keeper&&m.hp))return '先杀两使 · 王庭减伤 65%'
 if((r.hard||r.river)&&r.frenzy&&!r.broken)return i?'出红阵破盾 · 锁血 10%':'进青阵破盾 · 锁血 10%'
 return i?'远离火场 · 迎战谢烬':'进入青格 · 迎战裴衡'
}
function taleTarget(i){
 const r=runArea
 if(!inTale()||r.won)return
 if(r.choice<0&&r.n<3){
  const p=field.points[i]
  const watch=r.units.find(a=>a.hp&&Math.abs(tx(a.home)-tx(p))<=4)
  if(!watch)return navigate(p,p)
  closePanel();auto=true;lockOn(watch)
 }else{
  const m=r.units.find(a=>a.keeper&&a.hp)||r.boss
  if(m?.hp){closePanel();auto=true;lockOn(m)}
 }
}
