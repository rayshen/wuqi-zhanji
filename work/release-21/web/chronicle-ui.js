'use strict'
let sealChoice=1,leaf=0
const inkButtons=()=>btn('tactics','战印谱')+btn('archive','查旧案')
const personArt=(n,title,sub)=>`<div class="inkPortrait" style="background-position:${n*50}% center"><section><small>${sub}</small><strong>${title}</strong></section></div>`
function manuscript(title,sub,pic,article,links){
 shell(title,sub,`<div class="annals">${pic}<div class="pageText scroll">${article}</div></div><div class="foot">${links}</div>`)
}
function talePanel(){
 const s=tale(),k=s.chapter
 if(!leaf&&!ascent().future)return roadPanel()
 let page=leaf===-1?k:leaf||(endings[s.ending]?6:5)
 const lead=btn('storyHome','回到主卷')
 if(page===5&&leaf===-1&&riverNext())return riverBook()
 if(page===5&&leaf===-1&&!ascent().future)return roadPanel()
 if(page===5&&endings[s.ending])page=6
 if(page===7){
  const rows=cases.map((c,i)=>{
   const state=s.choices[i]||0
   return `<div class="caseRow"><div><b>${c.name}</b><small class="${state?'cyan':'gray'}">${state&1?'◆':'◇'} ${c.witness}　${state&2?'◆':'◇'} ${c.deed}</small></div>${btn('inquiry'+i,k<i+1?inquiryLevel[i]+'级':state?'回查':'追查','',k<i+1||hero.lv<inquiryLevel[i])}</div>`
  }).join('')
  return manuscript('无旗卷宗','同一刻只能去一处，回查可以补全线索',personArt(1,'闻灯','无旗社 · 前守军医官'),`<h3>三十七户失踪案</h3>${rows}
  <p>救人减轻审判，文书削弱王血。鸣钟使破招回复 5% 生命，割绳令预警延长半秒。回查可兼得。</p>
  <p class="gold">双王已败 ${s.kings[0]} / ${s.kings[1]}　·　公开听证 ${trueEnding()?'已解锁':'须集齐前两案四条线索'}</p>`,lead+(hero.lv>=200?btn('letterBook','闻灯来信'):'')+(k>=5?btn('riverIndex','远行录'):'')+btn('courtBook','两座王庭','primary',k<4))
 }
 if(page===8||page===9){
  const i=page-8,t=thrones[i],wait=Math.ceil((s.dates[i]-Date.now())/1000),e=s.choices[i]||0
  return manuscript(t.title,t.court+'　·　人形君王　　已胜 '+s.kings[i]+' 次',personArt(t.art,t.name,t.court),
   `<h3>${t.skill}</h3><blockquote>“${t.line}”</blockquote>
   <p>${i?'魔王把火印钉在你刚才站的地方。爆发前离开红色五格方阵。':'皇帝落诏时，地上亮起青色生门。敕令落下前站进生门。'}躲过审判可反伤君王并令他短暂眩晕。绝境半血后必须击杀两名护卫并躲过一次审判，否则王血锁在 10%。</p>
   <p class="cyan">${e&1?'活证指路 · 审判伤害降低 34%':'活证未救'}　${e&2?'铁证 · 王血降低 17%':'文书未取'}</p>
   <p class="gold">王兵　${crownNames[i][job]}<br>${crownTrait({crown:i})}　·　${wait>0?'余 '+wait+' 秒恢复战利品':'本战可得武器'}</p>`,
   lead+(hero.lv<200?btn('huntNow','200 级开启 · 前往练级','primary'):btn('challenge'+i,'入殿问罪','primary'))+btn('legend'+i,'绝境再战','',!s.kings[i]))
 }
 if(page===0)return manuscript('无旗之誓','长明三百零七年　·　龙沙城',personArt(1,'闻灯','无旗社 · 掌灯人'),
  `<h3>卷首　缺页</h3>
  <p>大旱第七年，天衡朝靠一册灯籍分水。城里没有饿死过一个在册的人。城门外，无籍者的骨头铺成了一条白路。</p>
  <p>烬海盟砸开了城门。魔王谢烬许诺人人自由。第七天，第一口井边便挂起了价牌。</p>
  <blockquote>“我叫闻灯。我们这儿有逃兵、有捕快，也有被他们两个都抓过的贼。谁欺负人，我们就拦谁。”</blockquote>
  <p class="gold">三十七户被人从灯籍上刮去。闻灯翻到末页，那是你的死状。落款，明日午时。</p>`,
  btn('tactics','查看战印')+btn('signOath','接过灯笼 · 入无旗社','primary main'))
 if(page<=3){
  const n=page-1,c=cases[n],last=cases[n-1],prior=s.choices[n-1],lv=inquiryLevel[n]
  return manuscript('无旗之誓',lv+' 级 · 首通获 1200 经验',personArt([0,2,1][n],[thrones[0].name,thrones[1].name,'闻灯'][n],c.place),
   `<h3>${chapterNames[page]}</h3>${last?`<small class="cyan">${prior&1?last.witness+'已获救':last.deed+'已在手'}　·　${schoolsOfWar[n-1].name}战印可用</small>`:''}
   <p>${c.text}</p><blockquote>${c.loss}</blockquote>
   <p class="gold">西路 · ${c.people}　　　东路 · ${c.paper}</p>
   <small>${n===2?'鸣钟后破招回血 5%，割绳后预警延长半秒。':'救人可减轻审判，文书可削减王血。'}点案情寻路，击退巡守再取线索。</small>`,
   inkButtons()+(hero.lv<lv?btn('huntNow',lv+'级再探 · 先去练级','primary main'):btn('inquiry'+n,'夜探'+c.place,'primary main')))
 }
 if(page===4||page===10){
  const a=s.kings
  return manuscript('两座王庭','先后自定　·　第二位君王会收到风声，首战生命 +13%',personArt(a[0]&&!a[1]?2:0,'两城通缉','无旗社 · 三十七户还乡'),
   `<h3>密约 · 借旱七年</h3>
   <p>${s.choices[2]&1?'城头的钟声把两岸百姓都叫醒了。':'暗渠里，三十七盏灯一盏接一盏亮起。'}地下的水够两岸喝。皇帝闭闸，逼百姓入籍服役。魔王占井收银，分一半给皇帝。每月初七，两军照例打一场，掩护运银船入关。</p>
   ${thrones.map((t,i)=>`<div class="caseRow"><div><b>${t.name}</b><small class="gold">${t.court} · ${t.skill}　${a[i]?'已胜 '+a[i]+' 次':'未破'}</small></div>${btn('throne'+i,t.title,'primary')}</div>`).join('')}
   <p class="cyan">200 级入殿。击退双王，追回密约正本，追查倒流的雨。</p>`,(k>4?lead:'')+inkButtons()+(hero.lv<200?btn('huntNow','前往练级','primary'):btn('oracles','追查五神')))
 }
 if(page===5)return manuscript('终卷 · 谁来掌灯','结局按角色保存　·　落印后不能更改',personArt(1,'三十七盏灯','旧井台 · 天快亮了'),
  `<h3>井边只剩下一把锁</h3><p>十年后的王座空了。你把两页正本钉在城门上。守军砸开了水闸的锁，水贩掀翻自家的秤。顾砚想把水按户分，十七要让河水自己找路。闻灯却解下佩刀，说她愿意第一个受审。</p>
  <p>交给街坊，水会留在城内。凿开暗渠，所有船都能进城。要公审两王，须回查两案，保全两份人证和两份物证。</p>
  <div class="choicesEnd">${['开闸 · 街坊共管','破堤 · 两岸通航',trueEnding()?'公审 · 三十七户作证':'公审 · 尚缺人证或文书'].map((a,i)=>btn('verdict'+i,a,'',i===2&&!trueEnding())).join('')}</div>`,
  btn('oldChapters','旧卷 · 补查')+inkButtons()+btn('courtBook','再战双王','',k<4))
 if(page>=11){
  const i=page-11
  return manuscript('落印之前','这一次选择会写入本角色结局',personArt(1,endings[i][0],'长明三百零八年'),
   `<h3>${endings[i][0]}</h3><blockquote>${endings[i][1]}</blockquote><p>结案可得 3 枚魂石。旧案、远行与双王仍能重访。</p>`,lead+btn('ratify'+i,'盖印结案','primary'))
 }
 const end=endings[s.ending]
 manuscript('无旗之誓','长明三百零八年　·　尾声',personArt(1,end[0],'龙沙城 · 新年'),
  `<h3>${hero.name} · ${end[0]}</h3><blockquote>${end[1]}</blockquote><p>${voyage().picks[16]==null?'天亮后，三十七户各自来井边打水。旧卷里还有没听完的故事。':voyage().picks[16]===0?'名册最后添了一行。被你救下来的人，明年春天会用自己的名字来领一袋种子。':'御玺熔成一串铜铃。后来每逢有人拿你的名义传令，守门卒就把它摇得震天响。'}</p><p>${stars().won===31?'五证后记　你娘买下暗渠的那天，故意多买了一张船票。你在背后认出了闻灯的名字。':'旧井还有一只木匣，刻着你娘的姓。两界关的五尊神像，守着最后五件证物。'}</p><p class="gold">称号已佩戴　·　三枚魂石入袋</p>`,
  btn('oldChapters','旧卷 · 补查')+inkButtons()+btn('oracles','追查五神')+(k>=5?btn('riverIndex','远行录','primary'):''))
}
function battleFile(){
 if(onRiver())return riverBattle()
 const r=runArea,n=r.n,c=cases[n],portrait=n<3?[0,2,1][n]:thrones[n-3].art
 const pic=personArt(portrait,r.title,r.hard?'绝境':'无旗案')
 const back=btn('backHome','放弃本场')
 if(r.won)return manuscript('无旗战报',r.title,pic,`<h3>${n<3?'旧事浮出水面':'王座已空'}</h3>
 <blockquote>${r.report}</blockquote>
 <p class="gold">${n<3?r.gained?'新线索 · 魂石 ×1　玄晶 ×6　残卷 ×2':'线索已收录':r.prize?r.prize+' · 回城结算':'战利品冷却中，本次为练习'}</p>`,btn('storyReturn','回城看后续','primary main'))
 if(n<3&&r.choice<0)return manuscript(c.name,r.title,pic,`<h3>只能先去一处</h3><p>${c.loss}</p>
 ${field.points.map((p,i)=>`<div class="caseRow"><div><b>${i?'东':'西'} · ${p.name}</b><small>${i?c.deed:c.witness}</small></div>${btn('clue'+i,r.units.some(m=>m.hp&&Math.abs(tx(m.home)-tx(p))<=4)?'迎战巡守':'前往查探','primary')}</div>`).join('')}
 <p>此案可以回查。清开一路后，再点右上案情前往现场。</p>`,back)
 const t=thrones[n-3]
 manuscript(r.title,'无旗案　·　决战',pic,`<h3>${r.boss.name}</h3><blockquote>${n<3?c.news[r.choice]:t.line}</blockquote><p class="gold">${taleHint()}</p><p>${n<3?'北殿有人截杀。击败他，将线索带回龙沙城。':'站对位置可破招。用摇杆躲避后再点挂机。绝境半血后须破招一次且击杀两名护卫。'}</p>`,back+btn('pursueTale','寻敌迎战','primary'))
}
function sealPanel(){
 const s=schoolsOfWar[sealChoice],counts=sealCounts(),a=seals(),n=counts[sealChoice]
 const ok=sealOpen(sealChoice),where=inYard()||!zone.id
 const slotsHtml=sealSlots.map((k,p)=>{
  const t=schoolsOfWar[a[p]-1],e=worn(hero,k)
  return `<button class="markSlot" id="markSlot${p}" ${!ok||!where?'disabled':''}>${ico(e?iconOf(e):baseIcon[k])}<span>${slots[k]}<small style="color:${t?.color||'#bda98b'}">${t?.name||'未刻'}${!e?' · 空':''}</small></span></button>`
 }).join('')
 shell('战印谱',inYard()?'演武试印 · 离开还原':'战印随部位保留　·　空位或持久耗尽不计件',`<div class="markGrid"><div>
 <div class="actions">${schoolsOfWar.map((a,i)=>btn('school'+i,a.name+' '+counts[i]+'件',sealChoice===i?'active':'')).join('')}</div>
 <div class="markSlots">${slotsHtml}</div></div>
 <div class="pageText"><h3 style="color:${s.color}">${s.name} · ${s.power}</h3>
 ${s.desc.map((d,i)=>`<p class="${n>=2*i+2?'cyan':'gray'}">${n>=2*i+2?'◆':'◇'} ${2*i+2} 件　${d}</p>`).join('')}
 <hr><p>对怪物四击触发，可混穿。<br>同职共鸣　${resonances[sealChoice]}</p>
 <small class="gold">${!where?'回城才能改印':ok?n<2?'再穿 '+(2-n)+' 件带本印的装备才生效':'点部位刻印或移除　·　随时免费更换':['查完东门案解锁','查完断锁渡解锁','接过灯笼解锁'][sealChoice]}</small></div></div>
 <div class="foot">${inYard()?btn('activity','返回对练'):btn('storyHome','无旗卷宗')+btn('yard','演武试印','',!!runArea)}
 ${btn('allMarks','全刻'+s.name,'primary',!ok||!where)+btn('clearMarks','清空','',!where)}</div>`)
}
function taleButton(id,i){
 if(riverButton(id,i))return true
 if(id==='story'||id==='storyHome'){
  if(inYard())show('tactics')
  else if(runArea)show('local')
  else{leaf=0;show('chronicle')}
 }else if(id==='tactics'){
  const available=sealCounts().map((n,i)=>sealOpen(i)?n:-1)
  sealChoice=inYard()?1:Math.max(0,available.indexOf(Math.max(...available)))
  show('tactics')
 }else if(view==='tactics'&&id.startsWith('school')){sealChoice=i;panel()}
 else if(view==='tactics'&&(id==='allMarks'||id.startsWith('markSlot'))){setSeals(sealChoice,id==='allMarks'?null:i);panel()}
 else if(view==='tactics'&&id==='clearMarks'&&(inYard()||!zone.id)){seals().fill(0);hero.momentum=0;persist();panel()}
 else if(inTale()){
  if(id==='storyReturn'&&runArea.won){travel(0);leaf=0;show('chronicle')}
  else if(id.startsWith('clue')||id==='pursueTale')taleTarget(i)
  else if(id==='activity'||id==='adventures'||id==='map'||id==='minimap'||id==='gate')show('local')
  else return false
 }else if(view==='chronicle'){
  const s=tale()
  if(id==='signOath'&&!s.chapter){leaf=-1;s.chapter=1;setDefaultMarks(3);persist();cue('gear')}
  else if(id==='archive')leaf=7
  else if(id==='courtBook')leaf=10
  else if(id.startsWith('throne'))leaf=8+i
  else if(id.startsWith('verdict'))leaf=11+i
  else if(id.startsWith('ratify')){chooseVerdict(i);leaf=0}
  else if(id.startsWith('inquiry')){beginTale(i);return true}
  else if(id.startsWith('challenge')||id.startsWith('legend')){beginTale(i+3,id.startsWith('legend'));return true}
  else return false
  panel()
 }else return false
 return true
}

