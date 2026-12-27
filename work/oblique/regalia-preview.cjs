// Offline comparison reel. Each column calls the game's actor renderer.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const {once}=require('node:events')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 let enc
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  await p.goto(pathToFileURL('build/Longsha.html').href)
  await p.waitForSelector('#job0',{timeout:20000})
  await p.click('#job0');await p.fill('#roleName','长风');await p.click('#enterWorld')
  await p.evaluate(`window.requestAnimationFrame=()=>0;spinning=false;hero.pref.simple=false
   const subjects=[0,1,2].map((j)=>{
    const o={...hero,model:j,lv:400,gear:slots.map((_,i)=>j?highModel(i,j===1?4:9):item(i,11,8))}
    statLine(o)
    return o
   })
   const reel=document.createElement('canvas')
   reel.width=1500;reel.height=680
   function sample(n){
    const prev=g
    g=reel.getContext('2d')
    clock=n/30+.58
    hideWings=n<135
    rotation=n<135?0:[0,1,2,3,4,5,6,7,0][Math.floor((n-135)/15)]
    g.fillStyle='#100c09';g.fillRect(0,0,1500,680)
    for(let i=0;i<3;i++){
     const o=subjects[i]
     g.save();g.translate(250+i*500,0)
     const gradient=g.createRadialGradient(0,293,10,0,293,320)
     gradient.addColorStop(0,['#133342','#562413','#4a321b'][i]);gradient.addColorStop(.73,'#211511');gradient.addColorStop(1,'#100c09')
     g.fillStyle=gradient;g.fillRect(-250,0,500,680)
     if(i!==2)line(249,38,249,639,'#765338',1)
     g.textAlign='center';g.fillStyle='#f9d19a';g.font='bold 32px "Songti SC",serif'
     g.fillText([300,350,400][i]+' 级  ·  '+jobs[i],0,58)
     g.save();g.translate(0,412);g.scale(1.83,1.83)
     ellipse(0,0,35,9,'#10060099')
     drawPerson(o,true)
     g.restore()
     g.font='bold 25px "Songti SC",serif'
     for(const s of [14,17]){
      const e=o.gear[s],y=s===14?547:611
      const name=ornaments.name(e)
      g.fillStyle='#090604';g.fillRect(-156,y-24,48,48);g.strokeStyle=gearColor(e);g.strokeRect(-156,y-24,48,48)
      iconDraw(iconOf(e,i),-132,y,46)
      g.fillStyle=name?'#ffe5b5':'#a99881';g.textAlign='left'
      g.fillText(slots[s]+'  ·  '+(name||'无光效'),-84,y+8)
     }
     g.restore()
    }
    g=prev
    return reel.toDataURL('image/jpeg',.96).split(',')[1]
   }`)
  enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-movflags','+faststart','build/Ornaments.mp4'],{stdio:['pipe','ignore','inherit']})
  const exit=once(enc,'exit')
  for(let n=0;n<270;n++){
   const frame=Buffer.from(await p.evaluate('sample('+n+')'),'base64')
   if(n===27||n===145)fs.writeFileSync('build/regalia-'+n+'.jpg',frame)
   if(!enc.stdin.write(frame))await once(enc.stdin,'drain')
  }
  enc.stdin.end()
  const [code]=await exit
  if(code)throw Error('Video encoder exit '+code)
 }finally{if(enc?.exitCode===null)enc.kill();await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
