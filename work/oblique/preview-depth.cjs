// Sample the real standalone H5 and its full HUD at fixed simulation steps.
// Inputs below only use ordinary buttons, movement and target selection.
const {openGame}=require('./oblique-test.cjs')
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 let encoder
 try{
  const {p,ev,tap,frame,errors}=await openGame(browser)
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-movflags','+faststart','build/Oblique.mp4'],{stdio:['pipe','ignore','inherit']})
  const exit=once(encoder,'exit')
  let n=0
  async function advance(count){
   for(let i=0;i<count;i++){
    await frame(2,1/48)
    const jpeg=await p.screenshot({type:'jpeg',quality:94})
    if(n%24===12)fs.writeFileSync('build/clip-'+n+'.jpg',jpeg)
    if(!encoder.stdin.write(jpeg))await once(encoder.stdin,'drain')
    if(++n%24===0)console.log(n,await ev('hero?[areaName(),time,hero.hp,target?.name,target?.hp]:["roles"]'))
   }
  }
  async function visit(job,place){
   for(let j=0;j<4&&await ev('!!view');j++)await p.keyboard.press('Escape')
   if(await ev('!!hero'))await tap('trialQuit')
   await tap('job'+job);await tap('depthTour');await tap('visit'+place)
  }
  await advance(24)
  await visit(0,0);await advance(9)
  await p.mouse.move(118,561);await p.mouse.down();await p.mouse.move(116,505);await advance(18)
  await p.mouse.move(118,618);await advance(14);await p.mouse.up();await advance(7)
  await visit(1,1);await advance(9);await tap('auto');await advance(63)
  await visit(0,2);await advance(16)
  const [x,y]=await ev(`(()=>{const b=mobs.find(m=>m.boss),r=canvas.getBoundingClientRect(),z=Oblique.zoom()
    return [r.left+scale*(vw/2+(b.x-camX-vw/2)*z),r.top+scale*(vh/2+(b.y-90-camY-vh/2)*z)]})()`)
  await p.touchscreen.tap(x,y)
  if(!await ev('target?.boss'))throw Error('Missed boss')
  await tap('auto');await advance(128)
  encoder.stdin.end()
  const [code]=await exit
  if(code)throw Error('Encoder '+code)
  if(errors.length)throw Error(errors.join(', '))
  console.log(n+' frames, 24 fps, fixed-step simulation, no errors.')
 }finally{if(encoder?.exitCode===null)encoder.kill('SIGKILL');await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
