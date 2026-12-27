const run=require('./simulation.cjs')
run(`
function hasNumbers(){for(const key of ['hp','mp','lv','gold','xp','atk','armor','power','x','y'])assert.ok(Number.isFinite(hero[key]),key)}
function isolated(j=0){
 hero=null;saves={};start(j);travel(1,2)
 for(const a of [...mobs,...bots])unclaim(a)
 mobs=[];bots.forEach(b=>b.present=false);relocate(hero,cellAt(15,16));hero.lv=90;kit(1);hero.accuracy=1;for(const i of manuals[j])hero.known[i]=true;hero.bossAt[1]=Date.now()+1000000
}
function dummy(x,y){
 const p=atDir(hero,[x,y]),a=spawn(0,p.x,p.y)
 a.hp=a.max=100000;a.stun=time+100;a.armor=0;a.def=a.res=0;return a
}
start(0)
assert.equal(hero.lv,80);assert.equal(hero.gold,1200)
assert.deepEqual(hero.pots,[60,50,18,150,50,50])
assert.deepEqual(skillSets.map(s=>s.length),[9,17,16])
assert(manuals[0].every(i=>!hasSpell(i)))
hero.gold=77777;hero.gear[0].plus=3;hero.gear[0].lock=true;hero.pref.simple=true
persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.gold,77777);assert.equal(hero.gear[0].plus,3);assert(hero.gear[0].lock&&hero.pref.simple)
console.log('Fresh character, save and reload, 42 skills')
let paths=0;hero.lv=400;stars().mask=4095
for(let n=1;n<zones.length;n++)for(let l=0;l<(n===1?4:3);l++){
 travel(n,l)
 assert.equal(layer,l)
 if(!l)assert.ok(W>=5000&&H>=3150&&mobs.filter(m=>m.boss).length===Number(!!wildType(n)))
 for(const p of [...field.points,...(field.rooms||[]),...mobs.map(a=>a.home)]){
  assert.ok(openAt(tx(p),ty(p)),[n,l,coords(p)].join('/'))
  if(p.name||mobs.some(m=>m.boss&&m.home===p)){
   assert.ok(route(hero,p,0,false,true),'no path '+n+' '+l+' '+p.name);paths++
  }
 }
 const all=[hero,...mobs,...bots.filter(b=>b.present&&b.hp)]
 assert.equal(new Set(all.map(keyOf)).size,all.length)
 const spot=square(field.entry);travel(n,l);assert.equal(tiles(spot,field.entry),0)
}
console.log('163 areas, reachable targets',paths)
for(const d of dirs){
 isolated()
 const a=dummy(...d),b=dummy(...d.map(x=>2*x)),c=dummy(...d.map(x=>3*x)),side=dummy(d[0]*2+(d[0]?-Math.sign(d[0]):1),d[1]*2+(d[1]?0:1))
 assert.equal(second(hero,b),true)
 execute(2,b);step(5)
 assert.ok(a.hp<a.max&&b.hp<b.max&&c.hp===c.max&&side.hp===side.max)
}
isolated()
let a=dummy(2,1);assert.ok(!second(hero,a));a=dummy(2,0)
field.floor[keyOf(atDir(hero,[1,0]))]=0
assert.ok(!second(hero,a));execute(2,a);step(6);assert.equal(a.hp,a.max)
isolated()
let m=dummy(1,0),flank=dummy(1,1),rear=dummy(-1,0)
hero.accuracy=1
execute(0,m);step(5);assert.ok(m.hp<m.max&&flank.hp<flank.max&&rear.hp===rear.max)
execute(1);let hp=m.hp;step(141);assert.equal(m.hp,hp);execute(-1,m);step(6);assert.ok(m.hp<hp&&hero.fire===0&&canCast(1));hp=m.hp;step(40);assert.equal(m.hp,hp)
assert.ok(!stepTo(hero,[1,0],250))
isolated();m=dummy(2,0);lockOn(m);step(6);assert.ok(m.hp<m.max&&hero.fire>time&&tiles(hero,m)===2)
console.log('collision, 8 directions, line of sight, flanks, charged strike, auto stab passed')
for(let j=0;j<3;j++)for(let i=0;i<skillSets[j].length;i++){
 isolated(j);hero.known[i]=true
 if(isPassive(i))continue
 const a=dummy(1,0)
 if(j===1&&i===6)a.model='spider'
 lockOn(a,false)
 if(j===1&&i===8){request(i);assert.equal(cd[i],0);travel(1)}
 request(i);step(8)
 assert.ok(cd[i]>0,'cast failed '+skillSets[j][i][0]);hasNumbers()
}
isolated(2)
a=dummy(2,0);execute(1,a);step(24);execute(1,a)
assert.ok(a.red>time&&a.poison>time);hp=a.hp;step(51);assert.ok(a.hp<hp&&fx.some(f=>f.str?.startsWith('毒')))
hero.hp-=200;hero.drain=.1;hp=hero.hp;hurt(a,100,hero);assert.ok(hero.hp>hp&&fx.some(f=>f.str?.includes('吸血')))
console.log('all active skills cast, both poisons, drain, feedback passed')
`)
run(`
for(let j=0;j<3;j++){
 isolated(j)
 const b=bots[0]
 b.present=true;b.home=cellAt(17,16);relocate(b,b.home);kit(7)
 lockOn(b,false);step(5)
 assert.ok(!attacking&&!b.enemy)
 join(b);duel(b);assert.ok(!pk&&b.ally);join(b)
 const old=b.gear.slice()
 duel(b);assert.ok(!b.enemy)
 for(let i=0;i<1000&&b.hp;i++){
  if(j&&i%30===0)request(0)
  step(1)
 }
 assert.ok(!b.hp&&hero.pkKills===1,'duel '+jobs[j])
 assert.ok(drops.some(d=>d.e===old.find(e=>!b.gear.includes(e))))
 step(10)
 assert.ok(hero.bag.includes(old.find(e=>!b.gear.includes(e))))
 travel(0);assert.equal(b.gear.filter(Boolean).length,17)
 assert.ok(hero.bag.some(e=>e.origin===b.model))
}
console.log('PK requires damage, allies protected, opponent equipment drops')
isolated()
const junk=item(4,0),rare=item(1,2,22),lock={...item(0,0),lock:true},ring={...item(16,0),ring:1},plus={...item(4,0),plus:1}
hero.bag=[junk,rare,lock,ring,plus];recycle();assert.deepEqual(hero.bag,[rare,lock,ring,plus])
hero.gear[0].luck=6
hero.gear[16]=Object.assign(item(16,1),{ring:5});statLine(hero)
assert.equal(hero.luck,9)
for(let i=0;i<30;i++)assert.equal(rollStat(hero),hero.atk)
hero.gear[16]=null;hero.gear[0].luck=0;statLine(hero)
const rolls=Array.from({length:150},()=>rollStat(hero))
assert.ok(Math.min(...rolls)>=hero.stats[0][0]&&Math.max(...rolls)<=hero.stats[0][1]&&new Set(rolls).size>5)
hero.frags=1000;hero.gold=1e6;for(let i=0;i<10;i++)forge(hero.gear[0]);assert.equal(hero.gear[0].plus,9)
persist();start(1);start(0);assert.equal(hero.gear[0].plus,9)
console.log('recycle safeguards, forging, luck 9 and stat intervals')
hero.lv=300;kit(11);hero.bossAt={};travel(1)
const dig=mobs.find(a=>a.digger)
relocate(hero,atDir(dig,[1,0]));hurt(dig,dig.hp*10,hero);assert.ok(point('hole'))
enterSite(point('hole'));assert.equal(view,'passage');crossPassage();assert.equal(layer,3)
const king=mobs.find(a=>a.elite)
relocate(hero,atDir(king,[1,0]));hurt(king,king.hp*10,hero);assert.ok(hero.pages>=5&&drops.some(d=>d.e.ring===0))
study(1);assert.equal(hero.mastery[1],1)
const exit=point('out');relocate(hero,exit);enterSite(exit);crossPassage();assert.equal(layer,0)
const camp=point('camp');navigate(camp,camp)
for(let n=0;n<2000&&goal;n++)step(1)
assert.ok(nearShop()&&view==='shop','camp '+coords(hero))
closePanel()
const gate=point('hall');navigate(gate,gate)
for(let n=0;n<3000&&goal;n++)step(1)
assert.equal(view,'passage');crossPassage();assert.equal(layer,2)
assert.ok(mobs.some(m=>m.boss))
console.log('burrow, elite, study, return, travel to supply camp and boss chamber')
`)
if(process.argv.includes('--combat'))run(require('./battle-controls.cjs')+`
for(let j=0;j<3;j++){
 let result=[]
 for(let n=1;n<zones.length;n++){
  isolated(j);hero.lv=n>=50?400:zones[n].lv;kit(Math.max(0,zones[n].t-1));hero.bossAt={};hero.pots=[50,50,3,300,100,100]
  stars().mask=4095;if(n>34&&zones[n].kind==='vault')hero.seals[n]=Date.now()+300000;travel(n,2);const boss=mobs.find(m=>m.boss)
  auto=true;lockOn(boss)
  for(let i=0;i<1800&&hero.hp&&boss.hp;i++)step(1)
  hasNumbers()
  result.push(!hero.hp?'D'+Math.round(100*boss.hp/boss.max):boss.hp?'T':Math.round(time))
 }
 console.log('solo / prev tier',jobs[j],result.join(' '))
}
for(let j=0;j<3;j++){
 for(let n=1;n<zones.length;n++){
  isolated(j);hero.lv=n>=50?400:300;kit(11);if(n>=45){for(const e of hero.gear){e.realm=zones[n].land;e.house=1}statLine(hero);hero.hp=hero.max}hero.bossAt={};hero.pots=[80,80,3,500,100,100];join(bots[1]);join(bots[2])
  stars().mask=4095;if(n>34&&zones[n].kind==='vault')hero.seals[n]=Date.now()+300000;travel(n,2);let boss=mobs.find(m=>m.boss)
  assert.ok(boss&&boss.name===zone.boss)
  auto=true;lockOn(boss)
  // The final regular regions telegraph attacks that punish standing still.
  // Clear the same rooms with legal movement. The solo probe above still
  // measures unattended play, including losses.
  for(let i=0;i<3600&&boss.hp&&hero.hp;i++){
   if(boss.frontier)avoid(boss.covered?nearest(shadesAlive(boss)):boss)
   step(1)
  }
  hasNumbers()
  assert.equal(boss.hp,0,'boss '+n+' vs '+jobs[j]+' hp '+hero.hp+' time '+time)
  assert.ok(quest().big>0)
  if(n===20){assert.ok(hero.cleared);descend(0);assert.equal(hero.depth,2);assert.ok(mobs.some(a=>a.boss));travel(0);assert.equal(hero.depth,1)}
 }
 console.log(jobs[j],'cleared 54 boss chambers with party, full gear, sidesteps in lands 4-5')
}
`)
run(`
isolated(1)
hero.hp-=100
const p=atDir(hero,[2,0])
aim=3;aimAt(p);assert.equal(aim,-1);assert.equal(attacking,false)
step(4);assert.equal(fx.filter(f=>f.type==='fire').length,5)
let entrant=dummy(4,0)
const before=entrant.hp
step(8);assert.equal(entrant.hp,before)
relocate(entrant,p);step(15);assert.ok(entrant.hp<before)
isolated(2)
summonPet('guard');const previous=pet
summonPet();assert.ok(!Array.from(field.taken.values()).includes(previous));assert.ok(pet.hp&&pet.model==='pet')
hero.hp=hero.max-100
const ally=bots[0];ally.present=true;ally.hp=ally.max-150;ally.ally=true;relocate(ally,atDir(hero,[1,0]))
const h0=hero.hp
execute(2,ally);assert.equal(hero.hp,h0);assert.ok(ally.hp>ally.max-150)
execute(12);assert.ok(hero.hp>h0)
isolated()
const bot=dummy(2,0)
hero.autoSword=[false,false,false]
lockOn(bot);step(6)
assert.ok(tiles(bot,hero)===1&&!hero.fire&&cd[0]===0&&cd[2]===0)
hero.gear[16]=Object.assign(item(16,2),{ring:1});statLine(hero)
let mp=hero.mp;let startHP=hero.hp
hurt(hero,100,bot,true);assert.equal(hero.mp,mp-30);assert.equal(hero.hp,startHP-70)
hero.gear[16].ring=2;hurt(hero,99999,bot,true)
assert.ok(hero.ringReady>time&&hero.hp===Math.ceil(hero.max/2))
hero.bag=Array.from({length:gearCapacity()},()=>item(0,1));hero.store=Array.from({length:cap},()=>item(0,1))
dropAt(bot,Object.assign(item(16,1,20),{ring:5}),0,1)
travel(0);assert.equal(hero.unclaimed.length,1)
persist();start(0);assert.equal(hero.unclaimed.length,1)
hero.bag.pop();travel(1);assert.ok(hero.bag.some(e=>e.ring===5))
console.log('ground targeting, pet replacement, single and party healing, automation off, rings, pending drops passed')
`)
