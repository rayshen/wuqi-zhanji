const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
fs.mkdirSync('build',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true})
 p.setDefaultTimeout(8000)
 await p.addInitScript(()=>{let seed=731; Math.random=()=>((seed=seed*16807%2147483647)/2147483647)})
 const errors=[]
 p.on('pageerror',err=>{if(errors.length<6)console.error(err);errors.push(err.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,90))})
 const click=async id=>{
  await p.locator('#'+id).tap()
  if(id.startsWith('job')){
   if(await p.locator('#roleName').count())await p.fill('#roleName','云山'+id.slice(3))
   await p.locator('#enterWorld').tap()
   await p.waitForSelector('#arrival',{state:'detached'})
  }
 }
 const shot=async id=>{await p.waitForTimeout(150);await p.screenshot({path:'build/'+id+'.jpg',quality:94})}
 const test=async expression=>assert.ok(await p.evaluate(expression),expression)
 const wait=expression=>p.waitForFunction(expression,null,{timeout:19000})
 const menu=async (id,sub='')=>{await click(id);if(sub)await click(sub)}
 const face=async id=>{await shot(id);await click('close')}
 const go=async id=>{await click('gate');await click('chapter'+await p.evaluate('landTab('+id+')'));await click('zone'+id);await click('travel')}
 await p.goto(pathToFileURL(process.argv[2]||'web/index.html').href)
 const ev=expr=>p.evaluate(expr)
 await click('job0')
 await click('settings');await click('config1');await click('floor7');await shot('filter13')
 await click('config2');await click('hpUp');await shot('battle13')
 await click('config3');await click('barSlot1');await click('barChoice7');await shot('custom13');await click('closeSettings')
 await test('hero.rules.floor===7&&hero.rules.hp===60&&hero.bar[1]===7')
 await click('yard');await shot('yard13')
 const touchLoot=async n=>{
  const [x,y]=await ev('(()=>{const p=drops['+n+'],r=canvas.getBoundingClientRect();return [r.x+scale*(p.x-camX),r.y+scale*(p.y-camY-12)]})()')
  await p.touchscreen.tap(x,y)
 }
 await touchLoot(0)
 await test('!hero.bag.length&&goal')
 await wait('hero.bag.length===1')
 await shot('yardloot13');await click('wear');await test('hero.gear[0].t===11')
 await click('activity');await shot('yardmenu13');await click('duelDemo');await wait('runArea.hits>1')
 await shot('dragon13')
 await click('activity');await click('fieldTrial1')
 await shot('yardice13')
 await p.setViewportSize({width:1252,height:1156});await shot('yardfold13')
 await click('home');await test('!inYard()&&hero.lv===80&&hero.gear[0].t===0&&!hero.bag.length&&hero.rules.floor===7')
 await p.reload();await click('job0');await test('hero.bar[1]===7&&hero.rules.hp===60')
 await p.setViewportSize({width:1080,height:608})
 await ev('hero.lv=200;hero.gear=fullGear(7);hero.gold=50000;hero.frags=10;hero.gear[0].dur=2010;hero.gear[1].dur=930;statLine(hero)')
 await click('forge');await click('work_repair');await shot('smith13')
 await click('mend3');await click('confirmSmith');await test('!damaged(hero.gear[0])')
 await click('work_oil');await click('drinkOil');await shot('oil13')
 await click('work_buy');for(let n=0;n<4;n++)await click('supply1')
 await click('supply2');await click('work_edge');await click('material0');await shot('kiln13')
 await click('submitBlade');await click('confirmSmith');await test('!hero.gear[0]&&kilnSeconds()>0');await ev('hero.smith.order.until=Date.now()-1;clockSmith()')
 await click('takeBlade');await click('dummyBlade');await test('!hero.gear[0].trialEdge&&hero.gear[0].luck===1')
 await click('close');await click('gate');await click('chapter'+await p.evaluate('landTab(32)'));await click('zone32');await click('travel');await shot('giants13')
 await click('pickPlayer');await test('target?.bot&&!attacking');await click('auto');await test('!!autoPlayer&&attacking')
 await wait('hero.pkKills>0||view==="dead"');await test('hero.pkKills===1&&!auto&&!attacking&&!pk')
 assert.deepEqual(errors,[]);console.log('yard, settings, physical pickup, temporary gear, smith, pursuit passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
