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
await ev("tale().chapter=5;tale().kings=[1,1];voyage().step=17;stars().mask=4095;hero.bag=Array.from({length:40},(_,i)=>item(i%10,11,17))")
for(let job=0;job<3;job++){
 if(job)await ev("start("+job+");hero.gear=fullGear(11);hero.lv=300;hero.roaming=false;statLine(hero);travel(0);for(const i of manuals[job])hero.known[i]=true;tale().chapter=5;tale().kings=[1,1];voyage().step=17;stars().mask=4095;hero.bag=Array.from({length:40},(_,i)=>item(i%10,11,17))")
 for(const [width,height] of [[850,389],[820,762]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120)
  const menus=job?['gear','skillbook','forge','bag','wardrobe']:['help','menu','gear','skillbook','forge','bag','wardrobe','map','local','shop','store','team','chat','smith','tactics','adventures','oracles','starChart','settings','fusion','sets','festivals','quest','lodgeMenu','gateMenu','rename','inspect','bounty','eventDetail','riverIndex','chronicle']
  for(const page of menus){
   const report=await ev(`(()=>{closePanel();try{show("${page}")}catch(e){return e.stack}let p=$('panel'),q=p.getBoundingClientRect(),v={view,width:p.clientWidth,height:p.clientHeight,contentW:p.scrollWidth,contentH:p.scrollHeight,rootScroll:document.body.scrollHeight,missing:[],stacked:[]};for(const b of p.querySelectorAll("button")){if(b.closest(".scroll"))continue;const r=b.getBoundingClientRect();if(!r.width)continue;let a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button");if(!a||a.id!==b.id)v.missing.push([b.id,a?.id]);if(r.bottom>q.bottom+1||r.right>q.right+1)v.stacked.push([b.id,Math.round(r.bottom-q.bottom),Math.round(r.right-q.right)])}return v})()`)
   if(typeof report==='string'||report.missing?.length||report.stacked?.length||report.width+5<report.contentW||report.height+5<report.contentH)console.log('issue',job,width,page,report)
   if(job===0&&width===850&&['help','gear','skillbook','bag','team','adventures','local','map'].includes(page))await shots("ui-"+page)
  }
 }
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
