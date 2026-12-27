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
 const out=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-threads','3','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','build/Wuqi-1.9.3.mp4'],{stdio:['pipe','inherit','inherit']})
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
  // Seed only the starting equipment and bounty history. All transactions
  // below go through the same input handlers as a touch on the control.
  await ev(`hero.lv=300;hero.roaming=false;hero.lettersRead=3;stars().mask=4095
   hero.gear=slots.map((_,s)=>highModel(s,2,1,10))
   hero.gold=120000;hero.frags=148;hero.journey.stones=18;hero.journey.bounties={4:5,5:31}
   hero.bag=[{...highModel(0,2,1,19),plus:5,luck:7,edge:2},highModel(0,2,2,25),highModel(0,2,1,13),
    {...highModel(0,8,1,22),plus:5,luck:7,edge:2,style:3},highModel(0,8,1,25),highModel(0,8,2,24)]
   statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;refresh()`)
  await play(.9);await act('forge');await play(1.45);await act('fusion');await play(1.35)
  await act('fusePart0');await play(2.4);await act('fusePart1');await play(.55)
  await act('fusePart2');await play(.9);await act('fuseReview');await play(1.7)
  await act('fuseConfirm');await play(2)
  assert(await ev("view==='bag'&&baseTitleOf(hero.bag.at(-1))==='墟·龙皇断潮'"))
  await act('putOn');await play(.75);await act('smith');await play(.7);await act('huntBook')
  await act('huntLand4');await play(2.2);await act('huntLand5');await play(2.15)
  await act('huntPartMenuBottom');await act('pickPrize2');await play(1.75)
  await act('chooseInk');await play(1.8);await act('addInk3');await play(.65)
  await act('takePrize');await play(1.25)
  assert(await ev("hero.gear[0].style===3&&gearLevel(hero.bag.at(-1))===380"))
  await act('fusion');await play(.5)
  for(const i of [0,1,2]){await act('fusePart'+i);await play(i?.45:1)}
  await act('fuseReview');await play(1.4);await act('fuseConfirm');await play(1.85)
  assert(await ev("baseTitleOf(hero.bag[selectedItem])==='敕·无极开天'&&gearAssessment(hero.bag[selectedItem]).risk==='身上武器已锻炼'&&gearAssessment(hero.bag[selectedItem]).changes.some(d=>d.name==='战力'&&d.amount>0)"))
  await act('putOn');await play(.6);await act('close');await play(.8)
  await act('wardrobe');await act('costume5');await play(1.15)
  await act('highLook8');await play(1.25);await act('highLook9');await play(1.4)
  await act('spin');await play(4)
  assert.deepEqual(errors,[])
  console.log('frames',f,'seconds',f/fps)
 }finally{
  out.stdin.end();await b.close()
  if((await closed)[0])throw Error('ffmpeg failed')
 }
})().catch(e=>{console.error(e);process.exitCode=1})
