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
    await p.screenshot({path:'build/v2-'+name+width+'.jpg',quality:94})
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

   await ev(`hero.lv=300;hero.roaming=false;hero.lettersRead=3;hero.riseNotice=0;hero.gear=slots.map((_,s)=>highModel(s,3,1,19));hero.gear[0].luck=8;hero.pots.fill(280);hero.mastery.fill(3);stars().mask=4095;statLine(hero);hero.hp=hero.max;travel(0)
    hero.bag=[item(1,2,0),item(2,1,2),{...item(4,1,4),lock:true}]
    for(let i=1;i<=6;i++)divine().seen[i]=1;refresh()`)
   await tap('lord');await check("view==='artifact'");await tap('book1');await tap('wearTreasure')
   await check('hero.bane>0');await shot('relic')
   await tap('close');await tap('char');await shot('role');await tap('altar0');await tap('oldBook');await check("view==='codex'")
   await ev('closePanel()');await tap('bag');await tap('clearance')
   await check("!clearSelection.size");await tap('bagItem0');await tap('bagItem1');await shot('batch');await tap('clearTake')
   await check("hero.bag.length===1&&hero.bag[0].lock")
   await ev('closePanel()');await tap('story');await shot('story');await check("!!$('followLead')||!!$('panel_followLead')")
   await ev('closePanel()');await tap('adventures');await shot('hall')
   await tap('marchHub');await shot('gate')
   if(width===1080){
    await ev("window.realNow=Date.now;window.tideTime=new Date(2026,1,1,0,14,59).getTime();Date.now=()=>tideTime;panel()")
    await tap('currentTide');await tap('marchPick1');await check("$('marchTide').disabled")
    await ev('tideTime+=1500');await p.waitForFunction("!$('marchTide').disabled");await ev('Date.now=realNow')
    await tap('marchHub');await tap('marchPick4')
   }
   await ev('ascent().merit=meritGoal;panel()');await tap('marchGo')
   await check('inMarch()&&runArea.i===4&&runArea.boss.model===1');await ev('lockOn(runArea.boss);auto=true;runArea.boss.hp=splitFloor(runArea.boss)');await p.waitForTimeout(950);await shot('fight')
   await ev('for(const m of shadesAlive())hurt(m,1e8,hero,true);runArea.boss.phase=2;hurt(runArea.boss,1e8,hero,true)')
   await check("hero.lv===400&&view==='marchResult'");await shot('rise');await tap('marchLeave');await tap('bondPick2');await tap('bondSelect');await shot('pet')
   await check("hasBond()&&companions.some(a=>a.owner===hero)")
   await ev("quest(50).big=quest(51).big=1;hero.gear=slots.map((_,s)=>highModel(s,7,1,18));statLine(hero);hero.hp=hero.max")
   await tap('beastBag');await shot('petbag');await tap('companions')
   await ev("giveBeastGear(2,2);show('bag')");await tap('goodsBag')
   await p.locator('#goodsSlot24').scrollIntoViewIfNeeded();await tap('goodsSlot24');await shot('stock')
   await check("goodsIndex===24&&$('goodsSlot24').getBoundingClientRect().bottom<document.querySelector('.bagFoot').getBoundingClientRect().top+2")
   await ev('closePanel()');await tap('adventures');await tap('marchHub');await tap('marchPick6');await tap('inviteMarch');await check('challengeParty().length')
   await tap('marchGo');await check('inMarch()&&runArea.i===6')
   await ev("show('local')");await tap('focusMarch');await p.waitForFunction("runArea.boss.broken",null,{timeout:12000});await p.waitForTimeout(800);await shot('double')
   await ev("travel(0);hero.bossAt[54]=0;travel(54,2);window.finalMob=mobs.find(a=>a.future);relocate(hero,freeSpot(atDir(finalMob,[1,0],3),hero));lockOn(finalMob);auto=true");await p.waitForTimeout(2300);await shot('future')
   await check('finalMob.lv===500&&finalMob.model===job&&!!music?.source.loop')
   assert.deepEqual(errors,[])
   console.log(width,'passed',await ev('[hero.lv,hero.power,music.name,ascent().breed,bots.length]'))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1})

