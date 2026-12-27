const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:1080,height:608}}),errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.setDefaultTimeout(6500)
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  const ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id)
  const check=async s=>assert(await ev(s),s)
  await ev(`window.realTick=update;update=()=>{}
   window.stepFrame=(n=1,goal='false')=>{for(let i=0;i<n&&!eval(goal);i++)realTick(.025);drawWorld();refresh()}`)
  for(const [width,height,j] of [[1080,608,0],[852,393,1],[1252,1156,2]]){
   await p.setViewportSize({width,height})
   const shot=async name=>{
    await p.screenshot({path:'build/trail-'+name+width+'.jpg',quality:95})
    const issues=await ev(`Array.from(document.querySelectorAll('#panel button')).filter(e=>{
     const r=e.getBoundingClientRect()
     return r.width>1&&!e.closest('.scroll,.routeList')&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1)
    }).map(e=>e.id)`)
    assert.deepEqual(issues,[])
   }
   const step=async(n,goal='false')=>ev("stepFrame("+n+","+JSON.stringify(goal)+")")
   await ev(`roles();start(${j});hero.roaming=false;hero.lv=300;stars().mask=4095
    for(const i of manuals[job])hero.known[i]=true
    hero.gear=fullGear(11);hero.gear.forEach((e,k)=>e.house=k%2+1)
    statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;hero.pots[0]=500
    travel(0);askPortal(51);stepFrame(1200,'!!view')`)
   await check("view==='map'&&portalHere()")
   await tap('zone51');await shot('select')
   await tap('travel');await step(2);await check('field.trail?.kind==="twins"')
   await tap('map');await shot('paths')
   await tap('route'+await ev('field.points.indexOf(field.trail.site)'))
   await step(1800,'!!view');await check('view==="trail"');await shot('twins')
   await tap('trailStart1');await step(52)
   await shot('attack')
   await step(2400,'field.trail.cleared')
   await step(28)
   await check('field.trail.cleared&&trailMark()?.s===6')
   await shot('mark');await tap('activity');await step(2200,'!!view')
   await check("view==='passage'&&field.ask.type==='hall'")
   await shot('door')
   await tap('trailToggle');await check("trailRecord().paused===true")
   await tap('trailToggle');await check("trailRecord().paused===false")
   await tap('cross');await step(5);await check("layer===2")
   await ev("navigate(point('quarry'),point('quarry'))")
   // Aimed red attacks now punish standing still. Send ordinary movement
   // and lock-on commands until the marked boss dies.
   await ev("window.dodge=(()=>{"+require('./battle-controls.cjs')+";return avoid})()")
   await ev(`(()=>{
    const boss=mobs.find(m=>m.boss)
    for(let k=0;k<5600&&hero.hp&&trailMark();k++){
     if(!goal&&boss.hp&&boss.awake)dodge(boss)
     realTick(.025)
    }
    move={x:0,y:0}
   })()`)
   await step(40)
   assert.equal(await ev("trailMark()?JSON.stringify({job,view,hp:hero.hp,time,boss:mobs.find(m=>m.boss)?.hp}):'ok'"),'ok')
   await check("hero.bag.some(e=>e.source?.includes('定向首件')&&e.s===6)")
   await ev("hero.hp=hero.max;travel(53);stepFrame(2)")
   await tap('activity');await step(1800,'!!view');await tap('trailStart0')
   await step(320,'hazards.length');await step(10);await shot('spines')
   await step(1600,'field.trail.cooling');await check('field.trail.cooling');await step(16);await shot('anvils')
   await tap('activity');await check("view==='trail'");await tap('anvil0')
   await step(500,'field.trail.cleared');await check('trailMark()?.s===1')
   await ev("hero.hp=hero.max;travel(54);stepFrame(3)")
   await tap('activity');await step(2000,'!!view');await tap('trailStart0');await step(32);await shot('seal')
   const pos=await ev(`(()=>{const r=canvas.getBoundingClientRect(),a=field.trail.plate
    return [r.left+(a.x-camX)*scale,r.top+(a.y-camY)*scale]})()`)
   await p.touchscreen.tap(...pos)
   await check("field.trail.luring")
   await step(3000,'field.trail.cleared')
   await check("field.trail.broken&&field.trail.cleared&&unsealed()")
   await ev("hero.hp=hero.max;travel(52);stepFrame(3)")
   await tap('activity');await step(1800,'!!view');await shot('duel')
   await tap('trailStart1');await step(22);await shot('counter')
   const dest=await ev("(()=>{const r=canvas.getBoundingClientRect(),a=field.trail.shadow;return [r.left+(a.x-camX)*scale,r.top+(a.y-camY)*scale]})()")
   await p.touchscreen.tap(...dest)
   await check("field.trail.intercept")
   await step(1500,'field.trail.cleared')
   await check("field.trail.counter&&trailMark().selectable")
   await tap('activity');await step(2200,'!!view')
   await check("view==='passage'")
   const tidesSeen=new Set()
   for(let i=0;i<4;i++){
    tidesSeen.add(await ev('trailRecord().freeTide?-1:trailMark().tide'))
    await tap('trailAffix')
   }
   assert.equal(tidesSeen.size,4)
   await shot('choose');await tap('cancel')
   await ev("for(const e of hero.gear){e.plus=9;e.realm=5;e.house=2};statLine(hero);hero.bag=Array.from({length:8},(_,i)=>({...item(8,10,i),realm:5,house:2}));hero.bag[2].lock=true;show('bag')")
   await tap('recycleRules');await shot('rules');await tap('surplus');await shot('surplus')
   await tap('excess0');await tap('takeExcess')
   await check("view==='bag'&&hero.bag.length===2&&hero.bag[1].lock")
   console.log(width,'real touch: map, fork, twins, hall mark, forge, seal, counter, tide and surplus passed')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
