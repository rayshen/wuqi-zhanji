const run=require('./simulation.cjs')
run(`
function panel(){}
function reopen(){hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
function prepare(j,k,level=300){
 fresh(j,level,10);hero.roaming=false
 Object.assign(tale(),{chapter:5,kings:[1,1],choices:[1,1,1]})
 Object.assign(voyage(),{step:k,picks:{4:0,10:j%2,16:j%2}})
}
function kill(m){hurt(m,1e7,hero,true)}
function winKing(){
 const r=runArea,m=r.boss
 kill(m);step(1);assert(r.frenzy)
 for(const o of r.units.filter(v=>v.hp&&v.keeper))kill(o)
 kill(m);assert(m.hp>0)
 for(let i=0;i<200&&!r.judgment;i++)step(1)
 assert(r.judgment)
 relocate(hero,m.king?atDir(r.judgment,[0,-1],4):r.judgment)
 for(let i=0;i<100&&r.judgment;i++)step(1)
 if(m.hp)kill(m)
 assert(!m.hp)
}
function fightImage(){
 const r=runArea,m=r.boss
 assert.equal(m.model,job)
 assert(m.look[0]!==hero.gear[0])
 for(const n of [2,3]){
  kill(m);step(1)
  assert.equal(livingImages().length,n)
  assert.equal(m.hp,Math.floor(m.max*(n===2?.6:.3)))
  assert.equal(hurt(m,1e7,hero,true),0)
  for(const a of livingImages())kill(a)
  assert(m.knot)
  kill(m)
  assert.equal(m.hp,Math.floor(m.max*(n===2?.45:.12)))
  for(let i=0;i<200&&!r.warning;i++)step(1)
  assert(r.warning)
  const dest=atDir(hero,[1,-1],3)
  assert(!r.warning.cells.some(a=>tiles(a,dest)===0))
  relocate(hero,dest)
  for(let i=0;i<100&&r.warning;i++)step(1)
  assert(!m.knot)
 }
 kill(m);assert(r.won);assert.equal(voyage().step,18)
}
prepare(0,0,199)
assert(!startRiver(0))
hero.lv=200;assert(!startRiver(1));assert(startRiver(0))
travel(0)
prepare(0,1)
assert(startRiver(1))
for(const m of runArea.units)kill(m)
function pickPost(i){const p=runArea.posts[i];relocate(hero,p);enterSite(p)}
pickPost(2);pickPost(0);assert.equal(runArea.progress,0)
for(const i of [2,1,0])pickPost(i)
assert(runArea.won);assert.equal(voyage().step,2)
travel(0);assert(startRiver(2))
kill(riverWatch(runArea.posts[0]))
for(let i=0;i<100;i++)pickPost(0)
assert.equal(runArea.units.length,4)
travel(0);prepare(2,5);assert(startRiver(5));step(880)
assert(runArea.failed);assert.equal(voyage().step,5)
travel(0);prepare(2,17,400);stars().mask=4095;assert(startRiver(17))
hero.known[6]=true;execute(6);step(130)
assert(hero.hide>time);assert(!runArea.warning&&runArea.boss.awake&&hero.hp===hero.max)
for(const j of [0,1,2]){
 prepare(j,11);assert(startRiver(11));assert.equal(runArea.boss.king,j%2);winKing()
 assert.equal(voyage().bridge,1);reopen();assert(startRiver(11))
 assert.equal(runArea.boss.king,1-j%2);winKing()
 assert(runArea.won);assert.equal(voyage().step,12)
 travel(0);voyage().step=13
 assert(!startRiver(13))
 for(let k=0;k<12;k++){
  travel(37+k)
  const p=point('letter')
  assert(p&&route(hero,p,1,false,true)?.length)
  assert(!takeLetter());navigate(p,p)
  for(let i=0;i<1000&&goal&&!view&&hero.hp;i++)step(1)
  assert.equal(view,'letter');assert(takeLetter());assert(!takeLetter())
  assert.equal(!!buySign(k),k%3===2);assert(!buySign(k));assert.equal(stars().dust,(k+1)%3)
  reopen();assert(letterKnown(k));travel(k+37);assert(!point('letter'));travel(0)
  assert(!startRiver(13));if(k===11){hero.lv=400;assert.equal(signsKnown(),4);assert(!startRiver(13));for(let q=0;q<12;q++)if(q%3!==2)giveSign(q);assert(startRiver(13))}
 }
 travel(0);voyage().step=17;hero.rules.floor=12
 hero.bag=Array.from({length:gearCapacity()},()=>item(3,0,1));hero.store=Array.from({length:cap},()=>item(7,0,1))
 assert(startRiver(17));fightImage()
 reopen();assert.equal(hero.unclaimed.length,1);assert(hero.unclaimed[0].lock&&hero.unclaimed[0].tide===2)
 const stones=hero.journey.stones
 assert(startRiver(17));fightImage();travel(0)
 assert.equal(hero.unclaimed.length,1);assert.equal(hero.journey.stones,stones)
 chooseVerdict(1);assert.equal(tale().chapter,5);ascent().future=true;chooseVerdict(1);assert.equal(tale().chapter,6)
 persist();reopen()
 assert.equal(voyage().step,18)
 assert.equal(hero.journey.stones,stones+3)
 chooseVerdict(0);reopen()
 assert.equal(tale().ending,1);assert.equal(tale().chapter,6);assert.equal(hero.journey.stones,stones+3)
 console.log('bridge resume, 12 lamps, split locks, full bag, replay and verdict persistence passed',j)
}
`)
