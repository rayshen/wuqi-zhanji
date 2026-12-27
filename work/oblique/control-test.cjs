const run=require('./simulation.cjs'),fs=require('node:fs')
// Exercise the actual renderer's camera math without loading images or a browser.
const section=(file,start,end)=>{
 const s=fs.readFileSync(__dirname+'/web/'+file+'.js','utf8')
 const a=s.indexOf('function '+start+'('),b=s.indexOf('function '+end+'(',a)
 if(a<0||b<a)throw Error('Cannot locate '+start)
 return s.slice(a,b)
}
run("const Oblique={active:()=>false,zoom:()=>1}")
run(section('render','unitHeight','drawUnit')+section('scenery','displayPos','unitRole')+
    section('render','followView','drawWorld'))
run(`
let vw=1080,vh=608,camX=0,camY=0,clock=0,camZone=-1,camTime=0,lookX=0,lookY=0
function street(){
 fresh(0)
 for(const o of [...mobs,...bots]){unclaim(o);o.hp=0;o.present=false}
 hero.roaming=false;relocate(hero,townCell(-18,19));camZone=-1
 move={x:0,y:0}
}
function frames(n,hz=60){
 for(let i=0;i<n;i++){
  const dt=1/hz
  advance(dt*1000);time+=dt;clock+=dt
  hero.moving=hero.arrival>time;playerStep(dt);followView()
 }
}
for(const hz of [20,30,45,60,90,120])for(const precise of [true,false]){
 street();move={x:1,y:0,dir:2,precise}
 frames(1,hz)
 const first=hero.fromTime,x=tx(hero),anchor=displayPos(hero).x-camX
 for(let k=0;k<2*hz;k++){
  const old=camX
  frames(1,hz)
  assert(camX>old)
  assert(Math.abs(displayPos(hero).x-camX-anchor)<.001)
 }
 const stepMs=1000*(hero.fromTime-first)/(tx(hero)-x)
 assert(Math.abs(stepMs-(precise?244:167))<1)
}
street()
target={...unit('escort',1,hero.x+6*CW,hero.y+CH),bot:true,present:true}
frames(65);move={x:1,y:0,dir:2};frames(127)
move={x:0,y:0};while(hero.arrival>time)frames(1)
const stop=camX
frames(30);assert(Math.abs(camX-stop)<1)
street()
const from=square(hero)
steer(2,false)
hero.queuedStep={dir:4,precise:true,until:hero.arrival+.09}
frames(60)
assert.equal(tx(hero)-tx(from),1);assert.equal(ty(hero)-ty(from),1)
navigate(atDir(hero,[7,0]));frames(3);assert(goal)
const last=square(hero)
navigate(cellAt(-10,-10));frames(90)
assert(!goal&&!hero.path);assert.equal(tiles(hero,last),0)
console.log('Two speeds, six frame rates, focus drift, queued turn and route cancellation passed')
fresh(0,300,7)
for(const i of [0,1,17])hero.gear[i].house=1
statLine(hero)
const emblem={...item(17,11,16),house:2},belt={...item(8,8,16),house:1}
hero.bag=[emblem,belt];nextUpgrade()
assert(!better(emblem)&&better(belt));gearEvents=[]
wearBest()
assert(hero.gear[17]===emblem&&hero.gear[8]===belt)
assert.equal(hero.families[1],3)
assert.equal(gearEvents.length,1)
assert(!upgrade&&!hero.bag.some(better))
console.log('Recheck after preserving a three-piece set and emit a single comparison passed')
`)