function drawKing(o,h){
 const head=(Math.round((Math.PI/2-o.face)*4/Math.PI)+8)%8,r=Math.min(head,8-head)
 const sheet=o.king?'wildking':'regal',d=time-o.strike,c=d<.56?d<.3?4:5:walkFrame(o)
 const color=o.king?'#ff3d17':'#ffc638'
 rune(0,1,83,color,1)
 glow(0,-h*.52,102,color,.44)
 g.save()
 if(!o.king){
  g.translate(0,-h*.77)
  ellipse(0,0,60,60,null,'#ffe7929e',2)
  g.rotate(clock*.38)
  for(let i=0;i<16;i++){line(0,-54,0,i%2?-66:-74,'#fff5adce',i%2?2:3);g.rotate(TAU/16)}
 }else sparks(0,8,color,32,h+18,90)
 g.restore()
 g.save()
 if(head>4)g.scale(-1,1)
 frame(sheet,r,c,h,frames[sheet][r][0][3])
 g.restore()
 if(o.king)sparks(0,8,'#ff8d25',17,100,67)
 if(o.rage>time)rune(0,-5,104,color)
}
function drawCharges(){
 for(let i=0;i<4;i++){
  const x=(i-1.5)*11
  g.save();g.translate(x,9);g.rotate(.785)
  g.fillStyle=i<hero.momentum?'#ffe586':'#331505';g.fillRect(-3,-3,6,6)
  g.strokeStyle='#cf8d3b';g.lineWidth=1;g.strokeRect(-3,-3,6,6);g.restore()
 }
}
function drawRain(t){
 for(let i=-1;i<=1;i++){
  const x=i*49+(1-t)*117,y=i*16-(1-t)*246
  const tail=g.createLinearGradient(x,y,x+55,y-125)
  tail.addColorStop(0,'#fffbd1');tail.addColorStop(.32,'#ff9b20');tail.addColorStop(.7,'#ff3808ab');tail.addColorStop(1,'#fe3b0300')
  g.beginPath();g.moveTo(x-14,y-6);g.lineTo(x+71,y-149);g.lineTo(x+15,y+6);g.fillStyle=tail;g.fill()
  glow(x,y,42,'#ff5212')
  line(x,y,x+44,y-98,tail,5)
  ellipse(x,y,12,12,'#fffad7','#ffba3a',4)
  for(let j=1;j<9;j++){
   const dx=x+j*6+Math.sin(i+j+t*4)*15,dy=y-j*13
   line(dx,dy,dx+4,dy-8,'#ffc55a',2)
  }
 }
}
function drawJudgment(hint=false){
 const p=runArea.judgment,burn=runArea.boss.king===1,n=burn?2:1,col=burn?'#ff4f25':'#40ffe1'
 const left=Math.max(.01,p.until-time),size=clamp(left/3,0,1)
 if(hint){
  const msg=(burn?'焚尽旧约 · 走出红阵':'画地为牢 · 进入青阵')+'  '+left.toFixed(1)+' 秒'
  const x=camX+vw*.483,y=camY+62
  g.fillStyle='#100803e6';g.fillRect(x-163,y-19,326,38)
  line(x-163,y+19,x-163+326*size,y+19,col,3)
  textAt(msg,x,y,col,20,true)
  return
 }
 for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++){
  const u=tx(p)+x,v=ty(p)+y
  if(!openAt(u,v))continue
  const a=cellAt(u,v)
  g.fillStyle=col+'80';g.strokeStyle=col;g.lineWidth=1.7
  g.fillRect(a.x-CW/2,a.y-CH/2,CW,CH);g.strokeRect(a.x-CW/2+2,a.y-CH/2+2,CW-4,CH-4)
 }
 rune(p.x,p.y,(n+.3)*CW,col)
 textAt(burn?'离':'入',p.x,p.y,'#fffcdd',30,true)
}


