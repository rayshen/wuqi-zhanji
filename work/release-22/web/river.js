'use strict'
// Campaign scenes use the same regions as the open world, with a separate cast
// and objectives. Only completed scenes, decisions and letters go into the save.
const riverVolumes=['失水之乡','归墟重逢','镜中天子']
const journeyLine=[
 {id:37,title:'午时已过',mode:'rescue',goal:'救出两名守堤人，护送到北岸。路上别丢下人。',
  text:'双王败走。午时，行刑的鼓敲过三遍，你却好端端站在水里。更怪的是，你的倒影已经走了。它逆着雨，走进树根上那座倒悬的镇子。',
  line:'闻灯捞起一盏鱼灯。“先把屋顶上那两个人接下来。你那张死状，待会儿我给你解释。”',
  end:'船靠岸，闻灯把死状翻过来。背面画着一尾鱼。七年前，走暗渠的孩子都得先在纸上死一次。可这一张墨还没干。'},
 {id:38,title:'空船吃水深',mode:'order',posts:['铁舱','盐舱','米舱'],order:[2,1,0],goal:'照船歌开舱，抄下三张货单。开错会惊醒溺鬼。',
  text:'一条黑帆沉在井底。船身吃水三尺，舱里却连一粒米都没有。舵上绑着半截红绳。另一半，一直系在船娘十七手腕上。',
  line:'舱板底下有人唱。“先送白米进城门，再背海盐下渡津。铁锁最后沉到底，明日还有一船人。”',
  end:'三张货单合成一份七年前的救灾账。船走时载粮，回来时载银。签收人用的，是你昨天在刀鞘上刻的私印。'},
 {id:39,title:'白日闭门',mode:'mirror',goal:'从三扇铺门辨出真的刻印铺。破掉假门的守卫不会开门。',
  text:'白蜃城有三间刻印铺。三位铺主都说你来过，都记得你是左手付钱。日头爬到屋脊，三扇门里只有一扇熄了灯。',
  line:'守堤人说，“正午歇业那家不给活人刻印。我们在船上见过那块招牌。”',
  end:'柜台下压着一百四十张拓印。第一张像你，最后一张只剩一副冠冕。印章背面有四个小字，雷坑监造。'},
 {id:40,title:'拴住雨的人',mode:'storm',goal:'依次靠近两座铁桩引雷。雷锁红地后退到两格之外，劈断锁链。',
  text:'坑底铁索连着云层。每打一次雷，铁索就把雨再往上拽一丈。监工的工钱袋里，装着半边官银和半边海钱。',
  line:'“他们说锁上天河就能止洪。”老矿工掀起衣袖。“我们只领过关闸的钱。谁来给我们发开闸的钱？”',
  end:'最后一根铁索脱落。雨水冲出一片木活字，上面是你的姓。字背刻着无灯书院的印记。'},
 {id:41,title:'一百个我的字',mode:'choice',posts:['救抄书人','抢姓名簿'],goal:'先救人或先抢簿，击败赶来灭口的蒙目国师。选择将在斗宿禁军一战生效。',
  text:'书院里，人人都在模仿你的笔迹。一个学生写错了“斩”字，老先生竟叫他继续写。“那个人也写错了，就这么刻。”门外火光一闪。',
  line:'救下抄书人，他会替你改一张军令。保下姓名簿，你能提前认出军中的内应。',
  ends:['抄书人从火里抢出半张军令。落款是你，就连写错的那个字也一模一样。','名簿上有许多被除籍的老兵。他们的最后一笔军饷，来自一个还没有出生的朝代。']},
 {id:42,title:'过河不留名',mode:'guard',goal:'守住渡口三波。优先打头顶有“截”字的纵火者，三人漏过就得重来。',
  text:'十七把船拴在岸上，挨个收走逃难人的姓名牌，再把空白的那面朝外挂回去。远处传来号令，命她交出三十七户。',
  line:'“你们两边打了七年。轮到抓我们了，怎么连号角都是一个调？”十七割断了缆绳。',
  end:'最后一条船驶入暗渠。追兵的箭上捆着一封求援信，收信人是闻灯。信里说，十年后你会亲手封死这里。'},
 {id:43,title:'逆着脚印走',mode:'order',posts:['昨夜','今朝','明日'],order:[2,0,1],goal:'沿沙中脚印逆着来路点灯，错误会重置灯序。',
  text:'沙海尽头有两行脚印。一行从龙沙城来，另一行穿着同一双鞋，从十年后回来。右脚后跟都缺了同一颗铜钉。',
  line:'你看见那个人出门时依次经过今朝、昨夜、明日。要追上他的过去，就把他的路倒过来走。',
  end:'沙丘下露出一座淹没的龙沙城。破墙上刻着第三十八户的名字。闻灯说，那是她自己。'},
 {id:44,title:'第八场雨',mode:'tide',goal:'击退九河天蛟。半血后依次开左右泄洪闸，破除水幕。',
  text:'神台上堆了七年的雨簿。每一年，城外都是旱，城里永远晴。第八年的簿子只写了一行。“明日大水，闭城可保十万人。”',
  line:'闻灯把刀从你手里按下去。“先找出水要往哪儿去。把这七年的雨一下子放回去，城里的人怎么办？”',
  end:'两闸只开了一线，雨就淋透了整座城。云上露出一架铜轮，两端各挂一面王旗。再往上看，握住轮柄的手，虎口有一道和你一样的伤。'},
 {id:45,title:'鲸骨里的人家',mode:'rescue',goal:'从两头鲸骨中救出守轮匠和医官，带他们抵达泄水洞。',
  text:'归墟的海沟悬在城市上空。两座村子的屋瓦砌进了轮轴。水轮转过一格，屋里的人就老去一年。双王把守轮的人也关在了这里。',
  line:'守轮匠隔着骨缝喊，“我替他们造过一只看得见明日的眼睛。现在，那只眼睛在给我们下令。”',
  end:'匠人把一只缺针的星盘交给你。铜盘能算出一千种明日，双王却只许他把城破的那一种给百姓看。'},
 {id:46,title:'少一刻的天',mode:'clock',goal:'击败候星楼守卫，到中庭转动三轮星盘，让指针同时指向子时。',
  text:'星移宫里没有夜晚。天衡的史官记录饥荒，烬海的商人收购灾年。每逢有人算出别的结果，楼上的钟便悄悄倒拨一刻。',
  line:'匠人摊开铜盘。“外轮带着两只小轮，中轮带着内轮。先校最外一圈，最后校心针。”',
  end:'盘心映出你的脸。那个你也曾掀翻两座王庭。后来，为了不再死人，他把所有人都编进了一本更大的灯籍。'},
 {id:47,title:'只够熔一把',mode:'choice',posts:['熔天衡金印','熔烬海火印'],goal:'选一枚王印熔掉，击破万钧炉王。被毁印的君王将在栈桥上失去部分力量。',
  text:'双王的印原来是同一块铜浇出来的。匠人把两块印举到火前，合起来正好遮住你的影子。炉膛里的炭只够烧一次。',
  line:'“毁哪一枚，你自己选。失了印的那位，会第一个来拦你。”',
  ends:['金印在铁水里化开。裴衡抛下礼仗，只带两名执印官守在栈桥。','火印裂开，里面藏着一把囚锁的钥匙。谢烬光着脚追出王帐，掌火使紧随其后。']},
 {id:48,title:'二王守一桥',mode:'kings',goal:'接连击败双王。半血后清掉两使并成功躲过一次审判。第一战胜利可存进度。',
  text:'两位手下败将背靠背守着桥。裴衡承认封闸征人，谢烬承认卖水分银。两人都说，等桥那头的你回来，连这点选择也不会再有。',
  line:'“我倒想问问他，”十七搭箭上弦，“凭什么每次要救天下，先拿我们这条街去填？”',
  end:'双王交出轮钥，无旗社押他们回龙沙候审。两把轮钥竟都只能从外面开门。门内的人，从来没有要离开的打算。'},
 {id:49,title:'门里的第三只手',mode:'machine',goal:'迎战万象神机。半血后避开轮刃，在两处青阵各驻足两秒。',
  text:'轮心藏着一张旧案桌。裴衡的诏，谢烬的契，底下还压着一份无旗社的誓词。第三个签名，墨迹最旧，落款却比今天晚十年。',
  line:'案桌后有人用你的声音说，“别再往前了。每次你想救一个本来该死的人，我都得再算一遍。”',
  end:'神机停下，十二座星门显形。镜里那个人把你这一路救过的人逐个圈掉。他说，多出来的这些人，会把他算好的明天挤破。'},
 {id:50,title:'第十三道脚印',mode:'order',posts:['子门','卯门','午门','酉门'],order:[0,3,2,1],goal:'照倒转的时辰依次踏过四座星门。看清每个门上的时辰。',
  text:'十二枚生肖各自亮起，一条星河朝你的脚下流来。走到桥头，河里多出第十三道脚印。你停，它也停。你一回头，它却先拔了刀。',
  line:'守门人说，“从午夜出发，每一步倒退三个时辰。子、卯、午、酉，本是朝前排的。”',
  end:'星门没有通往宫殿。门后是你第一次拿起武器的地方。一道影子正在反复练习你最常用的那一招。'},
 {id:51,title:'太阳有两轮',mode:'twin',goal:'找出并斩断蓝色分身，再击败金乌坛上的执镜人。分身会照你的职业出招。',
  text:'金乌神坛升起两个太阳。一轮照人，一轮专照兵器。蓝影从你的刀光里爬出来，与你同名，同门，连执刀的手势都一般无二。',
  line:'闻灯丢给你半面铜镜。“它能学你的招，可它怕你看它。蓝影一碎，牵着它的线就断了。”',
  end:'蓝影碎成细沙。一封十年后的军报飘下来。“龙沙无饥民。”字背另有一行。“自今日起，城外不再计人。”'},
 {id:52,title:'奉我的令',mode:'guard',goal:'护送证人越关，拦下三波持你手令而来的禁军。拦截漏网者优先。',
  text:'禁军向你行礼，随即举弩瞄准城外的人。传令兵跪在你面前，请你再念一次这道亲笔军令。每一笔都是你自己的字。',
  line:'“倘若有一天我也这样下令，”你把佩刀递给闻灯，“你还记得入社那天说过的话吗？”',
  end:'“谁欺负人，我们就拦谁。”闻灯拔刀斩断令旗。禁军中第一个放下弓的，是当年把半碗粥从墙缝里递出来的守门卒。'},
 {id:53,title:'把名字还给我',mode:'choice',posts:['留下名册','熔掉御玺'],goal:'留下名册或熔掉御玺，再击败岁末烛龙。选择改变终战，也会写进尾声。',
  text:'神炉里铸着你将来的玉玺。玉玺下面垫了一册旧纸，纸上是这些年被你救下来的每一个人。它们只能保全一样。',
  line:'留下名册，每斩一具分身，故人替你疗伤。熔掉御玺，分身会失去四成生命。你的原有装备不会受损。',
  ends:['你把名字逐一念完。每念一个，天上便落下一点灯火。镜后那个人许久没有说话。','御玺流成一摊黑水。镜中人第一次后退了半步。在你脚下，无数张没有名字的纸被风吹向城门。']},
 {id:54,title:'若我为王',mode:'self',goal:'迎战十年后的自己。六成与三成血时本体化出分身，每轮先斩蓝影，随后必须躲过一次红格追招，才能破镜锁。',
  text:'天门后面只有一把旧椅子。十年后的你坐在上面，手里端着一碗凉粥。他把碗推到你面前。碗沿的缺口还在。',
  line:'“我救了全城的人，一连十年。”他侧过身，让你看城外那条白路。“你想救两边？我也想过。坐到这里，你就知道要舍谁了。”',
  end:'你把粥分成两半，隔着门槛放下。那个人的手停在半空。他终于想起，自己当年为什么要砸开这道门。铜镜从中间裂成了两扇窗。'}
]
const onRiver=()=>!!runArea?.river
const voyage=()=>tale().river
const riverNext=()=>journeyLine[voyage().step]
const riverLand=c=>zones[c.id].land
function initRiver(){
 tale().river??={step:0,picks:{},letters:0,bridge:0}
}
const riverGate=c=>hero.lv<zones[c.id].lv?zones[c.id].lv+' 级开放':lockedLand(zones[c.id])
function startRiver(k){
 const s=tale(),c=journeyLine[k]
 if(!Number.isInteger(k)||!c||runArea||!hero.hp||s.chapter<5||k>voyage().step||!s.kings.every(Boolean)||riverGate(c))return false
 const area={tale:true,river:true,k,n:0,c,title:zones[c.id].name,diff:0,choice:-1,units:[],followers:[],posts:[],progress:0,miss:0,next:time+1.5,repeat:k<voyage().step}
 travel(c.id,8,'',area)
 note(riverHint()+' · 点右上案情')
 return true
}

