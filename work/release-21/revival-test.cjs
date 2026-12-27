const run=require('./simulation.cjs')
run(`
fresh(0)
const other={name:'雪渡',gold:3756,lv:164}
saves[1]=other
const book=volumeOf(1,zones[1]);hero.bag.push(book)
hero.known[7]=true;hero.mastery[7]=3;hero.hot[0]=7;hero.autoSword[4]=false
hero.gold=99999;view='career'
assert(!changeCareer(1)&&!changeCareer(0))
hero.gold=300000
assert(changeCareer(1))
assert.equal(hero.gold,200000)
assert.equal(job,1);assert.equal(hero.model,1);assert(!hasSpell(1))
assert(!changeCareer(1))
assert.equal(hero.bag.length,1)
readVolume(hero.bag[0]);assert.equal(hero.bag.length,1)
travel(1,2)
rollManual(mobs.find(m=>m.boss))
assert(drops.some(d=>d.e.book===1&&d.e.origin===1))
view='career';assert(!changeCareer(2))
travel(0)
hero.hot[0]=4;hero.mastery[4]=2;hero.known[1]=true
persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(job,1);assert.equal(hero.hot[0],4)
enterYard();leaveYard()
assert.equal(job,1);assert.equal(hero.bag.length,2)
view='career';assert(changeCareer(2))
assert.equal(job,2);assert(!hasSpell(3));assert.equal(hero.gold,100000)
view='career';assert(changeCareer(0))
assert(!hero.gold&&hero.mastery[7]===3&&hero.hot[0]===7&&hero.known[7]&&!hero.autoSword[4]&&!hero.known[1])
assert.equal(JSON.stringify(saves[1]),JSON.stringify(other))
console.log('class roundtrip, manual overlap, independent slot, saved skills, yard passed')
fresh();travel(1,2)
let b=mobs.find(m=>m.boss)
relocate(hero,atDir(b,[1,0]))
hero.gold=49999;view='shop';assert(!buyReviveScroll());hero.gold++
assert(buyReviveScroll());assert(!hero.gold&&hero.reviveScrolls===1)
closePanel()
hero.gear[16].ring=2
const kill=()=>hurt(hero,1e9,b,true)
kill();assert.equal(hero.hp,Math.ceil(hero.max/2));assert.equal(hero.ringReady-time,30)
assert.equal(hero.reviveScrolls,1)
view="bag";advance(30500);step(2);assert.equal(hero.ringReady-time,30);closePanel();time+=29.999;kill();assert(!hero.hp&&view==='dead')
assert(useReviveScroll()&&!useReviveScroll())
assert.equal(hero.hp,hero.max);assert.equal(hero.reviveScrolls,0)
time+=.001;kill();assert.equal(hero.hp,Math.ceil(hero.max/2))
hero.gold=1e7;kill();assert(!hero.hp&&view==='dead'&&!buyReviveScroll()&&!useReviveScroll())
travel(0);assert.equal(hero.hp,hero.max)
assert.equal(hero.gold,1e7)
console.log('death decision, cooldown and free revival passed')
fresh();travel(1,2);b=mobs.find(m=>m.boss)
const rand0=Math.random
Math.random=()=>0
for(const k of ['summon','shade','trail','tomb','border'])scrollDrop({...b,[k]:true})
assert(!drops.length)
hero.reviveScrolls=1
hero.bag=Array.from({length:gearCapacity()},()=>item(0,1));hero.store=Array.from({length:cap},()=>item(0,1))
assert.equal(bagFree(),0)
scrollDrop(b);assert.equal(drops.length,1)
Math.random=rand0
persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.reviveScrolls,2)
travel(1,2)
Math.random=()=>0;scrollDrop(mobs.find(m=>m.boss));Math.random=rand0
travel(0);assert.equal(hero.reviveScrolls,3)
hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.reviveScrolls,3)
fresh();hero.gear[16].ring=2;travel(1,2)
b=mobs.find(m=>m.boss);relocate(hero,atDir(b,[1,0]));kill();time+=4;persist()
hero=null;saves=JSON.parse(storage[saveKey]);advance(40000);start(0)
assert.equal(hero.ringReady,26)
travel(1,2);b=mobs.find(m=>m.boss);relocate(hero,atDir(b,[1,0]))
Math.random=()=>0;scrollDrop(b);Math.random=rand0
time+=.15;kill();assert.equal(hero.reviveScrolls,1)
assert(useReviveScroll());travel(0);assert.equal(hero.reviveScrolls,0)
startGate();hero.reviveScrolls=1
hurt(hero,1e9,mobs[0],true);assert(view==='dead'&&useReviveScroll()&&layer===4&&runArea.stage===1&&!runArea.failed)
console.log('stack, drop exceptions, full inventory, reload and travel passed')
`)
