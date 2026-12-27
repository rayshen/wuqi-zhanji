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
 let roadAt,duelAt,elapsed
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
 await act('job0')
 await ev("$('roleName').value='孤城夜雨'")
 await play(1.2);await act('enterWorld');await play(1.4)
 await ev(`$('arrival')?.remove();doorUntil=0;hero.roaming=false;hero.lv=146;hero.known[1]=true;hero.gear=fullGear(6)
  for(const e of hero.gear)e.house=e.s%2?1:2
  statLine(hero);hero.hp=hero.max;travel(0);camZone=-1`)
 await play(.7);await act('gate');await play(2.5,"view==='map'")
 await check("view==='map'&&portalHere()")
 await play(1.45);await act('huntNow');await play(2.15)
 roadAt=f/fps
 await act('groundAuto');await play(6.5)
 await check("inGround()&&auto&&field.training.kills>=1&&field.training.xp>0")
 await act('minimap');await play(1.45)
 await act('backHome');await play(.45)
 await act('wardrobe');await act('tier11');await play(1.65)
 duelAt=f/fps
 await act('source');await play(2.35);await act('gearMap35')
 await check("view==='map'&&selectedMap===35")
 await play(1.85)
 if(errors.length)throw Error(errors.join(' / '))
 elapsed=f/fps
 console.log('frames',f,'music transitions',roadAt,duelAt,'duration',elapsed)
 }finally{out.stdin.end();await b.close();if((await closed)[0])throw Error('ffmpeg encode failed')}
 const ctx={window:{}}
 require('node:vm').runInNewContext(fs.readFileSync('web/score.js','utf8'),ctx)
 for(const [name,s] of Object.entries(ctx.window.gameScore))fs.writeFileSync('build/'+name+'.mp3',Buffer.from(s,'base64'))
 const mix='[1:a]atrim=0:'+(roadAt+.5)+'[a];[2:a]atrim=0:'+(duelAt-roadAt+1)+'[b];[a][b]acrossfade=d=1[ab];[ab][3:a]acrossfade=d=1,afade=t=out:st='+(elapsed-1)+':d=1[out]'
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-y','-i','build/preview-silent.mp4','-i','build/town.mp3','-i','build/road.mp3','-i','build/duel.mp3','-filter_complex',mix,'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','build/Wuqi-1.6.mp4'])
})().catch(e=>{console.error(e);process.exit(1)})
