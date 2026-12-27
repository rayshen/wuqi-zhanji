let sound
document.addEventListener('pointerdown',()=>{
 try{
   if(!sound)sound=new AudioContext()
   if(sound.state!=='running')sound.resume().then(syncMusic).catch(()=>{})
   else syncMusic()
 }catch{}
},{passive:true})
function cue(kind){
 if(hero&&!hero.pref.sound||!sound||sound.state!=='running')return
 const [from,to,dur,vol]=({hit:[145,45,.09,.048],cast:[430,105,.18,.035],gear:[1380,1660,.12,.036],drop:[960,2400,.26,.042]})[kind]
 const t=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain()
 osc.type=kind==='hit'?'triangle':'sine'
 osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+dur)
 osc.connect(gain).connect(sound.destination);osc.start();osc.stop(t+dur)
}

// Decode only the current scene. Crossfade with the outgoing source and
// discard stale asynchronous decodes after rapid travel or a return to roles.
let music=null,requested='',pausedMusic=false,sequence=0
function musicScene(){
 if(!hero||pausedMusic||document.hidden||!hero.rules?.music)return ''
 if(!zone.id)return 'town'
 if(inMarch())return runArea.i>=4?'duel':'tide'
 if(layer===2||layer===4||layer===5||inOracle()||inTale()&&!onRiver()||inFair())return 'duel'
 if(onRiver()&&['guard','tide','kings','machine','self','twin'].includes(runArea.c.mode))return 'duel'
 if(target?.boss&&target.hp&&target.awake&&attacking)return 'duel'
 return zone.land===5?'stars':zone.land===4||zone.lv>=300?'tide':zone.lv>=200?'rain':'road'
}
function fadeMusic(node,value,duration){
 const now=sound.currentTime,param=node.gain.gain
 param.cancelScheduledValues(now)
 param.setValueAtTime(param.value,now)
 param.linearRampToValueAtTime(value,now+duration)
}
function endMusic(duration){
 if(!music)return
 fadeMusic(music,0,duration)
 music.source.stop(sound.currentTime+duration+.01)
 music=null
}
async function syncMusic(){
 if(!sound)return
 const name=musicScene()
 if(!name){requested='';sequence++;endMusic(document.hidden||pausedMusic?0:.24);return}
 if(sound.state!=='running')return
 if(requested===name)return
 const token=++sequence
 requested=''
 if(music?.name===name){
  if(music.volume!==hero.rules.music)fadeMusic(music,(music.volume=hero.rules.music)/100,.18)
  return
 }
 const data=window.gameScore?.[name]
 if(!data)return
 try{
  requested=name
  const raw=atob(data),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  const buffer=await sound.decodeAudioData(bytes.buffer)
  if(token!==sequence||musicScene()!==name)return
  const source=sound.createBufferSource(),gain=sound.createGain()
  source.buffer=buffer;source.loop=true;gain.gain.value=0
  source.connect(gain).connect(sound.destination)
  source.onended=()=>{source.disconnect();gain.disconnect()}
  endMusic(1.15)
  music={name,source,gain,volume:hero.rules.music}
  source.start()
  fadeMusic(music,music.volume/100,1.1)
 }catch(e){console.warn('音乐载入失败',name,e.name)}
 finally{if(token===sequence)requested=''}
}
function setPausedMusic(flag){pausedMusic=flag;syncMusic()}
document.addEventListener('visibilitychange',syncMusic)
window.addEventListener('pagehide',()=>setPausedMusic(true))
window.addEventListener('pageshow',()=>setPausedMusic(false))
