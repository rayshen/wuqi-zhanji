const {chromium}=require('playwright'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true,deviceScaleFactor:2});p.setDefaultTimeout(2300)
p.on('pageerror',e=>console.log('ERR',e.message))
await p.goto(pathToFileURL('build/Longsha.html').href)
await p.waitForSelector('#job0')
const ev=t=>p.evaluate(t)
const tap=async x=>{try{await p.tap(await ev('$("panel_'+x+'")?"#panel_'+x+'":"#'+x+'"'))}catch(e){console.log('tapERR',x,e.message.slice(0,510))}}
const shot=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-tales-'+k+'.jpg',quality:92,scale:'css'});console.log(k,await ev(()=>{
const root=view?$('panel'):$('hud'),miss=[]
for(const el of root.querySelectorAll('button')){
 if(!el.offsetWidth||el.disabled)continue
 const b=el.getBoundingClientRect(),a=document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2)
 if(a?.closest('button')!==el&&!el.closest('.scroll'))miss.push([el.id,a?.closest('button')?.id,a?.className])
}
return [view,miss,root.clientHeight,root.scrollHeight]
}))}
await tap('job0');await p.fill('#roleName','北海随风');await tap('enterWorld');await p.waitForTimeout(1740)
await shot('fresh')
for(const [width,height] of [[1080,608],[836,380],[1252,1156]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(130)
 await shot('fresh'+width)
 await tap('settings');await shot('settings'+width);await tap('pixelView')
 console.log('pixel',await ev('[hero.rules.pixel,canvas.width,g.imageSmoothingEnabled]'))
 await tap('config3');await shot('buttons'+width)
 await tap('barChoice15');await tap('resetShortcut');await tap('config0');await tap('closeSettings')
 await tap('hourEvent');await shot('event'+width);await tap('close')
}
await p.setViewportSize({width:1080,height:608})
await tap('story');await shot('story');await tap('signOath');await shot('oath')
await tap('tactics');await shot('seal');await tap('school2');await tap('allMarks');await shot('marks');await tap('storyHome');await tap('inquiry0');await shot('first')
await tap('activity');await shot('activity');await tap('clue0');await p.waitForTimeout(3000);await shot('guard')
await ev('travel(0);hero.lv=300;hero.gear=fullGear(11);statLine(hero);travel(0)')
await tap('wardrobe');await tap('costume4');await shot('costume4');await tap('costume5');await shot('costume5')
await tap('source');await shot('source')
for(const i of [0,1,2,3,4,5]){
 await tap('chapter'+i);await shot('map'+i)
 const ids=await ev('routes[groupTab].map(z=>z.id)')
 await tap('zone'+ids.at(-1));await shot('zone'+i)
}
await tap('starChart');await shot('stars');await tap('close')
await ev('stars().mask=4095')
for(const i of [0,2,4,5]){
 await ev('travel(0)')
 await tap('quest');await tap('chapter'+i);await tap('travel');await p.waitForTimeout(1490)
 await shot('gate'+i)
 console.log('transfer',i,await ev('[view,selectedMap,groupTab,zone.id,$("travel")?.innerText]'))
 if(await ev('!!$("travel")'))await tap('travel')
 await shot('land'+i)
 console.log('transferred',i,await ev('[view,selectedMap,groupTab,zone.id,$("travel")?.innerText]'))
}
}finally{await b.close()}
})().catch(e=>console.error(e))
