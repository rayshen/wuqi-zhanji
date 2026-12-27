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
const density=async key=>{
 let out=[],pop=await trace()
 for(let j=0;j<21;j++){
  let ls=await trace()
  let pic=ls.filter(o=>o[6]),c=pic.filter(o=>o[5]),touch=c.filter(o=>o[5]===1)
  out.push([ls.length,pic.length,c.length,touch.length,ls.filter(o=>o[1]!==pop.find(q=>q[0]===o[0])?.[1]).length])
  if(j===10)await snap('bldensity'+key)
  if(j!==20)await pause(480)
 }
 console.log("density",key,out[0].map((_,i)=>{const vals=out.map(r=>r[i]).sort((a,b)=>a-b);return [vals[0],vals[10],vals.at(-1)]}))
}
const act=async o=>{await p.touchscreen.tap(o[3],o[4]);await pause(185);const a=await ev("[target?.id,target?.name,view,goal?.site?.name]");console.log('who',o.slice(0,5),a);if(a[0]===o[0]&&!a[2]){await click('viewBot');console.log('inspect',await ev('[view,person,$("panel").innerText.slice(0,32)]'));await snap('blwho'+o[0]);await back()}else await back();await pause(380)}

for(const [w,h] of [[1080,608],[1252,1156],[836,380]]){
 await res(w,h);await density(w);
 for(let j=0;j<5;j++){let al=(await trace()).filter(o=>o[6]&&o[5]===1&&o[0]>=6&&o[4]>108).sort((a,b)=>a[4]-b[4]);await act(al[Math.floor(al.length*(j+.2)/5)])}
}

}finally{await browser.close()}})().catch(e=>console.error(e))