function riverField(){
 const r=runArea,{mode}=r.c,w=51,h=43
 field={w,h,seed:7331+r.k*891,theme:zone.theme,floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h)}
 W=w*CW;H=h*CH
 const box=(x,y,a,b)=>{for(let j=y-b;j<=y+b;j++)field.floor.fill(1,pathKey(x-a,j),pathKey(x+a+1,j))}
 const post=(x,y,name,art=9)=>{
  const p=addSite('river',name,cellAt(x,y),art)
  p.i=r.posts.length;r.posts.push(p)
 }
 field.entry=cellAt(25,29);field.boss=cellAt(25,20)
 if(mode==='rescue'){
  box(25,20,3,15);box(25,9,8,5)
  for(const x of [11,39]){
   const y=x===11?16:27
   box(x,y,7,6);box((25+x)/2,y,7,2)
   post(x,y,r.k===0?x===11?'西堤守人':'东堤守人':x===11?'守轮匠':'老医官',8)
  }
  post(25,8,r.k===0?'北岸渡船':'泄水洞',12)
 }else if(['order','mirror','choice','clock'].includes(mode)){
  box(25,22,6,r.k===6?12:10)
  const names=r.c.posts||(mode==='mirror'?['挑灯铺','歇午铺','长明铺']:['归零星盘'])
  const pos=names.length===1?[[25,12]]:names.length===2?[[12,19],[38,19]]:[[10,21],[25,9],[40,21],[25,33]]
  names.forEach((name,i)=>{
   const [x,y]=pos[i]
   box(x,y,5,5)
   if(x===25)box(x,Math.floor((y+21)/2),3,6)
   else box(Math.floor((x+25)/2),y,8,2)
   post(x,y,name,mode==='clock'?12:mode==='mirror'?0:mode==='choice'?i?9:8:12)
  })
 }else if(mode==='guard'){
  box(25,21,21,4);box(25,21,4,17);box(25,21,8,8)
  field.entry=cellAt(25,22);post(25,21,r.k===5?'渡口缆桩':'证人车队',8)
 }else if(mode==='kings'){
  box(25,21,7,17);box(25,20,15,9)
  field.entry=cellAt(25,28)
 }else{
  for(let y=-16;y<=16;y++)box(25,21+y,Math.floor(18*Math.sqrt(1-y*y/289)),0)
  if(mode==='storm'||mode==='machine'||mode==='tide'){
   for(const x of [19,31])post(x,21,(x===19?'西':'东')+({storm:'雷桩',machine:'停轮阵',tide:'泄洪闸'})[mode],mode==='tide'?2:12)
   if(mode!=='storm')r.posts.forEach(p=>p.used=true)
  }
 }
}
function riverEnemy(p,model,name,strength=1){
 const m=adversary(tx(p),ty(p),model,name,strength)
 m.contestant=typeof model==='number'
 return m
}
function riverBoss(){
 const r=runArea,m=r.boss=riverEnemy(field.boss,zone.model,zone.boss,11)
 m.boss=true;m.lv=frontLevel(zone,true);m.pattern=zone.pattern;m.awake=true;m.cool=time+2
 m.atk=Math.ceil(m.atk*1.52)
 if(['machine','tide'].includes(r.c.mode))m.riverShield=true
 return m
}
function riverSpawn(){
 const r=runArea,mode=r.c.mode
 r.hold=r.stopped=0;r.angles=[2,1,3]
 if(mode==='self')return summonReflection()
 if(mode==='kings'){
  r.progress=r.repeat?0:voyage().bridge
  r.first=voyage().picks[10]||0
  return meetKing()
 }
 if(mode==='twin'){
  const m=riverBoss()
  m.name='执镜人·金乌';m.riverShield=true
  return splitMirror(1)
 }
 if(mode==='machine'||mode==='tide')return riverBoss()
 if(mode==='guard'){
  r.limit=r.k===15&&voyage().picks[4]===1?5:3
  return
 }
 if(mode==='storm'){r.source={...field.boss,hp:1,mob:true,region:zone.id};return}
 for(const p of r.posts){
  if(mode==='rescue'&&p.i===2)continue
  const k=p.i%zone.adds.length
  const m=riverEnemy(atDir(p,[0,2]),zone.adds[k],lore[zone.id][k+1],mode==='clock'?2:1)
  m.sentry=p.i
 }
}
const riverWatch=p=>runArea.units.find(m=>m.sentry===p.i&&m.hp)
function riverSeek(i){
 const r=runArea,p=r.posts[i]
 if(!p||p.used||r.won||r.failed)return
 const m=riverWatch(p)
 if(m){closePanel();auto=true;lockOn(m)}
 else navigate(p,p)
}
function riverPursue(){
 const r=runArea
 if(!onRiver()||r.won||r.failed)return
 const living=r.units.filter(m=>m.hp)
 const next=closestRunner()||nearest(living.filter(m=>m.shade||m.keeper))||nearest(living)
 if(next){closePanel();auto=true;lockOn(next)}
}
function riverSite(p){
 const r=runArea
 if(!onRiver()||p.used||p!==r.posts[p.i]||r.won||r.failed)return
 if(riverWatch(p))return riverSeek(p.i)
 const {mode,order}=r.c,i=p.i
 if(mode==='guard')return note('守在附近，截住来敌')
 if(mode==='machine'||mode==='storm')return note('站在青阵内稍等')
 if(mode==='clock')return show('dial')
 if(mode==='mirror'&&i!==1){
  note('铺里还亮着灯，找正午熄灯的那家')
  p.used=true
  riverEnemy(atDir(p,[0,2]),'ghost','镜里纸人').awake=true
  return
 }
 if(mode==='rescue'){
  if(i===2)return note(r.progress<2?'两人还未到齐':'在岸边等同伴赶上')
  fairNPC(p,p.name,2)
 }else if(mode==='order'&&order[r.progress]!==i){
  r.progress=0;r.posts.forEach(o=>o.used=false)
  if(r.units.filter(m=>m.hp).length<6)riverEnemy(atDir(p,[1,1]),zone.adds[0],'失路之影').awake=true
  note('次序不对 · 重新开始');return
 }
 p.used=true;r.progress++;effect('rise',p,'#7effd8')
 if(mode==='choice'||mode==='mirror'){
  r.choice=i;r.posts.forEach(a=>a.used=true)
  riverBoss();note('守密人现身 · 点案情迎战')
 }else if(mode==='order'&&r.progress===order.length)return finishRiver()
 else if(mode==='tide'&&r.progress===2)breakWheel()
 else note(riverHint())
}
function turnDial(i){
 const r=runArea
 if(!onRiver()||r.c.mode!=='clock'||r.won||r.failed||![0,1,2].includes(i)||tiles(hero,r.posts[0])>2||riverWatch(r.posts[0]))return
 for(let j=i;j<3;j++)r.angles[j]=(r.angles[j]+1)%4
 if(r.angles.every(n=>!n)){closePanel();finishRiver()}
 else panel()
}
function meetKing(){
 const r=runArea,i=r.first^r.progress
 r.frenzy=r.judgment=r.broken=null
 summonKing(i)
 const m=r.boss
 m.max=m.hp=Math.round(m.max*(r.progress?1.55:1.12))
 m.atk=Math.ceil(m.atk*(r.progress?1.09:.9))
 m.awake=true
 note((r.progress?'再战 · ':'破印 · ')+m.name)
}
function breakWheel(){
 const r=runArea,m=r.boss
 m.riverShield=false;m.stun=time+3;r.hold=0
 label(m,'破阵','#77ffda');effect('rise',m,'#64fff8')
 note('护盾已破 · 击败'+m.name)
}
function riverKill(m){
 const r=runArea
 if(r.won||r.failed)return
 if(m.shade)return shadeFell(m)
 if(m!==r.boss){
  if(m.sentry!=null){note('已清开 · 点案情前往'+r.posts[m.sentry].name);auto=false;stopAttack()}
  if(m.runner)r.stopped++
  return
 }
 if(r.c.mode==='kings'&&!r.progress){
  for(const a of mobs)if(a.hp){a.hp=0;unclaim(a);a.dead=time}
  r.progress=1;events=[];hazards=[];stopAttack();auto=false;goal=null
  if(!r.repeat)voyage().bridge=1
  heal(hero,hero.max*.45,'无旗援军');hero.mp=hero.mpMax
  meetKing();persist();show('local');return
 }
 finishRiver()
}
function finishRiver(failed=''){
 const r=runArea
 if(!onRiver()||r.won||r.failed)return
 r.failed=failed;r.won=!failed;r.linger=0;r.judgment=r.bolt=r.warning=null
 stopAttack();auto=false;goal=null;hazards=[];events=[]
 for(const a of mobs)if(a.hp){a.hp=0;unclaim(a);a.dead=time-1}
 for(const a of livingTeam())a.poison=a.red=0
 if(failed){persist();show('local');return}
 const s=voyage()
 if(!r.repeat&&s.step===r.k){
  if(r.c.mode==='choice')s.picks[r.k]=r.choice
  s.step++
  const bonus=r.k===17?8:[7,11,12].includes(r.k)?4:1
  grantStock('soul',bonus);grantStock('crystal',8)
  const before=hero.lv
  if(r.k<8&&hero.lv<300)grantXp(2400)
  r.prize=(hero.lv>before?'升 '+(hero.lv-before)+' 级 · ':'')+'魂石 ×'+bonus+' · 玄晶 ×8'
  if(r.k===17){
   const e=imprint(item(0,11,29),zone)
   e.lock=true;e.tide=2;e.source='黄道天门 · 镜中人'
   dropAt(hero,e,0,1);r.prize+=' · '+titleOf(e)
  }
 }
 cue('gear');persist()
}


