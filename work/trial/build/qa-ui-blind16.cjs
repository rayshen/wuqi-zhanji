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
const choose=async j=>{
 if(!j)return;await clicks("menu","role","job"+j);await p.fill("#roleName",["试剑","落月流云","太虚问道"][j]);await p.keyboard.press("Enter");await p.waitForSelector('#arrival',{state:'detached'});await pause(160)
}
const gearSummary=async()=>ev('JSON.stringify(hero.gear)')
const clip=async tag=>{await pause(95);await p.locator('#portrait').screenshot({path:'build/qa-ui-'+tag+'.jpg'})}
const galleryState=async()=>ev(`(()=>{const c=$('portrait'),g=c.getContext('2d'),w=c.width,h=c.height,s=document.querySelector(".wardrobe .cyan"),foot=document.querySelector(".foot");const edge=(x,y,w,h)=>g.getImageData(x,y,w,h).data.filter((v,i)=>i%4===3&&v>150).length;return [tier,tiers[tier],rotation,titleOf(showcase.gear[0]),showcase.power,s.innerText,Math.round(foot.getBoundingClientRect().top-s.getBoundingClientRect().bottom),[edge(0,0,w,2),edge(0,0,2,h),edge(0,h-2,w,2),edge(w-2,0,2,h)]]})()`)
for(const [j,w,h] of [[0,1080,608],[1,1252,1156],[2,836,380]]){
 await res(w,h);await choose(j);const orig=await gearSummary()
 await click("wardrobe");await snap('blwid'+j)
 for(let t=0;t<12;t++){await click('tier'+t);await clip('blgear'+j+'-'+t);console.log('t',j,JSON.stringify(await galleryState()));if(t===5)await snap('blhalf'+j)}
 for(let i=1;i<=8;i++){await click('turnRight');await clip('blturn'+j+'-'+i);const a=await galleryState();console.log('r',j,i,a[2],a.at(-1))}
 await click('conceal');await clip('blnoWing'+j)
 await click('spin');await pause(1280);console.log('spin',j,await ev('[spinning,rotation,hideWings]'));await click('turnLeft');console.log('afterLeft',j,await ev('[spinning,rotation,hideWings]'))
 await click('source');await pause(160);console.log('source',j,await ev('[view,selectedMap,zones[selectedMap]?.name]'));await snap('blsource'+j);await click('close')
 console.log('own gear unchanged',orig===await gearSummary())
}
}finally{await browser.close()}})().catch(e=>console.error(e))
