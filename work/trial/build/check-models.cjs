const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 await p.goto('file://'+process.cwd()+'/build/Longsha.html')
 await p.waitForSelector('#job0')
 for(let i=0;i<3;i++){
  let url=await p.evaluate(j=>{
   let out=document.createElement('canvas'),old=g;g=out.getContext('2d')
   out.width=1100;out.height=1090;g.fillStyle='#23140a';g.fillRect(0,0,1100,1090)
   for(let row=0;row<10;row++)for(let c=0;c<6;c++){
    let name=(row>=5?'high':'')+body[j],r=row%5
    g.save();g.translate(c*180+90,108+row*109);frame(name,r,c,84,frames[name][r][0][3])
    for(let x=-80;x<=80;x+=10)line(x,-100,x,0,x===0?'#ffae6594':'#ffffff37',.65)
    for(let y=0;y>=-100;y-=10)line(-80,y,80,y,'#ffffff37',.65)
    g.restore()
   }
   g=old;return out.toDataURL('image/jpeg',.97)
  },i)
  fs.writeFileSync('build/anchors'+i+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 }
 }finally{await b.close()}
})()
