const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const fps=20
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
 await ev("$('arrival')?.remove();doorUntil=0;hero.roaming=false;hero.gear=fullGear(8);hero.lv=300;statLine(hero);travel(0)")
 await play(1.6)
 await p.mouse.move(151,443);await p.mouse.down();await p.mouse.move(215,443)
 await check('joystick?.drag');await play(1.15);await p.mouse.move(173,385);await play(1)
 await p.mouse.up();await play(.5)
 await act('settings');await play(1.2);await act('config1');await play(1.35)
 await act('closeSettings')
 roadAt=f/fps
 await ev('enterYard();menuPin=false')
 await play(1.35);await ev('approachDrop(drops[1])')
 await play(4,'hero.bag.length');await play(.65);await act('wear')
 await check("$('gearChanges').textContent.includes('气血上限')&&hero.gear[1].t===10")
 await play(2.35)
 await ev('leaveYard();hero.roaming=false;travel(5,2);relocate(hero,atDir(field.boss,[1,1]));camZone=-1;menuPin=false;hero.journey.miss[5]=5;hero.bag=[];window.foe=mobs.find(m=>m.boss);foe.hp=800;lockOn(foe,true)')
 await play(2.3,'!foe.hp')
 await ev('if(foe.hp)hurt(foe,1e6,hero,true)')
 await play(.1);await p.screenshot({path:'build/pickup.jpg',quality:95})
 await play(1.15);await check('!auto&&hero.bag.length>=5&&!drops.length')
 await ev("selectedItem=hero.bag.length;hero.bag.push({...item(2,3,10,1),house:2},item(0,4,19,2));show('bag')")
 await play(1.6);await ev('selectedItem++;panel()');await play(1.45)
 await ev('travel(0);hero.gear=fullGear(10);for(const i of manuals[0])hero.known[i]=true;statLine(hero);tale().chapter=5;tale().kings=[1,1];tale().choices=[3,3,3];setDefaultMarks(3);stars().mask=4095;travel(0);leaf=0;show("chronicle")')
 await play(2.2);await act('riverIndex');await play(1.55)
 const jump=async k=>{
  await ev('travel(0);voyage().step='+k+';startRiver('+k+');menuPin=false;camZone=-1')
  await check('onRiver()&&runArea.k==='+k)
 }
 await jump(0);await ev('riverSeek(0)');await play(3.3)
 await jump(3);await ev('riverSeek(0)');await play(4,'runArea.bolt')
 await check('!!runArea.bolt');await play(.8)
 await ev('navigate(atDir(runArea.bolt,[1,1],4),null,true)');await play(2.75)
 await jump(9)
 await ev('for(const m of runArea.units)hurt(m,1e6,hero,true);riverSeek(0);for(let i=0;i<180&&!view;i++)update(.05)')
 await check("view==='dial'");await play(.9)
 for(const k of [0,0,1,2,2]){await act('turnDial'+k);await play(.37)}
 await play(1.6)
 duelAt=f/fps
 await jump(11);await ev('riverPursue()');await play(7,'runArea.judgment');await play(1.25)
 await ev('travel(0);voyage().step=17;leaf=0;show("chronicle")')
 await play(1.85)
 await jump(17);await ev('riverPursue()')
 await play(5,'runArea.warning');await play(.8)
 await ev('if(runArea.warning)navigate(atDir(runArea.warning.p,[1,1],2),null,true)')
 await play(2.25)
 await ev('riverPursue();hurt(runArea.boss,1e7,hero,true);update(.05);refresh()')
 await check('livingImages().length===2')
 await play(4.3)
 await act('activity');await play(2.15)
 if(errors.length)throw Error(errors.join(' / '))
 elapsed=f/fps
 console.log('frames',f,'music transitions',roadAt,duelAt,'duration',elapsed)
 }finally{out.stdin.end();await b.close();if((await closed)[0])throw Error('ffmpeg encode failed')}
 const ctx={window:{}}
 require('node:vm').runInNewContext(fs.readFileSync('web/score.js','utf8'),ctx)
 for(const [name,s] of Object.entries(ctx.window.gameScore))fs.writeFileSync('build/'+name+'.mp3',Buffer.from(s,'base64'))
 const mix='[1:a]atrim=0:'+(roadAt+.5)+'[a];[2:a]atrim=0:'+(duelAt-roadAt+1)+'[b];[a][b]acrossfade=d=1[ab];[ab][3:a]acrossfade=d=1,afade=t=out:st='+(elapsed-1)+':d=1[out]'
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-y','-i','build/preview-silent.mp4','-i','build/town.mp3','-i','build/road.mp3','-i','build/duel.mp3','-filter_complex',mix,'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','build/Longsha-1.4.mp4'])
})().catch(e=>{console.error(e);process.exit(1)})
