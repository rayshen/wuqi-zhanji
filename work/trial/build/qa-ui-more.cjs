const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
 await p.goto(pathToFileURL('web/index.html').href);await click('job0');await p.fill('#roleName','战士测试一号甲乙');await p.keyboard.press('Enter');await p.waitForSelector('#arrival',{state:'detached'});
 await ev('hero.bag=[{...item(0,10,22),style:0,plus:9,edge:4,source:"无尽深渊 · 六臂修罗"}];nextUpgrade();lockOn(bots[4],false);refresh()');
 const blocked=()=>ev(`Array.from(document.querySelectorAll('button:not(:disabled)')).map(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);return b.offsetWidth&&(!view||b.closest('#panel'))&&e?.closest('button')!==b?[b.id,e?.closest('button,div')?.id,r.x|0,r.y|0]:null}).filter(Boolean)`);
 console.log('blocked',await blocked());await snap('fixed');
 for(const size of [[1080,608],[1252,1156],[2800,1260],[836,380]]){await p.setViewportSize({width:size[0],height:size[1]});await p.waitForTimeout(120);console.log(size,await blocked())}
 await p.setViewportSize({width:1080,height:608});
 await ev('closePanel();hero.gear=fullGear(11);statLine(hero);show("gear")');
 const artwork=await ev(`(()=>{const c=document.createElement('canvas');c.width=4*280;c.height=2*240;const t=c.getContext('2d');t.fillStyle='#180d0a';t.fillRect(0,0,c.width,c.height);for(rotation=0;rotation<8;rotation++){previewFrame($('portrait'),hero);t.drawImage($('portrait'),rotation%4*280,Math.floor(rotation/4)*240,280,240)}rotation=1;c.id='qa';c.style.cssText='position:fixed;top:0;left:0;width:1080px;z-index:999';document.body.appendChild(c)})()`);await p.locator('#qa').screenshot({path:'build/qa-ui-turns.jpg'});await ev("$('qa').remove()");
 await ev('rotation=1;closePanel();travel(1);');await click('skillbook');await click('learn6');await click('assign7');await click('close');console.log('hot page',await ev('[hero.page,hero.hot]'));await p.keyboard.press('F8');console.log('cd',await ev('[time,cd]'));
 await ev('travel(0);start(1);hero.name="法师测试";persist();');await click('char');await click('rename');await p.fill('#newName','战士测试一号甲乙');await click('saveName');console.log('rename',await ev('[hero.name,saves[0].name,saves[1].name]'));
 await ev('closePanel();start(2);travel(1);hero.lv=300;hero.gear=fullGear(11);statLine(hero);hero.hp=hero.max;lockOn(bots[0],false);hero.pref.potion=false;refresh()');await click('auto');await p.waitForTimeout(400);console.log('pk',await ev('[pk,auto,attacking,autoPlayer?.id]'));await p.keyboard.press('Escape');await click('role');await click('job2');await click('enterWorld');await p.waitForSelector('#arrival',{state:'detached'});console.log('restore',await ev('[job,hero.name,pk,auto,attacking,autoPlayer?.id]'));await ev('closePanel();start(0)');console.log('hot restore',await ev('[hero.page,hero.hot]'));
 await ev('closePanel();start(1);hero.name="法师测试";persist();travel(1);hero.gear=fullGear(11);statLine(hero);hero.hp=hero.max;hero.mp=hero.mpMax;hero.lv=300;show("skillbook")');await click('learn16');await click('assign6');await click('close');await p.keyboard.press('F7');console.log('mage cast',await ev('[hero.page,hero.hot,cast,attacking,target?.name]'));
 }finally{await browser.close()}
})().catch(e=>console.error(e))
