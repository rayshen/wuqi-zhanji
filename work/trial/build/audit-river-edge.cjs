const run=require("../simulation.cjs"),fs=require("fs")
eval(fs.readFileSync('build/audit-river-balance.cjs','utf8').split('for(const k of (process')[0].slice(fs.readFileSync('build/audit-river-balance.cjs','utf8').indexOf("run(`")))
run(`
function load(){ hero=null;saves=JSON.parse(storage[saveKey]);start(job) }
function testZero(){
 mock(0,2,10)
 const p=runArea.posts[0]
 hurt(riverWatch(p),1e7,hero,true)
 relocate(hero,p)
 for(let i=0;i<25;i++) enterSite(p)
 console.log('Mirror decoy total',runArea.units.length,runArea.units.filter(a=>a.hp&&a.name==='镜里纸人').length)
}
function testCheckpoint(j,br){
 mock(j,11,10,br)
 const r=runArea
 assert.equal(r.boss.king,br)
 hurt(r.boss,1e6,hero,true);step(1)
 for(const m of r.units)if(m.keeper)hurt(m,1e6,hero,true)
 hurt(r.boss,1e6,hero,true)
 assert(r.boss.hp>0)
 r.broken=true
 hurt(r.boss,1e6,hero,true)
 assert.equal(r.boss.king,1-br);assert.equal(r.progress,1);assert.equal(voyage().step,11)
 load();assert.equal(voyage().bridge,1);assert(startRiver(11));assert.equal(runArea.boss.king,1-br)
 const old=hero.journey.stones
 console.log('second king',act())
 assert(runArea.won)
 load()
 assert.equal(voyage().step,12)
 const delta=hero.journey.stones-old
 assert.equal(delta,4)
 assert(startRiver(11));assert.equal(runArea.boss.king,br);assert(runArea.repeat);console.log('repeat kings',act())
 assert(runArea.won);load();assert.equal(hero.journey.stones-old,delta)
}
function testFinal(j,br){
 mock(j,17,10,br)
 hero.bag=Array.from({length:60},()=>item(5,2))
 hero.store=Array.from({length:60},()=>item(5,2))
 hero.pref.pickup=false;hero.pref.recycle=true;hero.rules.floor=12
 const old=hero.journey.stones
 console.log('final',act())
 assert(runArea.won)
 load()
 assert.equal(hero.unclaimed.length,1);assert.equal(voyage().step,18);assert.equal(hero.journey.stones-old,8)
 console.log(hero.unclaimed[0])
 assert(startRiver(17));console.log('repeat final',act())
 assert(runArea.won);load();assert.equal(hero.unclaimed.length,1)
 assert.equal(hero.journey.stones-old,8)
 chooseVerdict(br);assert.equal(hero.journey.stones-old,11);load()
 assert.equal(tale().chapter,6);assert.equal(voyage().step,18);assert(!voyage().legacy)
 assert.equal(hero.journey.stones-old,11)
 delete tale().river;persist();load()
 assert.equal(voyage().town,br);assert.equal(voyage().step,0);assert.equal(tale().chapter,5);assert.equal(tale().ending,br)
 voyage().step=18;chooseVerdict(1-br);persist();load()
 assert.equal(hero.journey.stones-old,11);assert.equal(voyage().town,br)
}
testZero()
for(let j=0;j<3;j++)for(const br of [0,1]){testCheckpoint(j,br);testFinal(j,br)}
`)
