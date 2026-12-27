const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.stack);console.error(e.stack)})
 p.setDefaultTimeout(6500)
 const ev=t=>p.evaluate(t),tap=async i=>{
  const id=await ev("document.querySelector('#panel [data-do=\""+i+"\"]')?.id")
  await p.tap('#'+(id||i))
 }
 const snap=async n=>{
  await p.waitForTimeout(145)
  await p.screenshot({path:'build/river-'+n+'.jpg',quality:95})
  const r=await ev(`view?{v:view,h:$('panel').clientHeight,scroll:$('panel').scrollHeight,under:Array.from(document.querySelectorAll('#panel .foot button')).filter(b=>b.getBoundingClientRect().bottom>innerHeight||b.getBoundingClientRect().right>innerWidth).map(b=>b.id),errors:Array.from(document.querySelectorAll('#panel [id]')).filter(e=>document.querySelectorAll('#'+e.id).length>1).map(e=>e.id)}:null`)
  if(r){console.log(n,r);assert.equal(r.under.length,0);assert.equal(r.errors.length,0)}
 }
 await p.addInitScript(()=>{let seed=719;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)})
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0')
 await ev("start(0);hero.lv=300;hero.roaming=false;hero.gear=fullGear(10);statLine(hero);tale().chapter=5;tale().kings=[1,1];tale().choices=[3,3,3];setDefaultMarks(3);stars().mask=4095;travel(0)")
 await snap('town')
 await tap('story');assert(await ev("view==='chapterLetter'&&letterLevel===300"));await tap('continueStory');await snap('opening');await tap('riverIndex');await snap('index');await tap('storyHome')
 await tap('launchRiver0');await snap('rescue');await tap('activity');await tap('riverPost0')
 await ev('for(let i=0;i<700&&riverWatch(runArea.posts[0]);i++)update(.05)')
 assert(await ev('!riverWatch(runArea.posts[0])'))
 await tap('activity');await tap('riverPost0');await ev('for(let i=0;i<300&&goal;i++)update(.05)')
 assert.equal(await ev('runArea.followers.length'),1)
 const jump=async k=>{await ev("travel(0);voyage().step="+k+";leaf=0;show('chronicle')")}
 await jump(3);await tap('launchRiver3');await tap('activity');await tap('riverPost0')
 await ev('for(let i=0;i<240&&!runArea.bolt;i++)update(.05);refresh()')
 await snap('bolt');assert(await ev("!!runArea.bolt&&$('topmenu').classList.contains('compact')"))
 await jump(9);await tap('launchRiver9');await ev("for(const m of runArea.units)hurt(m,1e6,hero,true)")
 await tap('activity');await tap('riverPost0')
 await ev('for(let i=0;i<180&&!view;i++)update(.05)')
 assert.equal(await ev('view'),'dial')
 await snap('dial')
 for(const i of [0,0,1,2,2])await tap('turnDial'+i)
 await ev('for(let i=0;i<30;i++)update(.05)')
 assert(await ev("runArea.won&&view==='local'"));await snap('solved')
 await tap('storyReturn');await snap('choice')
 await ev("travel(0);voyage().step=12")
 for(let n=37;n<49;n++){
  await ev('travel('+n+');show("local")')
  if(n===37)await snap('lamp')
  const points=await ev(`(()=>{const c=$('localmap'),r=c.getBoundingClientRect(),a=point('letter'),b=c.sites.find(t=>t.o===a)
    return [[b.x,b.y],[a.x/W*c.width,a.y/H*c.height]].map(([x,y])=>[r.left+r.width*x/c.width,r.top+r.height*y/c.height])})()`)
  for(const [x,y] of points){
   await p.touchscreen.tap(x,y)
   assert.equal(await ev('goal?.site?.type'),'letter','letter '+n)
   await ev("show('local')")
  }
  if(n===37){
   await tap('route'+await ev('field.points.indexOf(point("letter"))'))
   await ev("for(let i=0;i<800&&goal&&!view;i++)update(.05)")
   assert.equal(await ev('view'),'letter')
   await snap('letter');await tap('takeLamp');assert.equal(await ev('stars().dust'),3)
  }
 }
 await jump(11);await tap('launchRiver11');await tap('activity');await tap('riverFight')
 await ev('for(let i=0;i<140&&!runArea.judgment;i++)update(.05)')
 await snap('bridge')
 await jump(17);await snap('throne')
 await tap('launchRiver17');await ev("menuPin=false;riverPursue();for(let i=0;i<100&&!runArea.warning;i++)update(.05);refresh()")
 await snap('strike')
 await ev('hurt(runArea.boss,1e7,hero,true);update(.05);refresh()')
 await snap('clones');assert.equal(await ev('livingImages().length'),2)
 await tap('activity');await snap('self')
 for(const [width,height] of [[852,393],[1252,1156]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(200)
  for(let k=0;k<18;k++){
   await jump(k);await tap('launchRiver'+k);await tap('activity')
   const bad=await ev(`Array.from(document.querySelectorAll('#panel button')).filter(b=>{const r=b.getBoundingClientRect();return !b.disabled&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==b}).map(b=>b.id)`)
   assert.deepEqual(bad,[],width+' '+k)
   if(k===13)await snap('gate'+width)
  }
  await ev("travel(0);voyage().step=18;leaf=0;show('chronicle')")
  await snap('verdict'+width)
 }
 await tap('verdict2');await tap('ratify2')
 assert(await ev('tale().chapter===6&&tale().ending===2'))
 await p.setViewportSize({width:1080,height:608});await snap('ending')
 assert.deepEqual(errs,[]);console.log('18 case panels, overworld map hits, dial, rescue, warning, clones and verdict OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

