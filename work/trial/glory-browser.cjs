const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1184,height:666},hasTouch:true})
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(7000)
 const ev=t=>p.evaluate(t),click=i=>p.tap('#'+i)
 const snap=async n=>{await p.waitForTimeout(250);await p.screenshot({path:'build/'+n+'.jpg',quality:94})}
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0')
 for(let i=0;i<3;i++){
  await ev("start("+i+");hero.gear=fullGear(11);hero.lv=290;hero.gold=33000;hero.journey.stones=15;hero.frags=990;statLine(hero);hero.hp=hero.max;travel(0)")
  if(i===0){await snap('plaza');await click('minimap');await snap('townMap');await click('close')}
  await click('wardrobe');await snap('celestial'+i)
  await click('turnRight');await snap('celestialRight'+i)
  await click('spin');await p.waitForTimeout(1280);await click('spin');await snap('celestialBack'+i);await click('close')
  await click('char');await snap('celestialKit'+i);await click('close')
  await ev("travel(32,2);hero.roaming=false;relocate(hero,atDir(field.boss,[2,2]));for(const n of manuals[job])hero.known[n]=true")
  await snap('artfield'+i)
  await ev('lockOn(mobs.find(m=>m.boss));auto=true')
  await p.waitForTimeout(1160);await snap('artbattle'+i)
  await ev("travel(0);hero.bag=[item(0,9,13),item(0,9,14),item(0,9,12),item(7,9,25)]")
  await click('bag');await click('fusion')
  for(const id of ['fusePart0','fusePart1','fusePart2','fuseSoul1'])await click(id)
  await snap('fusion'+i)
  await click('fuseReview');await snap('fusionReview'+i);await click('fuseConfirm')
  assert.ok(await ev("hero.bag.length===2&&hero.bag[1].soul===1&&hero.bag[1].lock&&hero.bag[1].t===10&&hero.gear[0].t===11"))
  await snap('fuseOutput'+i)
 }
 assert.deepEqual(errs,[])
 console.log("3 classes, rotating armor, attack views, selective fusion and bag confirmed")
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
