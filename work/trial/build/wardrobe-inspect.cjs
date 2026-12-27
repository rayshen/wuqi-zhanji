const {chromium}=require('playwright')
const fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1184,height:666},hasTouch:true})
 p.on('pageerror',e=>console.warn('ERR',e.message))
 await p.goto(pathToFileURL('build/wardrobe-candidate.html').href)
 await p.waitForSelector('#job0')
 await p.evaluate(()=>start(0))
 for(const mode of ['attacks','wings','stripped','walk','sole']){
 const url=await p.evaluate(mode=>{
  const out=document.createElement('canvas'),c=out.getContext('2d')
  const W=256,H=202
  out.width=W*5;out.height=H*(mode==='attacks'?6:mode==='stripped'?6:mode==='walk'?6:3)
  c.fillStyle='#21170f';c.fillRect(0,0,out.width,out.height)
  const can=document.createElement('canvas');can.width=W;can.height=H
  let prev=g
  for(let i=0;i<out.height/H;i++){
   hero.model=i%3;hero.gear=fullGear(11);if(mode==='stripped'){hero.gear[0]=null;if(i>=3)hero.gear=[]}
   if(mode==='sole')hero.gear=[hero.gear[0]]
   statLine(hero)
   for(let n=0;n<5;n++){
    hideWings=mode!=='wings';rotation=n
    if(mode==='attacks'||mode==='walk'){
     hero.walk=i<3?0:22
     hero.strike=mode==='walk'?time-2:time-(i<3?.09:.33)
     hero.face=Math.PI/2-n*Math.PI/4;hero.moving=mode==='walk'
     hero.attackKind=''
    }
    g=can.getContext('2d');g.save();g.clearRect(0,0,W,H);g.translate(W/2,H*.768);g.scale(1.12,1.12)
    drawPerson(hero,mode!=='attacks'&&mode!=='walk')
    g.restore()
    c.drawImage(can,n*W,i*H);c.fillStyle='#eedeb3';c.fillText(i+'·'+n,n*W+4,i*H+11)
   }
  }
  g=prev
  return out.toDataURL('image/jpeg',.97)
 },mode)
 fs.writeFileSync('build/wardrobe-check-'+mode+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})().catch(e=>{console.log(e);process.exit(1)})