// The short banner can be left alone mid-fight. Only opening a letter
// acknowledges it, and neither a letter nor a level can clear a story gate.
let letterLevel=0
const chapterLetters={
 200:{id:37,title:'逆流的鱼灯',from:'断锁渡',
  text:'信封里掉出半张水浸的船票。正面写着你的名字，背面盖了两道印。一道朱红，一道焦黑。开船的日子在七年前。',
  words:'“把船票对着灯看。两道印下面还有一个指印。那年你太小，按下去的时候，只够得着纸角。”',
  road:'第三大陆「未知之地」已开。过两座王庭后，沿倒悬雨林追查船票的来处。'},
 300:{id:45,title:'鲸骨里的钟声',from:'天河尽头',
  text:'一枚铜铃，铃舌是截干透的鱼骨。你把它放到桌上，轻轻敲了两下。窗外的雨忽然停住，云上传来第三声。',
  words:'“上次听见这声钟，我带人往地底跑。这次，你可愿意陪我往天上走一趟？”',
  road:'去鲸坠海沟追查双王。照心台突破至400级，集齐生肖进星宫。铁匠铺「满级打宝」可看 310 至 400 级装备。'}
}
function announceChapter(){
 const badge=$('chapterBell')
 if(!badge)return
 const n=unreadChapter()
 $('story').classList.toggle('unreadLetter',!!n&&!runArea)
 if(!n||view||!hero.hp||inYard()||runArea){
  badge.hidden=true;return
 }
 if(!badge.hidden||!hero.riseNotice)return
 const c=chapterLetters[n]
 badge.className=n===300?'sunrise':'moonrise'
 badge.innerHTML=`<small>◆　${hero.name} · ${n} 级　◆</small><strong>${c.title}</strong><span>${lands[zones[c.id].land]}开启　·　点此拆信</span>`
 badge.hidden=false;hero.riseNotice=0
 badge.onanimationend=e=>{if(e.target===badge)badge.hidden=true}
 cue('gear')
}
function chapterLetter(){
 const n=letterLevel,c=chapterLetters[n],z=zones[c.id],k=tale().chapter
 const next=riverNext()
 const clue=k<4?'案卷尚缺线索，先查「'+storyNotice()+'」。':k===4?
  '先去两座王庭问罪。尚待击退 '+thrones.filter((t,i)=>!tale().kings[i]).map(t=>t.name).join('、')+'。':
  k===5&&next?'下一节「'+next.title+'」 · '+(riverGate(next)||zones[next.id].name):k===5?'证词齐了，回到井边定案。':'井边已定案。可从卷宗重访旧事。'
 manuscript('闻灯来信',c.from+'　·　'+n+' 级',riverCover({id:c.id},lands[z.land]+' · 第'+(n===200?'三':'四')+'大陆'),
  `<h3>${c.title}</h3><p>${c.text}</p><blockquote>${c.words}</blockquote><p class="gold">${c.road}</p><p class="cyan">${clue}</p>`,
  (hero.lv>=300?btn('otherLetter',n===200?'三百级来信':'二百级来信'):'')+btn('letterMap','查看'+z.name)+btn('continueStory','续查主线','primary main'))
}
function handleLetter(id){
 const bell=$('chapterBell')
 if(id==='continueStory'&&view==='chapterLetter')return taleButton('story',0)
 if(id==='letterMap'&&view==='chapterLetter'){show('map',chapterLetters[letterLevel].id);return true}
 const replay=id==='letterBook'&&view==='chronicle'||id==='otherLetter'&&view==='chapterLetter'&&hero.lv>=300
 if(hero.lv<200||runArea||!hero.hp||!replay&&!((id==='chapterBell'||id==='story'||id==='track'&&!zone.id)&&!view&&unreadChapter()))return false
 letterLevel=id==='otherLetter'?500-letterLevel:unreadChapter()||(hero.lv>=300?300:200)
 hero.lettersRead|=letterLevel===300?2:1
 // At cap both chapters are available together. Avoid stacking two popups.
 if(letterLevel===300)hero.lettersRead|=1
 hero.riseNotice=0
 if(bell)bell.hidden=true
 persist();show('chapterLetter');return true
}
