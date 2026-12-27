const run=require('./simulation.cjs')
run(`
function practiceLine(j,range=4){
 reset();fresh(j,260,8);hero.roaming=false;travel(30,2)
 for(const a of [...mobs,...bots]){unclaim(a);a.present=false}
 mobs=[];hero.bossAt[30]=Date.now()+200000
 relocate(hero,field.boss);hero.accuracy=1
 for(const i of manuals[j])hero.known[i]=true
 const b=bots[1]
 b.present=true;b.grace=0;b.ally=false;b.hp=b.max=80000;b.stun=b.ready=time+60
 relocate(b,atDir(hero,[1,0],range))
 return b
}
const hit=hurt
let hits=0
hurt=(o,n,src,...a)=>{
 const d=hit(o,n,src,...a)
 if(d&&o.bot&&src===hero)hits++
 return d
}
for(const [j,i,n] of [[2,1,5],[2,0,1],[1,3,8],[1,0,1]])for(const mode of ['stand','strafe','clear']){
 const b=practiceLine(j),origin=square(hero)
 pk=true;hero.poisonMode=2;hits=0
 lockOn(b,false);request(i);step(2)
 assert(!attacking&&target===b)
 if(mode==='strafe'){move={x:0,y:1,dir:4};step(5);move={x:0,y:0}}
 if(mode==='clear')stopAttack()
 step(260)
 assert.equal(hits,mode==='clear'?0:n)
 if(mode==='stand')assert.equal(tiles(hero,origin),0)
}
for(const action of ['inspect','read','trap','wrongSide','hold','peace','cancel','attack']){
 const b=practiceLine(action==='wrongSide'?1:2,2)
 summonPet();relocate(pet,atDir(b,[1,0]));pk=true;lockOn(b,false)
 if(action==='read')request(10)
 if(action==='trap')request(11)
 if(action==='wrongSide'){aim=3;aimAt(atDir(hero,[-1,0],4))}
 if(['attack','hold','peace','cancel'].includes(action)){
  toggleAuto();step(1)
  if(action==='hold')pet.hold=true
  if(action==='peace'){pk=false;stopAttack()}
  if(action==='cancel')toggleAuto()
 }
 step(7)
 assert.equal(b.hp<b.max,action==='attack',action)
}
for(const [j,i] of [[1,12],[2,2],[0,6]]){
 practiceLine(j);hero.stun=time+1
 const mp=hero.mp;request(i);assert.equal(hero.mp,mp)
}
for(const dir of dirs){
 practiceLine(0);const start=square(hero)
 for(const b of bots){unclaim(b);b.present=false}
 face(hero,atDir(hero,dir));request(3)
 assert.equal(tiles(hero,atDir(start,dir,4)),0)
}
for(let i=0;i<3;i++){
 const victim=practiceLine(0)
 unclaim(victim);victim.present=false
 const origin=square(hero),spawnAt=d=>{
  const p=atDir(hero,d),m=spawn(0,p.x,p.y)
  m.stun=time+5;m.max=m.hp=40000
  return m
 }
 const m=spawnAt(i===2?[2,0]:[1,0]),flank=spawnAt([1,1])
 hero.autoSword=[i===0,i===1,i===2]
 move={x:-1,y:0,dir:6};lockOn(m,false);request(-1);step(1)
 assert(!attacking&&cd[[1,0,2][i]]>time&&tiles(hero,origin)===0)
 move={x:0,y:0};step(6)
 assert(m.hp<m.max&&(i!==1||flank.hp<flank.max))
}
for(const mp of [3,21,22,23,24,25]){
 const b=practiceLine(0)
 unclaim(b);b.present=false
 const p=atDir(hero,[1,0],2),m=spawn(0,p.x,p.y)
 m.stun=time+1;m.max=m.hp=40000
 hero.mp=mp;hero.pref.potion=false;move={x:-1,y:0,dir:6}
 lockOn(m,false);request(-1);step(1);move={x:0,y:0};step(5)
 assert(m.hp<m.max&&cd[2]>time)
 assert.equal(cd[1]>time,mp>=25)
}
// Interrupt the initial wind-up, without cancelling projectiles already fired.
for(const [j,i] of [[0,6],[1,12],[1,0],[2,11],[0,-1]]){
 const b=practiceLine(j)
 unclaim(b);b.present=false
 const z=zones.find(z=>z.adds?.includes('moth'))
 const p=atDir(hero,[1,0],i===0?3:1)
 const m=spawn(z.adds.indexOf('moth'),p.x,p.y,false,false,false,z)
 m.max=m.hp=40000;hero.lastDamage=0;lockOn(m,false);step(1)
 if(i>=0)request(i)
 step(11);assert.equal(hero.lastDamage>0,i===-1)
 if(i===6){
  const until=m.stun
  pushUnit(m,[1,0],2)
  assert.equal(m.stun,until)
 }
}
console.log('Manual casts, moving effects, pet PvP consent and cancellation, stun, eight charge directions passed')
`)
