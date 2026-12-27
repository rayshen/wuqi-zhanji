// Browser integration, in a fresh storage partition. Pass an APK to test its
// actual assets using the same origin and request policy as MainActivity.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
process.chdir(__dirname)
async function openGame(browser,pkg='build/Longsha.html',width=1280,height=720){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true})
 p.setDefaultTimeout(25000)
 const errors=[],apk=pkg.endsWith('.apk'),base='https://appassets.androidplatform.net/'
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,270))})
 p.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.error(msg.text().slice(0,410))}})
 if(apk)await p.route('**/*',async r=>{
  const url=r.request().url(),key=url.slice(base.length)
  if(!url.startsWith(base)||!/^\w[\w-]*\.(html|css|js|webp|png)$/.test(key))return r.abort()
  const type={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png'}[key.split('.')[1]]
  const body=execFileSync('unzip',['-p',pkg,'assets/'+key],{maxBuffer:12582912})
  await r.fulfill({contentType:type,body})
 })
 const ev=js=>p.evaluate(js)
 await p.goto(apk?base+'index.html':pathToFileURL(pkg).href)
 await p.waitForSelector('#job0')
 // Stop only the automatic loop. Each test drives the game's real update/render calls.
 await ev('window.requestAnimationFrame=()=>0')
 await p.waitForTimeout(250)
 assert(await ev('Oblique.canRenderIntro()'))
 assert(await ev('Object.keys(Panoply.maps).length===4'))
 const snap=async id=>{
  // With RAF paused, a late resize clears the canvas without a following frame.
  await p.waitForTimeout(65)
  await ev('drawWorld();refresh();minimap()')
  return p.screenshot({path:'build/'+(apk?'':'h5-')+id+'.jpg',type:'jpeg',quality:95})
 }
 const tap=id=>p.locator('#'+id).tap()
 const frame=(n=1,dt=1/30)=>ev('for(let i=0;i<'+n+';i++){clock+='+dt+';update('+dt+')}drawWorld();refresh();minimap()')
 return {p,ev,snap,tap,frame,errors}
}
async function verify(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const {p,ev,snap,tap,frame,errors}=await openGame(browser,process.argv[2])
 await ev("localStorage.setItem('longsha-1.0','original');drawIntro()")
 await snap('select')
 for(const [scene,jobId,zoneId,level] of [[0,2,0,0],[1,1,1,0],[2,0,1,2]]){
  await tap('job'+jobId);await tap('depthTour')
  if(scene===0)await snap('routes')
  await tap('visit'+scene);await frame()
  assert.deepEqual(await ev('[zone.id,layer,job,!!depthArchive,Oblique.active()]'),[zoneId,level,jobId,true,true])
  assert(await ev('Oblique.stats.triangles>5000'))
  await snap(['city','mine','gate'][scene])
  await tap('more3');assert(await p.locator('#quest').isVisible())
  await tap('more3');assert(!await p.locator('#quest').isVisible())
  await tap('pin');assert(await p.locator('#forge').isVisible());await tap('pin')
  if(scene===0){
   await tap('orb');await frame()
   assert.equal(await ev('view'),'gear')
   await tap('turnRight');await frame()
   await ev('closePanel()')
  }
  if(scene===1){
   const start=await ev('[hero.x,hero.y]')
   await p.mouse.move(123,565);await p.mouse.down();await p.mouse.move(183,565)
   await frame(9);await p.mouse.up()
   assert.notDeepEqual(await ev('[hero.x,hero.y]'),start)
   await p.setViewportSize({width:852,height:393})
   await p.waitForTimeout(125);await ev('resize();clock+=.45;drawWorld();refresh()')
   await snap('outer')
   assert(await ev("document.querySelector('#hud').classList.contains('depth')"))
   await p.setViewportSize({width:1280,height:720})
   await p.waitForTimeout(125);await ev('resize()')
  }
  if(scene===2){
   const [x,y]=await ev(`(()=>{const b=mobs.find(m=>m.boss),r=canvas.getBoundingClientRect(),z=Oblique.zoom()
    return [r.left+scale*(vw/2+(b.x-camX-vw/2)*z),r.top+scale*(vh/2+(b.y-96-camY-vh/2)*z)]})()`)
   await p.touchscreen.tap(x,y)
   console.log('Target at overlap:',await ev('target?.name'))
   await frame(8)
   assert(await ev('target?.boss'))
   await tap('auto')
   const begin=await ev('target.hp')
   for(let i=0;i<8;i++)await frame(12)
   assert(await ev('mobs.find(a=>a.boss).hp')<begin)
   await snap('battle')
   await p.setViewportSize({width:1252,height:1156})
   await p.waitForTimeout(125);await ev('resize();clock+=.5;drawWorld();refresh()')
   await snap('inner')
   await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(125);await ev('resize()')
  }
  console.log('trial',scene,await ev('[areaName(),job,Oblique.stats,hero.hp]'))
  await tap('trialQuit')
  assert.deepEqual(await ev("[hero,depthArchive,localStorage.getItem(saveKey),localStorage.getItem('longsha-1.0')]"),[null,null,null,'original'])
  await ev('drawIntro()')
 }
 await tap('job0');await p.fill('#roleName','飞岚');await tap('enterWorld');await frame()
 assert.equal(await ev('hero.name'),'飞岚')
 await ev('persist();roles();drawIntro()')
 const prev=await ev('localStorage.getItem(saveKey)')
 assert.equal(JSON.parse(prev)[0].name,'飞岚')
 await tap('job0');await tap('depthTour');await tap('visit1');await frame()
 await ev('hero.gold=200001;persist()');await tap('trialQuit')
 assert.equal(await ev('localStorage.getItem(saveKey)'),prev)
 await tap('job0');await tap('enterWorld')
 await ev('travel(2);drawWorld();refresh()')
 assert.equal(await ev('Oblique.active()'),false)
 await ev('travel(1);drawWorld();refresh()')
 assert.equal(await ev('Oblique.active()'),true)
 assert.equal(await ev("localStorage.getItem('longsha-1.0')"),'original')
 // An unavailable WebGL context must leave a playable fallback.
 if(!process.argv[2]){
  await p.addInitScript(()=>{
   const original=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){
    return name==='webgl2'?null:original.call(this,name,...args)
   }
  })
  errors.length&&assert.fail(errors.join(', '))
  await p.reload();await p.waitForSelector('#job0')
  assert((await p.locator('#joinPanel').innerText()).includes('WebGL 2 不可用'))
  await tap('job1');await tap('depthTour');await tap('visit1')
  assert.equal(await ev('Oblique.active()'),false)
  assert(await ev('!!hero&&zone.id===1&&!saveProblem'))
  console.log('PASS explicit no-WebGL fallback')
  for(let i=errors.length-1;i>=0;i--)if(/creating WebGL context|WebGLRenderer: Error creating WebGL context/i.test(errors[i]))errors.splice(i,1)
 }
 assert.deepEqual(errors,[])
 console.log('PASS WebGL, three jobs and scenes, both trays, joystick, target hit, boss damage, fold, 2D return and isolated saves')
 }finally{await browser.close()}
}
module.exports={openGame}
if(require.main===module)verify().catch(e=>{console.error(e.stack.slice(0,980));process.exitCode=1})
