const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const url=pathToFileURL(process.argv[2]||'build/Longsha.html').href
 const errors=[]
 try{
  for(const [width,height] of [[1080,608],[852,393],[1252,1156]]){
   const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width,height}})
   p.on('pageerror',err=>errors.push(err.message.slice(0,200)))
   p.setDefaultTimeout(15000)
   const ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id)
   const check=async s=>assert(await ev(s),s)
   const shot=async name=>{
    await p.screenshot({path:'build/smith-'+name+width+'.jpg',quality:93})
    await check(`$('panel').scrollWidth<=$('panel').clientWidth+2&&$('panel').scrollHeight<=$('panel').clientHeight+2`)
   }
   await p.goto(url);await p.waitForSelector('#job0')
   await tap('job0');await p.fill('#roleName','燕回');await tap('enterWorld')
   await ev(`hero.lv=300;hero.gear=fullGear(11);hero.gold=500000;hero.frags=100;hero.journey.stones=16
    statLine(hero);hero.hp=hero.max
    hero.bag=[{...item(0,8,19),plus:7,luck:7,edge:4,cap:40,house:1,style:4,tide:1},
    {...item(0,8,25),style:1,house:2,plus:3},{...item(0,8,13),house:1},
    item(2,8,8),item(5,8,24),{...item(0,8,9),lock:true}]
    hero.store=[item(1,1,2)];persist()`)
   await tap('bag');await shot('bag')
   await tap('fusion');await shot('list');await tap('fusePart0')
   await check("!$('fusePart3')&&!$('fusePart4')&&$('fusePart5').disabled")
   await tap('fuseTrack');await check('hero.rules.pattern.t===8')
   await tap('fusePart1');await tap('fusePart2');await tap('fuseSoul1')
   await p.waitForTimeout(2400);await shot('recipe')
   await tap('fuseReview');await shot('review');await tap('fuseBack')
   await tap('fuseReview');await tap('fuseConfirm')
   await check("view==='bag'&&hero.bag.length===4&&hero.bag[3].luck===7&&hero.bag[3].edge===4&&hero.bag[3].soul===1&&hero.bag[3].plus===7&&hero.bag[3].roll===25&&hero.bag[2].lock")
   await ev(`hero.gear.forEach((e,i)=>{e.house=i<5?1:2});statLine(hero);hero.rules.reserve=true;delete hero.rules.pattern
    hero.bag.splice(0,3);hero.bag.unshift(...[1,2].flatMap(t=>[0,2,3,5,6,8,12,16].map(s=>({...item(s,t,21),house:1}))))
    hero.bag.unshift({...item(0,0,3),luck:2},{...item(1,2,5),lock:true},{...item(5,1,12),plus:2},{...item(0,1,12),style:0})
    hero.bag.push({...item(2,2,23),house:2})
    selectedItem=4;panel()`)
   await check("recyclePlan().count===0")
   await tap('clearance');await tap('clearLevel150');await tap('clearLevel100')
   await tap('clearOrdinary');await check("clearSelection.size===16&&$('clearItem1').disabled")
   await shot('levels');await tap('clearItem4');await tap('clearReview')
   await check("clearSelection.size===15");await shot('confirm')
   await tap('clearBack');await tap('clearOrdinary');await tap('clearReview');await tap('clearTake')
   await check("view==='bag'&&hero.bag.length===6&&hero.store.length===1&&hero.bag[4].luck===7")
   await p.reload();await p.waitForSelector('#job0');await tap('job0');await tap('enterWorld')
   await check("hero.bag.length===6&&hero.store.length===1&&hero.bag[4].edge===4")
   assert.deepEqual(errors,[])
   console.log(width,'fusion matching, preview, bank, 16 old items, 6 protected, save passed')
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
