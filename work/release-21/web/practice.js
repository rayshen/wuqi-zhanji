'use strict'
// Training is isolated from the save slot, including inventories, pending awards,
// timers, player reputation and the six simulated characters.
const inYard=()=>!!runArea?.yard
const arenas=[32,10,25,11,...rankedAreas.map(z=>z.id).filter(i=>![32,10,25,11].includes(i))]
function enterYard(){
 if(inYard()||!hero.hp||runArea)return
 travel(0)
 // Break references shared between the live objects and persist()'s last snapshot.
 saves[saveSlot]=JSON.parse(JSON.stringify(saves[saveSlot]))
 const r={yard:true,trialSeals:Array(8).fill(0),title:'万象演武场',round:0,hits:0,party:true}
 for(const i of manuals[job])hero.known[i]=true
 hero.bag=[];hero.store=[];hero.unclaimed=[];upgrade=null;pet=null
 hero.pref={...hero.pref,potion:false,beams:true,recycle:false}
 hero.rules={...hero.rules,wing:true,floor:0}
 hero.roaming=false;hero.pots=[99,99,99,999,999,999];hero.gear=fullGear(5)
 hero.lv=Math.max(200,hero.lv)
 bots.forEach((b,i)=>{
  b.ally=i<3
  if(b.resident)return
  b.gear=fullGear(6+i%3);b.lv=hero.lv;b.missingUntil=0;b.hp=b.max;statLine(b)
 })
 travel(32,6,'',r)
 visitArena(0)
}
function leaveYard(){
 if(!inYard())return
 hero=null;runArea=null;pet=null;start(saveSlot)
 note('已返回龙沙城 · 演武所得未带出')
}
function yardCenter(i){return cellAt(16+i%6*28,14+Math.floor(i/6)*24)}
function buildYard(){
 const w=173,h=Math.ceil(arenas.length/6)*24+5
 field={w,h,seed:5106,theme:1,floor:new Uint8Array(w*h),points:[],rooms:[],taken:new Map(),queue:new Int32Array(w*h),prev:new Int32Array(w*h),entry:yardCenter(0)}
 W=w*CW;H=h*CH
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const dx=Math.abs((x-2)%28-14),dy=Math.abs((y-2)%24-12)
  if(dx<12&&dy<10)field.floor[pathKey(x,y)]=1
 }
}
function yardCast(){
 for(const [index,id] of arenas.entries()){
  const z=zones[id],c=yardCenter(index)
  field.rooms.push(c)
  const count=z.adds.length
  const pos=count===2?[[-4,-1],[4,-1]]:[[-6,1],[-4,-1],[4,-1]]
  for(let i=0;i<=count;i++){
   const p=atDir(c,i===count?[0,0]:pos[i]),m=spawn(i,p.x,p.y,i===count,false,false,z)
   m.hp=m.max=9999;m.trial=true;m.arena=index;m.pattern=m.pattern.filter(a=>!['召卫','血祭','突袭'].includes(a))
   if(!m.pattern.length)m.pattern=['震地']
  }
 }
 const c=yardCenter(0)
 for(const [i,model] of [0,1,2].entries()){
  const p=atDir(c,[[7,1],[-6,5],[6,5]][i]),a=spawn(i,p.x,p.y)
  a.model=model;a.gen=8+i;a.name=['演武刀客','演武法师','演武道长'][i];a.lv=240
  a.trial=true;a.arena=0;a.hp=a.max=9999
 }
}
function layExhibits(){
 const c=yardCenter(runArea.round)
 drops=[];upgrade=null;hero.bag=[];hero.store=[];hero.unclaimed=[]
 for(const [i,[s,t,x,y]] of [[0,11,-5,3],[1,10,5,3],[4,9,-2,4],[16,8,2,4]].entries()){
  const e=item(s,t,23);e.source='演武借装 · 离场归还'
  if(i===3)e.ring=3
  const z=zones[arenas[runArea.round]]
  if(z.land>=4){e.realm=z.land;e.house=1}
  const p=freeSpot(atDir(c,[x,y]),null)
  drops.push({...p,e,t:time,beam:true,exhibit:true})
 }
}
function visitArena(i){
 if(!inYard())return
 stopAttack();auto=false;goal=null;aim=-1;events=[];hazards=[];fx=[]
 const r=runArea;r.round=(i+arenas.length)%arenas.length
 const z=zones[arenas[r.round]],c=yardCenter(r.round)
 r.title='演武 · '+z.name
 for(const m of mobs){
  m.stun=m.trap=m.slow=m.poison=m.red=m.lostAt=0;m.awake=m.returning=false;m.hp=m.max
  m.ready=m.cool=time+1;m.strike=-10;m.path=null
  relocate(m,m.home)
 }
 place(hero,c.x,c.y+3*CH);hero.mp=hero.mpMax
 for(const b of bots)if(b.ally){
  b.present=r.party
  if(!b.present){unclaim(b);continue}
  const p=atDir(c,[[-3,3],[0,6],[3,3]][b.id]);place(b,p.x,p.y);b.mp=b.mpMax
 }
 if(pet)relocate(pet,atDir(hero,[0,1]))
 field.theme=z.kind?z.theme:kinds[z.id];field.pattern=null;field.map=null
 terrainSeed++;layExhibits();closePanel()
 hud();log('【演武】'+z.name+' · '+lore[z.id][0],'#ffeaa9')
 log('全技能临时开放 · 走近试穿 · 仅场内有效','#95f8ff')
}
function trainingHit(o,src,poison){
 if(o.hp<=1)o.hp=o.max
 o.hp--;o.hurt=time+.13
 if(o.mob){o.awake=true;o.trap=0}
 if(src===hero)runArea.hits++
 label(o,poison?'毒 −1':'−1',poison?'#95ff56':o===hero?'#ff6962':src===hero?'#fff6ae':'#dbfbff')
 return 1
}
function yardPanel(){
 const r=runArea
 shell('万象演武场','全员不死 · 每击 1 点 · 全技能试用 · 试穿离场归还',`<div class="yardGrid scroll">${arenas.map((id,i)=>`<button id="fieldTrial${i}" class="pick ${r.round===i?'on':''}"><b>${zones[id].name}</b><small>${zones[id].boss}</small><small class="gray">${zones[id].adds.map((_,k)=>lore[id][k+1]).join(' · ')}</small></button>`).join('')}</div>
 <div class="foot">${btn('backHome','离场')+btn('tactics','试战印')+btn('soloDemo',r.party?'改为单练':'三职业助战')+btn('layLoot','重放光柱')+btn('nextDemo','下一场')+btn('duelDemo','挂机对练','primary')}</div>`)
 const box=document.querySelector('.yardGrid')
 box.scrollTop=Math.floor(r.round/4)*86
}
function practiceButton(id,i){
 if(id==='yard'){if(inYard())show('local');else if(runArea)note('请先退出当前历练');else enterYard();return true}
 if(!inYard())return false
 if(/^fieldTrial\d+$/.test(id)){visitArena(i);return true}
 switch(id){
  case 'home':case 'backHome':case 'pot3':leaveYard();break
  case 'nextDemo':visitArena(runArea.round+1);break
  case 'soloDemo':runArea.party=!runArea.party;visitArena(runArea.round);break
  case 'layLoot':layExhibits();closePanel();break
  case 'duelDemo':closePanel();stopAttack();auto=true;lockOn(mobs.find(m=>m.arena===runArea.round&&m.boss));break
  case 'gate':case 'quest':case 'team':case 'adventures':case 'activity':case 'menu':case 'targetTeam':case 'teamReturn':case 'lord':case 'map':case 'minimap':show('local');break
  case 'join':case 'findVolume':case 'role':case 'clearance':case 'fusion':case 'shop':case 'forge':case 'smith':case 'rename':case 'rec':case 'quickAuto':case 'recycleRules':case 'guard':case 'bounty':case 'lootRules':case 'store':case 'transfer':case 'scrap':case 'source':
   note('演武中只试招、试穿，点回城离场');break
  default:return false
 }
 return true
}

