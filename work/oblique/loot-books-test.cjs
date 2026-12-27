const run=require('./simulation.cjs')
run(`
let learn=0
function panel(){}
const fullBag=()=>Array.from({length:cap},()=>item(0,1,5))
const owners=i=>[...hero.bag,...hero.store,...hero.unclaimed,...drops.map(d=>d.e)].filter(e=>e.book===i)
let count=0
for(let j=0;j<3;j++)for(let id=1;id<zones.length;id++){
 fresh(j,300,11);hero.lv=400;stars().mask=4095
 hero.pref.recycle=true;hero.rules.floor=12;hero.rules.better=false;hero.rules.extreme=false
 hero.bag=fullBag().slice(0,gearCapacity());hero.store=fullBag()
 travel(id,1)
 const s=manualFor(id)
 assert.ok(s!==undefined)
 const m=mobs.find(a=>a.elite)
 assert(m)
 for(const temp of [{...m,tomb:true},{...m,secret:true},{...m,summon:true},{...m,elite:false},{...m,region:id+1}])rollManual(temp)
 assert(!hero.manualMiss[s])
 for(let a=0;a< [1,3,4,5][manuals[job].indexOf(s)];a++)rollManual(m)
 assert.equal(owners(s).length,1)
 for(let k=0;k<6;k++)rollManual(m)
 assert.equal(owners(s).length,1)
 const d=drops.find(d=>d.e.book===s);assert(secureDrop(d));assert(d.beam)
 if(id%3===1){d.t=time-101;tickDrops()}
 if(id%3===2){persist();hero=null;saves=JSON.parse(storage[saveKey]);start(j)}
 travel(0)
 assert.equal(owners(s).length,1)
 assert.equal(hero.unclaimed.length,1)
 hero.bag.pop();travel(0)
 assert.equal(owners(s).length,1)
 assert.equal(hero.unclaimed.length,0)
 recycle();wearBest()
 assert.equal(owners(s).length,1)
 const e=owners(s)[0]
 assert(!canMelt(e)&&!better(e)&&!safeScrap(e)&&!hasSpell(s))
 readVolume(e);assert.equal(owners(s).length,0)
 assert(hasSpell(s))
 readVolume(e);assert.equal(hero.pages,0)
 hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert.equal(owners(s).length,0);assert(hasSpell(s))
 count++
}
console.log('Books passed',count)
for(let j=0;j<3;j++){
 fresh(j,120,3);hero.bag.push(volumeOf(manuals[j][0],zones[1]))
 hero.store.push(...fullGear(3));hero.unclaimed=[volumeOf(manuals[j][1],zones[5])]
 hero.lv=120;hero.known[manuals[j][2]]=true;hero.manualMiss[manuals[j][3]]=2
 hero.gold=28490;hero.pages=54;hero.smith.oil=22;hero.frags=75
 hero.smith.order={weapon:item(0,5,2),until:Date.now()+60000,edge:{win:true,safe:false,delta:0}}
 travel(0)
 const baseline=JSON.parse(storage[saveKey])[j]
 enterYard()
 for(let i=0;i<arenas.length;i++){
  visitArena(i)
  for(const d of drops.slice()){
   relocate(hero,d);step(12);assert(hero.bag.includes(d.e))
  }
  wearBest()
  for(const e of hero.gear)if(e)e.luck=5
  hero.hot[0]=hero.hot[1];hero.lv=290
  hero.smith.oil=0;hero.frags+=100;hero.gold+=1500;hero.pages=0;hero.known[1]=true;hero.manualMiss={}
  persist()
  assert.deepEqual(JSON.parse(storage[saveKey])[j],baseline)
 }
 leaveYard()
 const latest=JSON.parse(storage[saveKey])[j]
 for(const k of Object.keys(latest))if(JSON.stringify(latest[k])!==JSON.stringify(baseline[k]))console.log(j,k,JSON.stringify(latest[k]).slice(0,100),JSON.stringify(baseline[k]).slice(0,100))
 assert.deepEqual(latest,baseline)
}
console.log('Training passed for all jobs and arenas')
`)
