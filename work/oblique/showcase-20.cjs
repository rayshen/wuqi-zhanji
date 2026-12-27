const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const fps=24
 const out=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-threads','3','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','build/showcase-raw.mp4'],{stdio:['pipe','inherit','inherit']})
 const closed=once(out,'close'),errors=[]
 try{
  await p.addInitScript(()=>{
   let seed=817
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
   // Step the real game loop and CSS at capture speed, without firing
   // the door's background-tab fallback while encoding individual frames.
   window.requestAnimationFrame=fn=>{window.advanceGame=fn;return 1}
   const real=window.setTimeout.bind(window)
   window.setTimeout=(fn,delay,...args)=>delay===2900?0:real(fn,delay,...args)
  })
  p.on('pageerror',e=>errors.push(e.message.slice(0,170)))
  await p.goto(pathToFileURL('build/Longsha.html').href)
  await p.waitForFunction(()=>document.querySelector('#arrival.opening'),null,{polling:60})
  const ev=s=>p.evaluate(s),act=id=>ev(`onButton('${id}')`)
  await ev(`window.clips=$('arrival').getAnimations({subtree:true});for(const a of clips){a.pause();a.currentTime=0}`)
  let f=0
  const play=async seconds=>{
   for(let i=0;i<Math.round(seconds*fps);i++){
    const t=1000*f/fps
    await ev(`if($('arrival'))for(const a of clips)a.currentTime=${t};if(window.sparring?.hp&&hero?.hp)window.evade(sparring);advanceGame(${t+1000})`)
    const buf=await p.screenshot({type:'jpeg',quality:95})
    if(!out.stdin.write(buf))await once(out.stdin,'drain')
    f++
   }
  }
  await ev('for(const a of clips)a.finish()')
  await p.waitForFunction(()=>!!document.querySelector('#job0'),null,{polling:80})
  await act('job0');await ev("$('roleName').value='长风渡'");await play(.75);await act('enterWorld')

  // Independent showcase saves. Establish each encounter before capturing it.
  await ev(`hero.lv=300;hero.roaming=false;hero.lettersRead=3
    hero.gear=slots.map((_,s)=>highModel(s,3,s%2+1,18));hero.gear[0].luck=7
    for(const i of manuals[job])hero.known[i]=true;hero.mastery.fill(3)
    for(let i=1;i<=20;i++)divine().seen[i]=1
    divine().slots=[1,2,3,4,5,6];ascent().merit=meritGoal;stars().mask=4095
    travel(0);refresh()`)
  await play(1)
  await act('lord');await play(1.7);await act('book13');await play(.9);await act('wearTreasure');await play(.9)
  await act('char');await play(2.2)
  await act('close');await act('adventures');await play(1.8)
  await act('marchHub');await play(2.1);await act('marchGo');await act('auto');await play(4.6)
  await ev('const m=runArea.boss;m.hp=splitFloor(m);marchTick()')
  await play(3)
  await ev(`travel(0);ascent().proof=true;hero.lv=400;quest(50).big=quest(51).big=1
    hero.gear=slots.map((_,s)=>highModel(s,7,1+s%2,20));hero.gear[0].luck=8;travel(0);show('companions')`)
  await play(1.1);await act('bondPick1');await play(.7);await act('bondPick2');await act('bondSelect');await play(1.1)
  await act('marchHub');await act('inviteMarch');await play(1.8);await act('marchGo');await act('auto');await play(6.4)
  await ev(`travel(0);show('map',54)`);await play(1.6)
  await ev(`hero.seals[54]=Date.now()+300000;travel(54,2)
    window.lastLord=mobs.find(o=>o.future);relocate(hero,freeSpot(atDir(lastLord,[1,0],4),hero))
    lockOn(lastLord);auto=true;refresh()`)
  await play(3.7);await ev("lastLord.hp=splitFloor(lastLord)");await play(3.8)
  assert.deepEqual(errors,[])
  console.log('frames',f,'seconds',f/fps)
 }finally{
  out.stdin.end();await b.close()
  if((await closed)[0])throw Error('ffmpeg failed')
 }
})().catch(e=>{console.error(e);process.exitCode=1})

