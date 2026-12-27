const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',String(e)));
 const ev=src=>p.evaluate(src),click=sel=>p.tap('#'+sel),snap=async k=>{await p.waitForTimeout(100);await p.screenshot({path:'build/qa-ui-'+k+'.jpg'})};
 await p.goto(pathToFileURL('web/index.html').href);await click('job0');await p.fill('#roleName','战士测试一号甲乙');await p.keyboard.press('Enter');await p.waitForSelector('#arrival',{state:'detached'});
const clicks=async(...xs)=>{for(const x of xs)await click(x)};
const row=()=>ev("Array.from(document.querySelectorAll('#topmenu .medal')).filter(x=>x.offsetWidth).map(x=>x.id)");
await clicks('settings','config0','shrinkOpt','config3');
for(let i=0;i<7;i++)await clicks('barSlot'+i,'barChoice'+(i+7));
await clicks('closeSettings','pin');console.log('compact',await row());await click('pin');console.log('expanded',await row());
await clicks('settings','role','job1');await p.fill('#roleName','霜月星宿');await click('enterWorld');await p.waitForSelector('#arrival',{state:'detached'});
console.log('after mage switch',await ev('[hero.rules,smallChat,hero.bar]'));
await p.reload();await clicks('job0','enterWorld');await p.waitForSelector('#arrival',{state:'detached'});console.log('warrior reload',await ev('[hero.rules,smallChat,hero.bar]'));
await ev('hero.pref.pickup=false;hero.rules.floor=0;hero.bag=[];drops=[{...square(hero),t:time,e:item(5,1,2),beam:true}]');await p.waitForTimeout(700);console.log('auto off standing on drop',await ev('[hero.pref.pickup,hero.bag.length,drops.length]'));
await ev('hero=null;saves={0:{gear:fullGear(7),hot:[0,1,2,3,6,7,8,1],mastery:[0,0,0,0,0,0,0,0,0],lv:200,bag:[],gold:12000}};start(0)');console.log('legacy',await ev('[hero.hot.map(i=>[skillSets[job][i][0],hasSpell(i)]),hero.known]'));
await ev('start(1)');await click('skillbook');
let session=await p.context().newCDPSession(p);
for(let i=0;i<2;i++){
 const a=[...Array(12)].map((_,j)=>[{x:255,y:440-j*27}]);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:a[0]});for(const v of a.slice(1)){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:v});await p.waitForTimeout(35)}
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(200);
}
console.log('spellbook scrolled?',await ev("[$('spellList').scrollTop,$('spellList').scrollHeight,$('learn16').getBoundingClientRect().bottom]"));
await click('learn16'); await click('findVolume'); console.log('source',await ev('[view,selectedMap]'));
await p.setViewportSize({width:1252,height:1156});await ev('closePanel();hero.bag=[volumeOf(16,zones[14])];hero.pages=10;persist()');
await clicks('skillbook','learn16','learnVolume','study','assign5','close');console.log('learn mage',await ev('[hero.hot,hero.page,hero.known,hero.pages,hero.mastery[16]]'));
await ev('travel(14);');await p.keyboard.press('F6');console.log('cast',await ev('[cast,attacking,target?.name,cd[16],time]'));
}finally{await browser.close()}
})().catch(e=>console.error(e));
