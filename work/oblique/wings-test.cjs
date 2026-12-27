// Inspect real, projected joints in an isolated H5 run. All time values
// below are deterministic. No test hooks or motion data are saved by the game.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:852,height:393},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('build/Longsha.html').href)
  await p.waitForSelector('#job0',{timeout:20000})
  await p.evaluate('start(0);window.requestAnimationFrame=()=>0')
  await p.waitForTimeout(130)
  const result=await p.evaluate(`(()=>{
   const armor=highModel(1,9)
   const actor=speed=>({x:0,y:0,model:0,ally:true,moving:!!speed,arrival:speed?42/speed:0,
    strideAt:0,fromTime:0,strideCells:1,foot:0})
   const pair=(o,h=2,portrait=false)=>plumage.pose(o,11,armor,h,portrait,false)
   const reach=wings=>wings.reduce((s,w)=>s+Math.max(...w.feathers.map(f=>-f.tip.x)),0)*.5
   time=.05
   const runners=[0,172/1.9,172,252].map(actor)
   const before=JSON.stringify(runners)
   let ranges=runners.map(()=>0),count=0
   for(let i=0;i<=240;i++){
    clock=1+i/60
    runners.forEach((o,j)=>{
     const dist=reach(pair(o))
     if(i>60)ranges[j]+=dist/180
    })
   }
   const unchanged=before===JSON.stringify(runners)
   const run=runners[3]
   const side=pair(run)
   const turn=pair(run,3)
   const plain=actor(252)
   for(let n=0;n<=240;n++){clock=1+n/60;pair(plain,3)}
   const aligned=pair(plain,3)
   const bank=turn.map((w,k)=>w.wrist.x-aligned[k].wrist.x)
   const diff=(o,h=2)=>reach(pair(o,h))-reach(pair(o,h,true))
   plain.x+=18*CW;plain.moving=false
   const warp=diff(plain)
   run.moving=false
   const braking=[]
   for(let i=0;i<=60;i++){
    clock=5+i/60
    const d=diff(run)
    if([0,4,12,24,60].includes(i))braking.push(d)
   }
   const testArmor=[...Array.from({length:8},(_,i)=>item(1,i+4,0)),...Array.from({length:10},(_,i)=>highModel(1,i))]
   const colorsSeen=new Set()
   for(let model=0;model<3;model++)for(const garment of testArmor)for(let h=0;h<8;h++){
    const o={...actor(252),model}
    const wings=plumage.pose(o,garment.t,garment,h,false,false)
    if(wings.length!==2||wings[0].depth>wings[1].depth)throw Error('Layer order')
    for(const w of wings){
     if(!w.key)throw Error('Missing palette')
     colorsSeen.add(w.key)
     const points=[w.root,w.elbow,w.wrist,...w.feathers.flatMap(f=>[f.start,f.tip]),...w.train.flat()]
     if(points.some(q=>![q.x,q.y,q.z].every(Number.isFinite)))throw Error('Invalid projected coordinate')
    }
    count++
   }
   return {ranges,unchanged,bank,warp,braking,count,colors:colorsSeen.size,
    quills:side.map(w=>w.feathers.length),trains:side.map(w=>w.train.length),
    sideFaces:side.map(w=>w.near),backFaces:pair(actor(0),4).map(w=>w.near)}
  })()`)
  console.log(JSON.stringify(result,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v,2))
  const {ranges,unchanged,bank,warp,braking,count,colors,quills,trains,sideFaces,backFaces}=result
  assert.ok(ranges.every((x,i)=>i===0||x>ranges[i-1]+1))
  assert.ok(unchanged)
  assert.ok(bank[0]*bank[1]<0)
  assert.equal(warp,0)
  assert.ok(braking[0]>5&&braking[1]>2&&Math.abs(braking.at(-1))<.5)
  assert.equal(count,432)
  assert.equal(colors,10)
  assert.deepEqual(quills,[27,27])
  assert.deepEqual(trains,[2,2])
  assert.deepEqual(sideFaces,[false,true])
  assert.deepEqual(backFaces,[true,true])
  assert.deepEqual(errors,[])
  console.log('PASS: speed, steering, stop, warp, render isolation, depth and all projected joints.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
