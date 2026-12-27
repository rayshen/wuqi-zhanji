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
    await p.screenshot({path:'build/v21-'+name+width+'.jpg',quality:94})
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
   await tap('job2');await p.fill('#roleName','望潮客');await tap('enterWorld')
   await ev(`hero.lv=500;hero.roaming=false;hero.lettersRead=3;hero.riseNotice=0
    hero.gear=slots.map((_,s)=>highModel(s,7,1,19));hero.gold=900000;hero.journey.stones=22
    hero.bag=[highModel(3,5),highModel(2,8)];for(const i of manuals[job])hero.known[i]=true
    stars().mask=4095;statLine(hero);hero.hp=hero.max;travel(0);refresh()`)
   await tap('skillbook');await tap('learn15');await shot('skill')
   await tap('toggleArt');await check('!enabledArt(15)');await tap('toggleArt')
   await tap('manaFloor');await check('manaFloor()===30')
   await ev("closePanel();show('bag')");await tap('goodsBag')
   const k=await ev("bagGoods().findIndex(r=>r[0]==='pot3')")
   await tap('goodsSlot'+k)
   const a=await ev("stockKeys.indexOf('pot3')")
   await tap('stockTransfer'+a);await check("!hero.pots[3]&&storedStock('pot3')")
   await shot('stocked');await tap('stockTransfer'+a);await check("hero.pots[3]&&!storedStock('pot3')")
   await ev("openSmith('enhance')");await tap('work_recast');await shot('recast')
   await tap('ashTide2');await check('hero.bag[0].lock&&hero.bag[0].tide===2')
   await tap('ashBreak');await tap('ashYes');await check('hero.bag.length===1')
   await ev("closePanel();quest(49).big=1;fieldStory(49);leaf=0;show('chronicle')")
   await tap('oldChapters');await tap('signOath');await shot('case');await tap('inquiry0')
   await check('inTale()&&runArea.n===0')
   await ev("travel(0);ascent().future=true;ascent().vault=true;ascent().wins[7]=1;ascent().bests={7:42};chooseCompanion(1)");await tap('story')
   await tap('verdict0');await tap('ratify0');await check('tale().ending===0')
   await tap('oldChapters');await check("tale().chapter===1&&!!$('inquiry0')")
   await ev("closePanel();travel(1);window.rival=bots.find(b=>b.rival===2);enterHunter(rival,1,0,50);placeHunter(rival);relocate(rival,freeSpot(atDir(hero,[1,0]),rival));lockOn(rival,false);toggleAuto()")
   await check("view==='pact'");await shot('pact');await tap('acceptPact');await check("hero.gold===816000&&rival.pactUntil>0")
   await ev("travel(0);marchChoice=8;show('marchHub')");await shot('echo');await tap('inviteMarch');await tap('marchGo')
   await check('inMarch()&&runArea.i===8&&runArea.boss.reseal')
   await ev("lockOn(runArea.boss);auto=true");await p.waitForFunction("runArea.boss.broken",null,{timeout:12000})
   await p.waitForFunction("hazards.length>0");await shot('omen')
   await ev("travel(0);hero.reviveScrolls=0;hero.pendingGoods.revive=1;hero.hp=0;show('dead')")
   await tap('revive');await check('hero.hp===hero.max&&!availableScrolls()')
   await ev("persist()")
   await p.reload();await p.waitForSelector('#job2');await tap('job2')
   if(await p.locator('#enterWorld').isVisible())await tap('enterWorld')
   await p.waitForFunction('hero?.lv===500')
   await check("hero.bag[0].tide===2&&tale().ending===0&&voyage().step===0&&manaFloor()===30")
   assert.deepEqual(errors,[])
   console.log(width,'review passed',await ev('[hero.lv,hero.power,ascent().breed,bots.length]'))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1})

