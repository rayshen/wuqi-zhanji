const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const fps=20
 const out=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','build/Longsha-1.2.mp4'],{stdio:['pipe','inherit','inherit']})
 try{
 await p.addInitScript(()=>{
  let seed=4157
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
 // These clips use isolated saves and prepared mid-game encounters.
 await act('job0');await play(.55)
 await act('adventures');await play(1.75)
 await act('gateMenu');await play(1.65)
 await act('enterGate');await play(.5);await ev('auto=true')
 await play(10,'view==="gatePrize"')
 if(!await ev('runArea.cleared'))throw Error('first gate')
 await play(1.45);await act('prize0')
 await late(0,200,7,0)
 await ev("travel(12,4,'',{stage:4,title:'天关 · 断魂雷阵',limit:80});runArea.nextMark=time+.75;auto=true")
 await play(1.55)
 await ev("navigate(atDir(hero,[3,3]))")
 await play(1.86);await ev('auto=true');await play(1.7)
 await late(1,210,7,0)
 await act('adventures');await act('lodgeMenu');await play(1.3)
 await act('house1');await act('activity');await play(1.6)
 await act('route2');await play(3.7,'!goal')
 await ev('auto=true;lockOn(mobs.find(m=>m.lair===2))');await play(3.4)
 await late(2,212,7,0)
 await act('adventures');await act('guard')
 for(const [i,t] of [[7,1],[6,0],[4,2]]){
  await act('bow'+t);await ev('buildBow('+i+')');await play(.38)
 }
 await act('sendWave');await act('fast');await play(2.4);await act('drum');await play(3.6)
 await act('close');await act('treasure');await play(1)
 await act('uncover');await act('activity');await play(1.23)
 await ev('closePanel();relocate(hero,nearCache().pos);nearCache().roll=3;hero.pref.pickup=false')
 await play(.7);await act('activity');await play(1.5)
 await late(0,275,10,0)
 await ev('hero.journey.miss[9]=3;hero.journey.stones=4;hero.pref.pickup=false;menuPin=null')
 await act('lord');await act('book9');await play(1.75)
 await ev('travel(9,2);lockOn(mobs.find(m=>m.boss));auto=true')
 await play(21,'quest(9).big>0')
 if(!await ev('drops.some(d=>d.e.relic===9)'))throw Error('relic did not drop')
 await ev('auto=false;stopAttack()');await play(2.1)
 await ev('travel(0);equip(hero.bag.find(e=>e.relic===9));gearSlot=15;show("forge")')
 await play(1.15);await act('raiseRelic');await play(1.7)
 console.log('frames',f)
 }finally{out.stdin.end();await b.close();await once(out,'close')}
})().catch(e=>{console.error(e);process.exit(1)})
