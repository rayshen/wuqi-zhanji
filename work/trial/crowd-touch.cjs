const {chromium}=require('playwright')
const assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true})
 p.on('pageerror',e=>console.warn('ERR',e.message))
 p.setDefaultTimeout(3200)
 const ev=t=>p.evaluate(t),tap=id=>p.tap('#'+id),shot=async k=>{await p.waitForTimeout(180);await p.screenshot({path:'build/post-ui-'+k+'.jpg',quality:94})}
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0')
 await ev('start(0);hero.lv=290;hero.gold=80000;hero.frags=1180;hero.journey.stones=20;hero.gear=fullGear(11);statLine(hero);travel(0)')
 for(let [width,height,k] of [[1080,608,'norm'],[836,380,'small'],[1252,1156,'fold']]){
  await p.setViewportSize({width,height})
  await shot(k)
  const sampling=await ev(()=>{
   const r=canvas.getBoundingClientRect()
   let count=0,miss=[],total=0,healthTotal=0,labelsMiss=[],labelsTotal=0,hidden=0
   function poke(o,x,y,lbl){
    const px=(x-camX)*scale+r.left,py=(y-camY)*scale+r.top
    if(document.elementFromPoint(px,py)!==canvas)return false
    const keep={goal,target,auto,view}
    canvas.onpointerdown({clientX:px,clientY:py})
    if(lbl)labelsTotal++;else total++
    if(target!==o)(lbl?labelsMiss:miss).push([o.name,target?.name||goal?.name||view||'无',Math.round(px),Math.round(py)])
    if(view)closePanel()
    target=keep.target;goal=keep.goal;auto=keep.auto;refresh()
    return true
   }
   for(const b of bots)if(b.present&&b.hp){
    const pos=displayPos(b),x=pos.x,y=pos.y
    if(x-camX<0||y-camY-38<0||x-camX>vw||y-camY-38>vh)continue
    count++
    if(!poke(b,x,y-38,false))hidden++
   }
   for(const l of labels)if(l.o.bot&&l.o.hp)poke(l.o,l.x,l.textY,true)
   for(const l of healthBounds)if(l.o.bot&&l.o.hp&&poke(l.o,l.x,l.y-9,true))healthTotal++
   return {count,total,miss,hidden,labelsTotal,labelsMiss,healthTotal}
  })
  console.log(k,sampling)
  assert(sampling.total>60&&sampling.labelsTotal>10)
  assert.deepEqual(sampling.labelsMiss,[]);assert.deepEqual(sampling.miss,[])
  await ev('hero.bag=Array.from({length:38},(_,i)=>{let e=item(0,10,14+i%4);e.style=i%6;return e})')
  for(const id of ['bag','fusion','fusePart0','fusePart1','fusePart2','fuseSoul1'])await tap(id)
  await shot('fusion'+k)
  console.log('fusion',k,await ev(()=>Array.from(document.querySelectorAll('#panel,#panel .scroll,#panel .foot,#panel .btn')).map(el=>[el.id||el.className,el.clientHeight,el.scrollHeight,Math.round(el.getBoundingClientRect().bottom)])))
  assert(await ev('document.querySelector("#fuseReview").getBoundingClientRect().bottom<innerHeight'))
  await tap('fuseReview');await shot('review'+k);await tap('fuseConfirm');await shot('result'+k);await tap('close')
  await ev('enterYard()');await shot('yard'+k);await ev('leaveYard()')
 }
 }finally{await browser.close()}
})().catch(e=>{console.log(e);process.exit(1)})
