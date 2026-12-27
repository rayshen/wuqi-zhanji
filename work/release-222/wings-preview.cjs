// A close tracking shot on the game's plaza. Game movement, terrain and
// character rendering run in one isolated page, without the HUD or the crowd.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 let encoder
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('build/Longsha.html').href)
  await p.waitForSelector('#job0',{timeout:20000})
  await p.evaluate('start(0);window.requestAnimationFrame=()=>0')
  await p.waitForTimeout(120)
  await p.evaluate(`
   hero.lv=400;hero.pref.simple=false;hero.strike=-100;hero.moving=false
   hero.rules.wing=false;hero.slow=0;spinning=false;rotation=0;hideWings=false
   function outfit(complete){
    hero.gear=slots.map((_,s)=>highModel(s,9))
    if(!complete)hero.gear[0]=hero.gear[14]=hero.gear[17]=null
    statLine(hero);hero.hp=hero.max
   }
   outfit(false)
   time=10;clock=0
   for(const b of bots)unclaim(b)
   relocate(hero,townCell(-5,-3));hero.face=Math.PI/2
   const reel=document.createElement('canvas')
   reel.width=1280;reel.height=720
   const camera=reel.getContext('2d')
   function sample(n){
    clock=n/30+.15;time+=1/30
    hero.moving=hero.arrival>time
    let dir=n<44?-1:n<112?2:n<149?-1:n<175?4:n<186?5:n<230?6:n<263?-1:
     n<276?1:n<293?0:n<303?1:n<318?2:n<329?3:n<345?4:-1
    if(n===372){
     outfit(true)
     relocate(hero,townCell(0,-5))
     dir=4
    }else if(n>372&&n<409)dir=4
    if(!hero.moving&&dir>=0&&!stepTo(hero,dirs[dir],n<88?172:252,1/30,true))
     throw Error('No path for frame '+n+' at '+(tx(hero)-townX)+','+(ty(hero)-townY))
    if(!sanctuary(hero))throw Error('Left plaza on frame '+n)
    const pos=displayPos(hero),scale=n<372?3.04:2.68
    const saved=g
    followView()
    g=camera;g.save()
    try{
     g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
     g.scale(scale,scale)
     g.translate(640/scale-Math.round(pos.x),n<372?537/scale-Math.round(pos.y):478/scale-Math.round(pos.y))
     terrain();drawUnit(hero)
    }finally{g.restore();g=saved}
    return reel.toDataURL('image/jpeg',.96).split(',')[1]
   }`)
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-movflags','+faststart','build/Wings.mp4'],{stdio:['pipe','ignore','inherit']})
  const exit=once(encoder,'exit')
  for(let n=0;n<450;n++){
   const frame=Buffer.from(await p.evaluate('sample('+n+')'),'base64')
   if([10,80,110,125,159,180,198,229,289,352,385,438].includes(n))fs.writeFileSync('build/wing-'+n+'.jpg',frame)
   if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  const [code]=await exit
  if(code)throw Error('Video encoder exit '+code)
  if(errors.length)throw Error(errors.join('; '))
  console.log('450 frames at 30 fps. Walk, run, brake, turn, stop, full equipment. No page errors.')
 }finally{if(encoder?.exitCode===null)encoder.kill();await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
