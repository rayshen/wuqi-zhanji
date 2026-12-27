const run=require('./simulation.cjs')
run(`
function assault(m){
 if(!m||!m.hp)return
 relocate(hero,atDir(m,[1,0]))
 hurt(m,10000000,hero,true)
}
function touch(i){
 const p=fairAt(i);relocate(hero,p);enterSite(p)
}
for(let j=0;j<3;j++)for(let difficulty=0;difficulty<3;difficulty++){
 for(let i=0;i<contracts.length;i++){
  fresh(j,190,7);beginFair(i,difficulty)
  const r=runArea
  for(const p of r.posts.concat(mobs))assert.ok(route(hero,p,1,false,true),r.title+' '+p.name)
  switch(fairMode()){
   case 'escort':
    r.follow=true
    for(let g=0;g<500&&!r.result;g++){step(2);r.units.filter(a=>a.hp).forEach(assault)}
    break
   case 'mine':touch(4);assert.ok(!r.result);for(let i=0;i<=4;i++)touch(i);assert.equal(r.amount,2);break
   case 'rescue':
    for(let i=0;i<3;i++)touch(i)
    touch(3)
    for(let i=0;i<380&&!r.result;i++)step(1)
    break
   case 'cache':touch((r.real+1)%5);assert(!r.result);for(let k=0;k<=difficulty;k++)touch(r.real);break
   case 'lantern':
    touch(r.order[1]);assert.equal(r.progress,0)
    r.order.forEach(touch);break
   case 'fire':touch(1);assert.equal(r.progress,0);touch(0);touch(1);touch(2);break
   case 'bridge':touch(0);assert(!r.result);for(const i of [1,2,3,0])touch(i);break
   case 'mirror':assault(r.units[r.real]);break
   case 'twins':
    assault(r.units[0]);r.revive=time+.05;step(2);assert.equal(r.units.length,3)
    assault(r.units[1]);assault(r.units[2]);break
   case 'siege':
    for(let k=0;k<3;k++){r.units.filter(m=>m.hp).forEach(assault);step(2)}
    break
   case 'snare':
    assert.equal(hurt(r.dragon,100000,hero,true),1)
    relocate(r.dragon,fairAt(0));step(2);assault(r.dragon);break
   case 'duel':touch(j);hero.hp-=20;const hp=hero.hp;drink(0);assert.equal(hero.hp,hp);assault(r.champion);break
   case 'flag':touch(1);assert(!r.result);touch(0);r.units.forEach(assault);touch(1);break
   case 'guard':
    for(let k=0;k<3;k++){r.untilSpawn=time;step(2);r.units.filter(m=>m.hp).forEach(assault);step(2)}
    break
   case 'hill':r.units.forEach(assault);for(const s of r.posts){relocate(hero,s);step(64)}break
   case 'plague':touch(0);touch(1);touch(2);break
  }
  assert.ok(r.result?.win,'cannot clear '+r.title+JSON.stringify([r.hint,r.progress,r.stage,r.followers.map(coords),coords(hero),r.result]))
  const tokens=hero.journey.tokens
  fairDone(true,'repeat');assert.equal(hero.journey.tokens,tokens)
  travel(0);assert.equal(hero.journey.tokens,tokens)
  beginFair(i,difficulty);runArea.until=time;step(1)
  assert.equal(runArea.result.win,false)
  assert.equal(hero.journey.tokens,tokens)
 }
}
console.log('16 objectives × 3 difficulties × 3 jobs, event success, timeout and reward idempotency verified')
for(const i of [5,6,7,13]){
 fresh();beginFair(i,0)
 if(i===6)relocate(hero,cellAt(14,21))
 if(i===7)runArea.units.filter(a=>!a.truth).slice(0,2).forEach(assault)
 step(1400);assert.equal(runArea.result.win,false);assert.equal(hero.journey.tokens||0,0)
}
console.log('Fire, lightning, mirror and siege failure rules passed')
`)
