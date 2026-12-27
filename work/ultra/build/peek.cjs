const {openGame}=require('../oblique-test.cjs')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const {p,ev,tap,frame,errors}=await openGame(b,'build/Longsha.html',1152,648)
 for(const i of [0,2]){
  if(i)await tap('trialQuit')
  await tap('job'+[0,1,0][i]);await tap('depthTour');await tap('visit'+i);await frame()
  for(const mode of ['initial','level']){
   await ev("Orbit.preset('"+mode+"');clock+=1;drawWorld();refresh();minimap()")
   if(errors.length)throw Error(errors.join(' ').slice(0,1100));console.log(i,mode,await ev('[Orbit.pos(),Oblique.stats,hero.x/CW,hero.y/CH]'))
   await p.screenshot({path:'build/'+i+mode+'.jpg',quality:94,type:'jpeg'})
  }
 }
 console.log(errors)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,1400));process.exitCode=1})
