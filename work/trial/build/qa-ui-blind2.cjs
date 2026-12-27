const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
const clicks=async(...xs)=>{for(const x of xs)await click(x)}, wait=async (x,n=4500)=>p.waitForFunction(x,null,{timeout:n}).catch(()=>console.log('WAIT',x)), watch=async tag=>{await snap(tag);console.log(tag,await ev('[view,job,coords(hero),zone.id,hero.hp,hero.lv,goal?.site?.type,runArea?.title,target?.name,auto,time.toFixed(2),hero.kills,hero.bag.length,$("toast").hidden?"":$("toast").textContent]'))}
const pointtap=async exp=>{const [x,y]=await ev('(()=>{const q='+exp+',b=canvas.getBoundingClientRect();return [(q.x-camX)*scale+b.left,(q.y-camY)*scale+b.top]})()'); console.log('tap',x,y,await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}));await p.touchscreen.tap(x,y)}
await p.goto(pathToFileURL('web/index.html').href);await p.waitForSelector('#job0');await snap('blstart');await click('job0');await p.fill('#roleName','陌上问剑');await p.keyboard.press('Enter');await snap('blgate');await p.waitForSelector('#arrival',{state:'detached'});
const pause=n=>p.waitForTimeout(n), check=()=>ev('[view,coords(hero),goal?.site?.name,goal&&coords(goal),target?.name,auto,pk,sanctuary(),$("peace")?.textContent,time.toFixed(2),$("toast").hidden?"":$("toast").textContent]')
const res=async(w,h)=>{await p.setViewportSize({width:w,height:h});await pause(230)}
const circle=async(i,dx=0,dy=0)=>{const x=await ev('field.points['+i+'].x+'+dx),y=await ev('field.points['+i+'].y+'+dy);await pointtap('({x:'+x+',y:'+y+'})')}
const settle=async(n=10500)=>{await wait('!!view||!goal&&hero.arrival<time',n);await pause(260);return check()}
const back=async()=>{for(let n=0;n<4&&await ev("!!view");n++)await click('close');if(await ev('tiles(hero,field.entry)>0')){await click('home');await pause(200)};if(await ev("!!target"))await click("unselect")}
const mclick=async(i,dy=0)=>{const [x,y]=await ev('(()=>{const r=$("localmap").getBoundingClientRect(),s=field.points['+i+'];return [r.left+s.x*r.width/W,r.top+(s.y/H+'+dy+'/360)*r.height]})()');await p.touchscreen.tap(x,y)}
const trace=async()=>ev('(()=>{const r=canvas.getBoundingClientRect();return bots.filter(o=>o.present&&o.hp).map(o=>{let q=displayPos(o),x=r.left+(q.x-camX)*scale,y=r.top+(q.y-camY-38)*scale;const el=document.elementFromPoint(x,y);return[o.id,coords(o),o.name,Math.round(x),Math.round(y),el===canvas?1:el?.closest("button")?.id||el?.id||0,Math.max(0,Math.min(y+38*scale,innerHeight)-Math.max(y-40*scale,0))>0&&x>=0&&x<innerWidth?1:0]})})()')

for(const [i,w,h] of [[1,1080,608],[2,1252,1156],[5,836,380],[3,1080,608],[11,1252,1156],[13,1080,608]]){
 await back();await res(w,h);await click('map');console.log('before',i,await check());await click('route'+i);console.log('GO',i,await check())
 await pause(1770);await snap('bleroute'+i);await pause(1400);await snap('bleroute2-'+i);console.log('end',i,await settle(14500));await snap('ble'+i)
}

}finally{await browser.close()}})().catch(e=>console.error(e))
