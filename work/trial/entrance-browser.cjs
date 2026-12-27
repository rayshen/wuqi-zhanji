const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const fs=require('node:fs')
process.chdir(__dirname)
fs.mkdirSync('build',{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const url=pathToFileURL(process.argv[2]||'build/Longsha.html').href
 try{
  const errors=[]
  for(const [width,height] of [[1080,608],[852,393],[1252,1156]]){
   const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width,height}})
   p.on('pageerror',err=>{errors.push(err.stack);console.error(err.message.slice(0,100))})
   p.on('requestfailed',r=>errors.push(r.url().slice(0,95)))
   p.setDefaultTimeout(8000)
   const ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id),visible=id=>p.waitForSelector('#'+id)
   const check=async s=>assert(await ev(s),s)
   const shot=async n=>p.screenshot({path:'build/entry-'+n+width+'.jpg',quality:94})
   await p.addInitScript(()=>{
    window.steps=[]
    new MutationObserver(list=>{
     for(const m of list){
      for(const n of m.removedNodes)if(n.id==='arrival')steps.push('open')
      for(const n of m.addedNodes){
       if(n.id==='arrival')steps.push('doors')
       if(n.classList?.contains('choices'))steps.push('select')
      }
     }
    }).observe(document,{subtree:true,childList:true})
   })
   await p.goto(url)
   await visible('arrival.opening')
   await check("!hero&&!$('job0')&&!$('roleName')&&!$('enterWorld')&&!localStorage.getItem(saveKey)")
   await shot('closed')
   await p.waitForFunction(()=>$('arrival')?.getAnimations()[0].currentTime>=1100)
   await check("!hero&&!$('job0')")
   await shot('opening')
   await visible('job0')
   assert.deepEqual(await ev('steps'),['doors','open','select'])
   await p.waitForTimeout(430);await shot('roles')
   await tap('job0')
   await p.fill('#roleName','长')
   await tap('enterWorld');await check("!hero&&!$('arrival')&&$('roleName')!==null")
   await p.fill('#roleName','长风渡')
   await p.waitForTimeout(320);await shot('create')
   await tap('enterWorld')
   await check("hero?.name==='长风渡'&&!$('arrival')&&!!$('bag')")
   await p.waitForTimeout(240);await shot('town')
   await ev(`for(let j=0;j<3;j++){
    if(j)start(j)
    hero.lv=300;hero.gear=fullGear(11)
    for(const e of hero.gear){e.realm=5;e.house=1}
    statLine(hero);persist()
   }
   roles()`)
   await check("!$('arrival')&&!hero&&steps.length===4")
   await p.waitForTimeout(470);await shot('old')
   await p.reload();await visible('arrival.opening')
   await stepSkip()
   async function stepSkip(){
    await p.touchscreen.tap(Math.round(width*.5),Math.round(height*.54))
    await visible('job0')
    await check("!hero&&chosenJob===-1&&!$('roleName')&&!$('arrival')")
   }
   await tap('job0');await check("!$('roleName')&&$('enterWorld').textContent==='进入游戏'")
   await p.waitForTimeout(360);await shot('resume')
   await tap('enterWorld')
   await check("hero?.lv===300&&hero?.name==='长风渡'&&!$('arrival')&&hero.gear[0].t===11")
   assert.deepEqual(await ev('steps'),['doors','open','select'])
   await p.reload();await visible('arrival.opening')
   await p.setViewportSize({width:height,height:width})
   await p.setViewportSize({width,height})
   await p.keyboard.press('Escape');await visible('job0')
   await check("!hero&&!$('arrival')")
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.reload();await visible('job0')
   assert.deepEqual(await ev('steps'),['doors','open','select'])
   assert.deepEqual(errors,[])
   console.log(width,'cold opening, naming, switching, skip, real gear, resize and reduced motion passed')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
