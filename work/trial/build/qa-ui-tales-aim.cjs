const {chromium}=require('playwright'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(3500)
 p.on('pageerror',e=>console.log('ERR',e.message))
 await p.goto(pathToFileURL('build/Longsha.html').href);await p.waitForSelector('#job0')
 const ev=t=>p.evaluate(t),tap=async x=>await p.tap(await ev('$("panel_'+x+'")?"#panel_'+x+'":"#'+x+'"'))
 const shot=async k=>{await p.waitForTimeout(120);await p.screenshot({path:'build/qa-ui-tales-aim-'+k+'.jpg',quality:94})}
 await ev('start(0)')
 for(const [width,height] of [[1080,608],[836,380],[1252,1156]]){
 await p.setViewportSize({width,height});await ev('travel(0)');await shot(width)
 console.log(width,JSON.stringify(await ev(()=>{
 const r=canvas.getBoundingClientRect(),out={name:[],body:[],health:[],total:[0,0,0]}
 function poke(o,x,y,k){
 const px=(x-camX)*scale+r.left,py=(y-camY)*scale+r.top
 if(document.elementFromPoint(px,py)!==canvas)return false
 const keep={goal,target,auto,view}
 canvas.onpointerdown({clientX:px,clientY:py});out.total[k]++
 if(target!==o)out[['name','body','health'][k]].push([o.name,target?.name||goal?.site?.name||view||'无',Math.round(px),Math.round(py)])
 if(view)closePanel()
 target=keep.target;goal=keep.goal;auto=keep.auto;refresh()
 return true
 }
 for(const l of labels)if(l.o.bot&&l.o.hp)poke(l.o,l.x,l.textY,0)
 for(const b of bots)if(b.present&&b.hp){const p=displayPos(b);poke(b,p.x,p.y-38,1)}
 for(const l of healthBounds)if(l.o.bot&&l.o.hp)poke(l.o,l.x,l.y-9,2)
 return out
 })))
 }
 await p.setViewportSize({width:1080,height:608})
 await ev('travel(0);enterYard()');await shot('yard');await tap('settings');await shot('yardset')
 await ev('leaveYard();travel(0);tale().chapter=1;setDefaultMarks(3);beginTale(0)')
 await p.waitForTimeout(150)
 await tap('activity');await tap('clue0');await ev('for(let i=0;i<250;i++)update(.05)')
 await shot('clear');await tap('activity');await tap('clue0');await ev('for(let i=0;i<100;i++)update(.05)')
 await shot('clue');await tap('activity');await tap('pursueTale');await ev('for(let i=0;i<600;i++)update(.05)')
 await shot('reward');console.log('reward',await ev('[hero.lv,view,runArea?.won,tale().chapter,hero.hp]'))
 if(await ev('!!$("storyReturn")')){await tap('storyReturn');await shot('chapter2');await tap('huntNow');await shot('remap')}
 }finally{await b.close()}
})().catch(e=>console.error(e))