function closestRunner(){
 const r=runArea
 if(!onRiver()||r.c.mode!=='guard')return
 return nearest(r.units.filter(m=>m.hp&&m.runner),r.posts[0])
}
function runGuard(dt){
 const r=runArea,post=r.posts[0]
 if(time>=r.next&&r.progress<3){
  r.progress++;r.next=time+12
  const short=r.k===5?r.progress===1:voyage().picks[4]===0
  for(let i=0;i<(short?2:3);i++){
   const p=atDir(post,dirs[((i+r.progress)*2)%8],14)
   const m=riverEnemy(p,r.k===5?0:'guard',r.k===5?'截·纵火客':'截·禁军',r.k===5?.5:.61)
   m.runner=m.awake=true
  }
  if(r.progress===3)riverEnemy(atDir(post,[0,-1],8),zone.model,r.k===5?'渡头刀首':'卫军统领',2.1).awake=true
  note('第 '+r.progress+' 波 · 拦住来敌')
 }
 for(const m of r.units)if(m.hp&&m.runner&&tiles(m,post)<=1){
  m.hp=0;m.dead=time;unclaim(m)
  if(target===m)stopAttack()
  r.miss++;effect('flare',m,'#ff6622');label(hero,'漏过 '+r.miss+'/'+r.limit,'#ff7951')
 }
 if(r.miss>=r.limit)return finishRiver('防线失守。守在旗前，优先击倒带「截」字的敌人。')
 if(r.progress===3&&!r.units.some(m=>m.hp))finishRiver()
}
function riverTick(dt){
 const r=runArea,{mode}=r.c
 if(r.failed||r.won)return
 if(mode==='self')return mirrorTick()
 if(mode==='kings')return kingTick()
 if(mode==='guard')return runGuard(dt)
 if(mode==='rescue'){
  for(const f of r.followers){
   if(tiles(f,hero)>1)walk(f,hero,dt,210,1)
   f.moving=f.arrival>time
  }
  if(r.progress===2&&tiles(hero,r.posts[2])<=2&&r.followers.every(o=>tiles(o,r.posts[2])<=5))finishRiver()
 }else if(mode==='storm'){
  const p=r.posts[r.progress]
  if(!r.bolt&&tiles(hero,p)<=1){
   r.bolt={...square(hero),until:time+3};effect('charge',p,'#89c5ff')
   note('雷已锁定，离开红阵！')
  }
  if(!r.bolt||r.bolt.until>time)return
  const b=r.bolt;r.bolt=null;effect('bolt',b,'#96dfff',.62,133)
  if(tiles(hero,b)<=2){
   hurt(hero,hero.max*.13,r.source,true,false,'magic')
   note('雷被你挡住了 · 再引一次');return
  }
  p.used=true;r.progress++
  if(r.progress===2)return finishRiver()
  note('西桩已断 · 再去东桩')
 }else if(mode==='machine'||mode==='tide'){
  const m=r.boss
  if(!m.riverShield||m.hp>m.max*.5)return
  if(!r.open){
   r.open=true;r.posts.forEach(p=>p.used=false)
   note('半血锁定 · '+(mode==='tide'?'开启左右闸门':'依次站稳青阵'))
  }
  if(mode==='machine'){
   const p=r.posts[r.progress]
   r.hold=tiles(hero,p)<=1?r.hold+dt:0
   if(r.hold>=2){
    p.used=true;r.progress++;r.hold=0;effect('bolt',p,'#ffe963')
    if(r.progress===2)breakWheel()
   }
  }
 }
}
function riverHint(){
 const r=runArea,{mode,order}=r.c
 if(r.won)return '查看后续 · 回城'
 if(r.failed)return '防线失守 · 重新布防'
 if(mode==='self')return mirrorHint()
 if(mode==='kings')return kingHint()
 if(mode==='guard')return '第 '+r.progress+'/3 波　漏过 '+r.miss+'/'+r.limit+' · 截敌'
 if(mode==='storm')return r.bolt?'立即走出红阵':'站入'+r.posts[r.progress].name+'引雷'
 if(mode==='rescue')return r.progress<2?'已救 '+r.progress+'/2 · 接应被困者':'带两人前往'+r.posts[2].name
 if(mode==='order')return '次序 '+r.progress+'/'+order.length+' · 看线索'
 if(mode==='clock')return riverWatch(r.posts[0])?'击退星盘守卫':'在中庭校准星盘'
 if(mode==='twin'&&r.boss.riverShield)return '先斩蓝影 · 破牵魂线'
 if(r.open&&r.boss.riverShield)return mode==='machine'?'站稳'+r.posts[r.progress].name+' '+Math.min(2,r.hold).toFixed(1)+'/2 秒':'开启左右闸门 '+r.progress+'/2'
 if(r.boss)return '迎战'+r.boss.name
 return mode==='mirror'?'辨出真的刻印铺':'取舍 · 只能走一边'
}


