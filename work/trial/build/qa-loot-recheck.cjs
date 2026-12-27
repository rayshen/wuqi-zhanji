const run=require('../simulation.cjs')
run(`
let learn=0
function panel(){}
function btn(id,label){return id+' '+label}
fresh(0,300,11);hero.pref.recycle=true;hero.rules.floor=12;hero.rules.better=hero.rules.extreme=false
travel(1)
const b=bots.find(a=>a.present&&!a.ally)
console.log('bot',b.name,b.gear[0],hero.gear[0])
lockOn(b,false);beginDuel(b,true)
hurt(b,b.hp*20,hero,true)
const d=drops.find(a=>a.owner===b.name)
console.log('winner',hero.pkKills,titleOf(d.e),safeScrap(d.e),secureDrop(d))
const prev=hero.gold
travel(0)
console.log('on return bag',hero.bag.length,'store',hero.store.length,'pending',hero.unclaimed.length,'gain',hero.gold-prev)
fresh(0,250,6)
const full=()=>Array.from({length:cap},()=>item(0,1,0))
hero.bag=full();hero.store=full();hero.rules.floor=12;hero.pref.pickup=false;hero.pref.recycle=true
travel(1,1)
rollManual(mobs.find(a=>a.elite))
console.log('book on ground',drops.map(d=>titleOf(d.e)),bookAction(1))
travel(0);console.log('book in pending',hero.unclaimed.map(titleOf),bookAction(1))
for(let i=1;i<50;i++)rollManual({boss:true,region:1})
console.log('more books dropped',drops.map(d=>titleOf(d.e)))
hero.bag.pop();travel(1);console.log('after space',hero.bag.filter(e=>e.book!=null).length,bookAction(1))
`)
