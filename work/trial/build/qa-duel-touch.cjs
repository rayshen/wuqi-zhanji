'use strict'
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path')
const tests=[{"width":1080,"height":608,"points":[[396,519.4000000000001],[444,423.4000000000001],[444,103.40000000000009],[444,583.4000000000001],[492,583.4000000000001],[588,583.4000000000001],[588,103.40000000000009],[636,583.4000000000001],[684,487.4000000000001],[684,551.4000000000001],[684,583.4000000000001],[780,103.40000000000009],[876,487.4000000000001],[876,103.40000000000009],[924,103.40000000000009],[972,263.4000000000001]]}]
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const page=await browser.newPage({hasTouch:true})
  await page.route(/^https?:/,route=>route.abort())
  await page.addInitScript(()=>{
    window.requestAnimationFrame=()=>0
    let seed=65;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    document.addEventListener('pointerdown',event=>window.lastDown=event.target.closest('button')?.id||event.target.id,true)
  })
  await page.goto(pathToFileURL(path.resolve('web/index.html')).href)
  await page.waitForSelector('#job0',{state:'attached'})
  for(const {width,height,points} of tests){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>{hero=null;saves={};start(0);resize();camZone=-1;drawWorld();refresh()})
   for(const mode of ['actual','cursor','click','touch','role']){
    const m=[]
    for(const point of points){
     const c=await page.evaluate(([p,t])=>{
      closePanel();goal=null;stopAttack();auto=false;refresh();window.lastDown=null
      if(!$('world').hasAttribute('data-state')){window.initialClick=canvas.onclick;window.initialTouch=canvas.ontouchstart;canvas.dataset.state='1'}
      canvas.style.cursor=t==='cursor'?'pointer':''
      canvas.onclick=t==='click'?()=>{}:initialClick;canvas.ontouchstart=t==='touch'?()=>{}:initialTouch
      if(t==='role')canvas.setAttribute('role','button')
      return document.elementFromPoint(...p)?.id
     },[point,mode])
     await page.touchscreen.tap(...point)
     const r=await page.evaluate(()=>window.lastDown)
     m.push([c,r])
    }
    console.log(mode,m.length,m.filter(([a,b])=>a===b).length,m.map(([a,b])=>b).join(','))
   }
  }
 }finally{await browser.close()}
})()
