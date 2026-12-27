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
 await ev(`start(0);hero.roaming=false;hero.lv=215;hero.gear=fullGear(9);hero.gear[2]=item(2,4,5);hero.known[1]=true;statLine(hero);hero.hp=hero.max
  hero.journey.miss[30]=mercy(zones[30])-1;travel(30,2);window.boss=mobs.find(a=>a.boss)
  for(const m of mobs)if(m!==boss)unclaim(m)
  mobs=[boss];relocate(hero,atDir(boss,[-3,0]));camZone=-1;menuPin=false;boss.hp=2300;boss.cool=boss.ready=9;lockOn(boss,false);refresh()`)
 await play(1);await ev('navigate(atDir(boss,[2,0]));target=boss');await play(1.3)
 await check('tx(hero)===tx(boss)+2&&ty(hero)===ty(boss)')
 await act('auto');await play(8,'!boss.hp');await check('!boss.hp&&drops.length>4')
 await play(.2);await p.screenshot({path:'build/loot-burst.jpg',quality:96})
 await play(1.9);await check('upgrade&&upgrade.relic===30&&drops.length===0')
 await act('compareUpgrade');await play(2.7)
 await p.screenshot({path:'build/loot-compare.jpg',quality:96})
 await act('putOn');await play(.45);await act('close');await play(1.85)
 await check('hero.gear[2].relic===30')
 if(errors.length)throw Error(errors.join(' / '))
 elapsed=f/fps
 console.log('frames',f,'duration',elapsed)
 }finally{out.stdin.end();await b.close();if((await closed)[0])throw Error('ffmpeg encode failed')}
 const ctx={window:{}}
 require('node:vm').runInNewContext(fs.readFileSync('web/score.js','utf8'),ctx)
 fs.writeFileSync('build/duel.mp3',Buffer.from(ctx.window.gameScore.duel,'base64'))
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-y','-i','build/preview-silent.mp4','-i','build/duel.mp3','-t',String(elapsed),'-map','0:v:0','-map','1:a:0','-af','afade=t=out:st='+(elapsed-.8)+':d=0.8','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','build/Wuqi-1.7.mp4'])
})().catch(e=>{console.error(e);process.exit(1)})
