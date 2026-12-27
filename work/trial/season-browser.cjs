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
 const ev=src=>p.evaluate(src)
 await p.waitForSelector('#arrival.opening');await shot('gate13')
 await p.waitForSelector('#job0')
 await p.tap('#job0');await p.fill('#roleName','风');await click('enterWorld');await test('!hero')
 await p.waitForTimeout(2400);await p.fill('#roleName','铁马秋风');await shot('role13');await click('enterWorld');await test("!$('arrival')")
 await wait('!document.getElementById("arrival")')
 await test("hero.name==='铁马秋风'")
 const panelShot=async name=>{
  await shot(name)
  const result=await ev(`[view,$('panel').clientHeight,$('panel').scrollHeight,Array.from(document.querySelectorAll('#panel .scroll')).map(a=>[a.className,a.clientHeight,a.scrollHeight])]`)
  console.log(name,result)
 }
 await shot('city13')
 await click('char');await panelShot('newgear')
 await click('statView');await panelShot('attr13');await click('close')
 await ev('hero.lv=220;hero.gear=fullGear(9);hero.gear[0].style=4;hero.gear[0].plus=6;hero.gear[0].edge=2;hero.gear[0].luck=3;hero.bag=fullGear(8);hero.frags=100;hero.gold=50000;hero.pages=10;hero.hp=5000;statLine(hero);hero.hp=hero.max')
 await click('char');await panelShot('gear13')
 await click('turnRight');await test("rotation===1");await shot('side13')
 await click('spin');await p.waitForTimeout(630);await test("rotation!==2");await click('spin')
 await click('statView');await panelShot('stat13');await click('close')
 await click('skillbook');await panelShot('skill13')
 await click('learn8');await test('!hasSpell(8)&&$("assign0").disabled');await panelShot('locked13');await ev('hero.bag.push(volumeOf(8,zones[32]));panel()');await click('learnVolume');await click('study');await click('assign0');await test('hero.hot[0]===8&&hero.mastery[8]===1');await click('close')
 for (const name of ['bag','wardrobe','forge']){await click(name);await panelShot(name+'13');await click('close')}
 await click('gate');await click('chapter'+await p.evaluate('landTab(34)'));await click('zone34');await panelShot('map13');await click('travel')
 await shot('wild13')
 await ev('travel(0);start(1)');await click('skillbook');await click('learn16');await panelShot('mage13');await click('close')
 await ev('start(2)');await click('skillbook');await click('learn14');await panelShot('tao13');await click('close')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
