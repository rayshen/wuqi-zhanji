const run=require("./simulation.cjs")
run(`
function reload(){hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
function solve(n,choice=0){
 assert(beginTale(n))
 const r=runArea,p=field.points[choice]
 for(const m of r.units.slice())if(Math.abs(tx(m.home)-tx(p))<=4)hurt(m,1e6,hero,true)
 relocate(hero,p);enterSite(p)
 hurt(r.boss,1e7,hero,true);assert(r.won);step(21);assert.equal(view,'local')
 travel(0);reload()
}
for(let j=0;j<3;j++){
 fresh(j,80,5);tale().chapter=1;setDefaultMarks(3)
 for(let n=0;n<3;n++){
   const level=inquiryLevel[n];hero.lv=level-1;assert(!beginTale(n))
   hero.lv=level
   hero.xp=0;solve(n);assert.equal(hero.xp,1200);solve(n);assert.equal(hero.xp,1200);solve(n,1);assert.equal(hero.xp,1200)
 }
 assert.equal(tale().chapter,4);assert.equal(hero.journey.stones,6)
 hero.lv=199;assert(!beginTale(3));assert(!beginTale(4))
 hero.lv=200;assert(beginTale(3));travel(0)
 hero.bag=Array.from({length:gearCapacity()},()=>item(1,0));hero.store=Array.from({length:60},()=>item(5,0))
 hero.pref.recycle=true;hero.rules.floor=12
 const solveOracle=k=>{
  startOracle(k);const r=runArea;hurt(r.boss,1e7,hero,true)
  assert.equal(r.boss.hp,Math.floor(r.boss.max*.25));breakOracle();hurt(r.boss,1e7,hero,true)
  assert(r.done&&r.won);assert.equal(view,'oracleField')
  reload()
 }
 for(let i=0;i<5;i++){solveOracle(i);solveOracle(i)}
 assert.equal(hero.journey.stones,21);assert.equal(stars().won,31);assert.equal(stars().dust,0);assert.equal(hero.pendingGoods.dust,3)
 hero.bag.splice(-Object.keys(hero.pendingGoods).length);persist();assert.equal(stars().dust,3)
 assert.equal(hero.unclaimed.length,5);assert(hero.unclaimed.every(e=>e.lock&&e.tide!=null&&!canMelt(e)&&!safeScrap(e)))
 advance(180001);solveOracle(3)
 assert.equal(hero.unclaimed.length,6);assert.equal(hero.journey.stones,23);assert.equal(stars().dust,3)
 start((j+1)%3);assert.equal(stars().won,0);start(j);assert.equal(stars().won,31)
 console.log('chapter level gates, fixed first-clear XP, repeat, oracle cap/full inventories/reload/cooldown',j,'passed')
}
`)
