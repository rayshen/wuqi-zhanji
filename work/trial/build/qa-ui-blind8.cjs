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
const cdp=await p.context().newCDPSession(p);
const touch=async(type,x=0,y=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0}]})
const drive=async(x,y,until)=>{const b=await p.locator('#joy').boundingBox();const a=b.x+b.width/2,c=b.y+b.height/2;await touch('touchStart',a,c);await touch('touchMove',a+x*b.width*.4,c+y*b.width*.4);await wait(until,4100);await touch('touchEnd');await pause(340)}
const botTouch=async inside=>{
 let ls=await trace();const possible=await ev('bots.filter(a=>a.present&&a.hp&&sanctuary(a)==='+inside+'&&a.arrival<time).sort((a,b)=>tiles(a,hero)-tiles(b,hero)).map(a=>a.id)')
 let guy=possible.map(id=>ls.find(o=>o[0]===id)).find(o=>o&&o[5]===1&&o[4]>150)
 if(!guy)return console.log('NONE',inside)
 await p.touchscreen.tap(guy[3],guy[4]);await pause(210);console.log('selected',guy.slice(0,5),await check())
}
const logp=async label=>{await snap('blpk'+label);console.log(label,await check(),await ev('[target?.id,target&&coords(target),target?.hp,target?.enemy,hero.hp,hero.max,attacking,bots.filter(o=>o.enemy).length]'))}
await res(1252,1156)
await drive(0,1,"ty(hero)-townY>=11");await logp("push-pre")
for(let n=0;n<5;n++){
 let obj=await ev('(()=>{let r=[-1,0,1].map(u=>field.taken.get(keyOf(atDir(hero,[u,-1])))).find(b=>b&&b.bot&&sanctuary(b));return r?[r.id,r.name,coords(r),tx(r)-tx(hero)]:null})()')
 if(!obj){await drive(1,0,'tx(hero)>=townX+'+(n+1));continue}
 let bid=obj[0],desc=()=>ev('(()=>{let o=bots['+bid+'];return [o.name,coords(o),sanctuary(o),o.hp,o.enemy]})()')
 console.log('before',obj,await desc())
 await drive(obj[3],-1,'sanctuary()');await logp("push-in");console.log("moved",await desc())
 if(await ev('!sanctuary(bots['+bid+'])')){
  let sx=await ev('Math.sign(tx(hero)-tx(bots['+bid+']))||1');await drive(sx,1,'!sanctuary()');console.log("out",await desc())
  const r=(await trace()).find(o=>o[0]===bid)
  if(r&&r[5]===1){await p.touchscreen.tap(r[3],r[4]);await pause(210);await click("auto");await pause(1240);await logp("push-kill");console.log("attacked",await desc())}
 }
 break
}
await back();await snap("blcityrevision")
await clicks("map","route2");await wait("!!view",7000);if(await ev("!!view"))await click("close");await pause(360);await snap("blshopfront")
await back();await clicks("map","route1");await wait("!!view",9600);if(await ev("!!view"))await click("close");await pause(360);await snap("blwarehouse")

}finally{await browser.close()}})().catch(e=>console.error(e))
