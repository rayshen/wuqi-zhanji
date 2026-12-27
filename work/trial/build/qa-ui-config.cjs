const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
 await p.goto(pathToFileURL('web/index.html').href);await click('job0');await p.fill('#roleName','战士测试一号甲乙');await p.keyboard.press('Enter');await p.waitForSelector('#arrival',{state:'detached'});
const block=()=>ev(`Array.from(document.querySelectorAll("button:not(:disabled)")).map(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);return b.offsetWidth&&(!view||b.closest('#panel'))&&e?.closest('button')!==b&&(!b.closest('.scroll') || r.y>=b.closest('.scroll').getBoundingClientRect().top&&r.bottom<=b.closest('.scroll').getBoundingClientRect().bottom)?[b.id,e?.closest('button,div')?.id,r.x|0,r.y|0]:null}).filter(Boolean)`);
const clicks=async(...xs)=>{for(const x of xs)await click(x)};
const row=()=>ev("Array.from(document.querySelectorAll('#topmenu .medal')).filter(x=>x.offsetWidth).map(x=>x.id)");
const snapcheck=async k=>{await snap(k);console.log(k,await block())}
await snapcheck('normal2');
await clicks('settings','config0','shrinkOpt','follow','wing');await snapcheck('config0');
await clicks('config1','floor12','keepBest','keepBetter');await snapcheck('config1');
await clicks('config2','hpUp','mpDown','sword1');await snapcheck('config2');
await click('config3');
for(let i=0;i<7;i++)await clicks('barSlot'+i,'barChoice'+(i+7));
await snapcheck('config3');
await click('closeSettings');console.log('customized',await row()); await snapcheck('bar2');
await click('pin');console.log('collapsed',await row());await snapcheck('pinned');
await click('pin');await click('bookcase');await snapcheck('skillnew');await click('findVolume');console.log('map',await ev('[view,selectedMap]'));await snapcheck('map2');await click('close');
await ev('hero.bag.push(volumeOf(1,zones[1]));hero.store.push(volumeOf(6,zones[7]));hero.pages=3;persist()');
await click('bookcase');await snapcheck('owned');await clicks('learnVolume','study','assign3','close');console.log('learned',await ev('[hero.known,hero.mastery,hero.pages,hero.hot,hero.bag.length]'));
await click('bookcase');await snapcheck('stored');await click('findStored');await snapcheck('store2');await clicks('transfer','panel_bag');
await snapcheck('bag2');await clicks('readBook','assign7','close');console.log('read book',await ev('[hero.known,hero.hot,hero.bag.length,hero.store.length]'));await snapcheck('swap2');
await click('swap');await snapcheck('swap1');
for(const id of ['lootRules','bounty','smith','store','guard']){await click(id);console.log(id,await ev('[view,settingsPage]'));await ev('closePanel()')}
await p.setViewportSize({width:1252,height:1156});await snapcheck('fold2');await clicks('settings','config3');await snapcheck('bar3');await clicks('hideShortcut','closeSettings');console.log('after hide',await row());
console.log('prefs',await ev('[hero.rules,hero.autoSword,smallChat,hero.bar]'));
await clicks('settings','role','job1');await p.fill('#roleName','法师测试玩家');await click('enterWorld');await p.waitForSelector('#arrival',{state:'detached'});
console.log('switch to mage',await ev('[hero.rules,hero.autoSword,smallChat,hero.bar]'));
await click('settings');await snapcheck('mageconfig');await clicks('closeSettings','skillbook','learn16');await snapcheck('magebook2');await click('close');
await p.reload();await clicks('job0','enterWorld');await p.waitForSelector('#arrival',{state:'detached'});console.log('reload',await ev('[hero.rules,hero.autoSword,smallChat,hero.bar,hero.known,hero.hot]'));
await ev('hero.pref.pickup=false;hero.rules.floor=0;hero.bag=[];drops=[{...square(hero),t:time,e:item(5,1,2),beam:true}]');await p.waitForTimeout(700);console.log('auto off standing on drop',await ev('[hero.pref.pickup,hero.bag.length,drops.length]'));
await ev('hero=null;saves={0:{gear:fullGear(7),hot:[0,1,2,3,6,7,8,1],mastery:[0,0,0,0,0,0,0,0,0],lv:200,bag:[],gold:12000}};start(0)');console.log('legacy',await ev('[hero.hot.map(i=>[skillSets[job][i][0],hasSpell(i)]),hero.known]'));
await clicks('swap');await snapcheck('legacy2');
}finally{await browser.close()}
})().catch(e=>console.error(e));
