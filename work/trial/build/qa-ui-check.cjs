const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try {
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
 await p.goto(pathToFileURL('web/index.html').href);await click('job0');await p.fill('#roleName','战士测试一号甲乙');await p.keyboard.press('Enter');await p.waitForSelector('#arrival',{state:'detached'});
 console.log('hero',await ev('hero.name'));await ev('hero.bag=[{...item(0,10,22),style:0,plus:9,edge:4,source:"无尽深渊 · 六臂修罗"}];nextUpgrade();lockOn(bots[4],false);refresh()');
 const blocked=()=>ev(`Array.from(document.querySelectorAll('button:not(:disabled)')).map(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);return b.offsetWidth&&(!view||b.closest('#panel'))&&e?.closest('button')!==b?[b.id,e?.closest('button,div')?.id,r.x|0,r.y|0]:null}).filter(Boolean)`);
 console.log('blocked',await blocked());await snap('upgrade');
 await click('skip');await click('char');await click('statView');await snap('attr');console.log('attr blocked',await blocked());await click('close');
 await p.setViewportSize({width:1252,height:1156});await ev('refresh()');console.log('fold blocked',await blocked());await snap('fold');
 await ev('closePanel();start(1);hero.name="测试法师";persist()');await click('char');await click('rename');await p.fill('#newName','战士测试一号甲乙');await click('saveName');console.log('renamed?',await ev('[hero.name,saves[0].name,saves[1].name]'));await ev('closePanel()');
 await p.setViewportSize({width:1080,height:608});await ev('hero.lv=300;hero.gear=fullGear(11);hero.bag=fullGear(1);hero.frags=9999;hero.gold=123456789;hero.smith.oil=9999;statLine(hero);hero.gear[0].dur=100;hero.bag.forEach((e,i)=>e.roll=3);hero.gear[0].edge=7;hero.gear[0].plus=9;hero.gear[0].style=4');
 const tests=['gear','forge','bag','store','team','chat','skillbook','map','quest','help','settings','menu','adventures','wardrobe','shop','local','relicBook'];
 for(const n of tests){try{await ev('show("'+n+'")');const vals=await blocked();const info=await ev(`[view,$('panel').className,$('panel').offsetHeight,$('panel').scrollHeight,Array.from(document.querySelectorAll('#panel .scroll')).map(e=>[e.className,e.offsetHeight,e.scrollHeight])]`); console.log(n,JSON.stringify(info),JSON.stringify(vals.slice(0,7)));if(vals.length||info[3]-info[2]>14)await snap(n);await ev('closePanel()')}catch(e){console.log(e.message.slice(0,200))}}
 await ev('closePanel();openSmith("repair")');for(const tab of ['repair','oil','edge','buy']){await click('work_'+tab);console.log('smith '+tab,await blocked());await snap('smith'+tab)}
 await ev('closePanel();start(0)');console.log('initial',await ev('hero.hot'));await click('skillbook');await click('learn1');await click('assign0');console.log('hot',await ev('hero.hot'));await click('close');await click('pickPlayer');await ev('refresh()');console.log('pk blocked',await blocked());
 }finally{await browser.close()}
})().catch(e=>console.error(e))
