const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true})
 p.on('pageerror',e=>console.error(e.message))
 const ev=s=>p.evaluate(s)
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0',{timeout:20000})
 await ev("start(0);window.requestAnimationFrame=()=>0")
 await p.waitForTimeout(100)
 await ev(`hero.lv=400;hero.gear=slots.map((_,s)=>highModel(s,9));statLine(hero);hero.hp=hero.max;hero.face=1.57;hero.strike=-100;hero.moving=false;hero.rules.wing=false;spinning=false;rotation=0;clock=1.2;hideWings=false
 function wingSample(mode){
  const sheet=document.createElement('canvas'),cols=mode===0?2:4,w=mode===0?706:360,h=mode===0?523:252
  sheet.width=cols*w;sheet.height=mode===0?2*h:mode===3?4*h:mode===2?2*h:3*h
  const saved=g;g=sheet.getContext('2d')
  for(let i=0;i<sheet.height/h*cols;i++){
   const x=(i%cols+.5)*w,y=Math.floor(i/cols)*h+h*.76
   const o={...hero,model:0,ally:true}
   const k=mode===3?i-6:[9,5,7,8][i%4]
   o.gear=k<0?fullGear(11+k+1):slots.map((_,s)=>highModel(s,k))
   o.gear[0]=o.gear[17]=o.gear[14]=null
   statLine(o)
   g.save();g.translate(x,y);const grad=g.createRadialGradient(0,-.28*h,6,0,-.28*h,w*.6);grad.addColorStop(0,'#382528');grad.addColorStop(1,'#110e12')
   g.fillStyle=grad;g.fillRect(-w*.5,-h*.76,w,h)
   const scale=mode===0?2.47:1.14
   g.scale(scale,scale)
   const hd=mode===0?0:mode===3?0:i%8
   o.face=Math.PI/2-hd*Math.PI/4; o.strike=-999
   clock=1.42;time=10
   if(mode===2){
    Object.assign(o,{moving:true,fromTime:9.9,arrival:10.07,strideAt:9.9,strideCells:1,foot:1})
    for(let n=0;n<=28;n++){clock=.95+n/60;plumage.pose(o,11,o.gear[1],hd,false,false)}
   }
   if(i>=8&&mode===1)clock=2.22
   drawPerson(o);g.restore()
  }
  g=saved;return sheet.toDataURL('image/png').split(',')[1]
 }`)
 for(let i=0;i<4;i++)fs.writeFileSync('build/feathers'+i+'.png',Buffer.from(await ev('wingSample('+i+')'),'base64'))
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack.slice(0,400));process.exitCode=1})
