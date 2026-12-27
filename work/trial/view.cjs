const {chromium}=require('playwright'),fs=require('fs');fs.mkdirSync('build',{recursive:true})
;(async()=>{
const b=await chromium.launch({headless:true,channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true,deviceScaleFactor:1})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
let n=0;p.on('pageerror',e=>{if(n++<4)console.log(e.stack)})
const click=async id=>p.locator('#'+id).first().tap()
const shot=async id=>{await p.waitForTimeout(180);await p.screenshot({path:'build/'+id+'.jpg',quality:93})}
p.setDefaultTimeout(3800)
await p.goto('file://'+process.cwd()+'/web/index.html')
await p.waitForTimeout(650);await shot('select');await click('job0');await shot('town')
for(let x of ['map','char','wardrobe','bag','team','menu','settings','skillbook']){
 await click(x);await shot(x);await click('close')
}
await click('gate');await click('travel');await shot('field');await click('auto')
await p.waitForTimeout(4000);await shot('auto')
console.log(await p.evaluate(()=>[time,hero.hp,hero.kills,hero.bag.length,hero.lv,!!upgrade]))
await p.setViewportSize({width:1080,height:994});await shot('fold')
await p.setViewportSize({width:1115,height:495});await shot('wide')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
