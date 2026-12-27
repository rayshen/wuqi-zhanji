const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'})
 try{
  const p=await browser.newPage()
  p.setDefaultTimeout(18000)
  const pkg=process.argv[2]||'build/Longsha.html',apk=pkg.endsWith('.apk')
  let served=pkg
  const root='https://appassets.androidplatform.net/'
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  if(apk)await p.route('**/*',async req=>{
   const url=req.request().url()
   const key=url.slice(root.length)
   if(!url.startsWith(root)||!/^[\w-]+\.(html|css|js|webp|png)$/.test(key))return req.abort()
   const type={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png'}[key.split('.')[1]]
   const body=require('node:child_process').execFileSync('unzip',['-p',served,'assets/'+key],{maxBuffer:12*1024*1024})
   return req.fulfill({contentType:type,body})
  })
  if(apk&&process.argv[3]){
   // Simulate replacement of Android's packaged files on the same origin.
   served=process.argv[3]
   await p.goto(root+'index.html');await p.waitForSelector('#job0')
   const prior=await p.evaluate(()=>{
    start(0);hero.lv=300;hero.gold=100001;hero.reviveScrolls=2;hero.pages=9;hero.frags=1041
    hero.bag=Array.from({length:60},(_,i)=>({...item(1,6),tag:i,lock:i===59}))
    hero.store=Array.from({length:59},()=>item(2,2));hero.gear=fullGear(10)
    Object.assign(hero.gear[0],{realm:4,house:1,plus:5,luck:7,edge:2,tide:1})
    Object.assign(hero.bag[0],{t:11,s:0,realm:4,house:2})
    for(const id of [45,46,49]){quest(id).big=1;bountyKill(zones[id])}
    const progress=typeof initProgress==='function'
    if(progress){ascent().merit=7560;tale().choices=[1,2,1];tale().chapter=4}
    hero.bar=[1,0,2,3,4,-1,6];stars().mask=2047
    // 2.2+ distinguishes equipped, bagged and waiting signs. Simulate
    // all three without making old chart-only saves acquire those fields.
    const separate=typeof packedSigns==='function'
    if(separate){stars().worn=255;stars().waiting=1024}
    statLine(hero);persist();return {hasMerit:progress,separate}
   })
   served=pkg
   for(let n=0;n<2;n++){
    await p.reload();await p.waitForSelector('#job0')
    const snapshot=await p.evaluate(({hasMerit,separate})=>{
     start(0);show('bag')
     if(gearLevel(hero.gear[0])!==330||!titleOf(hero.gear[0]).includes('裂海双牙')||
       gearLevel(hero.bag[0])!==340||!titleOf(hero.bag[0]).includes('龙皇断潮')||
       hero.gear[0].luck!==7||hero.gear[0].tide!==1||!bountyState(4).ready||ascent().merit!==(hasMerit?7560:72)||divine().slots.length!==6)throw Error('Legacy high gear or first bounty missing')
     if(separate){
      if(stars().worn!==255||packedSigns().join()!=='8,9'||stars().waiting!==1024)throw Error('Lost worn, bagged or waiting signs')
     }else if(stars().worn!==2047||packedSigns().length||stars().waiting)throw Error('Legacy signs not equipped')
     if(hasMerit&&(tale().chapter!==4||tale().choices.join()!=='1,2,1'||voyage().step!==0))throw Error('Prior choices changed')
     persist()
     const all=[...hero.bag,...hero.store,...hero.unclaimed],items=all.filter(e=>e.tag!=null)
     return [hero.lv,hero.gold,hero.reviveScrolls,hero.pages,hero.frags,signsKnown(),hero.bar,
       hero.bag.length,hero.store.length,hero.unclaimed.length,items.length,new Set(items.map(e=>e.tag)).size,
       items.find(e=>e.tag===59).lock,document.querySelectorAll('#pockets .bagStack').length,bagFree()]
    },prior)
    const packed=prior.separate?2:0
    assert.deepEqual(snapshot,[300,100001,2,9,1041,11,[1,0,2,3,4,-1,6],48-packed,60,11+packed,60,60,true,12,0])
   }
   console.log('Old APK save migrated twice, full pack and 59 stored, no lost or duplicate items')
   await p.evaluate(()=>{hero=null;localStorage.removeItem(saveKey)})
   await p.goto('about:blank')
  }
  await p.goto(apk?root+'index.html':pathToFileURL(pkg).href)
  await p.waitForSelector('#job0')
  await p.evaluate(()=>{
   for(let j=0;j<3;j++){
    start(j);hero.roaming=false;hero.lv=200+j;hero.gear=fullGear(4)
    Object.assign(hero.gear[0],{lock:true,plus:3,luck:4,edge:2,dur:384})
    hero.known[manuals[j][0]]=true;hero.rules.floor=4
    hero.gold=30000+j;hero.store=[item(1,8,20)];statLine(hero)
    travel(30,2);dropAt(hero,{...item(11,7,25),relic:30},0,1)
    update(.05);persist()
    if(!drops.length||hero.bag.length)throw Error('Expected a visible drop when leaving')
   }
  })
  for(let n=0;n<2;n++){
   await p.reload();await p.waitForSelector('#job0')
   for(let j=0;j<3;j++){
    const state=await p.evaluate(j=>{
     start(j)
     const ring=hero.bag[0],w=hero.gear[0]
     const seen=!!ring&&upgrade===ring
     if(seen)skipUpgrade()
     return [hero.lv,hero.gold,w.lock,w.plus,w.luck,w.edge,w.dur,hasSpell(manuals[j][0]),hero.rules.floor,
      hero.store.length,hero.store[0].roll,hero.bag.length,ring?.relic,ring&&extras(ring),seen,localStorage.length]
    },j)
    assert.deepEqual(state,[200+j,30000+j,true,3,4,2,384,true,4,1,20,1,30,['攻击','魔法','道术'][j]+'上下限 +32 · 生命过半时对怪暴击伤害 +16%',n===0,1])
   }
  }
  assert.deepEqual(errors,[])
  console.log(pkg,'All three characters, equipment, skills, interrupted drops, upgrade prompts, skip and second reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
