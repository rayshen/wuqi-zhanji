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
const labelsFor=async ()=>ev("(()=>{const r=canvas.getBoundingClientRect();return bots.filter(o=>o.present&&o.resident&&o.hp>0&&o.arrival<=time).map(o=>{const q=displayPos(o),h=unitHeight(o);const l=labels.find(z=>z.x===q.x&&z.y===q.y-h-3&&z.w===94);if(!l)return;const x=Math.round(r.left+(q.x-camX)*scale),y=Math.round(r.top+(q.y-camY-h-13)*scale),b=Math.round(r.top+(q.y-camY-38)*scale);return document.elementFromPoint(x,y)===canvas&&document.elementFromPoint(x,b)===canvas&&Math.abs(x-innerWidth/2)<.35*innerWidth&&y>96&&b<innerHeight-98?[o.id,o.name,x,y,b,tiles(o,hero)]:null}).filter(Boolean).sort((a,b)=>a[5]-b[5])})()")
for(const [w,h] of [[1080,608],[1252,1156],[836,380]]){
 await res(w,h)
 for(let i=0;i<3;i++){
  let list=await labelsFor(),t=list[i];if(!t){console.log("no visible",w,i);continue}
  await snap('blselB'+w+'-'+i);await p.touchscreen.tap(t[2],t[3]);await pause(175);let a=await ev("[target?.id,target?.name,view,goal?.site?.name,goal&&coords(goal),coords(hero)]")
  console.log('name',w,t,a,t[0]===a[0]?'ok':'MISS');await snap('blselA'+w+'-'+i);await back();await pause(290)
  list=await labelsFor();let u=list.find(o=>o[0]===t[0]);if(!u)continue
  await p.touchscreen.tap(u[2],u[4]);await pause(170);a=await ev("[target?.id,target?.name,view,goal?.site?.name,goal&&coords(goal),coords(hero)]");console.log('body',w,u,a,u[0]===a[0]?'ok':'MISS');await back();await pause(250)
 }
}
}finally{await browser.close()}})().catch(e=>console.error(e))
