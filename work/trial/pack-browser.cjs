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
    await p.screenshot({path:'build/pack-'+name+width+'.jpg',quality:94})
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
   await ev(`hero.lv=300;hero.roaming=false;hero.gold=218749;hero.frags=1041;hero.pages=9;hero.reviveScrolls=2
    hero.gear=fullGear(10).map((e,s)=>({...e,realm:4,house:s===13?2:1}))
    statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax
    window.setBag=()=>{hero.bag=[{...item(2,6,8),origin:0,source:'散人',dur:1194},{...item(13,6,8),origin:0,source:'散人'},
     {...item(12,6,14),lock:true},{...item(0,8,21),plus:9},{...item(4,9,18),lock:true}]}
    setBag();refresh();persist()`)
   await tap('bag');await check("view==='bag'&&recyclePlan().count===2&&$('pockets').children.length===60&&$('panel').textContent.includes('17 / 60')")
   await check("document.querySelector('.scrapInfo').textContent.includes('可一键回收')")
   await shot('bag');await tap('bagItem1')
   await check("document.querySelector('.scrapInfo').textContent.includes('可一键回收')")
   await tap('rec')
   await check("view==='bag'&&hero.bag.length===3&&hero.gold===220189&&hero.frags===1045&&hero.pages===9&&hero.reviveScrolls===2")
   await p.tap('[data-stock="revive"]')
   await check("!$('scrap')&&!$('transfer')&&document.querySelector('.stockInfo').textContent.includes('复活卷轴')")
   await shot('stack')
   await p.tap('[data-stock="pages"]');await check("!$('scrap')&&document.querySelector('.stockInfo').textContent.includes('技能残卷')")
   await ev("setBag();selectedItem=0;panel()");await tap('scrap');await check("view==='bag'&&hero.bag.length===4")
   await tap('clearance');await check("clearSelection.size===1&&$('clearReview').textContent.includes('直接回收')");await tap('clearReview')
   await check("view==='bag'&&hero.bag.length===3&&hero.pages===9&&hero.reviveScrolls===2")
   await tap('close');await tap('forge');await check("view==='smith'&&!!$('fusion')&&!$('portrait')")
   await shot('smith');await tap('fusion');await check("view==='fusion'&&!!$('materials')");await shot('fusion')
   await tap('smith');await tap('work_enhance');await tap('enhanceSlot0');await shot('enhance')
   await tap('strengthen');await check("view==='smith'&&hero.gear[0].plus===1")
   await tap('close');await ev("hero.bag=[item(0,6,8),item(0,6,14),item(0,6,19)];travel(48);refresh()")
   await tap('forge');await tap('fusion');await tap('fusePart0');await tap('fusePart1');await tap('fusePart2')
   await tap('fuseTown');await check("view==='fusion'&&zone.id===0&&crucible.length===3")
   await tap('fuseReview');await tap('fuseConfirm')
   await check("view==='bag'&&hero.bag.length===1&&hero.bag[0].t===7")
   await tap('close')
   await ev("stars().mask=2047;stars().dust=3;relocate(hero,point('portal'));field.inside=point('portal');show('map',50)")
   await check("portalHere()&&$('travel').disabled&&$('chapter4').textContent.includes('11/12')")
   await shot('locked');await tap('findSigns')
   await check("view==='starChart'&&skyChoice===11&&!$('makeSign').disabled&&!!$('trail47')")
   await shot('stars');await tap('makeSign');await tap('goSky');await check("!$('travel').disabled&&signsKnown()===12&&!stars().dust")
   await tap('travel');await check("zone.id===50&&signsKnown()===12")
   await ev("hero.roaming=false;travel(48);const moonBoss=wildLord();relocate(hero,atDir(moonBoss,[1,0]));lockOn(moonBoss,false);moonBoss.cool=time+.25;refresh()")
   await p.waitForFunction('hazards.some(p=>p.source.moon&&p.line)')
   await p.waitForTimeout(330);await shot('duel')
   await p.waitForFunction('hero.wound>time')
   assert.deepEqual(errors,[])
   console.log(width,'gear + stack slots, recycling, forge, fusion, zodiac gate, moon guard passed')
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
