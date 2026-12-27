const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let storage={},now=1e6,seed=65
const c={
 console,assert,Math:Object.create(Math),
 localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
 Date:{now:()=>now},advance:ms=>now+=ms,
 note:()=>{},hud:()=>{},cue:()=>{}
}
c.Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const run=s=>vm.runInNewContext(s,c)
run(['data','game','actions','combat'].map(n=>fs.readFileSync(__dirname+'/web/'+n+'.js','utf8')).join('\n'))
run(`
function show(x){view=x}
function closePanel(){view=null}
function step(n){for(let i=0;i<n;i++){advance(50);update(.05)}}
function kit(t){
 hero.gear=fullGear(t);statLine(hero);hero.hp=hero.max
}
function checkStats(){
 for(const key of ['hp','mp','lv','gold','xp','atk','armor','power','x','y'])assert.ok(Number.isFinite(hero[key]),key)
 assert.ok(hero.hp>=0&&hero.hp<=hero.max&&hero.lv<=300&&hero.bag.length<=60)
}
for(let j=0;j<3;j++){
 start(j)
 assert.equal(hero.lv,80)
 const b=bots[0]
 duel(b);assert.ok(!b.enemy&&!pk)
 join(b);assert.ok(b.ally);travel(1);duel(b);assert.ok(!pk)
 join(b);assert.ok(!b.ally)
 mobs=[];step(15);assert.ok(!b.enemy)
 let old=b.gear.slice()
 kit(5);duel(b);assert.ok(!b.enemy)
 for(let i=0;i<200&&b.hp;i++){step(1);if(i===90)request(0)}
 assert.equal(b.hp,0);assert.equal(hero.pkKills,1)
 let missing=old.find(e=>!b.gear.includes(e))
 assert.ok(drops.find(d=>d.e===missing&&d.owner===b.name))
 assert.equal(b.gear.filter(Boolean).length,17)
 travel(0);assert.ok(hero.bag.includes(missing))
 console.log('PK and drops',jobs[j],titleOf(missing))
 for(let id=1;id<=20;id++){
  hero.lv=300;kit(11);travel(id)
  const boss=mobs.find(m=>m.boss)
  assert.equal(boss.name,zone.boss)
  assert.equal(mobs.length,id===11?6:id===17?9:id===20?13:16)
  assert.ok(mobs.every(m=>Number.isInteger(m.model)||!!artRows[m.model]))
  for(let i=0;i<zone.pattern.length;i++){bossCast(boss,hero);step(35);hero.hp=hero.max}
  cd=[0,0,0,0];auto=true;lockOn(boss)
  for(let i=0;i<900&&boss.hp&&hero.hp;i++){step(1)}
  assert.equal(boss.hp,0,'boss '+id+' vs '+jobs[j])
  assert.ok(quest().big);checkStats()
  if(id===20){
   assert.equal(hero.best,1);assert.ok(hero.cleared)
   const old=hero.atk;descend(0)
   assert.equal(hero.depth,2);assert.ok(hero.atk>old)
   assert.ok(mobs.find(m=>m.boss)?.hp>0)
   travel(0);assert.equal(hero.depth,1);assert.equal(hero.atk,old)
  }
  hero.bag=[];drops=[]
 }
 console.log(jobs[j],'cleared 20 zones')
}
start(0);hero.gear=fullGear(4);statLine(hero)
let lock={...item(0,0),lock:true},rare=item(1,2,23),improve=item(2,6),junk=item(4,1),plus={...item(4,1),plus:1}
hero.bag=[lock,rare,improve,junk,plus];recycle()
assert.deepEqual(hero.bag,[lock,rare,improve,plus])
equip(improve);assert.ok(hero.gear.includes(improve));assert.ok(!hero.bag.includes(improve))
let f=hero.gear[0],initial=hero.atk;hero.gold=1e6;hero.frags=500
for(let i=0;i<10;i++)forge(f)
assert.equal(f.plus,9);assert.ok(hero.atk>initial)
persist();start(1);start(0);assert.equal(hero.gear[0].plus,9)
console.log('Gear limits, protection, role saves passed')
`)
if(process.argv.includes('--progress'))run(`
for(const j of [0,1,2]){
 hero=null;saves={};start(j);let deaths=0
 join(bots[0]);join(bots[1])
 for(let id=1;id<=20;id++){
  travel(id);auto=true
  for(let i=0;i<6600;i++){
   step(1)
   if(i%10===0){
    if(upgrade)equip(upgrade)
    if(hero.bag.length>42){recycle();hero.bag=hero.bag.filter(better)}
    if(hero.pots[0]<5&&hero.gold>160){hero.pots[0]+=10;hero.gold-=160}
    if(!hero.hp){deaths++;travel(id);auto=true}
    let q=quest()
    if(hero.cleared){descend(0);auto=true}
    if(!q.claim&&q.small>=5&&q.big)claim(id)
    if(q.claim&&hero.lv>=(zones[id+1]?.lv-3||300))break
   }
  }
  console.log(jobs[j],id,'LV',hero.lv,'ATK',hero.atk,'HP',hero.max,'boss',quest().big,'deaths',deaths,'time',Math.floor(time))
  assert.ok(quest(id).big>=1)
 }
 assert.equal(hero.lv,300)
}
`)
