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
const exactMap=async(i,dot=false)=>{
 await click('map')
 let xy=await ev('(()=>{const c=$("localmap"),a=field.points['+i+'],b=c.getBoundingClientRect(),s='+dot+'?{x:a.x/W*c.width,y:a.y/H*c.height}:c.sites.find(s=>s.o===a);return !s?[]:[b.left+s.x*b.width/c.width,b.top+s.y*b.height/c.height,a.name]})()')
 if(!xy.length){await click("close");return}
 await p.touchscreen.tap(xy[0],xy[1]);await pause(50);const ans=await ev("[goal?.site?.name,goal&&coords(goal),view,coords(hero)]")
 console.log(dot?'dot':'label',i,xy[2],ans.map(a=>a||'').join('/'),ans[0]===xy[2]?'ok':'MISS')
 if(ans[0]!==xy[2])await snap('blrrmiss'+i)
 await pause(210);await back()
}

await res(836,380)
for(let i=12;i<=14;i++)await exactMap(i,true)
for(const [w,h] of [[1080,608],[1252,1156],[836,380]]){
 await res(w,h)
 for(const [i,y] of [[9,0],[10,-64],[0,-85],[4,-85]]){
  await back();await circle(i,0,y);let r=await settle(3900);console.log("screen",w,i,r);await snap('blfinalsvc'+w+'-'+i)
 }
}
await back();await res(1252,1156);await clicks("map","route2");await wait("!!view",9000);await click("close");await pause(420)
for(const [x,y] of [[-240,67],[253,-17],[0,-65]]){
 const a=await ev("field.decor.find(d=>d.kind==='shop')")
 await pointtap("({x:"+a.x+"+"+x+",y:"+a.y+"+"+y+"})");await pause(110);console.log("dest",x,await check());await settle(4500);await snap("blpropV"+x);console.log("end",x,await check())
}
}finally{await browser.close()}})().catch(e=>console.error(e))
