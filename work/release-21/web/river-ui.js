'use strict'
const riverCover=(c,sub=zones[c.id].name)=>personArt(riverLand(c)-3,riverVolumes[riverLand(c)-3],sub).replace('inkPortrait','inkPortrait riverPortrait')
const riverResult=(c,i)=>c.end||c.ends[i]
function riverBook(){
 const s=voyage(),k=s.step,c=journeyLine[k],z=zones[c.id],wait=riverGate(c)
 const act=wait?hero.lv<z.lv?btn('huntNow',wait+' · 练级','primary main'):btn('starChart',wait+' · 寻星','primary main'):btn('launchRiver'+k,k===11&&s.bridge?'续战第二王':'前往'+z.name,'primary main')
 manuscript('天河逆流',lands[z.land]+' · '+z.lv+'级　　第 '+(k+1)+' / '+journeyLine.length+' 节',riverCover(c),
  `<h3>${c.title}</h3>
   <p>${c.text}</p><blockquote>${c.line}</blockquote><p class="cyan">${c.goal}</p>
   ${wait&&hero.lv>=z.lv?'<small class="gold">可打星潮或寻鱼灯，三封信可换一枚生肖。</small>':k<8?'<small class="gold">300 级前首通获 2400 经验</small>':''}`,
   btn('archive','查旧案')+btn('riverIndex','远行录')+act)
}
function riverIndex(){
 const s=voyage()
 const rows=journeyLine.map((c,k)=>{
  const z=zones[c.id],done=k<s.step,now=k===s.step,light=done&&k<12
  const link=light?btn('lamp'+k,letterKnown(k)?'读信':'寻鱼灯',letterKnown(k)?'':'active'):''
  return `<div class="caseRow"><div><b>${k+1} · ${done||now?c.title:'未至'}</b>
   <small class="${done?'cyan':'gold'}">${z.name}　${z.lv} 级　${done?'已破':now?'追查中':'待查'}</small></div>
   <div class="actions">${link}${now?btn('toCurrent','追查','primary'):btn('launchRiver'+k,'重游','',!done)}</div></div>`
 }).join('')
 const c=journeyLine[Math.min(17,s.step)]
 manuscript('远行录','重游不改旧案，不重复发放奖励。',riverCover(c,s.step+' / 18 节'),`<h3>十二鱼灯　·　${lampLetters.filter((_,k)=>letterKnown(k)).length} / 12</h3>
 <small>前十二节破案后，去对应野外营地东边收信。入图点右上小地图寻鱼灯。250 级起每封领 1 星砂，全部共 12 粒。</small>${rows}`,
 btn('storyHome','回主线')+btn('starChart','星砂 '+stars().dust+' · 换生肖','primary'))
}
let oldLetter=0
function letterPanel(){
 const k=oldLetter,c=journeyLine[k],done=letterKnown(k)
 manuscript('见字如面','鱼灯 · '+(k+1)+' / 12',riverCover(c),`<h3>${zones[c.id].name}来信</h3><blockquote>${lampLetters[k]}</blockquote>
 <p class="gold">${done?'已收下星砂。':'灯芯里藏着一粒星砂，三粒可换一枚缺失的生肖。'}</p>`,
 btn('riverIndex','远行录')+(done?btn('starChart','点亮生肖','primary'):btn('takeLamp',hero.lv<250?'250 级可收信':'收下星砂 ×1','primary',hero.lv<250)))
}
function riverBattle(){
 const r=runArea,c=r.c,pic=riverCover(c),back=btn('backHome','回龙沙城')
 if(r.failed)return manuscript(c.title,'防线失守',pic,`<h3>退守渡口</h3><p>${r.failed}</p>`,back+btn('retryRiver','重新布防','primary'))
 if(r.won)return manuscript(c.title,r.repeat?'旧事重现':'案情有了进展',pic,`<h3>${r.title} · 归信</h3>
  <blockquote>${riverResult(c,r.choice)}</blockquote><p class="gold">${r.prize||'重游不改变当年的选择。'}</p>
  <p>${r.k<12&&!letterKnown(r.k)?'故人留了一封信，在'+r.title+'野外营地东边。可从远行录寻访。':''}</p>`,btn('storyReturn','回城看后续','primary main'))
 const posts=r.posts.filter(p=>!p.used&&c.mode!=='guard'&&(!['storm','machine'].includes(c.mode)||p.i===r.progress))
 const links=posts.map(p=>btn('riverPost'+p.i,(riverWatch(p)?'战 · ':'')+p.name,'primary')).join('')
 const fight=r.units.some(m=>m.hp)&&(r.boss||c.mode==='guard')?btn('riverFight','寻敌迎战','primary'):''
 let hint=c.line
 if(c.mode==='kings')hint=(r.progress?'首王败退，援军已至。':'')+(r.boss.king?'谢烬锁住你脚下的格子，离开红阵。':'裴衡落诏，站到亮青色的生门。')
 if(c.mode==='guard'&&r.k===15)hint+=voyage().picks[4]===1?'　名簿辨出内应，容许多漏两人。':'　抄书人改了调令，每波少一人。'
 manuscript(c.title,r.title+'　·　'+riverHint(),pic,`<h3>${riverHint()}</h3><blockquote>${hint}</blockquote><p>${c.goal}</p>
  <div class="actions riverPosts">${links}</div>${posts.some(riverWatch)?'<p class="gold">击败守卫后，再点案情前去查探。</p>':''}`,
  back+btn('returnAction','继续行动')+fight)
}
function dialPanel(){
 const a=runArea.angles
 const wheel=a.map((n,i)=>`<i style="inset:${i*27+4}px; transform:rotate(${n*90}deg)"><b>◆</b></i>`).join('')
 manuscript('少一刻的天','星移宫　·　校准星盘',riverCover(runArea.c),
 `<div class="dialFace">${wheel}<span>子</span><span>卯</span><span>午</span><span>酉</span></div>
 <p class="center">三针都要朝上指向子时。拨动一轮，内侧的轮随它一同顺转。</p>`,
 a.map((v,i)=>btn('turnDial'+i,['外轮','中轮','心针'][i]+' · '+'子卯午酉'[v],v?'primary':'active')).join(''))
}
function riverButton(id,i){
 if(onRiver()){
  if(id==='returnAction')closePanel()
  else if(id==='retryRiver'&&runArea.failed){const k=runArea.k;travel(0);startRiver(k)}
  else if(id==='riverFight')riverPursue()
  else if(id.startsWith('riverPost'))riverSeek(i)
  else if(id.startsWith('turnDial'))turnDial(i)
  else return false
 }else if(!runArea&&tale().chapter>=5){
  if(id==='riverIndex')show('riverIndex')
  else if(id==='toCurrent'){leaf=-1;show('chronicle')}
  else if(id.startsWith('launchRiver'))startRiver(i)
  else if(id.startsWith('lamp')&&i<12&&i<voyage().step){
   if(letterKnown(i)){oldLetter=i;show('letter')}
   else if(point('letter')?.i===i)navigate(point('letter'),point('letter'))
   else{requestTransfer(37+i);note('入图后点小地图 · 鱼灯在营地东边')}
  }else if(id==='takeLamp'&&view==='letter'&&takeLetter())show('starChart')
  else return false
 }else return false
 return true
}

