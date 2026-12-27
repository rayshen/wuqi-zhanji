const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true})
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.stack);console.error(e.stack)})
 p.setDefaultTimeout(6500)
 const ev=t=>p.evaluate(t),tap=async i=>{
  const id=await ev("document.querySelector('#panel [data-do=\""+i+"\"]')?.id")
  await p.tap('#'+(id||i))
 }
 const snap=async n=>{
  await p.waitForTimeout(145)
  await p.screenshot({path:'build/saga-'+n+'.jpg',quality:95})
  const r=await ev(`view?{v:view,h:$('panel').clientHeight,scroll:$('panel').scrollHeight,under:Array.from(document.querySelectorAll('#panel .foot button')).filter(b=>b.getBoundingClientRect().bottom>innerHeight||b.getBoundingClientRect().right>innerWidth).map(b=>b.id),errors:Array.from(document.querySelectorAll('#panel [id]')).filter(e=>document.querySelectorAll('#'+e.id).length>1).map(e=>e.id)}:null`)
  if(r){console.log(n,r);assert.equal(r.under.length,0);assert.equal(r.errors.length,0)}
 }
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0');await ev('start(0);hero.roaming=false;hero.gear=fullGear(7);hero.lv=211;statLine(hero);travel(0)')
 await snap('hud');await tap('hourEvent');await snap('hour');await tap('close')
 await tap('story');assert(await ev("view==='chapterLetter'&&letterLevel===200"));await tap('continueStory');await snap('story');await tap('signOath');await snap('first')
 await tap('inquiry0');await tap('activity');await snap('inquiry');await tap('clue0')
 await ev('for(let i=0;i<600&&runArea.units.some(m=>m.hp&&tx(m.home)<20);i++)update(.05)')
 assert(await ev('!runArea.units.some(m=>m.hp&&tx(m.home)<20)'))
 await tap('activity');await tap('clue0')
 await ev('for(let i=0;i<150&&runArea.choice<0;i++)update(.05)')
 assert.equal(await ev('runArea.choice'),0)
 await tap('activity');await snap('clue');await tap('pursueTale')
 await ev('for(let i=0;i<1020&&!view;i++)update(.05)')
 await snap('report');await tap('storyReturn');await snap('second')
 for(let n=1;n<3;n++){
  await tap('inquiry'+n)
  await ev('for(const m of runArea.units)hurt(m,1e6,hero,true);relocate(hero,field.points[1]);enterSite(field.points[1]);hurt(runArea.boss,1e6,hero,true);for(let i=0;i<22;i++)update(.05)')
  await tap('storyReturn')
 }
 await snap('courts');await tap('tactics');await tap('school1');await tap('allMarks')
 for(let i=4;i<8;i++)await tap('markSlot'+i)
 await tap('school2');for(let i=4;i<8;i++)await tap('markSlot'+i)
 await tap('school1');await snap('seals');assert.equal(await ev('sealCounts().join()'),'0,4,4')
 await tap('storyHome')
 for(let i=0;i<2;i++){
  await tap('throne'+i);await snap('king'+i);await tap('challenge'+i)
  await tap('activity');await tap('pursueTale')
  await ev("for(let i=0;i<210&&!runArea.judgment;i++)update(.05);camZone=-1;drawWorld()")
  await snap('duel'+i)
  await ev("hurt(runArea.boss,1e6,hero,true);update(.05);for(const m of runArea.units)if(m.keeper)hurt(m,1e6,hero,true);hurt(runArea.boss,1e6,hero,true);for(let i=0;i<22;i++)update(.05)")
  await tap('storyReturn')
 }
 await snap('river');assert(await ev("riverNext().id===37&&!$('verdict1')"));await ev('voyage().step=18;panel()')
 await snap('end');assert(await ev('$("verdict2").disabled'))
 await tap('verdict1');await tap('ratify1');await snap('done');await tap('close')
 assert(await ev('tale().chapter===6&&hero.bag.filter(e=>e.crown!=null).length===2'))
 await tap('adventures');await tap('oracles');await snap('gods');await tap('enterOracle')
 await ev('for(let i=0;i<78;i++)update(.05)');await snap('oracle')
 await tap('activity');await tap('returnOracle');await tap('close')
 await tap('gate')
 // Before 300 without all twelve signs, only the first three continents are open.
 assert(await ev('hero.lv>=200&&hero.lv<300&&signsKnown()<12'))
 for(let i=0;i<5;i++){
  await tap('chapter'+i);await snap('map'+i)
  assert.equal(await ev('zones[selectedMap].land'),i+1)
  assert.equal(await ev('$("travel").disabled'),i>=3)
 }
 await tap('openActivities');await tap('abyssRoute');await snap('abyss')
 assert(await ev('selectedMap===20&&!$("travel").disabled'))
 await tap('starChart');await snap('stars')
 await tap('close');await ev("show('sets')");await snap('sets');await tap('wardrobe')
 for(let i=1;i<6;i++)if(i!==3){await tap('costume'+i);await snap('costume'+i)}
 await tap('source');await tap('close');await tap('gate');await tap('chapter0');await tap('close')
 await ev('travel(0)');await tap('adventures');await tap('yard');await tap('activity')
 await tap('tactics');await tap('school1');await tap('allMarks');await tap('activity');await tap('duelDemo')
 await ev('for(let i=0;i<200&&!fx.some(f=>f.type==="meteor");i++)update(.05)')
 await snap('rain')
 await tap('home');await tap('settings');await tap('musicUp');await tap('closeSettings')
 assert(await ev('!("pixel" in hero.rules)&&hero.rules.music===55&&tale().chapter===6'))
 for(const [width,height] of [[836,380],[1252,1156]]){
  await p.setViewportSize({width,height});await tap('story');await snap('story'+width);await tap('tactics');await snap('seal'+width);await tap('close')
 }
 assert.deepEqual(errs,[]);console.log('main story, both kings, seals, star gates, costume, trial, touch ok')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

