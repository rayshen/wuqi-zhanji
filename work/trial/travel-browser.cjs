const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(12000)
  const errors=[],ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id)
  const check=async s=>assert(await ev(s),s)
  p.on('pageerror',e=>errors.push(e.stack))
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  const shot=async name=>{
   await p.waitForTimeout(185)
   const clipped=await ev(`(()=>{
    const main=$('panel'),r=main.getBoundingClientRect()
    const selectors='button:not(.item),.gearCaption,.itemgrid,.wearInfo,.gradeLine,.compare div,.mapTabs'
    return Array.from(main.querySelectorAll(selectors)).filter(el=>el.clientWidth+2<el.scrollWidth&&!el.classList.contains('scroll')||el.getBoundingClientRect().right>r.right+1||el.getBoundingClientRect().left<r.left-1).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth])
   })()`)
   console.log(name,JSON.stringify(clipped))
   await p.screenshot({path:'build/guide-'+name+'.jpg',quality:95})
   assert.deepEqual(clipped,[])
  }
  for(const [w,h,j] of [[1080,608,0],[852,393,1],[1252,1156,2]]){
   await p.setViewportSize({width:w,height:h})
   await ev('roles();start('+j+');hero.roaming=false;hero.lv=206;hero.gear=fullGear(7);statLine(hero);travel(0)')
   await tap('skillbook')
   for(const [k,id] of (await ev("manuals[job]")).entries()){
    await tap('learn'+id);await tap('findVolume')
    await check("view==='manualSources'&&Array.from(document.querySelectorAll('.bothHouses .scroll')).every(e=>e.childElementCount>0)")
    await check("Array.from(document.querySelectorAll('.bothHouses button')).every(b=>manualFor(+b.id.slice(8))===learn)")
    if(k>=2){await tap('otherVolumes');await check("document.querySelector('.otherVolumes').childElementCount>0");await tap('otherVolumes')}
    if(k===2)await shot('books'+w)
    if(k<3){await tap('backToSpell');await check('learn==='+id)}
   }
   await tap('folioMap32')
   await check("view==='map'&&selectedMap===32&&$('chapter1').classList.contains('active')&&!document.querySelector('.mapTabs').textContent.includes('两界关')")
   await shot('east'+w)
   await tap('chapter0');await check('zones[selectedMap].land===1')
   await tap('chapter1');await check('zones[selectedMap].land===2')
   await tap('openActivities');await shot('events'+w)
   await tap('abyssRoute');await check("view==='map'&&selectedMap===20")
   await shot('abyss'+w)
   await tap('backToHall');await check("view==='adventures'")
   await tap('close')
   await ev(`hero.gear=fullGear(7);hero.gear[0]={...item(0,7,12),house:1,style:1,luck:2,edge:1,plus:2}
    statLine(hero);hero.bag=[{...item(0,9,24),house:2,style:0,luck:1,plus:3,source:'赤焰王陵 · 赤焰龙帝'},item(1,9,20),{...item(3,9,15),house:2},item(4,8,12),item(0,0,0),{...item(2,9,20),role:job,house:1},{...item(0,9,20),role:(job+1)%3},item(16,9,8),{...item(16,9,10),ring:4},item(7,7,9)]
    nextUpgrade();show('bag')`)
   await tap('bagItem0')
   await check("document.querySelector('#bagItem0 .caution')&&document.querySelector('#bagItem1 .gainMark:not(.caution)')&&!document.querySelector('#bagItem4 .gainMark')&&document.querySelector('#bagItem6 .gainMark')")
   await check("document.querySelector('.currentEquipment').textContent.includes(titleOf(hero.gear[0]))&&document.querySelector('.gearDetail').textContent.includes(titleOf(hero.bag[0]))")
   await check("Array.from(document.querySelectorAll('.gradeLine strong')).map(x=>x.textContent).join(',')==='250,200'")
   await shot('pair'+w)
   const grid=await ev("Array.from($('pockets').children,c=>[c.offsetLeft,c.offsetTop,c.offsetWidth,c.offsetHeight])")
   await tap('foldCompare');await check("!document.querySelector('.currentEquipment')")
   await tap('bagItem6')
   await check("!document.querySelector('.currentEquipment')&&!!$('putOn')")
   assert.deepEqual(await ev("Array.from($('pockets').children,c=>[c.offsetLeft,c.offsetTop,c.offsetWidth,c.offsetHeight])"),grid)
   await tap('showCompare');await shot('shared'+w)
   assert.deepEqual(await ev("Array.from($('pockets').children,c=>[c.offsetLeft,c.offsetTop,c.offsetWidth,c.offsetHeight])"),grid)
   await tap('bagItem8');await check("document.querySelector('.gearDetail .gearCaption').textContent.includes('特戒')")
   await tap('bagItem7');await check("document.querySelector('.gearDetail .gearCaption').textContent.includes('灵戒')")
   await ev("hero.bag=Array.from({length:gearCapacity()},()=>item(0,7,4));hero.gear[2].tide=0;hero.gear[10].lock=true;hero.bag[gearCapacity()-1]=item(11,9,15);panel()")
   await check("Array.from($('pockets').children).every(c=>{const r=c.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===c})")
   await tap('bagItem59');await check("selectedItem===59&&!!document.querySelector('.stockInfo')")
   await tap('bagItem'+await ev('gearCapacity()-1'));await check("selectedItem===gearCapacity()-1&&document.querySelector('.currentEquipment').textContent.includes('右戒')")
   await shot('bag60-'+w)
   await tap('putOn');await check("hero.gear[11].t===9&&hero.gear[2].tide===0&&hero.bag.length===gearCapacity()")
   await tap('foldCompare');await tap('close')
   await ev("hero.bag=[item(1,10,22)];nextUpgrade();refresh()");await tap('compareUpgrade')
   await check("view==='bag'&&selectedItem===0&&document.querySelector('.currentEquipment').textContent.includes('衣甲')")
   await tap('putOn');await check('hero.gear[1].t===10');await tap('close')
  }
  assert.deepEqual(errors,[])
  console.log('All three classes: dual manual sources, separated activities, depth, arrows, equipment levels, swap target, 60 cell hit tests, fixed grid and quick compare passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

