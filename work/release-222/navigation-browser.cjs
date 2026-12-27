const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[852,393],[1252,1156],[1080,608]]){
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width,height}})
  const errors=[]
  let taps=0,step=''
  p.on('pageerror',err=>{errors.push(err.message.slice(0,200));console.log(step,errors.at(-1))})
  p.setDefaultTimeout(4200)
  const ev=s=>p.evaluate(s),check=async s=>assert(await ev(s),step+' '+s)
  async function tap(id,expected,active){
   step=id
   const key=await ev("!$('veil').hidden&&$('panel_"+id+"')?'panel_"+id+"':'"+id+"'")
   await p.tap('#'+key);taps++
   assert.deepEqual(errors,[])
   if(expected)assert.equal(await ev('view'),expected,id)
   const info=await ev(`(()=>{
    const art=$('panel'),rail=art.querySelector('.pageRail')
    if(!rail||$('veil').hidden)return null
    const hot=rail.querySelectorAll('[aria-current=page]')
    const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id)
    const r=art.getBoundingClientRect(),buttons=Array.from(rail.children)
    const foot=art.querySelector('.leafBody>.foot')
    const bad=Array.from(art.querySelectorAll('button:not(:disabled)')).filter(z=>{
      if(z.closest('.scroll'))return false
      const b=z.getBoundingClientRect()
      return b.width>0&&(b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1||b.top<r.top-1||foot&&!foot.contains(z)&&z.closest('.leafBody')&&b.bottom>foot.getBoundingClientRect().top+3)
    }).map(z=>z.id)
    return [hot.length,hot[0]?.dataset.do||hot[0]?.id,ids.filter((n,i)=>ids.indexOf(n)!==i),bad,
      r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&buttons.every(b=>b.getBoundingClientRect().bottom<=r.bottom-15)]
   })()`)
   if(active)assert(info,step+' no rail')
   if(info)assert.deepEqual(info,[1,active||info[1],[],[],true],step+' '+JSON.stringify(info))
  }
  const shot=async name=>{if(width===852||width===1252&&['batch','hub','signs','role'].includes(name))await p.screenshot({path:'build/nav-'+name+width+'.jpg',quality:96})}
  const close=async()=>{await tap('close');await check("!view")}
  try{
   await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
   await p.waitForSelector('#job0',{timeout:20000})
   await tap('job0');await p.fill('#roleName','渡江客');await tap('enterWorld')
   await ev(`hero.lv=400;hero.roaming=false;hero.lettersRead=3;hero.riseNotice=0;hero.gold=198475;hero.gear=slots.map((_,s)=>highModel(s,7,1,19));hero.gear[0].luck=8;hero.gear[0].plus=9;hero.gear[17].plus=8;hero.gear[17].tide=2;hero.pots.fill(280);hero.mastery.fill(3);statLine(hero);hero.hp=hero.max;travel(0)
    hero.bag=[item(1,2,0),item(2,1,2),{...item(4,1,4),lock:true},item(6,3,19),volumeOf(manuals[0][0],zones[1]),...Array.from({length:11},(_,s)=>item(s,6+s%6,s*2)),...Array.from({length:3},()=>highModel(0,2,2,20))]
    hero.store=[item(4,4,4)];hero.frags=1200;hero.reviveScrolls=2;hero.pages=22;hero.journey.stones=56
    for(let id=49;id<55;id++){divine().seen[id]=1;divine().slots[id-49]=id}
    for(let i=0;i<5;i++)giveSign(i);toggleSign(0);toggleSign(2);stars().dust=3;refresh()
    window.keepItems=[hero.bag[2],hero.bag[4]];window.cash=hero.gold
   `)
   await tap('rec','clearance','clearance')
   await check("hero.bag.length===19&&hero.gold===cash&&!clearSelection.size&&$('clearTake').disabled&&$('bagItem2').disabled&&$('bagItem4').disabled&&document.querySelectorAll('#pockets button[data-stock]:disabled').length>4&&!$('clearList')")
   for(const i of [0,1,3,1])await tap('bagItem'+i)
   await check("clearSelection.size===2&&document.querySelectorAll('.pickTick').length===2&&hero.gold===cash")
   await shot('batch')
   await tap('recycleRules','settings','config4');await tap('returnPage','clearance','clearance')
   await check('clearSelection.size===2&&hero.gold===cash')
   await tap('clearNone');await tap('markOld')
   await check("!clearSelection.has(keepItems[0])&&!clearSelection.has(keepItems[1])&&hero.bag.length===19")
   await close();await tap('bag','bag','bag');await tap('bagItem0');await tap('scrap','clearance')
   await check('clearSelection.size===1&&hero.gold===cash')
   await tap('bagItem3');await ev('window.q22=scrapTotals(clearSelection)')
   await tap('clearTake','clearance')
   await check("hero.bag.length===17&&hero.gold===cash+q22.gold&&keepItems.every(e=>hero.bag.includes(e))&&hero.pages===22&&hero.reviveScrolls===2&&hero.store.length===1&&$('clearTake').disabled")
   await tap('bag','bag');await shot('bag')
   const sign=await ev("document.querySelector('#pockets [data-sign]').id")
   await tap(sign);await tap('equipSign','bagSigns','bagSigns')
   await check('signWorn(1)&&!packedSigns().includes(1)&&signsKnown()===5')
   await tap('equipSign');await check('!signWorn(1)&&packedSigns().includes(1)')
   await tap('signTile9');await tap('makeSign')
   await check('signsKnown()===6&&stars().dust===0&&packedSigns().includes(9)')
   await tap('equipSign');await shot('signs')
   await tap('goodsBag');await tap('goodsSlot'+await ev("bagGoods().findIndex(k=>k[0]==='dust')"));await tap('openSigns','bagSigns','bagSigns')
   await tap('bagArtifacts','bagArtifacts');await tap('book49');await tap('wearTreasure')
   await check('!divine().slots[0]');await tap('wearTreasure');await check('divine().slots[0]===49')
   await shot('bagArtifacts')
   await tap('inbox','inbox');await shot('inbox');await tap('store','store');await tap('goodsBag','goodsBag')
   await shot('stock')
   await tap('goodsSlot'+await ev("bagGoods().findIndex(k=>k[0]==='oil')"))
   await tap('goodsOil','smith','work_oil');await tap('returnPage','goodsBag')
   await close()
   await tap('forge','smith');await shot('smith')
   for(const s of ['work_enhance','fusion','work_repair','work_oil','work_edge','work_recast','work_buy','fusion','work_enhance']){
    await tap(s,s==='fusion'?'fusion':'smith',s)
    await check("!$('huntBook')&&!$('returnPage')");await shot(s)
   }
   await tap('fusion','fusion')
   await ev("hero.gold=900000;panel()")
   for(let k=14;k<=16;k++)await tap('fusePart'+k)
   await tap('fuseReview','fusion','fusion');await shot('forgeConfirm')
   await tap('fuseConfirm','fusion','fusion')
   await check("hero.bag.length===15&&gearLevel(hero.bag.at(-1))===340")
   await tap('work_repair','smith','work_repair')
   await close();await tap('char','gear','equipView');await shot('role')
   const levels=`showcase.gear.every((e,i)=>{
    const slot=$('slot'+i),badge=slot.querySelector('.itemLv')
    if(!e)return !badge
    if(!badge||badge.textContent!==String(gearLevel(e))||slot.querySelector('.gainMark'))return false
    const b=badge.getBoundingClientRect(),box=slot.getBoundingClientRect()
    return b.width>0&&b.right<=box.right&&b.bottom<=box.bottom&&[...slot.querySelectorAll('em,small,.crest')].every(m=>{
     const r=m.getBoundingClientRect();return r.right<=b.left||r.bottom<=b.top
    })
   })`
   await check(levels)
   await tap('slot17');await check("gearSlot===17&&!!$('slot17').querySelector('em')");await tap('statView');await check(levels)
   await close();await tap('menu');await tap('go_team','team');await tap('inspect','inspect');await check(levels);await shot('inspect')
   await tap('statView','inspect','statView');await check(levels)
   await close();await tap('char','gear')
   for(const s of ['statView','tactics','sets','companions','equipView'])await tap(s,s.endsWith('View')?'gear':s,s)
   await tap('altar0','artifact','lord');await tap('oldBook','codex','oldBook')
   await tap('starChart','starChart','starChart');await tap('wardrobe','wardrobe','wardrobe')
   await tap('returnPage','gear');await close()
   await tap('adventures','adventures','adventures');await shot('hub')
   for(const s of ['gateMenu','lodgeMenu','treasure']){
    await tap(s,s,'adventures');await shot(s)
    await tap('backToHall','adventures','adventures')
   }
   await tap('guard','guard');await tap('close','adventures')
   await tap('currentTide','marchHub','currentTide');await check("!$('marchPick4')");await shot('tide')
   await tap('marchHub','marchHub','marchHub');await check("!$('marchPick0')");await tap('marchPick4')
   await shot('march')
   await tap('festivals','festivals','festivals');await shot('fair')
   await tap('exchange','exchange','festivals');await tap('backFair','festivals')
   await tap('oracles','oracles','oracles');await shot('oracle')
   await tap('eventDetail','eventDetail');await tap('practiceHall','practiceHall');await shot('yard')
   await tap('adventures','adventures');await close()
   await tap('quest','quest');await tap('huntBook','huntBook','huntBook')
   await tap('huntPartMenu','huntPrize','huntBook');await tap('chapter4','quest','chapter4')
   await tap('huntBook');await tap('huntMap'+await ev("bountyAreas(huntLand)[0].id"),'map')
   await tap('chapter3','map','chapter3');await shot('travel')
   for(let i=0;i<6;i++)await tap('chapter'+i,'map','chapter'+i)
   await tap('huntNow','grounds','huntNow');await shot('grounds')
   await tap('chapter0','map','chapter0');await tap('returnPage','huntBook','huntBook');await close()
   await tap('story','chronicle','storyHome');await shot('story');await tap('oldChapters');await tap('archive');await tap('letterBook','chapterLetter','letterBook');await tap('storyHome','chronicle');await close()
   await tap('settings','settings')
   for(const s of ['config0','config1','config2','config3','config4','identity','help','identity']){
    await tap(s,s==='help'?'help':'settings',s);await shot(s)
   }
   await tap('rename','rename','identity');await tap('config0','settings','config0');await close()
   await tap('menu','menu');await tap('go_smith','smith');await tap('fusion','fusion','fusion');await tap('returnPage','menu');await close()
   await tap('shop','shop');await tap('career','career');await tap('shop','shop');await close()
   await ev(`hero.lv=300;hero.gear=fullGear(11);hero.bag=[{...item(0,10,4),luck:1},item(0,11,23)];hero.store=[]
    hero.boons=[0,0,0];hero.mastery.fill(0);divine().slots.fill(0);statLine(hero);offerLoot(hero.bag[0]);refresh()`)
   await check("!upgrade&&$('upgrade').hidden&&hero.power===13349")
   await tap('bag');await tap('bagItem0')
   await check("!$('bagItem0').querySelector('.gainMark')&&!!$('bagItem1').querySelector('.gainMark')&&document.querySelector('.verdict').textContent.includes('保留身上')&&document.querySelector('.verdict').textContent.includes('-103')&&document.querySelector('.compare').textContent.includes('平均攻击')")
   await shot('downgrade');await close()
   await ev('offerLoot(hero.bag[1]);refresh()')
   await check("!$('upgrade').hidden&&$('wear')&&$('upgrade').textContent.includes('战力 +')&&!$('reviewLoot')&&!$('upgrade').textContent.includes('⇅')")
   await shot('offer');await tap('wear')
   await check("hero.gear[0].roll===23&&!upgrade")
   await tap('char');await tap('statView');await check("document.querySelector('.sheet').textContent.includes('平均攻击')");await shot('stat');await close()
   await ev('hero.lv=80;divine().seen={};divine().slots.fill(0);statLine(hero);refresh()')
   await tap('bag');await tap('bagArtifacts');await check("!!$('panel_lord')");await tap('lord','artifact');await tap('returnPage','bagArtifacts');await close()
   await tap('char');await check("$('companions').disabled");await close()
   await tap('adventures');await tap('marchHub');await check("$('marchGo').disabled")
   await close();assert.deepEqual(errors,[])
   console.log(width,height,taps,'taps passed')
  }catch(err){console.log('failed',width,step,await ev("[view,$('panel').className]"));throw err}
  finally{await p.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1})