function storyNotice(){
 const r=roadPath()
 if(ascent().future)return endings[tale().ending]?chapterNames[6]:'谁来掌灯'
 return r.chapter===5?(journeyLine[r.step]?.title||'终卷 · 天门未破'):chapterNames[r.chapter]
}
function storyTrack(){
 const n=tale().chapter,c=n===5&&riverNext()
 const msg=fieldLead().hint
 return `<b>【主线】${storyNotice()}</b><br><small>${msg}</small>`
}
const lampLetters=[
 '水从屋脊淹下来时，东堤那位还背了个孩子。孩子醒来第一句话，问西堤的爹回来了没有。两个人，原来是一家。',
 '十七托我给你带句话。那船回来只吃水三尺，若真装满了银子，船头的鱼眼早淹了。还有半船是人。',
 '刻印师父收了我的银子，只刻了两个字，活着。他说有一天，能拿这两个字换回名字。',
 '我爹打了七年铁。他说断开的铁索底下有水声。我贴着地听了一夜，听见了隔壁街孩子背书。',
 '抄书先生叫人把死状抄了两份。给官府那张盖红印，给娘亲的那张画尾鱼。你那一尾是我画的。',
 '无籍的人不准上船。十七说，好办。把船拖上岸，大家坐好了，她才把船推下水。',
 '墙上第三十八户是闻灯自己加的。那晚咱们都走了，她留在门外，谎称一个也没救出来。',
 '闸开那天我娘接了一瓢雨，仔细包起来寄给了弟弟。驿卒说一路洒了一半，剩下的他替我们送到了。',
 '守轮匠给女儿留了七双鞋，从小排到大。父亲回来那天，女儿给他做了双新鞋。她也成了匠人。',
 '有一回，我们把星盘拨快一格，城里城外都没死人。天衡史官吓得脸色发青，撕了那一页。',
 '铸两枚王印那天，还剩下一小块铜。师父拿来铸了一把钥匙。他指指街头，那里有口上锁的井。',
 '守桥人交班时把枪靠在了墙上。最后一班没走，他在等儿子。他说那个给墙外递粥的孩子，就快到家了。'
]
const letterKnown=k=>!!(voyage().letters&(1<<k))
function plantLetter(){
 const k=zone.id-37,p=point('camp')
 if(!p||runArea||layer||k<0||k>=lampLetters.length||voyage().step<=k||letterKnown(k))return
 const l=addSite('letter','鱼灯 · 故人来信',atDir(p,[3,0]),8)
 l.i=k
}
function takeLetter(){
 const p=point('letter')
 if(!p||p.used||p.i!==zone.id-37||tiles(hero,p)>2||letterKnown(p.i)||hero.lv<250)return false
 voyage().letters|=1<<p.i
 grantStock('dust',1);p.used=true
 cue('gear');persist();note('收信 · 星砂 ×1，集齐三粒可换一枚生肖')
 return true
}

