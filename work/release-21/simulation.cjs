const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let storage={},now=1e6,seed=65
const c={console,assert,reset:()=>seed=65,Math:Object.create(Math),storage,
 localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
 Date:{now:()=>now},advance:ms=>now+=ms,note:()=>{},hud:()=>{},cue:()=>{}}
c.Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const run=s=>vm.runInNewContext(s,c)
const src=names=>names.map(n=>fs.readFileSync(__dirname+'/web/'+n+'.js','utf8')).join('\n')
run(src(['data','skills','world','expedition','siege','regions','smith','hunters','options','wilds','realms','practice','town','passage','festivals','oaths','chronicle','river','mirror','trails','companions','march','ascension','game','actions','combat']))
run(`
let gearSlot=0,follow=true,smallChat=false,menuPin=null
let gearEvents=[]
function showGearChanges(changes=[]){gearEvents.push(changes)}
function show(x){view=x}
function closePanel(){view=null}
function step(n){for(let i=0;i<n;i++){advance(50);update(.05)}}
function breakMirror(m){
 assert(m.future)
 for(let i=0;i<2;i++){
  hurt(m,1e9,hero,true)
  for(let n=0;n<120&&!m.covered;n++)step(1)
  assert(m.covered)
  assert.equal(shadesAlive(m).length,i+2)
  for(const a of shadesAlive(m))hurt(a,1e9,hero,true)
  assert(!m.covered)
 }
}
function kit(t){hero.gear=fullGear(t);statLine(hero);hero.hp=hero.max}
function fresh(job=0,lvl=300,t=11){
 hero=null;saves={};start(job);hero.lv=lvl;kit(t);hero.mp=hero.mpMax;hero.pots[0]=500;hero.pots[1]=500
}
`)
module.exports=run
