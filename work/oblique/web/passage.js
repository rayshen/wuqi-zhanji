'use strict'
function sanctuary(o=hero){
 if(zone.id||!o)return false
 const [l,t,r,b]=safeBounds
 return tx(o)>=l&&tx(o)<=r&&ty(o)>=t&&ty(o)<=b
}
const protectedPair=(a,b)=>sanctuary(a)||sanctuary(b)
const portalHere=()=>!zone.id&&!!point('portal')&&tiles(hero,point('portal'))<=1
const isPassage=s=>s&&!s.openAir&&['portal','hall','hole','annex','out'].includes(s.type)
function townSetup(){
 const f=field
 f.safe=true
 townCrowd()
 for(const [x,y] of [[-9,47],[8,49],[-55,7],[55,-4],[13,-48],[-19,-51],[-38,51],[45,52]])borderRaider(townCell(x,y))
 log('左金阵会馆，右蓝阵出城。','#9beecb')
}
function borderRaider(p){
 const z=scoutFor(Math.min(174,hero.lv))
 const m=spawn(rand(3),p.x,p.y,false,false,false,z)
 m.border=true;m.model=rand(3);m.name=['城外马贼','流寇术士','叛逃方士'][m.model]
 m.hp=m.max=Math.round(m.hp*.8);m.atk=Math.round(m.atk*.66)
 return m
}
function circleArt(p,active=false){
 const c=({carnival:'#ffbd47',portal:'#48ddff',hall:'#ff7444',annex:'#61caff',out:'#eee0a8',hole:'#c291ff'})[p.type]||'#ffdb67'
 const {x,y}=p,q=active?1.14:1,k=p.type==='portal'||p.type==='carnival'
 if(k&&!Oblique.active())prop('sites',12,x,y+27,124,75)
 glow(x,y,84,c,.28,.54)
 rune(x,y,49*q,c);if(!k||active)rune(x,y,30*q,c,2)
 for(let i=0;i<9;i++){
  const a=clock+i*TAU/9,u=x+Math.cos(a)*46*q,v=y+Math.sin(a)*22*q
  line(u,v,u,v-26-9*Math.sin(a*3),c+'9c',2)
 }
 sparks(x,y,c,16,57,36)
 if(!k&&!Oblique.active())prop('sites',p.art,x,y+2,93,87)
 const offset=siteHeight(p)
 g.fillStyle='#120f0bb0';g.fillRect(x-p.name.length*8.5-6,y-offset-12,p.name.length*17+12,23)
 textAt(p.name,x,y-offset,c,16,true)
}
function manageBoundary(){
 if(!zone.id){
  const safe=sanctuary()
  if(safe!==field.safe){
   field.safe=safe
   if(safe){
    pk=auto=false;stopAttack()
    for(const o of livingTeam())o.poison=o.red=o.stun=o.slow=0
    hero.aimUntil=0
    for(const b of bots){b.enemy=false;b.poison=b.red=0}
   }
   note(safe?'已进安全区 · 停战':'离开安全区 · 可交战')
  }
  if(target&&(attacking||hero.petOrder||hero.aimUntil>time)&&protectedPair(hero,target)){stopAttack();auto=false;pk=false}
  for(const b of bots)if(b.enemy&&protectedPair(hero,b))b.poison=b.red=0
  for(const b of bots)if(b.enemy&&protectedPair(hero,b))b.enemy=false
 }
 if(view||runArea)return
 const p=field.points.find(s=>(isPassage(s)||s.type==='carnival')&&tiles(hero,s)<=1)
 if(!p){field.inside=null;return}
 if(field.inside===p||goal&&goal.site!==p||attacking||auto||hero.arrival>time)return
 // Dodging or being pushed into the gate should not pause the mirror fight.
 // Explicit taps and routes still go through enterSite.
 if(p.type==='out'&&!goal&&mobs.some(m=>m.future&&m.hp&&m.awake)){
  field.inside=p;note('天门交战中 · 点出口可离开');return
 }
 goal=null;enterSite(p)
}
function askPortal(id,training=false){
 if(id&&lockedLand(zones[id]))return show('map',id)
 if(inYard())return show('local')
 if(zone.id)travel(0)
 field.desired=id||hero.active;field.toGround=training
 const p=point('portal')
 if(portalHere())enterSite(p)
 else{navigate(p,p);note('前往万里传送阵')}
}
function requestTransfer(id){
 if(lockedLand(zones[id]))return note(lockedLand(zones[id]))
 if(!runArea&&!inGround()&&zone.id===id)return show('local')
 if(!portalHere())return askPortal(id)
 travel(id)
}
function openPassage(s){
 field.inside=s;goal=null
 if(s.type==='portal'){
  const id=field.desired||hero.active,training=field.toGround
  field.desired=null;field.toGround=false
  return show(training?'grounds':'map',id)
 }
 if(s.type==='carnival')return show('festivals')
 field.ask=s;show('passage')
}
function crossPassage(){
 const s=field.ask
 if(!s||!field.points.includes(s)||tiles(hero,s)>2||s.expires&&s.expires<time)return closePanel()
 if(inGround()&&s.type==='out')return travel(zone.id)
 if(s.type==='out')travel(zone.id,0,layer===2?'hall':layer===3?'burrow':'annex')
 else if(s.type==='hall'&&wildType(zone.id))travel(zone.id,0,'flank')
 else travel(zone.id,({annex:1,hall:2,hole:3})[s.type])
}
function passageDialog(){
 const s=field.ask,z=zone,hall=s.type==='hall',out=s.type==='out',hole=s.type==='hole'
 const title=hall?z.boss:hole?'地底尸王':out?z.name:elites[z.id]
 const guide=hall?describeZone(z):out&&inGround()?'<p>离开练级场，返回该地区的外围入口。</p>':out?'<p>返回岔口。可以前往补给营地或换路打宝。</p>':`<p class="gold">精英装备 ≤ ${tiers[Math.min(9,z.t)]}　·　${rings[(z.id-1)%6]}特戒</p><p>残卷 ×${hole?5:2}、祝福油${z.kind==='iron'?'、高纯黑铁':z.kind==='vault'?'　·　击杀破印五分钟':''}</p>`
 shell('传送阵 · '+s.name,coords(s),`<div class="pane center"><h3>${title}　${out?'外围':hall?'首领 '+(z.lv+3)+'级':'守将 '+(z.lv+1)+'级'}</h3>
 <p>小怪 ${z.lv-1} 级　·　${lore[z.id].slice(1).join('、')}</p><hr>${hall&&starHall(z.id)?'<p class="gold">首领剩 70% 和 35% 血时移形 · 抢金台打断，增伤 65% 持续 7 秒</p>':''}${hall&&wildType(z.id)?'<p class="cyan">密道出口在首领巢边 · '+wildInfo[wildType(z.id)]+'</p>':''}${guide}
 ${out?'':`<p class="cyan">秘籍《${skillSets[job][manualFor(z.id)][0]}》${hall&&bossDelay(z.id)?'　·　首领 '+bossDelay(z.id)+' 秒后刷新':''}</p>`}</div>
 <div class="foot">${btn('cancel','暂不进入')+(hall&&trailMark()?trailButtons():'')+btn('cross','踏入传送阵','primary main')}</div>`,true)
}

