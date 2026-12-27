const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:1080,height:608}}),errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.setDefaultTimeout(8500)
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  const ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id)
  const check=async s=>assert(await ev(s),s)
  const advance=n=>ev('for(let f=0;f<'+n+';f++)liveTick(.01);drawWorld();refresh()')
  // Control simulation time but keep browser painting and actual touch events.
  await ev('window.liveTick=update;update=()=>{}')
  const world=async (x,y)=>{
   const [a,b]=await ev('[(boss.x+('+x+')-camX)*scale+canvas.getBoundingClientRect().x,(boss.y+('+y+')-camY)*scale+canvas.getBoundingClientRect().y]')
   await p.touchscreen.tap(a,b)
  }
  for(const [width,height,j] of [[1080,608,0],[852,393,1],[1252,1156,2]]){
   const shot=name=>p.screenshot({path:'build/loot-'+name+width+'.jpg',quality:96})
   await p.setViewportSize({width,height})
   await ev(`roles();start(${j});hero.roaming=false;hero.lv=216;hero.gear=fullGear(5);hero.bag=[];hero.store=[];hero.journey.miss[30]=mercy(zones[30])-1
    travel(30,2);window.boss=mobs.find(m=>m.boss);boss.stun=100
    for(const m of mobs)if(m!==boss)unclaim(m)
    mobs=[boss];relocate(hero,atDir(boss,[-1,0]));camZone=-1;drawWorld();refresh()`)
   await world(0,-52)
   await check("target===boss&&boss.name==='紫宸天师'&&!attacking")
   await p.waitForTimeout(345)
   await world(48,0);await advance(45)
   await check("tx(hero)===tx(boss)+1&&ty(hero)===ty(boss)&&field.taken.get(keyOf(boss))===boss&&!attacking")
   await ev("stopAttack();window.lootRing={...item(11,7,25),lock:true,relic:30};dropAt(boss,lootRing,0,1)")
   await advance(24)
   await check("drops[0].label&&drops[0].e===lootRing&&!hero.bag.length&&!upgrade")
   await shot('ground')
   await advance(25);await check("drops.length===1")
   await advance(1)
   await check("!auto&&drops.length===0&&upgrade===lootRing&&!$('upgrade').hidden&&$('wear')&&$('upgrade').textContent.includes(attrNames[job])")
   const overlaps=await ev(`(()=>{
    const a=$('upgrade').getBoundingClientRect()
    return Array.from(document.querySelectorAll('#hud button')).filter(btn=>{
     const b=btn.getBoundingClientRect()
     return !btn.closest('#upgrade')&&b.width&&b.height&&a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y
    }).map(btn=>btn.id)
   })()`)
   assert.deepEqual(overlaps,[])
   await shot('wear')
   await tap('compareUpgrade')
   await check("view==='bag'&&document.querySelector('.selectedEquipment').textContent.includes(attrNames[job]+'上下限 +32')&&!document.querySelector('.selectedEquipment').textContent.includes('专用')")
   await shot('ring')
   await tap('putOn');await tap('close');await advance(2)
   await check("hero.gear.includes(lootRing)&&!upgrade")
   await ev("showGearChanges();hero.gear[0].luck=4;statLine(hero);window.blade={...item(0,10,23),style:0,house:2};dropAt(boss,blade,0,1);auto=true")
   await advance(50)
   await check("upgrade===blade&&!$('wear')&&$('reviewLoot')&&auto")
   await shot('risk');await tap('reviewLoot');await tap('bestGear')
   await check("view==='bag'&&hero.gear[0].luck===4&&hero.bag.includes(blade)")
   await tap('putOn');await check("hero.gear[0]===blade");await tap('close')
   await ev("showGearChanges();auto=false;hero.bag=Array.from({length:gearCapacity()},()=>item(3,0,0));window.armor=item(1,11,25);dropAt(boss,armor,0,1)")
   await advance(50);await check("upgrade===armor&&hero.store[0]===armor&&$('wear')&&$('upgrade').textContent.includes('已入仓')")
   await tap('compareUpgrade');await check("view==='store'&&selectedItem===0")
   await shot('vault');await tap('close');await tap('wear')
   await check("hero.gear[1]===armor&&hero.bag.length===gearCapacity()&&hero.store.length===1&&hero.store[0].s===1&&hero.store[0].t===5")
   await ev("hero.bag=[];dropAt(boss,item(7,9,23),0,1)")
   await advance(50);await tap('skip');await ev("nextUpgrade();refresh()")
   await check("!upgrade&&$('upgrade').hidden")
   console.log(width,height,j,'tap past boss, ground reveal, safe, manual, warehouse and skip passed')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
