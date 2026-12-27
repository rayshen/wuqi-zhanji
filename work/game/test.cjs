require('fs').mkdirSync('build',{recursive:true})
const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({headless:true,channel:'chrome'});try{
const p=await b.newPage({viewport:{width:960,height:540},hasTouch:true})
const err=[]
p.on('pageerror',e=>{console.error(e);err.push(e.message)})
p.setDefaultTimeout(5500)
const click=id=>p.locator('#'+id).tap()
const shot=async id=>{await p.waitForTimeout(160);await p.screenshot({path:'build/'+id+'.jpg',quality:93})}
const check=async x=>assert(await p.evaluate(x),x)
const wait=x=>p.waitForFunction(x)
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'web/index.html'))
await p.waitForSelector('#job0');await shot('select')
await click('job0');await shot('town');await click('team');await shot('bot');await click('join');await check('bot.ally')
await click('gate');await shot('field');await click('auto');await wait('drops.length>0');await shot('drops');await wait('!!upgrade');await shot('upgrade');await click('upgrade');await check('hero.gear[0].tier===2')
await click('bag');await click('rec');await check('hero.bag.length===0');await click('char');await shot('char');await click('close')
await click('gate');await p.reload();await click('job0');await check('hero.gear[0].tier===2')
await click('gate');await click('pickPlayer');await click('duel');await wait('bot.enemy');await shot('duel');await wait('bot.hp===0');await check('bot.gear.some(g=>!g)')
for(let i of [1,2]){
 await click('menu');await click('role');await click('job'+i);await click('gate');await click('sk0');await wait('hero.mp<180');await p.waitForTimeout(180);await shot('spell'+i);await click('sk2');await click('auto');await wait('hero.kills>0');await click('gate')
}
await p.setViewportSize({width:844,height:390});await shot('wide');await click('gate');await click('auto');await p.waitForTimeout(1500)
await p.setViewportSize({width:1100,height:1000});await shot('fold');await check('field && auto')
assert.deepStrictEqual(err,[]);console.log('All checks passed')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
