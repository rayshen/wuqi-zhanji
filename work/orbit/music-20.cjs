const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try {
  const p=await browser.newPage({viewport:{width:1080,height:608}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
  p.on('console',msg=>{if(msg.text().includes('音乐载入失败'))errors.push(msg.text().slice(0,70))})
  await p.goto(pathToFileURL(process.argv[2]||'build/Longsha.html').href)
  await p.click('#job1')
  await p.fill('#roleName','试音客')
  await p.click('#enterWorld')
  await p.evaluate("hero.lv=400;hero.roaming=false;stars().mask=4095;hero.lettersRead=3;hero.riseNotice=0")
  const active=async name=>{
   await p.waitForFunction(name=>music?.name===name&&music.source.loop&&music.source.buffer.duration>42&&sound.state==='running',name,{timeout:8000})
   return p.evaluate("[zone.name,music.name,music.source.buffer.duration.toFixed(2),music.source.buffer.numberOfChannels]")
  }
  for(const [id,layer,name] of [[0,0,'town'],[1,0,'road'],[37,0,'rain'],[45,0,'tide'],[50,0,'stars'],[54,2,'duel']]){
   await p.evaluate(([id,layer])=>{travel(id,layer);syncMusic()},[id,layer])
   console.log(...await active(name))
  }
  await p.evaluate("travel(0);syncMusic();travel(37);syncMusic();travel(50);syncMusic()")
  await active('stars')
  await p.evaluate("hero.rules.music=0;syncMusic()")
  assert(await p.evaluate('music===null'))
  await p.evaluate("hero.rules.music=30;syncMusic()")
  await active('stars')
  assert.deepEqual(errors,[])
  console.log('Fast transitions, music mute and resume passed')
 } finally {await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
