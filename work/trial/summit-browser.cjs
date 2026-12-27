const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 try{
  for(const [width,height] of [[1080,608],[852,393],[1252,1156]]){
   const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width,height}})
   p.on('pageerror',err=>{errors.push(err.message.slice(0,200));console.log(errors.at(-1))})
   p.setDefaultTimeout(8000)
   const ev=s=>p.evaluate(s),tap=async id=>p.tap('#'+await ev("$('panel_"+id+"')&&!$('veil').hidden?'panel_"+id+"':'"+id+"'"))
   const check=async s=>assert(await ev(s),s)
   const shot=async name=>{
    await p.screenshot({path:'build/summit-'+name+width+'.jpg',quality:94})
    // Frame corners intentionally project outside the box. Test content, not pseudo-elements.
    const overflow=await ev(`(()=>{if($('veil').hidden)return []
     const a=$('panel').getBoundingClientRect()
     return Array.from($('panel').children).filter(k=>{const b=k.getBoundingClientRect()
      return b.x<a.x||b.y<a.y||b.right>a.right||b.bottom>a.bottom||b.right>innerWidth||b.bottom>innerHeight
     }).map(k=>[k.className,k.tagName])})()`)
    assert(!overflow.length,name+width+JSON.stringify(overflow))
   }
   await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
   await p.waitForSelector('#job0')
   await tap('job0');await p.fill('#roleName','寻灯客');await tap('enterWorld')

   await ev(`hero.lv=300;hero.roaming=false;stars().mask=4095;hero.gold=98000;hero.frags=888;hero.journey.stones=60
    hero.gear=slots.map((_,s)=>highModel(s,2,1,10));statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax
    hero.bag=[highModel(0,2,1,20),highModel(0,2,2,25),highModel(0,2,1,19),highModel(0,0),highModel(0,1),highModel(1,5),highModel(0,4),highModel(0,5),highModel(0,6),highModel(0,7),highModel(0,8),highModel(0,9)]
    Object.assign(hero.bag[0],{plus:5,luck:6,edge:2,style:3})
    hero.journey.bounties={4:5,5:18};persist();refresh()`)
   await tap('forge');await shot('smith')
   await tap('fusion');await tap('fusePart0')
   await check("document.querySelector('.forgeNext').innerText.includes('墟·龙皇断潮')&&$('panel').innerText.includes('还缺')===false")
   await shot('recipe')
   await tap('fusePart1');await tap('fusePart2');await tap('fuseReview')
   await shot('confirm');await tap('fuseConfirm')
   await check("view==='bag'&&gearLevel(hero.bag[selectedItem])===340&&hero.bag[selectedItem].luck===6&&hero.bag[selectedItem].edge===2")
   await shot('bag');await tap('bagItem0');await check("document.querySelector('.verdict').textContent.includes('保留身上')")
   await tap('clearance');await tap('clearLevel380');await shot('scrap');await tap('close')
   await tap('forge');await tap('huntBook');await tap('huntLand4')
   await shot('four');await tap('huntMap49')
   await check("view==='map'&&selectedMap===49&&$('panel').innerText.includes('340')")
   await shot('map');await tap('huntBook');await tap('huntLand5')
   await shot('five');await tap('tryModel9');await p.waitForTimeout(160);await shot('blade')
   await check("view==='wardrobe'&&$('panel').innerText.includes('无极开天')&&!$('source')")
   await tap('highLook7');await tap('source')
   await check("view==='tierSources'&&$('panel').textContent.includes('380')")
   await tap('backToLook');await tap('huntBook')
   await ev('hero.journey.bounties[5]=31;panel()')
   await tap('huntPartMenuBottom');await tap('pickSide2');await tap('pickPrize2')
   await shot('prize');await tap('chooseInk');await shot('ink');await tap('addInk4')
   await tap('takePrize')
   await check("hero.gear[0].style===4&&view==='bag'&&hero.bag.at(-1).house===2&&gearLevel(hero.bag.at(-1))===380&&hero.bag.at(-1).s===2&&!hero.journey.bounties[5]")
   await ev("show('settings');settingsPage=1;panel()")
   await tap('floor350');await shot('filter');await check("hero.rules.floor===350")
   await ev("hero.journey.bounties[4]=31;openHuntBook(4)")
   await tap('huntPartMenuBottom');await tap('chooseInk');await tap('addInk2');await tap('takePrize')
   await check("hero.gear[0].tide===2&&!hero.journey.bounties[4]")
   await ev("travel(0);hero.bag=[highModel(0,8),highModel(0,8),highModel(0,8)];show('bag',0)")
   await tap('fusion');for(let i=0;i<3;i++)await tap('fusePart'+i)
   await tap('fuseReview');await tap('fuseConfirm')
   await check("hero.bag.length===1&&gearLevel(hero.bag[0])===400&&titleOf(hero.bag[0])==='敕·无极开天'")
   await tap('putOn')
   await check("gearLevel(hero.gear[0])===400")
   await p.reload();await p.waitForSelector('#job0');await tap('job0');await tap('enterWorld')
   await check("gearLevel(hero.gear[0])===400&&!bountyState(4).count&&!bountyState(5).count&&hero.rules.floor===350")
   assert.deepEqual(errors,[])
   console.log(width,'330 → 340, 390 → 400, orders, look, auto-loot, signs, both engravings, wear & reload passed')
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})

