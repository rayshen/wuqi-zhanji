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
  async function pan(x0,y0,x1,y1,count){
   await p.mouse.move(x0,y0);await p.mouse.down()
   for(let i=1;i<=count;i++){
    const u=.5-.5*Math.cos(Math.PI*i/count)
    await p.mouse.move(x0+(x1-x0)*u,y0+(y1-y0)*u)
    await advance(1)
   }
   await p.mouse.up()
  }
  // One uninterrupted orbit in the plaza, then a move back to the bird's
  // eye view. No camera state is set by the recording script.
  await visit(0,0);await advance(10)
  await pan(782,195,611,435,34);await advance(11)
  if(await ev('Orbit.pos().pitch>.2||!!goal||!!target'))throw Error('Unexpected orbit or input')
  await pan(518,285,860,282,39);await advance(9)
  await tap('center3');await advance(15)
  await visit(1,1);await advance(7)
  await pan(616,235,692,458,24);await advance(12)
  await tap('auto');await advance(18)
  await pan(695,463,586,235,24);await advance(19)
  await visit(0,2);await advance(13)
  await tap('tilt3');await advance(26)
  const [x,y]=await ev(`(()=>{const b=mobs.find(m=>m.boss),r=canvas.getBoundingClientRect(),v=Orbit.project(displayPos(b),2.17)
    return [r.left+scale*v.x,r.top+scale*v.y]})()`)
  await p.touchscreen.tap(x,y)
  if(!await ev('target?.boss'))throw Error('Missed boss')
  await tap('auto');await advance(37)
  await pan(795,402,660,318,26);await advance(22)
  await tap('center3');await advance(22)
  if(!await ev('hero.hp>0&&target?.boss&&target.hp<target.max'))throw Error('Lost combat')
  encoder.stdin.end()
  const [code]=await exit
  if(code)throw Error('Encoder '+code)
  if(errors.length)throw Error(errors.join(', '))
  console.log(n+' frames, 24 fps, fixed-step simulation, no errors.')
 }finally{if(encoder?.exitCode===null)encoder.kill('SIGKILL');await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
