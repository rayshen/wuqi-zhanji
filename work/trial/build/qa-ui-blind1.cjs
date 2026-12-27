const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
const clicks=async(...xs)=>{for(const x of xs)await click(x)}, wait=async (x,n=4500)=>p.waitForFunction(x,null,{timeout:n}).catch(()=>console.log('WAIT',x)), watch=async tag=>{await snap(tag);console.log(tag,await ev('[view,job,coords(hero),zone.id,hero.hp,hero.lv,goal?.site?.type,runArea?.title,target?.name,auto,time.toFixed(2),hero.kills,hero.bag.length,$("toast").hidden?"":$("toast").textContent]'))}
const pointtap=async exp=>{const [x,y]=await ev('(()=>{const q='+exp+',b=canvas.getBoundingClientRect();return [(q.x-camX)*scale+b.left,(q.y-camY)*scale+b.top]})()'); console.log('tap',x,y,await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}));await p.touchscreen.tap(x,y)}
await p.goto(pathToFileURL('web/index.html').href);await p.waitForSelector('#job0');await snap('blstart');await click('job0');await p.fill('#roleName','陌上问剑');await p.keyboard.press('Enter');await snap('blgate');await p.waitForSelector('#arrival',{state:'detached'});
await watch('bl1080')
for(const [width,height] of [[1252,1156],[836,380],[2400,1080],[1080,608]]){await p.setViewportSize({width,height});await p.waitForTimeout(300);await watch("bl"+width+(width===1080?'r':''))}
await click("minimap");await watch('blmap')
if(await ev("!!view"))await click('close')
await p.waitForTimeout(9000);await watch('blidle')
console.log(await ev('[field.w,field.h,coords(hero),field.points.slice(0,20).map(a=>[a.name,coords(a)]),npcs.map(a=>[a.name,coords(a)]).slice(0,16),bots.length]'))

}finally{await browser.close()}})().catch(e=>console.error(e))
