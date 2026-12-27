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
await ev("tale().chapter=5;tale().kings=[1,1];voyage().step=17;stars().mask=4095")
for(let id=37;id<49;id++){
 await ev("travel("+id+");show('local')")
 if([37,47].includes(id))await shots('re-letter'+id)
 const list=await ev(`(()=>{let c=$('localmap'),r=c.getBoundingClientRect(),a=point('letter'),p=c.sites.find(t=>t.o===a)
 return {r,coords:[tx(a),ty(a)],camp:[tx(point('camp')),ty(point('camp'))],id:field.points.indexOf(a),btn:$('route'+field.points.indexOf(a)).offsetTop,select:((x,y)=>{const point=(x,y)=>[r.left+r.width*x/c.width,r.top+r.height*y/c.height];return {pt:point(x,y),dot:point(a.x/W*c.width,a.y/H*c.height)}})(p.x,p.y)}
})()`)
 const tapXY=async ([x,y])=>{await p.touchscreen.tap(x,y);return ev('goal?.site?.type||view||"-"')}
 const label=await tapXY(list.select.pt);await ev("show('local')");const dot=await tapXY(list.select.dot)
 console.log(id,label,dot,list.coords,list.btn)
}
for(const [width,height] of [[850,389]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(150)
 for(const k of [3,11,17]){
  await ev("travel(0);startRiver("+k+");camZone=-1;drawWorld();refresh()")
  if([0,3,5,9,11,12,13,17].includes(k))await shots("re-"+'k'+k+'-'+width)
  await ev("show('local')")
  const measure=await ev(`(()=>{let a=[];for(const b of $('panel').querySelectorAll('button')){const r=b.getBoundingClientRect();if(!r.width)continue
   const id=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')?.id
   if(id!==b.id)a.push([b.id,id])}return a})()`)
  if(measure.length)console.log(width,k,measure)
  await ev("closePanel()")
  if(k===3){await ev("relocate(hero,runArea.posts[0]);camZone=-1;drawWorld();refresh();update(.06)");await shots("re-"+'storm'+width)}
  if(k===17){await ev("runArea.boss.nextCast=time;echoCast(runArea.boss);");await shots("re-"+'final'+width)}
  if(k===11){await ev("runArea.nextTrial=time-.3;kingTick()");await shots("re-"+'kings'+width)}
 }
}
for(const [width,height] of [[850,389]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(150)
 for(const z of [1,10,37,47,50,54]){
  await ev("travel("+z+");camZone=-1;drawWorld();refresh()")
  await shots("re-"+"view"+z+"-"+width)
 }
}

await ev('travel(0);show("team")')
await shots('re-team')
console.log('team layout',await ev("[$('panel').scrollHeight,$('panel').clientHeight,$('roam').getBoundingClientRect().bottom]"))
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
