const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  for(const [width,height,j] of [[1280,720,0],[852,393,1],[1252,1156,2]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   const ev=s=>p.evaluate(s)
   const check=async s=>assert.ok(await ev(s),s)
   const tap=async key=>{await p.tap('#'+key,{timeout:5000});assert.deepEqual(errors,[])}
   const snap=async key=>p.screenshot({path:'build/shine-'+key+'-'+width+'.jpg',quality:97})
   try{
    await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
    await p.waitForSelector('#job0',{timeout:20000})
    await tap('job'+j);await p.fill('#roleName',['长风','照夜','云游客'][j]);await tap('enterWorld')
    await ev(`hero.lv=400;hero.roaming=false;hero.gold=90000;hero.gear=slots.map((_,s)=>highModel(s,9));hero.gear[14]=item(14,10);hero.gear[17]=highModel(17,3);hero.bag=[];hero.hp=hero.max;hero.pref.simple=false;hero.pref.clearFight=true;hero.rules.wing=false;statLine(hero);hero.hp=hero.max;refresh()`)
    // Compare actual rendered layers at a fixed pose. Zero alpha means the
    // actor has no active equipment effect, irrespective of level or set.
    const checks=await ev(`(()=>{
     const old=g,was=clock,orb=hero.gear[14],seal=hero.gear[17],lv=hero.lv
     const c=document.createElement('canvas');c.width=400;c.height=400
     const near=highModel(14,9),high=highModel(17,9)
     function render(a,b,t=1){
      clock=t
      g.clearRect(0,0,400,400);g.save();g.translate(200,300);g.scale(2,2)
      hero.gear[14]=a;hero.gear[17]=b
      for(const pass of [false,true])ornaments.draw(hero,'field',false,pass)
      g.restore()
      const alpha=g.getImageData(0,0,400,400).data
      let top=0,bottom=0
      for(let i=3;i<alpha.length;i+=4)if(alpha[i]>20){if(i<1600*157)top++;if(i>=1600*300)bottom++}
      return [top,bottom]
     }
     try{
      g=c.getContext('2d',{willReadFrequently:true})
      hero.lv=500
      const bare=render(null,null),low=render(orb,seal),broken=render({...near,dur:0},{...high,dur:0})
      hero.lv=80
      const first=render(item(14,11),null),second=render(null,highModel(17,4)),both=render(near,high)
      const moving=c.toDataURL()
      render(near,high,1.48)
      return [bare,low,broken,first,second,both,moving!==c.toDataURL()]
     }finally{g=old;clock=was;hero.gear[14]=orb;hero.gear[17]=seal;hero.lv=lv}
    })()`)
    const [bare,low,broken,first,second,both,moving]=checks
    assert.deepEqual([bare,low,broken],[[0,0],[0,0],[0,0]])
    assert(first[0]===0&&first[1]>50&&second[0]>50&&second[1]===0&&both[0]>50&&both[1]>50&&moving)
    await check("!ornaments.active(hero)")
    await tap('wardrobe');await check("showcase!==hero&&!ornaments.active(hero)&&ornaments.caption(showcase).includes('苍龙戏珠')")
    await tap('costume5');await tap('highLook4')
    await check("$('panel').textContent.includes('双龙逐日')&&$('panel').textContent.includes('金乌衔日')")
    await tap('highLook9');await check("$('panel').textContent.includes('无极龙吟')&&$('panel').textContent.includes('无极天轮')&&!ornaments.active(hero)")
    await tap('turnRight');await tap('turnLeft');await snap('catalogue');await tap('close')
    await ev('hero.gear[14]=highModel(14,9);hero.gear[17]=highModel(17,9);statLine(hero);hero.hp=hero.max;refresh()')
    await snap('city');await tap('char');await tap('slot17')
    await check("document.querySelector('.gearFacts').textContent.includes('光效 · 无极天轮')")
    await snap('seal');await tap('takeoff')
    await check("!hero.gear[17]&&ornaments.caption(hero)==='宝珠 · 无极龙吟'")
    await tap('slot14');await check("document.querySelector('.gearFacts').textContent.includes('光效 · 无极龙吟')")
    await snap('pearl');await tap('takeoff');await check("!ornaments.active(hero)")
    await snap('off');await tap('close');await tap('bag')
    await check("document.querySelector('.gearDetail').textContent.includes('光效 · 无极天轮')")
    await tap('bagItem0');await tap('putOn');await check("ornaments.caption(hero)==='印玺 · 无极天轮'")
    await tap('bagItem0');await tap('putOn');await check("ornaments.caption(hero)==='宝珠 · 无极龙吟　印玺 · 无极天轮'")
    await tap('close');await tap('char');await tap('slot14')
    await ev("hero.gear[14].dur=hero.gear[17].dur=0;statLine(hero);panel()")
    await check("!ornaments.active(hero)&&document.querySelector('.gearFacts').textContent.includes('已熄灭')")
    await ev("repairGear(true,true);panel()")
    await check("ornaments.active(hero)&&usable(hero.gear[14])&&usable(hero.gear[17])")
    await tap('conceal');await snap('unveiled');await tap('conceal');await tap('close')
    await check(`(()=>{
     let drawn=0
     const original=ornaments.draw
     ornaments.draw=(...args)=>{drawn++;original(...args)}
     function calls(){
      drawn=0;g.save();drawPerson(hero);g.restore();return drawn
     }
     try{
      const normal=calls();hero.pref.simple=true;const simple=calls();hero.pref.simple=false
      hazards.push({});const warning=calls();hazards.pop()
      return normal===2&&!simple&&!warning
     }finally{ornaments.draw=original;hero.pref.simple=false}
    })()`)
    await ev("persist()");await p.reload();await p.waitForSelector('#job0',{timeout:20000})
    await tap('job'+j);await tap('enterWorld')
    await check("ornaments.caption(hero)==='宝珠 · 无极龙吟　印玺 · 无极天轮'")
    assert.deepEqual(errors,[])
    console.log(width,height,j,'passed: layer pixels, tier boundaries, catalogue, pockets, manual equip, break, repair, combat, reload')
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
