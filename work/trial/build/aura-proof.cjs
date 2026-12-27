const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true})
 p.on('pageerror',e=>console.error(e.message))
 const ev=s=>p.evaluate(s)
 await p.goto(pathToFileURL('Longsha.html').href)
 await p.waitForSelector('#job0',{timeout:20000})
 await p.tap('#job0');await p.fill('#roleName','白烛');await p.tap('#enterWorld')
 await ev(`window.requestAnimationFrame=()=>0;hero.roaming=false;hero.lv=400;hero.gear=slots.map((_,s)=>highModel(s,9));statLine(hero);hero.hp=hero.max;hero.face=Math.PI/2;hero.strike=-100;hero.moving=false;hero.rules.wing=false;spinning=false;rotation=0;show('gear');gearSlot=17;panel();clock=1.2;drawWorld();refresh()`)
 await p.waitForTimeout(100)
 const snap=async (name,expr)=>fs.writeFileSync(name+'.png',Buffer.from((await ev(expr)).split(',')[1],'base64'))
 await snap('aura-sheet',`(()=>{
  const sheet=document.createElement('canvas');sheet.width=1370;sheet.height=900
  const saved=g;g=sheet.getContext('2d');g.fillStyle='#20151a';g.fillRect(0,0,sheet.width,sheet.height)
  for(let i=0;i<6;i++){
   const o={...hero,model:i%3,gear:[fullGear(11),slots.map((_,s)=>highModel(s,5)),slots.map((_,s)=>highModel(s,9))][i%3]}
   o.gear[0]=null
   statLine(o);const x=i%3*456+228,y=(i<3?346:800)
   g.save();g.translate(x,y);g.scale(2.36,2.36)
   hideWings=i<3;rotation=i<3?0:1;clock=.2+i*.4
   drawPerson(o,true);g.restore()
  }
  hideWings=false;g=saved
  return sheet.toDataURL()
 })()`)
 await ev(`clock=2.0;rotation=0;drawWorld()`)
 await p.screenshot({path:'aura-char.jpg',quality:98})
 await ev(`closePanel();clock=2.3;drawWorld();refresh()`)
 await p.screenshot({path:'aura-world.jpg',quality:98})
 console.log('done')
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack.slice(0,400));process.exitCode=1})
