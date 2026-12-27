const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1152,height:648},hasTouch:true})
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>console.error(e.stack.slice(0,390)))
 p.on('console',c=>{if(['warning','error'].includes(c.type))console.error(c.text().slice(0,460))})
 const ev=s=>p.evaluate(s)
 const snap=async name=>{await p.waitForTimeout(170);await p.screenshot({path:name+'.jpg',type:'jpeg',quality:94})}
 await p.goto(pathToFileURL('Longsha.html').href)
 await p.waitForSelector('#job0')
 await ev('window.requestAnimationFrame=()=>0')
 await p.waitForTimeout(230)
 console.log('webgl:',await ev('Oblique.canRenderIntro()'))
 await snap('intro')
 for(let [name,cmd] of [['town','start(0)'],['field','travel(1)'],['den','travel(1,2)'],['lord','relocate(hero,atDir(field.boss,[1,1],3));target=mobs.find(a=>a.boss);hero.face=-2.4;hero.gear=fullGear(3);statLine(hero)'],['wings','travel(0);hero.gear=slots.map((_,i)=>highModel(i,9));statLine(hero);hero.face=1.57'],['preview','show("gear");rotation=0']]){
  await ev(cmd+';clock+=1;drawWorld();refresh();clock+=1;drawWorld()')
  console.log(name,await ev('[Oblique.stats,zone.id,layer,areaName(),hero.x,hero.y,mobs.slice(0,4).map(o=>o.model)]'))
  await snap(name)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
