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
await res(1252,1156)
const people=await trace();let pick=people.filter(a=>a[0]>60&&a[5]===1&&a[3]>250&&a[3]<880&&a[4]>230&&a[4]<860).sort((a,b)=>Math.abs(a[3]-620)+Math.abs(a[4]-625)-Math.abs(b[3]-620)-Math.abs(b[4]-625))[0]
await p.touchscreen.tap(pick[3],pick[4]);await pause(370);console.log('target',pick,await check())
const bid=await ev('target.id'),query=()=>ev('(()=>{const b=bots['+bid+'];return [b.id,b.name,b.lv,b.max,b.ally,b.present,b.power,coords(b)]})()')
await click("targetTeam");await watch('blrrinvite');console.log('before',await query());await click("join");console.log('joined',await query());await click("close");await click("gate");await wait("view==='map'");await click("travel");await watch('blrrinvfield');console.log('after',await query());await click('home');await pause(280);await click("team");await watch("blrrinvhome");console.log("home",await query());


await p.reload();await p.waitForSelector('#job0');await click('job0');await p.waitForSelector('#enterWorld');await click("enterWorld");await p.waitForSelector('#arrival',{state:'detached'});console.log("reload",await query())
await pause(350)
for(const [w,h] of [[1080,608],[836,380],[1252,1156]]){
 await res(w,h)
 for(const [x,y] of [[0,-74],[0,0],[42,-14],[41,-80],[-35,-78],[21,-123]]){
  await back();const q=await ev('({x:field.entry.x+'+x+',y:field.entry.y+'+y+'})');await pointtap('({x:'+q.x+',y:'+q.y+'})');await pause(135);console.log('ground',w,x,y,await check())
 }
}

}finally{await browser.close()}})().catch(e=>console.error(e))
