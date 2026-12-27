const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
;(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true,isMobile:true})
p.setDefaultTimeout(3800)
const ev=s=>p.evaluate(s),tap=async id=>p.tap('#'+id)
const shots=async n=>{await p.waitForTimeout(170);await p.screenshot({path:'build/audit-play-'+n+'.jpg',quality:93})}
p.on('pageerror',e=>console.error('PAGE ERROR',e.stack))
await p.goto(pathToFileURL('web/index.html').href)
await p.waitForSelector('#job0')
const cdp=await p.context().newCDPSession(p),point=(id,x,y)=>({id,x,y,radiusX:1,radiusY:1,force:.55}),touch=async(type,...pts)=>cdp.send("Input.dispatchTouchEvent",{type:'touch'+type,touchPoints:pts})
await ev(`start(0);hero.roaming=false;hero.gear=fullGear(9);hero.lv=300;statLine(hero);travel(0);for(const i of manuals[job])hero.known[i]=true
window.records=[];for(const e of ['pointerdown','pointerup','click','pointercancel','lostpointercapture'])document.addEventListener(e,t=>{records.push([e,t.pointerId,t.target.id||t.target.closest('button')?.id])},true)`)
const pos=async id=>{const r=await p.locator('#'+id).boundingBox();return point(2,r.x+r.width*.5,r.y+r.height*.5)}
const state=async label=>console.log(label,await ev(`JSON.stringify([view,joystick,move,target?.name,auto,cast,attacking,hero.fire,hero.pots[0],coords(hero),records.splice(0)])`))
const start=async()=>{await touch('Start',point(1,120,435));await touch('Move',point(1,187,485));await p.waitForTimeout(145)}
const pair=async id=>{const b=await pos(id),a=point(1,187,485);await touch('Start',a,b);await p.waitForTimeout(90);await touch('End',b);await p.waitForTimeout(100);await state('second finger on '+id);await touch('End');await p.waitForTimeout(120);await state('end all')}
await ev('enterYard()'); await ev("if(view)closePanel()")
await state('initial')
await start();await pair('sk1')
await start();await pair('strike')
await start();await pair('sk0')
await start();await pair('pot0')
await start();await pair('bag')
await ev("if(view)closePanel()")
await tap('sk1');await state('single finger on sk1')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
