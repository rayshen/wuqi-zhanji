const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const fps=24
 const out=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','build/preview-silent.mp4'],{stdio:['pipe','inherit','inherit']})
 const closed=once(out,'close'),errors=[]
 let elapsed
 try{
 await p.addInitScript(()=>{
  let seed=4157
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  window.requestAnimationFrame=fn=>{window.advanceGame=fn;return 1}
 })
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)})
 await p.goto('file://'+process.cwd()+'/build/Longsha.html')
 await p.waitForFunction(()=>document.querySelector('#job0'),null,{polling:100})
 let f=0
 const ev=s=>p.evaluate(s)
 const play=async (seconds,until='false')=>{
  for(let j=0;j<fps*seconds;j++){
   const done=await ev('advanceGame('+(1000+f*1000/fps)+');!!('+until+')')
   const buf=await p.screenshot({type:'jpeg',quality:94})
   if(!out.stdin.write(buf))await once(out.stdin,'drain')
   if(f%(fps*3)===0){fs.writeFileSync('build/mov'+f+'.jpg',buf);console.log('video',f/fps)}
   f++;if(done)break
  }
 }
 const act=id=>ev("onButton('"+id+"')")
 // Rehearsed offline saves and short battle setups, all frames drawn by the game.
 const check=async s=>{if(!await ev(s))throw Error(s)}
 await ev(`start(0);hero.roaming=false;hero.lv=300;stars().mask=4095
  for(const i of manuals[job])hero.known[i]=true
  hero.gear=fullGear(11)
  for(const [i,e] of hero.gear.entries()){e.house=i%2+1;e.plus=4;e.roll=21}
  statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;menuPin=true
  travel(0);relocate(hero,point('portal'));show('map',51);refresh()`)
 await play(2.2)
 await act('travel');await play(.4)
 await act('map');await play(2)
 await act('route'+await ev("field.points.indexOf(point('trail'))"))
 await play(2)
 // Skip the empty part of the walk but actually traverse the route.
 await ev("for(let i=0;i<650&&goal&&tiles(hero,goal)>5;i++)update(.04);camZone=-1")
 await play(3,"view==='trail'");await check("view==='trail'")
 await play(2.1);await act('trailStart1')
 await play(12,"field.trail.cleared")
 await check("field.trail.cleared&&trailMark().s===6");await play(1.4)
 await act('activity')
 await play(1)
 await ev("for(let i=0;i<650&&goal&&tiles(hero,goal)>5;i++)update(.04);camZone=-1")
 await play(4,"view==='passage'");await check("view==='passage'");await play(1.6)
 await ev(`travel(52);closePanel();pathToTrail()
  for(let i=0;i<650&&!view;i++)update(.04);camZone=-1`)
 await check("view==='trail'")
 await play(2);await act('trailStart1')
 await play(.67)
 await ev("tapTrail(field.trail.shadow)")
 await play(12,"field.trail.cleared")
 await check("field.trail.counter&&trailMark().selectable")
 await play(1.6)
 await act('activity')
 await ev("for(let i=0;i<650&&!view;i++)update(.04);camZone=-1")
 await check("view==='passage'")
 await play(1.2);await act('trailAffix');await play(1.4)
 if(errors.length)throw Error(errors.join(' / '))
 elapsed=f/fps
 console.log('frames',f,'duration',elapsed)
 }finally{out.stdin.end();await b.close();if((await closed)[0])throw Error('ffmpeg encode failed')}
 const ctx={window:{}}
 require('node:vm').runInNewContext(fs.readFileSync('web/score.js','utf8'),ctx)
 fs.writeFileSync('build/duel.mp3',Buffer.from(ctx.window.gameScore.duel,'base64'))
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-y','-i','build/preview-silent.mp4','-i','build/duel.mp3','-t',String(elapsed),'-map','0:v:0','-map','1:a:0','-af','afade=t=out:st='+(elapsed-.8)+':d=0.8','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','build/Wuqi-1.9.mp4'])
})().catch(e=>{console.error(e);process.exit(1)})
