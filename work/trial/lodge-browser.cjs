const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:1080,height:608}}),errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.setDefaultTimeout(6500)
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  const ev=s=>p.evaluate(s),tap=id=>p.tap('#'+id)
  const check=async s=>assert(await ev(s),s)
  await ev(`window.realTick=update;update=()=>{}
   window.stepFrame=(n=1,goal='false')=>{for(let i=0;i<n&&!eval(goal);i++)realTick(.025);drawWorld();refresh()}`)
  for(const [width,height,j] of [[1080,608,0],[852,393,1],[1252,1156,2]]){
   await p.setViewportSize({width,height})
   const shot=async name=>{
    await p.screenshot({path:'build/lodge-'+name+width+'.jpg',quality:95})
    const issues=await ev(`Array.from(document.querySelectorAll('#panel button')).filter(e=>{
     const r=e.getBoundingClientRect()
     return r.width>1&&!e.closest('.scroll,.routeList')&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<-1)
    }).map(e=>e.id)`)
    assert.deepEqual(issues,[])
   }
   await ev(`roles();start(${j});hero.roaming=false;hero.lv=250;hero.gear=fullGear(9)
    hero.bag=Array.from({length:gearCapacity()},(_,i)=>item(i%18,i%6,10+i%14))
    hero.bag[0].lock=true;hero.bag[1].plus=1;hero.bag[12]=item(1,10,23)
    hero.gear[1].roll=24;hero.bag[13]=item(1,9,18)
    statLine(hero);hero.hp=hero.max;hero.rules.scrapRare=1;hero.pref.recycle=true;stepFrame()`)
   await tap('bag');await tap('bagItem4');await shot('bag')
   await tap('quickAuto');await check('!hero.pref.recycle');await tap('quickAuto')
   await tap('recycleRules');await check("view==='settings'&&settingsPage===4&&hero.pref.recycle")
   await shot('rules')
   await tap('rareMode0');const keep=await ev('recyclePlan().count')
   await tap('rareMode1');const low=await ev('recyclePlan().count')
   await tap('rareMode2');const all=await ev('recyclePlan().count')
   assert(keep<low&&low<all)
   await tap('rareMode1')
   await ev('window.q=recyclePlan();window.prevGold=hero.gold;window.prevCount=hero.bag.length')
   await tap('panel_rec')
   await check('hero.bag.length===prevCount-q.count&&hero.gold===prevGold+q.gold&&!recyclePlan().count&&hero.bag.some(e=>e.lock)')
   await tap('closeSettings')
   await ev("while(upgrade)skipUpgrade();refresh();show('adventures')")
   await tap('lodgeMenu');await shot('hall');await tap('house2')
   await ev('stepFrame()');await tap('activity');await shot('map')
   await check("mobs.length===24&&document.querySelectorAll('.lairList button').length===25")
   const c=await p.locator('#localmap').boundingBox()
   const [x,y]=await ev('[field.points[5].x/W,field.points[5].y/H]')
   await p.touchscreen.tap(c.x+x*c.width,c.y+y*c.height)
   await check("!view&&goal.site.lair===5")
   await ev("stepFrame(420,'!goal')");await check("target?.lair===5&&!attacking")
   for(const id of [5,6]){
    if(id===6){
     await tap('minimap');await tap('route6')
     await check("goal.site.lair===6")
     await ev("stepFrame(930,'!goal')");await check("target?.lair===6&&!attacking")
    }
    await ev(`relocate(hero,atDir(target,[${id===5?1:-1},0],4));camZone=-1;stepFrame(70,'hazards.length');stepFrame(27)`)
    await check("hazards.length===1&&tiles(target,target.home)===0")
    await shot(id===5?'spikes':'venom')
    await ev(`stepFrame(34,'!hazards.length');stepFrame(6)`)
    await shot(id===5?'burst':'breath')
    await check('hero.lastDamage>0')
   }
   await tap('auto');await ev('stepFrame(12)')
   await check('auto&&target.lair===6')
   await tap('activity');await tap('route0');await check('auto&&goal.site.lair===0')
   await tap('auto');await check('!auto&&!goal')
   console.log(width,height,'rare counts',keep,low,all,'map, list, fixed casts, auto goal and cancel passed')
  }
  // The drawn name and health bar can be shifted in a crowd. Check the
  // actual touch result as well as the centre of each neighbouring sprite.
  await p.setViewportSize({width:852,height:393})
  for(const count of [3,8]){
   await ev(`roles();start(0);hero.roaming=false;hero.lv=300;travel(1,2)
    for(const a of mobs)unclaim(a)
    mobs=[];relocate(hero,field.boss)
    for(const [i,d] of dirs.slice(0,${count}).entries()){
     const pos=atDir(hero,d);spawn(i,pos.x,pos.y)
    }
    camZone=-1;stepFrame()`)
   for(const kind of ['hp','name','body'])for(let i=0;i<count;i++){
    const [x,y]=await p.evaluate(([i,k])=>{
     stopAttack();auto=false;goal=null;camZone=-1;drawWorld();refresh()
     const m=mobs[i],l=labels.find(a=>a.o===m),r=canvas.getBoundingClientRect()
     const x=k==='body'?m.x:l.x,y=k==='body'?m.y-unitHeight(m)*.48:k==='hp'?l.y-4:l.textY
     return [r.left+(x-camX)*scale,r.top+(y-camY)*scale]
    },[i,kind])
    await p.touchscreen.tap(x,y)
    assert.equal(await ev("mobs.indexOf(target)"),i,kind+' '+count+' mobs, index '+i)
   }
  }
  console.log('33 real touches, name, HP and silhouette passed')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
