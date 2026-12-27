const run=require('./simulation.cjs')
run(`
const snapshot=()=>JSON.stringify([hero.gold,hero.frags,hero.journey.stones,hero.gear,hero.bag,hero.store,hero.unclaimed])
const restore=()=>{hero=null;saves=JSON.parse(storage[saveKey]);start(job)}
const bad=(q)=>{const state=snapshot();assert(!fuseGear(q));assert.equal(snapshot(),state)}
let groups=0,styles=0
for(let j=0;j<3;j++){
 fresh(j,300,8);hero.gold=hero.frags=hero.journey.stones=10000000
 for(let src=0;src<11;src++)for(let seal of [-1,0,1,2])for(let st=0;st<6;st++){
   const a={...item(0,src,13),style:st,plus:6,luck:7,edge:4,house:1},b={...item(0,src,17),style:st,house:2},c={...item(0,src,10),style:src<5?st:(st+1)%6},spare={...c}
   hero.bag=[a,b,c,spare]
   for(let part of [{lock:true},{trialEdge:{}},{origin:j},{origin:(j+1)%3},{relic:1},{ring:0},{s:2},{s:5},{realm:4},{crown:0},{t:src+1},{dur:0},{copper:true}]){
    const test={...b,...part};hero.bag.push(test)
    assert(!fusionPlan([a,c,test],seal));hero.bag.pop()
   }
   assert(!fusionPlan([a,b,b],seal));assert(!fusionPlan([a,c,{...b}],seal))
   const q=fusionPlan([a,b,c],seal)
   assert(q);assert.equal(q.error,'')
   const before=snapshot()
   for(let key of ['gold','frags','stones']){
     let obj=key==='stones'?hero.journey:hero,prev=obj[key]
     if(q[key]>0){obj[key]=q[key]-1;bad(q);obj[key]=prev}
   }
   hero.bag.splice(1,1);bad(q);hero.bag.splice(1,0,b)
   b.lock=true;bad(q);b.lock=false
   b.luck=2;bad(q);delete b.luck
   q.result.t=7.5;bad(q);q.result.t=src+1
   a.style=(st+1)%6;bad(q);a.style=st
   assert.equal(before,snapshot())
   const source=JSON.parse(before),r=fuseGear(q)
   assert.equal(hero.gold,source[0]-q.gold)
   assert.equal(hero.frags,source[1]-q.frags)
   assert.equal(hero.journey.stones,source[2]-q.stones)
   assert.equal(hero.bag.length,2);assert.equal(hero.bag[0],spare);assert.equal(hero.bag[1],r);assert.equal(r.s,0);assert.equal(r.style,st);assert.equal(r.t,src+1);assert.equal(r.roll,19);assert.equal(r.plus,6);assert.equal(r.luck,7);assert.equal(r.edge,4);assert.equal(r.house,1)
   assert.equal(r.soul,seal===-1?undefined:seal);assert.equal(r.lock,seal>=0)
   bad(q);styles++
   if(src===10){
    const body=snapshot()
    restore();assert.equal(snapshot(),body)
    const e=hero.bag[1]
    assert.equal(fuseBase(e),seal<0)
    assert.equal(gearLevel(forgeModel(e)),310)
    if(seal>=0){assert(!safeScrap(e));e.lock=false;assert(!safeScrap(e))}
   }
   groups++
 }
}
console.log(groups,'fully challenged fusion commits',styles,'attribute + style inheritance passed')
for(let j=0;j<3;j++){
 fresh(j,300,11)
 let z=[hero.max,hero.crit,hero.drain]
 for(const i of [0,1,2]){
  for(let k=0;k<6;k++)hero.gear[i*6+k].soul=i
 }
 statLine(hero);assert.equal(hero.souls.join(','),'5,5,5')
 assert.equal(hero.max,Math.round(z[0]*1.175));assert(Math.abs(hero.crit-z[1]-.1)<1e-8)
 assert(Math.abs(hero.drain-z[2]-.06)<1e-8)
 hero.gear[0].dur=0;statLine(hero);assert.equal(hero.souls.join(','),'5,5,5')
 hero.gear[1].dur=0;statLine(hero);assert.equal(hero.souls.join(','),'4,5,5')
 console.log('souls',j,hero.souls.join(','),'break, caps, percentage pass')
}
for(let j=0;j<3;j++){
 fresh(j,300,11);hero.pref.recycle=true;hero.rules.floor=12;hero.rules.better=false;hero.rules.extreme=false
 hero.store=Array.from({length:60},()=>item(10,0));hero.bag=Array.from({length:gearCapacity()},()=>item(12,0))
 travel(1)
 const b=bots.find(a=>a.present&&!a.ally&&a.model!==job)||bots.find(a=>a.present&&!a.ally)
 b.model=(j+1)%3;b.gear=slots.map((a,i)=>i?null:{...item(0,6,10),style:4,luck:3,edge:5,plus:3})
 statLine(b)
 lockOn(b,false);toggleAuto();assert.equal(autoPlayer,b);assert(pk&&auto)
 hurt(b,b.hp*200,hero,true)
 assert.equal(drops.length,1);const d=drops[0],source=d.e
 assert.equal(d.owner,b.name);assert(!b.gear[0]);assert(secureDrop(d));assert(!safeScrap(source))
 assert.equal(source.origin,b.model);assert(source.role==null&&itemStats(source)[j][1]>0);assert(!fuseBase(source))
 const id=b.id
 restore();assert.equal(hero.unclaimed.length,1);assert(bots[id].grace>Date.now())
 hero.bag.pop();travel(0);assert.equal(hero.unclaimed.length,0)
 const e=hero.bag.at(-1)
 assert.equal(JSON.stringify(e),JSON.stringify(source))
 assert.equal(e.origin,b.model);assert(!fuseBase(e));assert(!safeScrap(e))
 assert.equal(e.edge,5);assert.equal(e.plus,3);assert.equal(e.style,4);assert.equal(e.luck,3)
 equip(e);assert.equal(hero.gear[0],e)
 persist();restore()
 const saved=snapshot()
 enterYard()
 for(let k=0;k<3;k++){
  visitArena(k)
  for(const d of drops)assert(collect(d));drops=[];wearBest();persist()
  assert.equal(hero.gear[0].t,11)
  const hp=hero.hp
  assert.equal(hurt(hero,1e9,mobs[0],true),1)
  assert.equal(hero.hp,hp-1)
 }
 leaveYard();assert.equal(snapshot(),saved)
 restore();assert.equal(snapshot(),saved)
 console.log('PK pending full bag, direct equip, reload, yard isolation',j,'passed')
}
`)
run(`
for(let j=0;j<3;j++){
 fresh(j,260,9)
 const old=hero.gear[0],next=item(0,10,8)
 hero.bag=[next];nextUpgrade();assert.equal(upgrade,next)
 useOil();assert.equal(old.luck,1);assert(!upgrade);assert(!better(next))
 old.style=1;statLine(hero)
 assert(!safeScrap({...item(0,5,1),style:4}))
 assert(!canMelt({...item(2,5,1),origin:j}))
 hero.gear[3]={...item(3,10,14),soul:2,lock:false};statLine(hero)
 hero.bag=[item(3,11,2)];assert(!better(hero.bag[0]));wearBest();assert.equal(hero.gear[3].soul,2)
 const reg=bots.find(b=>b.resident&&b.present)
 join(reg);travel(1);assert(reg.ally&&reg.present);join(reg);assert(!reg.present&&!reg.ally)
}
`)
