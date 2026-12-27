const {chromium}=require('playwright'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(3500)
 p.on('pageerror',e=>console.log('ERR',e.message))
 await p.goto(pathToFileURL('build/Longsha.html').href)
 await p.waitForSelector('#job0')
 const ev=t=>p.evaluate(t),tap=async x=>await p.tap(await ev('$("panel_'+x+'")?"#panel_'+x+'":"#'+x+'"'))
 const shot=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-tales-hard-'+k+'.jpg',quality:94})}
 await ev('start(0)')
 await tap('wardrobe');await tap('costume5');await tap('source');await tap('close')
 for(let i=0;i<1;i++){await tap('gate');await p.waitForTimeout(900);console.log('stuck?',await ev('[selectedMap,zone.id,view,goal?.site?.name,$("toast").textContent]'))}
 await shot('blocked')
 await ev('if(view)closePanel();travel(0)')
 await tap('story');await tap('signOath');await tap('inquiry0')
 await p.waitForTimeout(200);await tap('activity');await tap('clue0')
 for(let i=0;i<14;i++){
 await p.waitForTimeout(700)
 const st=await ev('[view,hero.hp,hero.lv,runArea?.choice,runArea?.units?.map(m=>m.hp),coords(hero),auto,target?.name,goal?.site?.name,$("activity")?.innerText]')
 console.log('step',i,st)
 if(i===13)await shot('fight')
 if(!st[0]&&st[3]===-1&&st[4]?.[0]===0&&st[4]?.[1]===0&&!st[8]){await tap('activity');await tap('clue0')}
 }
 await ev('if(view)closePanel();travel(0);show("map",1)')
 console.log('region list miss',await ev(()=>{
 const out=[]
 for(const z of rankedAreas){
 show('map',z.id);const r=$('panel').getBoundingClientRect(),b=$('travel').getBoundingClientRect(),q=document.querySelector('.travelInfo')
 if(b.bottom>r.bottom||q.scrollHeight>q.clientHeight+2)out.push([z.id,z.name,Math.round(b.bottom-r.bottom),q.scrollHeight-q.clientHeight])
 }
 return out
 }))
 }finally{await b.close()}
})().catch(e=>console.error(e))
