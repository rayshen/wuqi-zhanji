const {chromium}=require('playwright')
const fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0')
 const url=await p.evaluate(()=>{
  start(0)
  const out=document.createElement('canvas'),c=out.getContext('2d')
  out.width=1440;out.height=6*147;c.fillStyle='#160d07';c.fillRect(0,0,1440,out.height)
  const can=document.createElement('canvas');can.width=720;can.height=600
  for(let i=0;i<6;i++){
   hero.model=i%3;hero.gear=fullGear(i<3?9:5);statLine(hero)
   for(rotation=0;rotation<8;rotation++){
    previewFrame(can,hero)
    c.drawImage(can,rotation*180,i*147,180,150)
   }
  }
  return out.toDataURL('image/jpeg',.97)
 })
 fs.writeFileSync('build/turn.jpg',Buffer.from(url.split(',')[1],'base64'))
 }finally{await browser.close()}
})()
