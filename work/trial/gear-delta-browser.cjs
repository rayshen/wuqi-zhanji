const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(6500)
  const ev=x=>p.evaluate(x),tap=id=>p.tap('#'+id),errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  const snap=async name=>{
   await p.waitForTimeout(825)
   const result=await ev(`(()=>{
    const el=$('gearChanges'),r=el.getBoundingClientRect()
    const rows=Array.from(el.children)
    const blocked=Array.from(document.querySelectorAll(view?'#panel button':'.battle button,#upgrade:not([hidden]),#track:not([hidden])')).some(b=>{
     const t=b.getBoundingClientRect()
     return t.width&&t.left<r.right&&t.right>r.left&&t.bottom>r.top&&t.top<r.bottom
    })
    return [rows.map(a=>a.textContent),r.right,r.bottom,getComputedStyle(el).pointerEvents,rows.some(a=>a.scrollWidth>a.clientWidth||+getComputedStyle(a).opacity<.8),blocked]
   })()`)
   console.log(name,JSON.stringify(result))
   assert(result[0].length)
   assert(result[1]<p.viewportSize().width*.35&&result[2]<p.viewportSize().height)
   assert.equal(result[3],'none');assert(!result[4]);assert(!result[5])
   await p.screenshot({path:'build/change-'+name+'.jpg',quality:96})
   return result[0]
  }
  for(const [width,height,j] of [[1080,608,0],[852,393,1],[1252,1156,2]]){
   await p.setViewportSize({width,height})
   await ev('roles();start('+j+');hero.roaming=false;hero.lv=225;hero.gear=fullGear(3);travel(1,2);hero.bag=[{...item(1,9,22),soul:2}];hero.hp-=150;nextUpgrade();refresh()')
   const old=await ev('[hero.max,...hero.stats[job]]')
   await tap('wear')
   const now=await ev('[hero.max,...hero.stats[job]]')
   const lines=await snap('wear'+width)
   assert.equal(lines[0],'气血上限+'+(now[0]-old[0]))
   assert(lines.includes(['攻击','魔法','道术'][j]+'上限+'+(now[2]-old[2])))
   const avoidsHp=await ev(`(()=>{
    const m=mobs.find(a=>!a.boss&&!a.elite&&a.hp&&typeof a.model!=='number')
    if(!m)return false
    const original={x:m.x,y:m.y,arrival:m.arrival}
    const matches=[]
    for(const dx of [-41,0,41]){
     labels.length=healthBounds.length=0
     drawName(hero)
     const bar=healthBounds[0]
     m.arrival=0;m.x=bar.x+dx;m.y=bar.y+unitHeight(m)+9
     drawName(m)
     const l=labels.find(k=>k.o===m)
     const rect=canvas.getBoundingClientRect()
     const safe=l.y<bar.y-18||l.top>bar.y+5
     target=null
     tapWorld({clientX:(l.x-camX)*scale+rect.left,clientY:(l.textY-camY)*scale+rect.top})
     matches.push(safe&&target===m)
    }
    Object.assign(m,original);target=null;drawWorld()
    return matches.every(Boolean)
   })()`)
   assert(avoidsHp,'Close monster name must clear hero health text and still select the monster')
   await tap('bag');await tap('bagItem0')
   const diff=await ev("Array.from(document.querySelectorAll('.compare b')).map(b=>b.textContent)")
   assert(diff.includes('−'+(now[0]-old[0]))&&diff.includes('−'+(now[2]-old[2])))
   assert(await ev("$('scrap').getBoundingClientRect().bottom<document.querySelector('.page-bag .foot').getBoundingClientRect().top"))
   await tap('putOn')
   const loss=await snap('bag'+width)
   assert.equal(loss[0],'气血上限−'+(now[0]-old[0]))
   await tap('close')
   await ev('hero.bag=fullGear(10);hero.bag[0].style=5;hero.bag[0].luck=2;hero.bag[16].ring=3;show("bag")')
   await tap('bestGear')
   const bulk=await snap('best'+width)
   assert.equal(bulk.filter(x=>x.startsWith('气血')).length,1)
   assert(bulk.some(x=>x.includes('%'))&&bulk.some(x=>x.includes('战力')))
   await tap('close');await tap('char');await tap('slot1');await tap('takeoff');await snap('remove'+width)
   await tap('close')
   await ev('travel(0)')
   assert(await ev("!$('gearChanges').childElementCount"))
  }
  await ev("hero.bag=[item(1,10,20)];nextUpgrade();refresh()")
  await tap('wear');await p.waitForTimeout(500);await tap('bag');await tap('close')
  assert(await ev("$('gearChanges').childElementCount>0"))
  await p.waitForFunction("!$('gearChanges').childElementCount")
  assert.deepEqual(errors,[])
  console.log('Immediate wear, panel swap, batch, unequip, loss and gain, pause, transitions and timeout passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
