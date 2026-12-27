const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1296,height:730}})
 const fps=24
 const out=spawn('/opt/homebrew/bin/ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','build/play.mp4'],{stdio:['pipe','inherit','inherit']})
 try{
 await p.addInitScript(()=>{
  let seed=93552
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  window.requestAnimationFrame=fn=>{window.advanceGame=fn;return 1}
 })
 p.on('pageerror',e=>console.error(e.stack))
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
 const late=async(j,lv,t,id)=>{
  await ev('roles();start('+j+');hero.gear=fullGear('+t+');hero.lv='+lv+';statLine(hero);travel('+id+');hero.mp=hero.mpMax;')
 }
 await play(1.6)
 await act('job0');await play(1.9)
 await act('team');await act('person0');await play(.8);await act('join');await play(.6);await act('close')
 await act('gate');await play(1.2);await act('travel');await play(.55)
 await ev('auto=true;lockOn(mobs.find(m=>m.boss));')
 await play(11,'quest().big>0')
 await ev('auto=false;stopAttack()')
 await play(2.55)
 await act('wear');await play(.6)
 await act('bag');await act('bestGear');await play(1);await act('char');await play(1.2)
 await act('wardrobe');await play(1);await act('tier7');await play(1);await act('tier10');await play(1)
 await late(0,186,6,11);await play(.65);await act('auto');await play(3.45)
 await late(1,192,7,9)
 await ev('lockOn(mobs.find(m=>m.boss));request(2)')
 await play(.55);await act('sk3');await play(.9);await act('sk0');await play(.9);await act('sk1');await play(1);await act('auto');await play(2)
 await late(2,220,8,10);await act('sk3');await play(.66);await ev('auto=true;lockOn(mobs.find(m=>m.boss));');await play(4)
 await late(0,300,11,20);await play(.62);await ev('auto=true;lockOn(mobs.find(m=>m.boss))');await play(4)
 await act('char');await play(1.55)
 console.log('frames',f)
 }finally{out.stdin.end();await b.close();await once(out,'close')}
})().catch(e=>{console.error(e);process.exit(1)})
