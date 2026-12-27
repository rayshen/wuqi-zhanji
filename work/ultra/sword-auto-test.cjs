const run=require('./simulation.cjs')
run(`
let learn=0
function panel(){}
function targetAt(d,dir=[1,0]){
 fresh(0,300,9);travel(30,2);hero.roaming=false
 for(const a of [...mobs,...bots]){unclaim(a);a.present=false}
 hero.bossAt[30]=Date.now()+200000
 mobs=[];relocate(hero,field.boss);hero.accuracy=1;hero.pref.potion=false
 const p=atDir(hero,dir,d),m=spawn(0,p.x,p.y)
 m.stun=time+60;m.max=m.hp=4000000
 return m
}
function teach(i){
 const book=volumeOf(i,zones[30]);hero.bag.push(book);readVolume(book);closePanel()
}
for(const automatic of [false,true])for(const [distance,first] of [[1,7],[2,7],[3,8],[4,8],[5,8]]){
 const m=targetAt(distance)
 assert(!canCast(7)&&!canCast(8))
 teach(7);teach(8)
 hero.hot.fill(-1)
 assert(hero.autoSword[3]&&hero.autoSword[4])
 tickAt=time+.5
 const mp=hero.mp
 lockOn(m,false)
 if(automatic)toggleAuto();else request(-1)
 step(1)
 assert(cd[first]>time)
 assert.equal(hero.mp,mp-skillSets[0][first][3])
 const ends=cd[first]
 step(40)
 assert(m.hp<m.max)
 assert(cd[7]>time&&cd[8]>time)
 assert.equal(cd[first],ends)
 step(200);assert(cd[first]>ends)
}
for(const dir of dirs){
 const m=targetAt(3,dir)
 teach(8)
 assert.equal(swordAttack(hero,m,3,false),-1)
 assert.equal(swordAttack(hero,m,3,true),8)
 hero.mp=35;assert.equal(swordAttack(hero,m,3,true),-1)
}
const m=targetAt(1)
teach(7);teach(8);teach(1)
lockOn(m);step(1);assert(cd[1]>time&&cd[7]<=time&&cd[8]<=time)
step(25);assert(cd[7]>time&&cd[8]>time)
hero.autoSword=[false,true,false]
persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.autoSword.join(','),'false,true,false,true,true')
hero.autoSword[3]=hero.autoSword[4]=false
persist();hero=null;saves=JSON.parse(storage[saveKey]);start(0)
assert.equal(hero.autoSword.join(','),'false,true,false,false,false')
const mob=targetAt(2)
teach(7);teach(8)
hero.autoSword[3]=hero.autoSword[4]=false
lockOn(mob);step(10)
assert(cd[2]>0&&cd[7]<=time&&cd[8]<=time)
request(7);step(3);assert(cd[7]>time)
console.log('basic attack and auto, learned books, line of sight, 8 angles, charge, cooldown, low MP, old saves and manual overrides passed')
`)
