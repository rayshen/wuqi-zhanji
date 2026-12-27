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
    await p.screenshot({path:'build/journey-'+name+width+'.jpg',quality:94})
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
   await ev('hero.gold=150000;hero.lv=199;statLine(hero);hero.xp=0;grantLevels(1);refresh()')
   await check("hero.lv===200&&!$('chapterBell').hidden")
   await p.waitForTimeout(850);await shot('two')
   await tap('chapterBell');await check("view==='chapterLetter'&&letterLevel===200")
   await shot('second');await tap('continueStory');await check("view==='chronicle'&&tale().chapter===0")
   await tap('close');await tap('shop')
   await tap('scrollBuy');await check('hero.gold===100000&&hero.reviveScrolls===1')
   await tap('career');await tap('chooseCareer2');await shot('career');await tap('careerConfirm')
   await check("hero.gold===0&&hero.lv===200&&job===2&&hero.reviveScrolls===1&&!unreadChapter()")
   await tap('shop');await shot('shop');await tap('close')
   await ev("gainBook(12);hero.journey.tokens=8;hero.journey.stones=5;hero.frags=28;addIron(4);stars().dust=2;hero.bag.push(item(0,1,2));persist()")
   await tap('bag');await check("$('panel').querySelector('header').textContent.includes('残卷 12')")
   await tap('goodsBag');await shot('items')
   await check("view==='goodsBag'&&document.querySelectorAll('.stockTile').length===16&&$('goodsSlot0').textContent.includes('×12')&&!$('panel').querySelector('#panel_rec,#rec')")
   for(let i=0;i<16;i++){
    await tap('goodsSlot'+i)
    await check("document.querySelector('.stockInfo h3').textContent===bagGoods()["+i+"][1]&&document.querySelector('.stockInfo b').textContent==bagGoods()["+i+"][2]")
    if(i===3)await shot('ore')
   }
   await tap('goodsSlot0');await tap('skillbook');await check("view==='skillbook'")
   await tap('study');await check('hero.pages===10')
   await tap('close');await tap('bag');await tap('goodsBag');await check("$('goodsSlot0').textContent.includes('×10')")
   await tap('goodsSlot2');await tap('goodsOil');await check("view==='smith'&&smithTab==='oil'")
   await tap('close')
   await ev('hero.lv=299;statLine(hero);grantLevels(3);refresh()')
   await p.waitForTimeout(840);await shot('three');await tap('story');await check("view==='chapterLetter'&&letterLevel===300")
   await shot('third');await tap('letterMap');await check("view==='map'&&selectedMap===45")
   await tap('close');await p.reload();await p.waitForSelector('#job0')
   await check("$('job0').textContent.includes('道士')&&$('job0').textContent.includes('寻灯客')")
   await tap('job0');await tap('enterWorld')
   await check('job===2&&hero.lv===300&&!unreadChapter()&&hero.reviveScrolls===1&&hero.pages===10&&hero.ore===4')
   await ev("window.tickGame=update;update=()=>{};hero.roaming=false;travel(1,2);window.slay=()=>hurt(hero,1e9,mobs.find(m=>m.boss),true);slay()")
   await shot('scroll');await tap('revive');await check('hero.hp===hero.max&&!hero.reviveScrolls')
   await ev('slay();goBack()');await check("view==='dead'&&!$('revive')")
   await tap('backHome');await check('hero.hp&&zone.id===0')
   await ev("hero.gear=fullGear(11);statLine(hero);hero.hp=hero.max;hero.rules.detour=true;travel(47);show('shop')");await check("!!$('scrollBuy')&&!$('buy0')");await tap('close')
   await ev("show('local')");await shot('local')
   await tap('route'+await ev("field.points.indexOf(point('hall'))"))
   await ev('for(let i=0;i<16;i++)tickGame(.05);window.originalRoute=goal;window.originalPots=hero.pots[2]')
   await tap('pot2')
   await check("goal&&goal===originalRoute&&!hero.path&&hero.pots[2]===originalPots-1")
   await ev("for(let i=0;i<1800&&goal;i++)tickGame(.05);drawWorld();refresh()")
   await shot('forge')
   await check("target===wildLord()&&auto&&attacking&&layer===0")
   if(width===1080){
    // Random landing can reach the boss while the 2 s scroll cooldown is still running.
    await ev("travel(0);for(let i=0;i<42&&hero.last2>time;i++)tickGame(.05);hero.gold=500000;hero.gear=fullGear(11);statLine(hero);hero.hp=hero.max-800;hero.mp=hero.mpMax-95;hero.gear[0].dur=3653;gearSlot=0;buySmith(2);show('bag',hero.bag.length-1)")
    await check("hero.bag[selectedItem].copper&&!$('scrap')&&!!$('goodsOre')")
    await tap('smith');await check("$('mend0').textContent.includes('14 金币')&&$('mend1').textContent.includes('14 金币')")
    await shot('repair');await tap('mend0');await tap('confirmSmith')
    await check("itemMax(hero.gear[0])===37&&!damaged(hero.gear[0])&&hero.gold===499746")
    await tap('close')
    for(const [k,id,dest] of [[1,'shop','shop'],[3,'goodsOre','smith'],[4,'enhanceGear','smith'],[5,'fusion','fusion'],[6,'starChart','starChart'],[7,'exchange','exchange'],[8,'gateMenu','gateMenu'],[9,'treasure','treasure']]){
     await tap('bag');await tap('goodsBag');await tap('goodsSlot'+k);await tap(id)
     await check("view==='"+dest+"'")
     await tap('close')
    }
    for(let k=0;k<3;k++){
     if(k===2){
      await ev("travel(3);navigate(point('annex'),point('annex'));window.afterBlink=goal")
      await check('time>=hero.last2&&goal')
     }
     const count=await ev('hero.pots['+k+']')
     await tap('bag');await tap('goodsBag');await tap('goodsSlot'+(10+k));await tap('usePack'+k)
     await check('!view&&hero.pots['+k+']==='+ (count-1))
     if(k===2){
      await check('goal&&afterBlink===goal')
      await tap('pot2')
      await check('goal===afterBlink&&hero.pots[2]==='+(count-1)+"&&$('toast').textContent.includes('稍后')")
     }
    }
    await ev("travel(0);start(0);hero.lettersRead=0;tale().chapter=5;tale().kings=[1,1];voyage().step=8;persist();roles();start(0);refresh()")
    await tap('story');await check("view==='chapterLetter'&&$('panel').textContent.includes('鲸骨里的人家')")
    await tap('otherLetter');await check('letterLevel===200')
    await tap('continueStory');await check("view==='chronicle'&&!!$('launchRiver8')")
    await tap('archive');await tap('letterBook');await check("view==='chapterLetter'&&letterLevel===300")
    await tap('close')
    await ev("travel(46,2);window.king=mobs.find(m=>m.boss);king.awake=true;king.hp=Math.floor(.69*king.max);relocate(hero,atDir(king,[0,1],3));lockOn(king,false);fieldBattle();drawWorld();refresh()")
    await shot('stars')
    await ev("relocate(hero,field.shift.to);fieldBattle();refresh()");await check("!field.shift&&king.stun>time&&king.openStar>time")
   }
   assert.deepEqual(errors,[])
   console.log(width,'level letters, career, revive and wild boss taps passed')
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
