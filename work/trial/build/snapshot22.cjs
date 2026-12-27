const {chromium}=require('playwright'),{pathToFileURL}=require('url')
process.chdir(__dirname+'/..')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const [name,width,height,url]=process.argv.slice(2)
 const p=await b.newPage({viewport:{width:+width||852,height:+height||393},isMobile:true,hasTouch:true})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 const ev=s=>p.evaluate(s),act=id=>ev("onButton('"+id+"')"),shot=async id=>{
 await p.screenshot({path:'build/'+name+id+'.jpg',quality:93})
 console.log(id,await ev(`(()=>{const a=$('panel').getBoundingClientRect();return [view,Math.round(a.width),Math.round(a.height),...Array.from($('panel').querySelectorAll('button,section,header,main')).filter(z=>{const r=z.getBoundingClientRect();return r.width>0&&(r.x<a.x-1||r.y<a.y-1||r.right>a.right+1||r.bottom>a.bottom+1)&&!z.closest('.scroll')}).map(z=>z.id||z.className)]})()`))
 }
 await p.goto(pathToFileURL(url||'build/Longsha.html').href);await p.waitForSelector('#job0');await p.tap('#job0');await p.fill('#roleName','渡江客');await p.tap('#enterWorld');await p.waitForFunction('hero?.lv')
 await ev(`hero.lv=400;hero.roaming=false;hero.lettersRead=3;hero.riseNotice=0;hero.gold=198475;hero.gear=slots.map((_,s)=>highModel(s,7,1,19));hero.gear[0].luck=8;hero.pots.fill(280);hero.mastery.fill(3);stars().mask=4095;statLine(hero);hero.hp=hero.max;travel(0)
 hero.bag=[item(1,2,0),item(2,1,2),{...item(4,1,4),lock:true},...Array.from({length:18},(_,s)=>item(s,6+s%6,s*2)),...Array.from({length:3},()=>highModel(0,2,2,20))];hero.frags=1200;hero.pages=22;hero.journey.stones=56;for(let id=49;id<55;id++){divine().seen[id]=1;divine().slots[id-49]=id}refresh()`)
 await shot('play')
 for(const id of ['char','statView','bag','clearance','forge','work_enhance','fusion','huntBook','adventures','marchHub','wardrobe','map','sets','goodsBag','companions','tactics','lord','starChart']){
 if(['char','forge','bag','adventures','wardrobe','map','sets','companions','tactics','lord','starChart'].includes(id))await ev('closePanel()')
 if(id==='map')await ev('show("map",48)')
 else await act(id)
 await shot(id)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
