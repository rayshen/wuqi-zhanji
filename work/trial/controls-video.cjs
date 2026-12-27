const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const fps=30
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
 await ev("$('arrival')?.remove();doorUntil=0;hero.roaming=false;hero.lv=206;hero.gear=fullGear(7);statLine(hero);travel(0);camZone=-1;relocate(hero,townCell(-16,21))")
 await play(.65);await p.mouse.move(143,455);await p.mouse.down();await p.mouse.move(162,455)
 await check('joystick?.drag');await play(.95)
 await p.mouse.move(217,455);await play(1.55);await p.mouse.up();await play(.65)
 await act('skillbook');await act('learn7');await play(1.15)
 await act('findVolume');await check("view==='manualSources'");await play(2.35)
 await act('folioMap30');await check("selectedMap===30&&view==='map'");await play(2)
 await act('openActivities');await play(2.1)
 await act('close');await act('settings');await act('config1');await play(1.7)
 await act('closeSettings')
 roadAt=f/fps
 await ev('hero.roaming=false;travel(5,2);relocate(hero,atDir(field.boss,[1,1]));camZone=-1;menuPin=false;hero.journey.miss[5]=5;hero.bag=[];window.foe=mobs.find(m=>m.boss);foe.hp=800;lockOn(foe,true)')
 await play(2.45,'!foe.hp')
 await ev('if(foe.hp)hurt(foe,1e6,hero,true)')
 await play(.1);await p.screenshot({path:'build/pickup.jpg',quality:95})
 await play(1.3);await check('!auto&&hero.bag.length>=5&&!drops.length')
 duelAt=f/fps
 await ev(`travel(0);hero.gear=fullGear(7);hero.gear[0]={...item(0,7,12),house:1,style:1,luck:2,edge:1,plus:2}
  statLine(hero);hero.bag=[{...item(0,9,24),house:2,style:0,luck:1,plus:3,source:'赤焰王陵 · 赤焰龙帝'},item(1,9,20),{...item(3,9,15),house:2},item(4,8,12),item(0,0,0),{...item(2,9,20),role:job,house:1},item(0,9,20,(job+1)%3),item(16,9,8),{...item(16,9,10),ring:4},item(7,7,9)]
  nextUpgrade();show('bag')`)
 await play(1.15)
 await act('bagItem0');await check("!!document.querySelector('.currentEquipment')");await play(3.15)
 await act('putOn');await check("hero.gear[0].t===9");await play(1.55)
 await act('close');await play(1.65)
 if(errors.length)throw Error(errors.join(' / '))
 elapsed=f/fps
 console.log('frames',f,'music transitions',roadAt,duelAt,'duration',elapsed)
 }finally{out.stdin.end();await b.close();if((await closed)[0])throw Error('ffmpeg encode failed')}
 const ctx={window:{}}
 require('node:vm').runInNewContext(fs.readFileSync('web/score.js','utf8'),ctx)
 for(const [name,s] of Object.entries(ctx.window.gameScore))fs.writeFileSync('build/'+name+'.mp3',Buffer.from(s,'base64'))
 const mix='[1:a]atrim=0:'+(roadAt+.5)+'[a];[2:a]atrim=0:'+(duelAt-roadAt+1)+'[b];[a][b]acrossfade=d=1[ab];[ab][3:a]acrossfade=d=1,afade=t=out:st='+(elapsed-1)+':d=1[out]'
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-y','-i','build/preview-silent.mp4','-i','build/town.mp3','-i','build/road.mp3','-i','build/duel.mp3','-filter_complex',mix,'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','build/Longsha-1.5.mp4'])
})().catch(e=>{console.error(e);process.exit(1)})
