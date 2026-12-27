const run=require("../simulation.cjs"),fs=require("fs")
eval(fs.readFileSync('build/audit-river-balance.cjs','utf8').split('for(const k of (process')[0].slice(fs.readFileSync('build/audit-river-balance.cjs','utf8').indexOf("run(`")))
run(`
function load(){ hero=null;saves=JSON.parse(storage[saveKey]);start(job) }
function solveOlder(k,p){
 const lv=inquiryLevel[k]
 if(hero.lv<lv)grantLevels(lv-hero.lv)
 if(k>0){kit([0,2,4,6,6][k]);hero.known[manuals[job][0]]=true}
 assert(beginTale(k));taleTarget(p)
 const r=runArea
 for(let i=0;i<2200&&!view&&hero.hp&&!r.won;i++){
  if(i%12===0&&!goal&&(!auto||!target?.hp||r.units.some(t=>t.keeper&&t.hp)&&target?.king!=null))taleTarget(p)
  step(1)
 }
 console.log('old',job,k,hero.lv,hero.hp,r.won,time.toFixed(1),r.boss?.hp)
 if(!r.won)throw Error('blocked '+k)
 travel(0);load()
}
function play(j){
 hero=null;saves={};start(j)
 tale().chapter=1;setDefaultMarks(3)
 for(const k of [0,1,2,3,4])solveOlder(k,(k+j)%2)
 assert.equal(voyage().step,0);assert.equal(tale().chapter,5)
 const v=[]
 for(const [k,c] of journeyLine.entries()){
  if(k===13){
   assert(!startRiver(k));assert.equal(signsKnown(),0)
   for(let i=0;i<12;i++){
    travel(37+i)
    const p=point('letter')
    navigate(p,p)
    for(let count=0;count<900&&hero.hp&&goal&&!view;count++)step(1)
    if(view!=='letter')throw Error('no letter in '+zone.id)
    assert(takeLetter());assert(buySign(i));travel(0);load()
   }
  }
  const z=zones[c.id]
  if(hero.lv<z.lv){
   assert(!startRiver(k))
   grantLevels(z.lv-hero.lv)
  }
  kit(z.t-1)
  hero.pots=[40,35,0,150,45,45]
  let won=false
  for(let attempt=0;attempt<3&&!won;attempt++){
   assert(startRiver(k))
   const out=act();console.log('direct',out)
   won=runArea.won
   travel(0);load()
  }
  if(!won)throw Error('blocked '+k)
  assert.equal(voyage().step,k+1)
  assert(!startRiver(k+2))
  if(k<17){chooseVerdict(0);assert.equal(tale().chapter,5)}
 }
 assert.equal(hero.lv,300)
 assert.equal(voyage().letters,4095)
 assert.equal(hero.bag.filter(e=>e.realm===5).length,1)
 chooseVerdict(2);assert.equal(tale().chapter,5)
 solveOlder(0,1-j%2);solveOlder(1,j%2)
 chooseVerdict(2);load();assert.equal(tale().chapter,6)
 console.log('PASS',j,hero.lv,tale().ending,voyage().step)
}
`)
for(const j of [0,1,2])try{run('play('+j+')')}catch(e){console.error(e.stack)}

