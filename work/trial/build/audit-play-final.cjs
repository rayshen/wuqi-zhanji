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
await ev("tale().chapter=5;tale().kings=[1,1];voyage().step=17;stars().mask=4095")
for(const [width,height] of [[850,389],[820,762],[1252,1156]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(170)
 await ev("travel(0);startRiver(3);relocate(hero,runArea.posts[0]);camZone=-1;drawWorld();refresh();update(.06)");await shots("final-storm"+width);await ev("travel(0)")
 await tap('team')
 const r=await p.locator('.page-team .list').boundingBox()
 const q=(k)=>point(1,r.x+r.width*.5,r.y+r.height*(.85-k*.04))
 await touch('Start',q(0));for(let i=1;i<=15;i++){await touch('Move',q(i));await p.waitForTimeout(17)}await touch('End');await p.waitForTimeout(390)
 await shots('team-scroll'+width)
 console.log("team scroll",width,await ev(`[$('panel').scrollHeight,$('panel').clientHeight,document.querySelector('.page-team .list').scrollTop,$('roam').getBoundingClientRect().bottom,Array.from(document.querySelectorAll('.page-team .foot button')).every(b=>{const z=b.getBoundingClientRect();return document.elementFromPoint(z.x+z.width*.5,z.y+z.height*.5)===b})]`))
 await tap('roam');await tap('join');await tap('inspect');console.log('inspect',await ev('[view,bots[person].ally]'));await tap('close')
 if(width<900)for(const z of [0,1,4,10,37,47,50,54]){
  await ev("travel("+z+");camZone=-1;drawWorld();refresh()")
  await shots("final-view"+z+"-"+width)
 }
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
