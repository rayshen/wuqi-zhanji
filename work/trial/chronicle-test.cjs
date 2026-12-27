const run=require("./simulation.cjs")
for(const file of ['chronicle-ui','river-ui'])run(require('node:fs').readFileSync('web/'+file+'.js','utf8'))
run(`
function panel(){}
const reloadTale=()=>{hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
function solveCase(n,c=0){
 assert(beginTale(n))
 const r=runArea
 if(n<3){
   const p=field.points[c]
   for(const m of r.units.slice())if(Math.abs(tx(m.home)-tx(p))<=4)hurt(m,1e6,hero,true)
   relocate(hero,p);enterSite(p)
   assert.equal(r.choice,c)
 }
 hurt(r.boss,1e7,hero,true)
 if(n>=3){
  assert(r.boss.hp>0);step(1);assert(r.frenzy)
  for(const m of r.units.filter(m=>m.keeper))hurt(m,1e7,hero,true)
  hurt(r.boss,1e7,hero,true)
 }
 assert(r.won)
 step(21);assert.equal(view,'local')
 taleButton('storyReturn',0);assert.equal(view,'chronicle');closePanel()
 reloadTale()
}
for(let j=0;j<3;j++){
 fresh(j,300,11)
 taleButton('story',0);taleButton('signOath',0);assert.equal(tale().chapter,1)
 assert(!beginTale(1));assert(!beginTale(3));assert(!beginTale(4,true))
 solveCase(0,1);solveCase(0,1)
 assert.equal(hero.journey.stones,1);assert.equal(hero.frags,6)
 solveCase(1,1);solveCase(2,1)
 assert.equal(tale().chapter,4);assert.equal(hero.journey.stones,3)
 hero.rules.floor=12;hero.pref.recycle=true
 hero.bag=Array.from({length:gearCapacity()},()=>item(3,0,1));hero.store=Array.from({length:60},()=>item(7,0,1))
 solveCase(4);solveCase(3)
 assert.equal(tale().chapter,5);assert.equal(hero.journey.stones,5)
 assert.equal(hero.unclaimed.length,2)
 assert.equal(hero.unclaimed.map(e=>e.crown).join(','),'1,0')
 assert.equal(hero.unclaimed.map(e=>e.t).join(','),'10,10')
 solveCase(4)
 assert.equal(hero.journey.stones,5);assert.equal(hero.unclaimed.length,2)
 chooseVerdict(2);assert.equal(tale().chapter,5)
 solveCase(0);solveCase(1)
 assert(trueEnding());assert.equal(hero.journey.stones,7)
 chooseVerdict(j);assert.equal(tale().chapter,5)
 voyage().step=journeyLine.length;chooseVerdict(j);assert.equal(tale().chapter,5);ascent().future=true
 chooseVerdict(j);assert.equal(tale().chapter,6);assert.equal(tale().ending,j);assert.equal(hero.journey.stones,10)
 chooseVerdict((j+1)%3);assert.equal(tale().ending,j);assert.equal(hero.journey.stones,10)
 start((j+1)%3);assert.equal(tale().chapter,0)
 start(j);assert.equal(tale().ending,j);assert.equal(hero.journey.stones,10)
 advance(180001);solveCase(3);assert.equal(hero.unclaimed.length,3);assert.equal(hero.journey.stones,11)
 console.log('chapter, cooldown, idempotence, choices, archive, multi-slot',j,'passed')
}
`)
