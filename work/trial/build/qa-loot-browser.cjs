'use strict'
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  await p.route(/^https?:/,r=>r.abort())
  await p.addInitScript(()=>{
    window.requestAnimationFrame=()=>0
    let seed=65;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  })
  await p.goto(pathToFileURL(path.resolve('web/index.html')).href)
  await p.waitForSelector('#job0',{state:'attached'})
  p.setDefaultTimeout(2200)
  const click=async id=>{await p.locator('#panel_'+id+':visible,#'+id+':visible').first().tap()}
  await p.evaluate(()=>{hero=null;saves={};start(0);hero.lv=220;hero.gear=fullGear(8);hero.gold=10000;hero.frags=60;hero.journey.stones=8;statLine(hero);hero.hp=hero.max;resize();drawWorld();refresh()})
  await p.evaluate(()=>{travel(7);show('local')})
  await click('detour')
  const ix=await p.evaluate(()=>field.points.findIndex(p=>p.type==='trap'&&coords(p)==='112 · 47'))
  await click('route'+ix)
  console.log('touch trap',await p.evaluate(()=>{for(let i=0;i<1200&&!view&&goal;i++)update(.05);return [hero.rules.detour,coords(hero),field.snares.filter(a=>a.spent).map(coords),hero.gold,hero.frags,logs.filter(l=>l[0].includes('险路'))]}))
  const hits=await p.evaluate(()=>{
   const issues=[],n={}
   for(let id=1;id<=34;id++)for(const l of [0,1,2]){
    travel(id,l)
    show('local')
    for(const [i,item] of field.points.entries()){
     if(item.used)continue
     const c=$('localmap'),r=c.getBoundingClientRect()
     n[item.type]=(n[item.type]||0)+1
     c.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+item.x/W*r.width,clientY:r.y+item.y/H*r.height,bubbles:true}))
     if(item.type==='quarry'?!target?.boss:goal?.site!==item)issues.push([id,l,item.type,coords(item),goal?.site?.type,goal?.site&&coords(goal.site)])
     show('local')
    }
   }
   return [n,issues]
  })
  console.log('all map mark center tests',JSON.stringify(hits))
  await p.evaluate(()=>{travel(0);hero.bag=[item(12,2,10),item(0,7,2),item(9,7,7),item(1,7,8)];show('bag')})
  for(const id of ['fusion','fusePart1','fusePart2','fusePart3','fuseSoul1','fuseReview','fuseBack','fuseReview','fuseConfirm'])await click(id)
  console.log('fusion UI',await p.evaluate(()=>[view,hero.bag.map(e=>titleOf(e)),hero.bag[1].soul,selectedItem,hero.gold,hero.frags,hero.journey.stones]))
  await p.evaluate(()=>{hero.bag=[{...item(0,9,17),origin:1,style:3}];show('bag')})
  await click('bindGear')
  console.log('binding UI',await p.evaluate(()=>[view,hero.bag[0],selectedItem,hero.gold,hero.frags,hero.journey.stones]))
  console.log('page errors',errors)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
