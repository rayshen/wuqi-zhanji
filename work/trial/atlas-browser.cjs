const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const issues=[]
 try{
  const p=await b.newPage({viewport:{width:1152,height:648}})
  p.on('pageerror',err=>issues.push(err.message.slice(0,150)))
  const ev=s=>p.evaluate(s)
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.waitForSelector('#job0')
  await ev(`start(0);hero.lv=300;hero.gear=fullGear(9);statLine(hero);hero.hp=hero.max;stars().mask=4095;hero.roaming=false;update=()=>{}
   window.overview=document.createElement('canvas');document.body.appendChild(overview)
   overview.style='z-index:100;position:fixed;top:0;left:0'
   overview.width=1152;overview.height=648
   window.sheet=overview.getContext('2d')
   sheet.fillStyle='#201710';sheet.fillRect(0,0,1152,648)
   for (const [i,s] of ['wild','walls','sites','icons'].entries())sheet.drawImage(images[s],i%3*312,Math.floor(i/3)*319,310,310)`)
  const shot=name=>p.screenshot({path:'build/atlas-'+name+'.jpg',quality:95})
  await shot('art')
  await ev(`
   sheet.fillStyle='#17120e';sheet.fillRect(0,0,1152,648)
   sheet.font='bold 17px sans-serif'
   for(const [i,id] of [3,8,5,45,50,47,10,31,14,43,37,39].entries()){
    travel(id)
    const x=i%4*288,y=Math.floor(i/4)*216
    sheet.imageSmoothingEnabled=false
    sheet.drawImage(staticMap(),x+7,y+35,274,174)
    sheet.fillStyle='#ffe3a5';sheet.fillText(zone.name,x+10,y+24)
    sheet.font='14px sans-serif';sheet.fillStyle='#dabb87';sheet.textAlign='right'
    sheet.fillText(field.relief,x+275,y+24);sheet.textAlign='left';sheet.font='bold 17px sans-serif'
    for (const [s,color] of [[field.entry,'#f8e642'],[point('hall'),'#ff5135'],[point('annex'),'#48dafe']]){
     sheet.beginPath();sheet.arc(x+7+s.x/W*274,y+35+s.y/H*174,4.2,0,TAU)
     sheet.fillStyle=color;sheet.fill();sheet.strokeStyle='#1b1511';sheet.lineWidth=1.4;sheet.stroke()
    }
   }`)
  await shot('routes')
  await ev('overview.remove()')
  for(const [id,name] of [[3,'hive'],[8,'garrison'],[10,'ice'],[37,'grove'],[45,'whale'],[46,'stars'],[47,'rift'],[48,'sentry']]){
   await ev(`travel(${id});relocate(hero,${id===48?"atDir(point('sentry'),[0,1],4)":"field.rooms[3]"});drawWorld();refresh()`)
   await p.waitForTimeout(185)
   await shot(name)
   await ev("show('local')")
   await shot('map'+id)
   await ev('closePanel()')
  }
  assert.deepEqual(issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
