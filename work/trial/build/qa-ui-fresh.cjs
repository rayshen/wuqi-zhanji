const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
const clicks=async(...xs)=>{for(const x of xs)await click(x)}, wait=async (x,n=4500)=>p.waitForFunction(x,null,{timeout:n}).catch(()=>console.log('WAIT',x)), watch=async tag=>{await snap(tag);console.log(tag,await ev('[view,job,coords(hero),zone.id,hero.hp,hero.lv,goal?.site?.type,runArea?.title,target?.name,auto,time.toFixed(2),hero.kills,hero.bag.length,$("toast").hidden?"":$("toast").textContent]'))}
const pointtap=async exp=>{const [x,y]=await ev('(()=>{const q='+exp+',b=canvas.getBoundingClientRect();return [(q.x-camX)*scale+b.left,(q.y-camY)*scale+b.top]})()'); console.log('tap',x,y,await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}));await p.touchscreen.tap(x,y)}
await p.goto(pathToFileURL('web/index.html').href);await p.waitForSelector('#job0');await snap('freshstart');await click('job0');await p.fill('#roleName','陌上问剑');await p.keyboard.press('Enter');await snap('freshgate');await p.waitForSelector('#arrival',{state:'detached'});
await watch('freshcity');await pointtap("point('carnival')");await wait("view!==null");await watch('fair0');
if(await ev("view==='festivals'")){
 await clicks('festTab2','fair11','startFair');await watch('fduel');await click('minimap');await watch('fduelmap');await click('post0');await wait("runArea?.chosen");await watch('fduelfight');await wait("view||!hero.hp",18000);await watch('fduelresult');
 if(await ev("!!document.getElementById('backHome')"))await click('backHome');else {if(await ev("view"))await click('close');await click('home')}
}
if(await ev("view")) await click('close')
await watch('freshback');await pointtap("point('portal')");await wait('!!view');await watch('freshportal');
if(await ev("view==='map'")){await click('travel');await watch('freshmine');await click('pickMob');await watch('freshtarget');await click('auto');await wait('hero.kills>0');await watch('freshbattle');await click('minimap');await watch('freshroute');console.log('buttons',await ev('field.points.map((v,i)=>[i,v.type,v.name,coords(v)])'));await click('route'+await ev("field.points.findIndex(m=>m.type==='annex')"));await watch('freshwalk');await wait('!!view||!goal',35000);await watch('freshannex')}
}finally{await browser.close()}})().catch(e=>console.error(e))