function drawReflection(o,h){
 const blue=o.shade,color=blue?'#47ceff':'#ffce53'
 g.save()
 rune(0,1,h*.63,color,1)
 glow(0,-h*.54,h*.94,color,blue?.24:.45)
 if(blue)g.globalAlpha*=.82
 const n=h/84;g.scale(n,n)
 drawPerson({...o,gear:o.look})
 g.restore()
 if(blue){
  ellipse(0,-h*.54,36,h*.59,'#1ca8ff38','#69e3ffcc',1.5)
  sparks(0,4,color,20,h+22,59)
 }else{
  sparks(0,3,color,24,h+27,65)
  if(o.covered){
   for(const m of o.double?shadesAlive(o):livingImages()){
    const p=displayPos(m),q=displayPos(o)
    line(0,-49,p.x-q.x,p.y-q.y-41,'#90faff9d',2)
   }
  }
 }
}
function riverArt(hint=false){
 const r=runArea,mode=r.c.mode,a=r.bolt||r.warning
 if(r.won||r.failed)return
 if(hint){
  if(!a)return
  const x=camX+vw*.48,y=camY+65
  g.fillStyle='#180d07ed';g.fillRect(x-149,y-18,298,36)
  textAt((r.bolt?'引雷':echoMoves[job])+' · 离开红格 '+Math.max(0,a.until-time).toFixed(1)+' 秒',x,y,'#ffdd9b',19,true)
  return
 }
 const mark=(p,col)=>{
  if(!openAt(tx(p),ty(p)))return
  g.fillStyle=col+'68';g.strokeStyle=col;g.lineWidth=1.6
  g.fillRect(p.x-CW/2,p.y-CH/2,CW,CH);g.strokeRect(p.x-CW/2+1,p.y-CH/2+1,CW-2,CH-2)
 }
 if(a?.cells){for(const p of a.cells)mark(p,'#ff3c13');return}
 if(mode!=='storm'&&mode!=='machine')return
 const post=r.posts[r.progress]
 if(!post||post.used)return
 const p=r.bolt||post,n=r.bolt?2:1,col=r.bolt?'#ff421c':'#3bffd8'
 for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++)mark(atDir(p,[x,y]),col)
 rune(p.x,p.y,(n+.35)*CW,col)
 textAt(post.name+(mode==='machine'?' '+r.hold.toFixed(1)+' / 2':'') ,post.x,post.y-63,'#ddffed',18,true)
}
